#!/usr/bin/env python3
"""Turn sampled composited pixels into COLOR-03's three-group verdict.

Reads samples.json, the audit graph, the thresholds, and BOTH resolved role
specs — the last two only to classify each audited pair. Classification runs on
three axes and every one of them is computed, never hand-labelled:

    class under v1  (COLOR-02's rules)   optimized_target / named_weaker / holdout
    class under v2  (COLOR-03's rules)   same three values
    origin                               carried (id exists in COLOR-02's audit
                                         graph) / fresh

From those three, the report groups fall out mechanically. `promoted` is
declared NOT EVIDENCE in the receipt itself, because a pair that moved into the
generator's target list cannot testify about the generator.

Colour maths is imported from COLOR-01 so all three experiments share one
implementation.
"""

from __future__ import annotations

import hashlib
import importlib.util
import itertools
import json
import platform
import sys
from pathlib import Path

sys.dont_write_bytecode = True

COMMAND = "python3 experiments/COLOR-03/analyze-audit.py"
HERE = Path(__file__).resolve().parent
COLOR01 = HERE.parent / "COLOR-01"
COLOR02 = HERE.parent / "COLOR-02"
ROUND_TO = 12
GENERATORS = (HERE / "build-system.py", COLOR02 / "build-system.py")
FORBIDDEN_IN_GENERATOR = ("adjacency-spec", "samples.json", "audit-receipt")


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def load_color01_maths():
    path = COLOR01 / "search-palette.py"
    spec = importlib.util.spec_from_file_location("color01_maths", path)
    module = importlib.util.module_from_spec(spec)
    sys.modules["color01_maths"] = module
    spec.loader.exec_module(module)
    return module


CM = load_color01_maths()


class Colour:
    __slots__ = ("rgb", "linear", "oklab", "oklch", "luminance")

    def __init__(self, rgb):
        self.rgb = tuple(int(channel) for channel in rgb)
        self.linear = tuple(CM.srgb_to_linear(channel / 255.0) for channel in self.rgb)
        self.oklab = CM.linear_srgb_to_oklab(self.linear)
        self.oklch = CM.oklab_to_oklch(self.oklab)
        self.luminance = 0.2126 * self.linear[0] + 0.7152 * self.linear[1] + 0.0722 * self.linear[2]

    @property
    def hex(self) -> str:
        return "#" + "".join(f"{channel:02x}" for channel in self.rgb)


def rounded(values):
    return [round(float(value), ROUND_TO) for value in values]


def dotted(mapping: dict, key: str):
    value = mapping
    for part in key.split("."):
        value = value[part]
    return value


def measure_value(kind: str, first: Colour, second: Colour) -> float:
    if kind == "contrast":
        return CM.contrast_ratio(first, second)
    if kind == "oklab_distance":
        return CM.distance(first.oklab, second.oklab)
    if kind == "lightness_separation":
        return abs(first.oklab[0] - second.oklab[0])
    raise AssertionError(f"unknown measure {kind}")


def neighbours(colour: Colour):
    for delta in itertools.product((-1, 0, 1), repeat=3):
        rgb = tuple(min(255, max(0, colour.rgb[index] + delta[index])) for index in range(3))
        yield Colour(rgb)


def quantization_floor(kind: str, first: Colour, second: Colour) -> float:
    nominal = measure_value(kind, first, second)
    worst = 0.0
    for left in neighbours(first):
        for right in neighbours(second):
            worst = max(worst, abs(measure_value(kind, left, right) - nominal))
    return worst


# ------------------------------------------------------------------ probe colours


