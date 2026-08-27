#!/usr/bin/env python3
"""Turn sampled composited pixels into contrast / CVD / area-share numbers.

Reads samples.json (from audit-adjacency.js), the audit graph, the thresholds,
and role-spec.json — the last one ONLY to classify each audited pair as
optimised, named-weaker, or holdout. The classification is computed, never
hand-labelled.

Colour maths is imported from COLOR-01 so both experiments share one
implementation.
"""

from __future__ import annotations

import hashlib
import importlib.util
import itertools
import json
import math
import platform
import sys
from pathlib import Path

COMMAND = "python3 experiments/COLOR-02/analyze-audit.py"
HERE = Path(__file__).resolve().parent
COLOR01 = HERE.parent / "COLOR-01"
ROUND_TO = 12
GENERATOR = HERE / "build-system.py"
FORBIDDEN_IN_GENERATOR = ("adjacency-spec", "samples.json", "audit-receipt")


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def load_color01_maths():
    sys.dont_write_bytecode = True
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
    mode_rgb = histogram[0][:3]
    mode = Colour(mode_rgb)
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

    supported = [entry for entry in histogram if entry[3] >= minimum_support]
    best = None
    for entry in supported:
        candidate = Colour(entry[:3])
        separation = abs(candidate.luminance - mode.luminance)
        if best is None or separation > best[0]:
            best = (separation, candidate, entry[3])
    if best is None or best[0] == 0.0:
        result["resolved"] = False
        result["reason"] = (
            f"tidak ada warna teks dengan dukungan >= {minimum_support} piksel yang berbeda dari modus"
        )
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


def classify(pair: dict, role_spec: dict) -> dict:
    roles = frozenset(pair["roles"])
    measure = pair["measure"]

    exact = []
    for entry in role_spec["roles"]:
        target = entry.get("target")
        if target is None:
            continue
        exact.append((frozenset((entry["role"], target["against"])), target["kind"]))
    series = role_spec["series_separation"]["members"]
    for left, right in itertools.combinations(series, 2):
        exact.append((frozenset((left, right)), "oklab_distance"))

    if (roles, measure) in exact:
        return {"class": "optimized_target", "why": "pasangan dan ukuran ini persis sasaran yang dicari generator"}

    named = {frozenset(pair) for pair in role_spec["required_distinct_pairs"]}
    named |= {pair_roles for pair_roles, _ in exact}
    for block, key in (("depth_ladder", "order_light_to_dark"), ("state_ladder", "order")):
        order = role_spec[block][key]
        named |= {frozenset(pair) for pair in itertools.combinations(order, 2)}

    if roles in named:
        return {"class": "named_weaker", "why": "pasangan perannya disebut role-spec.json, tetapi di bawah ukuran lain"}
    return {"class": "holdout", "why": "pasangan perannya tidak muncul di role-spec.json"}


# --------------------------------------------------------------------- main audit