def probe_colours(probe: dict, minimum_support: int) -> dict:
    """Mode of the window, plus the farthest-luminance colour with real pixel support."""
    histogram = probe["histogram"]
    if not histogram:
        return {"resolved": False, "reason": "jendela probe kosong"}
    mode = Colour(histogram[0][:3])
    result = {
        "resolved": True,
        "window": probe["window"],
        "pixels": probe["pixels"],
        "distinct_colours": len(histogram),
        "background": {"hex": mode.hex, "rgb": list(mode.rgb), "pixels": histogram[0][3],
                       "share": rounded([histogram[0][3] / probe["pixels"]])[0]},
    }
    if probe["kind"] != "text":
        return result

    best = None
    for entry in histogram:
        if entry[3] < minimum_support:
            continue
        candidate = Colour(entry[:3])
        separation = abs(candidate.luminance - mode.luminance)
        if best is None or separation > best[0]:
            best = (separation, candidate, entry[3])
    if best is None or best[0] == 0.0:
        result["resolved"] = False
        result["reason"] = f"tidak ada warna teks dengan dukungan >= {minimum_support} piksel yang berbeda dari modus"
        return result
    result["foreground"] = {
        "hex": best[1].hex,
        "rgb": list(best[1].rgb),
        "pixels": best[2],
        "share": rounded([best[2] / probe["pixels"]])[0],
        "luminance_separation_from_background": rounded([best[0]])[0],
    }
    return result


# ---------------------------------------------------------------- classification


def target_surface(role_spec: dict):
    """Every (role pair, measure) the generator explicitly optimises, and every pair it merely names."""
    exact = set()
    for entry in role_spec["roles"]:
        target = entry.get("target")
        if target is None:
            continue
        if target["kind"] == "contrast_against_all":
            for against in target["against_all"]:
                exact.add((frozenset((entry["role"], against)), "contrast"))
        else:
            exact.add((frozenset((entry["role"], target["against"])), target["kind"]))
    for left, right in itertools.combinations(role_spec["series_separation"]["members"], 2):
        exact.add((frozenset((left, right)), "oklab_distance"))

    named = {frozenset(pair) for pair in role_spec["required_distinct_pairs"]}
    named |= {roles for roles, _ in exact}
    for block, key in (("depth_ladder", "order_light_to_dark"), ("state_ladder", "order")):
        named |= {frozenset(pair) for pair in itertools.combinations(role_spec[block][key], 2)}
    return exact, named


def classify(pair: dict, surface) -> str:
    exact, named = surface
    roles = frozenset(pair["roles"])
    if (roles, pair["measure"]) in exact:
        return "optimized_target"
    if roles in named:
        return "named_weaker"
    return "holdout"


def group_for(class_v1: str, class_v2: str, origin: str) -> str:
    if origin == "carried" and class_v1 != "optimized_target" and class_v2 == "optimized_target":
        return "promoted"
    if class_v2 == "holdout":
        return f"{origin}_holdout"
    if class_v2 == "optimized_target":
        return f"{origin}_optimized"
    return f"{origin}_{class_v2}"


GROUP_ORDER = ("promoted", "carried_holdout", "fresh_holdout", "carried_optimized",
               "fresh_optimized", "carried_named_weaker", "fresh_named_weaker")


# --------------------------------------------------------------------- machinery


def cvd_report(colours: list[Colour], labels: list[str], threshold: float) -> dict:
    simulations = []
    for deficiency in ("protan", "deutan", "tritan"):
        for severity_index in range(11):
            for left_index in range(len(colours)):
                for right_index in range(left_index + 1, len(colours)):
                    distance = CM.distance(
                        CM.simulated_oklab(colours[left_index], deficiency, severity_index),
                        CM.simulated_oklab(colours[right_index], deficiency, severity_index),
                    )
                    simulations.append({
                        "deficiency": deficiency,
                        "severity": round(severity_index / 10.0, 1),
                        "probes": [labels[left_index], labels[right_index]],
                        "oklab_distance": rounded([distance])[0],
                        "passed": distance >= threshold,
                    })
    return {
        "hex": [colour.hex for colour in colours],
        "threshold": threshold,
        "simulation_count": len(simulations),
        "minimum": rounded([min(item["oklab_distance"] for item in simulations)])[0],
        "minimum_at": min(simulations, key=lambda item: item["oklab_distance"]),
        "failures": [item for item in simulations if not item["passed"]],
        "passed": all(item["passed"] for item in simulations),
    }


def audit_arm(capture: dict, adjacency: dict, thresholds: dict, surfaces: dict, carried_ids: set) -> dict:
    minimum_support = thresholds["instrument"]["text_probe_minimum_pixel_support"]
    resolved = {probe_id: probe_colours(probe, minimum_support)
                for probe_id, probe in capture["probes"].items()}

    def text_colours(probe_id: str):
        probe = resolved[probe_id]
        if not probe["resolved"] or "foreground" not in probe:
            return None
        return Colour(probe["foreground"]["rgb"]), Colour(probe["background"]["rgb"]), probe

    findings = []
    unresolved = []
    for pair in adjacency["pairs"]:
        threshold = dotted(thresholds, pair["threshold_key"])
        if pair["type"] == "text":
            got = text_colours(pair["probe"])
            if got is None:
                unresolved.append({"pair": pair["id"], "probe": pair["probe"],
                                   "reason": resolved[pair["probe"]].get("reason")})
                continue
            first, second, probe = got
            sources = {"foreground": probe["foreground"], "background": probe["background"]}
        elif pair["type"] == "text_pair":
            left, right = text_colours(pair["a_probe"]), text_colours(pair["b_probe"])
            if left is None or right is None:
                unresolved.append({"pair": pair["id"], "reason": "probe teks tidak terselesaikan"})
                continue
            first, second = left[0], right[0]
            sources = {"a_foreground": left[2]["foreground"], "b_foreground": right[2]["foreground"]}
        else:
            left, right = resolved[pair["a"]], resolved[pair["b"]]
            if not left["resolved"] or not right["resolved"]:
                unresolved.append({"pair": pair["id"], "reason": "probe tidak terselesaikan"})
                continue
            first, second = Colour(left["background"]["rgb"]), Colour(right["background"]["rgb"])
            sources = {"a": left["background"], "b": right["background"]}

        class_v1 = classify(pair, surfaces["v1"])
        class_v2 = classify(pair, surfaces["v2"])
        origin = "carried" if pair["id"] in carried_ids else "fresh"
        value = measure_value(pair["measure"], first, second)
        floor = quantization_floor(pair["measure"], first, second)
        margin = value - threshold
        findings.append({
            "id": pair["id"],
            "roles": pair["roles"],
            "measure": pair["measure"],
            "requirement": pair["requirement"],
            "class_under_v1": class_v1,
            "class_under_v2": class_v2,
            "origin": origin,
            "group": group_for(class_v1, class_v2, origin),
            "threshold_key": pair["threshold_key"],
            "threshold": threshold,
            "value": rounded([value])[0],
            "margin": rounded([margin])[0],
            "quantization_floor": rounded([floor])[0],
            "margin_exceeds_quantization_floor": abs(margin) > floor,
            "passed": value >= threshold,
            "colours": sources,
            "note": pair.get("note"),
        })

    retired = []
    retired_spec = adjacency["retired_checks"]
    reference = dotted(thresholds, retired_spec["reference_threshold_key"])
    for check in retired_spec["checks"]:
        left, right = resolved[check["a"]], resolved[check["b"]]
        first, second = Colour(left["background"]["rgb"]), Colour(right["background"]["rgb"])
        distance = measure_value(check["measure"], first, second)
        old_measure = check["color02_measure"]
        old_threshold = dotted(thresholds, check["color02_threshold_key"])
        old_value = measure_value(old_measure, first, second)
        retired.append({
            "id": check["id"],
            "roles": check["roles"],
            "gate": False,
            "measure": check["measure"],
            "value": rounded([distance])[0],
            "reference_threshold_key": retired_spec["reference_threshold_key"],
            "reference_threshold": reference,
            "meets_reference": distance >= reference,
            "color02_measure": old_measure,
            "color02_threshold_key": check["color02_threshold_key"],
            "color02_threshold": old_threshold,
            "color02_value": rounded([old_value])[0],
            "color02_would_pass": old_value >= old_threshold,
            "quantization_floor": rounded([quantization_floor(check["measure"], first, second)])[0],
            "why_retired": check["why_retired"],
            "hex": [first.hex, second.hex],
        })

    derived = adjacency["derived_checks"]

    depth_probes = derived["depth_ladder"]["probes_light_to_dark"]
    depth_colours = [Colour(resolved[probe]["background"]["rgb"]) for probe in depth_probes]
    depth_lightness = [colour.oklab[0] for colour in depth_colours]
    depth_gaps = [earlier - later for earlier, later in zip(depth_lightness, depth_lightness[1:])]
    depth_threshold = dotted(thresholds, derived["depth_ladder"]["threshold_key"])
    depth = {
        "order": derived["depth_ladder"]["roles"],
        "hex": [colour.hex for colour in depth_colours],
        "lightness": rounded(depth_lightness),
        "gaps": rounded(depth_gaps),
        "threshold_key": derived["depth_ladder"]["threshold_key"],
        "threshold": depth_threshold,
        "monotone": all(gap > 0 for gap in depth_gaps),
        "minimum_gap": rounded([min(depth_gaps)])[0],
        "passed": all(gap >= depth_threshold for gap in depth_gaps),
    }

    state_probes = derived["state_ladder"]["probes"]
    state_colours = [Colour(resolved[probe]["background"]["rgb"]) for probe in state_probes]
    state_lightness = [colour.oklab[0] for colour in state_colours]
    state_steps = [abs(earlier - later) for earlier, later in zip(state_lightness, state_lightness[1:])]
    state_threshold = dotted(thresholds, derived["state_ladder"]["threshold_key"])
    monotone = all(later < earlier for earlier, later in zip(state_lightness, state_lightness[1:]))
    ratio = max(state_steps) / min(state_steps) if min(state_steps) > 0 else None
    state = {
        "order": derived["state_ladder"]["roles"],
        "hex": [colour.hex for colour in state_colours],
        "lightness": rounded(state_lightness),
        "steps": rounded(state_steps),
        "evenness_ratio": rounded([ratio])[0] if ratio is not None else "tak terdefinisi (langkah nol)",
        "threshold_key": derived["state_ladder"]["threshold_key"],
        "threshold": state_threshold,
        "monotone": monotone,
        "passed": bool(monotone and ratio is not None and ratio <= state_threshold),
    }

    series_probes = derived["series_cvd"]["probes"]
    series_colours = [Colour(resolved[probe]["background"]["rgb"]) for probe in series_probes]
    series_cvd = cvd_report(series_colours, series_probes,
                            dotted(thresholds, derived["series_cvd"]["threshold_key"]))
    series_cvd["threshold_key"] = derived["series_cvd"]["threshold_key"]

    solid_probes = derived["status_solid_cvd"]["probes"]
    solid_colours = [Colour(resolved[probe]["background"]["rgb"]) for probe in solid_probes]
    solid_cvd = cvd_report(solid_colours, solid_probes,
                           dotted(thresholds, derived["status_solid_cvd"]["threshold_key"]))
    solid_cvd["threshold_key"] = derived["status_solid_cvd"]["threshold_key"]
    solid_cvd["gate"] = False
    solid_cvd["note"] = derived["status_solid_cvd"]["note"]

    neutral_maximum = dotted(thresholds, adjacency["diagnostics"]["area_share"]["neutral_threshold_key"])
    total = capture["image"]["width"] * capture["image"]["height"]
    neutral_pixels = 0
    top = []
    for red, green, blue, count in capture["full_histogram"]:
        colour = Colour((red, green, blue))
        if colour.oklch[1] <= neutral_maximum:
            neutral_pixels += count
        if len(top) < 12:
            top.append({"hex": colour.hex, "pixels": count, "share": rounded([count / total])[0],
                        "chroma": rounded([colour.oklch[1]])[0]})
    area_share = {
        "gate": False,
        "note": adjacency["diagnostics"]["area_share"]["note"],
        "neutral_chroma_threshold": neutral_maximum,
        "total_pixels": total,
        "distinct_colours_in_capture": len(capture["full_histogram"]),
        "neutral_share": rounded([neutral_pixels / total])[0],
        "chromatic_share": rounded([(total - neutral_pixels) / total])[0],
        "largest_colours": top,
        "truncation": "tidak ada — histogram penuh dihitung, hanya daftar 12 terbesar yang dicetak",
    }

    binding = [item for item in findings if item["requirement"] == "binding"]
    by_group = {}
    for name in GROUP_ORDER:
        members = [item for item in binding if item["group"] == name]
        by_group[name] = {
            "total": len(members),
            "failures": len([item for item in members if not item["passed"]]),
            "failed_ids": [item["id"] for item in members if not item["passed"]],
        }
    unexpected = sorted({item["group"] for item in binding} - set(GROUP_ORDER))
    holdout_total = by_group["carried_holdout"]["total"] + by_group["fresh_holdout"]["total"]
    holdout_failures = by_group["carried_holdout"]["failures"] + by_group["fresh_holdout"]["failures"]

    return {
        "arm": capture["arm"],
        "replicate": capture["replicate"],
        "unresolved_probes": unresolved,
        "pairs": findings,
        "retired_checks": retired,
        "summary": {
            "binding_total": len(binding),
            "binding_failures": len([item for item in binding if not item["passed"]]),
            "by_group": by_group,
            "groups_not_in_declared_order": unexpected,
            "all_holdout": {"total": holdout_total, "failures": holdout_failures},
            "informational_failures": [item["id"] for item in findings
                                       if item["requirement"] == "informational" and not item["passed"]],
        },
        "depth_ladder": depth,
        "state_ladder": state,
        "series_cvd": series_cvd,
        "status_solid_cvd_diagnostic": solid_cvd,
        "area_share_diagnostic": area_share,
    }