def audit_arm(capture: dict, adjacency: dict, thresholds: dict, role_spec: dict) -> dict:
    minimum_support = thresholds["instrument"]["text_probe_minimum_pixel_support"]
    resolved = {
        probe_id: probe_colours(probe, minimum_support)
        for probe_id, probe in capture["probes"].items()
    }

    findings = []
    unresolved = []
    for pair in adjacency["pairs"]:
        threshold = dotted(thresholds, pair["threshold_key"])
        classification = classify(pair, role_spec)
        if pair["type"] == "text":
            probe = resolved[pair["probe"]]
            if not probe["resolved"] or "foreground" not in probe:
                unresolved.append({"pair": pair["id"], "probe": pair["probe"], "reason": probe.get("reason")})
                continue
            first = Colour(probe["foreground"]["rgb"])
            second = Colour(probe["background"]["rgb"])
            sources = {"foreground": probe["foreground"], "background": probe["background"]}
        else:
            left, right = resolved[pair["a"]], resolved[pair["b"]]
            if not left["resolved"] or not right["resolved"]:
                unresolved.append({"pair": pair["id"], "reason": "probe tidak terselesaikan"})
                continue
            first = Colour(left["background"]["rgb"])
            second = Colour(right["background"]["rgb"])
            sources = {"a": left["background"], "b": right["background"]}

        value = measure_value(pair["measure"], first, second)
        floor = quantization_floor(pair["measure"], first, second)
        margin = value - threshold
        findings.append({
            "id": pair["id"],
            "roles": pair["roles"],
            "measure": pair["measure"],
            "requirement": pair["requirement"],
            "classification": classification["class"],
            "classification_why": classification["why"],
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
        "post_hoc_descriptive": {
            "note": "diukur SETELAH melihat hasil pertama; deskriptif, bukan gerbang dan bukan prediksi terpraregistrasi",
            "chroma": rounded([colour.oklch[1] for colour in state_colours]),
            "hue": rounded([colour.oklch[2] for colour in state_colours]),
            "chroma_range": rounded([max(c.oklch[1] for c in state_colours) - min(c.oklch[1] for c in state_colours)])[0],
            "hue_range_degrees": rounded([
                max(CM.circular_hue_distance(left.oklch[2], right.oklch[2])
                    for left in state_colours for right in state_colours)
            ])[0],
        },
    }

    series_probes = derived["series_cvd"]["probes"]
    series_colours = [Colour(resolved[probe]["background"]["rgb"]) for probe in series_probes]
    cvd_threshold = dotted(thresholds, derived["series_cvd"]["threshold_key"])
    simulations = []
    for deficiency in ("protan", "deutan", "tritan"):
        for severity_index in range(11):
            for left_index, left in enumerate(series_colours):
                for right_index in range(left_index + 1, len(series_colours)):
                    right = series_colours[right_index]
                    distance = CM.distance(
                        CM.simulated_oklab(left, deficiency, severity_index),
                        CM.simulated_oklab(right, deficiency, severity_index),
                    )
                    simulations.append({
                        "deficiency": deficiency,
                        "severity": round(severity_index / 10.0, 1),
                        "probes": [series_probes[left_index], series_probes[right_index]],
                        "oklab_distance": rounded([distance])[0],
                        "passed": distance >= cvd_threshold,
                    })
    series_cvd = {
        "hex": [colour.hex for colour in series_colours],
        "threshold_key": derived["series_cvd"]["threshold_key"],
        "threshold": cvd_threshold,
        "simulation_count": len(simulations),
        "minimum": rounded([min(item["oklab_distance"] for item in simulations)])[0],
        "minimum_at": min(simulations, key=lambda item: item["oklab_distance"]),
        "failures": [item for item in simulations if not item["passed"]],
        "passed": all(item["passed"] for item in simulations),
    }

    neutral_maximum = dotted(thresholds, adjacency["diagnostics"]["area_share"]["neutral_threshold_key"])
    total = capture["image"]["width"] * capture["image"]["height"]
    neutral_pixels = 0
    counted = 0
    top = []
    for red, green, blue, count in capture["full_histogram"]:
        colour = Colour((red, green, blue))
        counted += count
        if colour.oklch[1] <= neutral_maximum:
            neutral_pixels += count
        if len(top) < 12:
            top.append({"hex": colour.hex, "pixels": count, "share": rounded([count / total])[0],
                        "chroma": rounded([colour.oklch[1]])[0]})
    area_share = {
        "gate": False,
        "note": adjacency["diagnostics"]["area_share"]["note"],
        "neutral_chroma_threshold_key": adjacency["diagnostics"]["area_share"]["neutral_threshold_key"],
        "neutral_chroma_threshold": neutral_maximum,
        "total_pixels": total,
        "pixels_counted": counted,
        "distinct_colours_in_capture": len(capture["full_histogram"]),
        "neutral_share": rounded([neutral_pixels / total])[0],
        "chromatic_share": rounded([(total - neutral_pixels) / total])[0],
        "largest_colours": top,
        "truncation": "tidak ada — histogram penuh dihitung, hanya daftar 12 terbesar yang dicetak",
    }

    binding = [item for item in findings if item["requirement"] == "binding"]
    return {
        "arm": capture["arm"],
        "replicate": capture["replicate"],
        "unresolved_probes": unresolved,
        "pairs": findings,
        "summary": {
            "binding_total": len(binding),
            "binding_failures": len([item for item in binding if not item["passed"]]),
            "by_classification": {
                name: {
                    "total": len([item for item in binding if item["classification"] == name]),
                    "failures": len([item for item in binding if item["classification"] == name and not item["passed"]]),
                    "failed_ids": [item["id"] for item in binding if item["classification"] == name and not item["passed"]],
                }
                for name in ("optimized_target", "named_weaker", "holdout")
            },
            "informational_failures": [
                item["id"] for item in findings if item["requirement"] == "informational" and not item["passed"]
            ],
        },
        "depth_ladder": depth,
        "state_ladder": state,
        "series_cvd": series_cvd,
        "area_share_diagnostic": area_share,
    }


def replicate_floor(captures: list[dict]) -> dict:
    """Capture floor: how much a probe's sampled colour moves between two identical renders."""
    by_arm: dict[str, list[dict]] = {}
    for capture in captures:
        by_arm.setdefault(capture["arm"], []).append(capture)
    report = {}
    for arm, group in by_arm.items():
        group.sort(key=lambda item: item["replicate"])
        first, second = group[0], group[1]
        identical_png = first["screenshot_sha256"] == second["screenshot_sha256"]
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
            "screenshots_byte_identical": identical_png,
            "max_probe_channel_delta": worst,
            "probes_that_moved": moved,
        }
    return report


def main() -> int:
    samples = read_json(HERE / "samples.json")
    thresholds = read_json(HERE / "thresholds.json")
    adjacency = read_json(HERE / "adjacency-spec.json")
    role_spec = read_json(HERE / "role-spec.json")
    system = read_json(HERE / "system.json")

    generator_source = GENERATOR.read_text(encoding="utf-8")
    leaks = [needle for needle in FORBIDDEN_IN_GENERATOR if needle in generator_source]
    if leaks:
        raise AssertionError(
            f"build-system.py menyebut berkas audit {leaks}; belahan optimized/holdout batal dan hasilnya tidak sah"
        )

    floors = replicate_floor(samples["captures"])
    arms = {}
    for capture in samples["captures"]:
        if capture["replicate"] != 1:
            continue
        arms[capture["arm"]] = audit_arm(capture, adjacency, thresholds, role_spec)

    receipt = {
        "schema_version": 1,
        "command": COMMAND,
        "runtime": {"python": platform.python_version(), "implementation": platform.python_implementation()},
        "inputs_sha256": {
            "samples_json": sha256(HERE / "samples.json"),
            "thresholds_json": sha256(HERE / "thresholds.json"),
            "adjacency_spec_json": sha256(HERE / "adjacency-spec.json"),
            "role_spec_json": sha256(HERE / "role-spec.json"),
            "system_json": sha256(HERE / "system.json"),
            "analyzer_py": sha256(Path(__file__)),
            "build_system_py": sha256(GENERATOR),
            "color01_search_palette_py": sha256(COLOR01 / "search-palette.py"),
        },
        "holdout_integrity": {
            "generator_source_scanned": "experiments/COLOR-02/build-system.py",
            "forbidden_strings": list(FORBIDDEN_IN_GENERATOR),
            "found": leaks,
            "passed": not leaks,
            "note": "gerbang murah agar belahan optimized/holdout tidak diam-diam bocor",
        },
        "noise_floors": {
            "capture": floors,
            "quantization": {
                "step_per_channel": thresholds["instrument"]["quantization_step_per_channel"],
                "reported_per_pair": "kunci quantization_floor pada tiap pasangan: |delta ukuran| terburuk atas perturbasi +/-1 byte pada KEDUA warna (27x27 kombinasi)",
            },
            "colour_maths": "deterministik; nol sampling, nol noise",
        },
        "measurement_basis": "seluruh angka dihitung dari piksel hasil compositing yang benar-benar dicat, bukan dari nilai token",
        "arms": arms,
        "generator_arm_reports": {arm: system["arms"][arm] for arm in system["arms"]},
        "claims": {
            "taste_status": "BELUM TERUJI — audit ini mengukur kebenaran adjacency, bukan mutu",
            "composition": "TANPA GERBANG — komposisi specimen dinilai mata manusia, dan itu dinyatakan, bukan tersirat",
            "selector_use": "dilarang dipakai memilih best-of-n (ATURAN-HARNESS.md 3.6)",
        },
    }
    (HERE / "audit-receipt.json").write_text(f"{json.dumps(receipt, indent=2, ensure_ascii=False)}\n", encoding="utf-8")

    print(f"lantai tangkapan: {json.dumps({arm: value['max_probe_channel_delta'] for arm, value in floors.items()})}")
    for arm in ("a0", "a1", "b"):
        summary = arms[arm]["summary"]
        holdout = summary["by_classification"]["holdout"]
        optimized = summary["by_classification"]["optimized_target"]
        weaker = summary["by_classification"]["named_weaker"]
        print(
            f"arm {arm}: binding {summary['binding_failures']}/{summary['binding_total']} gagal · "
            f"holdout {holdout['failures']}/{holdout['total']} · "
            f"optimized {optimized['failures']}/{optimized['total']} · "
            f"named-weaker {weaker['failures']}/{weaker['total']} · "
            f"probe tak terselesaikan {len(arms[arm]['unresolved_probes'])}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