def replicate_floor(captures: list[dict]) -> dict:
    by_arm: dict[str, list[dict]] = {}
    for capture in captures:
        by_arm.setdefault(capture["arm"], []).append(capture)
    report = {}
    for arm, group in by_arm.items():
        group.sort(key=lambda item: item["replicate"])
        first, second = group[0], group[1]
        worst = 0
        moved = []
        for probe_id, probe in first["probes"].items():
            other = second["probes"][probe_id]
            left = probe["histogram"][0][:3] if probe["histogram"] else None
            right = other["histogram"][0][:3] if other["histogram"] else None
            if left is None or right is None:
                continue
            delta = max(abs(left[index] - right[index]) for index in range(3))
            if delta:
                moved.append({"probe": probe_id, "delta_per_channel": delta})
            worst = max(worst, delta)
        report[arm] = {
            "screenshots_byte_identical": first["screenshot_sha256"] == second["screenshot_sha256"],
            "max_probe_channel_delta": worst,
            "probes_that_moved": moved,
        }
    return report


def main() -> int:
    samples = read_json(HERE / "samples.json")
    thresholds = read_json(HERE / "thresholds.json")
    adjacency = read_json(HERE / "adjacency-spec.json")
    role_v1 = read_json(HERE / "role-spec-v1-resolved.json")
    role_v2 = read_json(HERE / "role-spec-v2-resolved.json")
    system = read_json(HERE / "system.json")
    color02_graph = read_json(COLOR02 / "adjacency-spec.json")

    leaks = {}
    for generator in GENERATORS:
        source = generator.read_text(encoding="utf-8")
        found = [needle for needle in FORBIDDEN_IN_GENERATOR if needle in source]
        if found:
            leaks[str(generator)] = found
    if leaks:
        raise AssertionError(f"generator menyebut berkas audit {leaks}; belahan optimized/holdout batal")

    carried_ids = {pair["id"] for pair in color02_graph["pairs"]}
    surfaces = {"v1": target_surface(role_v1), "v2": target_surface(role_v2)}

    floors = replicate_floor(samples["captures"])
    arms = {}
    for capture in samples["captures"]:
        if capture["replicate"] != 1:
            continue
        arms[capture["arm"]] = audit_arm(capture, adjacency, thresholds, surfaces, carried_ids)

    receipt = {
        "schema_version": 1,
        "command": COMMAND,
        "runtime": {"python": platform.python_version(), "implementation": platform.python_implementation()},
        "inputs_sha256": {
            "samples_json": sha256(HERE / "samples.json"),
            "thresholds_json": sha256(HERE / "thresholds.json"),
            "adjacency_spec_json": sha256(HERE / "adjacency-spec.json"),
            "role_spec_v1_resolved_json": sha256(HERE / "role-spec-v1-resolved.json"),
            "role_spec_v2_resolved_json": sha256(HERE / "role-spec-v2-resolved.json"),
            "system_json": sha256(HERE / "system.json"),
            "analyzer_py": sha256(Path(__file__).resolve()),
            "build_system_py": sha256(HERE / "build-system.py"),
            "color02_build_system_py": sha256(COLOR02 / "build-system.py"),
            "color02_adjacency_spec_json": sha256(COLOR02 / "adjacency-spec.json"),
            "color01_search_palette_py": sha256(COLOR01 / "search-palette.py"),
        },
        "holdout_integrity": {
            "generator_sources_scanned": [str(path.relative_to(HERE.parent.parent)) for path in GENERATORS],
            "forbidden_strings": list(FORBIDDEN_IN_GENERATOR),
            "found": leaks,
            "passed": not leaks,
            "note": "gerbang murah agar belahan optimized/holdout tidak diam-diam bocor; COLOR-02 ikut dipindai karena COLOR-03 mengimpornya",
        },
        "classification": {
            "axes": ["class_under_v1", "class_under_v2", "origin"],
            "origin_source": "id pasangan yang ada di experiments/COLOR-02/adjacency-spec.json dihitung carried",
            "carried_ids_count": len(carried_ids),
            "evidence_status": {
                "promoted": "BUKAN BUKTI — pasangan ini dipindahkan ke daftar sasaran generator; kelulusannya tautologis menurut konstruksi",
                "carried_holdout": "bukti (warisan COLOR-02)",
                "fresh_holdout": "VONIS UTAMA COLOR-03",
                "carried_optimized": "bukan bukti generalisasi; ia mengukur kepatuhan pada daftar sendiri",
                "fresh_optimized": "sama",
            },
        },
        "noise_floors": {
            "capture": floors,
            "quantization": {
                "step_per_channel": thresholds["instrument"]["quantization_step_per_channel"],
                "reported_per_pair": "kunci quantization_floor pada tiap pasangan: |delta ukuran| terburuk atas perturbasi +/-1 byte pada KEDUA warna (27x27 kombinasi)",
            },
            "colour_maths": "deterministik; nol sampling, nol noise",
            "declared_resolution": "selisih <= 1 pasangan antar lengan TIDAK dibaca sebagai selisih (protocol.md)",
        },
        "statistics_note": "Angka utama adalah SENSUS atas himpunan pasangan yang dideklarasikan, bukan sampel. Tidak ada distribusi sampling, jadi selang kepercayaan sampling tidak berlaku dan sengaja tidak dilaporkan.",
        "measurement_basis": "seluruh angka dihitung dari piksel hasil compositing yang benar-benar dicat, bukan dari nilai token",
        "arms": arms,
        "generator_arm_tokens": system["arms"],
        "claims": {
            "taste_status": "BELUM TERUJI — audit ini mengukur kebenaran adjacency, bukan mutu",
            "composition": "TANPA GERBANG — komposisi specimen dinilai mata manusia, dan itu dinyatakan, bukan tersirat",
            "selector_use": "dilarang dipakai memilih best-of-n (ATURAN-HARNESS.md 3.6)",
        },
    }
    (HERE / "audit-receipt.json").write_text(f"{json.dumps(receipt, indent=2, ensure_ascii=False)}\n", encoding="utf-8")

    print("lantai tangkapan: " + json.dumps({arm: value["max_probe_channel_delta"] for arm, value in floors.items()}))
    for arm in ("a0", "a1", "b", "c"):
        summary = arms[arm]["summary"]
        groups = summary["by_group"]
        print(
            f"arm {arm}: binding {summary['binding_failures']}/{summary['binding_total']} gagal · "
            f"HOLDOUT segar {groups['fresh_holdout']['failures']}/{groups['fresh_holdout']['total']} · "
            f"holdout warisan {groups['carried_holdout']['failures']}/{groups['carried_holdout']['total']} · "
            f"promoted {groups['promoted']['failures']}/{groups['promoted']['total']} · "
            f"optimized {groups['carried_optimized']['failures'] + groups['fresh_optimized']['failures']}"
            f"/{groups['carried_optimized']['total'] + groups['fresh_optimized']['total']} · "
            f"tak terselesaikan {len(arms[arm]['unresolved_probes'])}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
