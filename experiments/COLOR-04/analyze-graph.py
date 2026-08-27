#!/usr/bin/env python3
"""Tiga keluaran COLOR-04 dari graph adjacency yang diturunkan dari DOM.

K1  celah cakupan   — berapa adjacency yang benar-benar ada, berapa yang graph
                      audit tulisan tangan COLOR-03 lihat, berapa yang berkas
                      aturan sasar
K2  audit penuh     — kebijakan jenis->ambang diterapkan ke SELURUH graph pada
                      keempat lengan COLOR-03 yang sudah ada
K3  kelayakan       — untuk tiap peran, adakah SATU warna di seluruh sRGB yang
                      memenuhi seluruh tetangga nyatanya. Ini bukti, bukan
                      pencarian: bila himpunannya kosong, tidak ada solver, ramp,
                      atau keluarga yang menolong, dan yang kurang adalah peran.

Graph turunan tidak pernah dibaca generator mana pun, jadi bagi keempat lengan
seluruh graph adalah holdout kecuali di pasangan yang kebetulan berimpit dengan
sasaran mereka sendiri — dan keberimpitan itu DIHITUNG di sini, bukan diasumsikan.

Matematika warna diimpor dari COLOR-01 supaya empat eksperimen memakai satu
implementasi.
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

COMMAND = "python3 experiments/COLOR-04/analyze-graph.py"
HERE = Path(__file__).resolve().parent
COLOR01 = HERE.parent / "COLOR-01"
COLOR03 = HERE.parent / "COLOR-03"
ROUND_TO = 12
ARMS = ("a0", "a1", "b", "c")


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_color01_maths():
    path = COLOR01 / "search-palette.py"
    spec = importlib.util.spec_from_file_location("color01_maths", path)
    module = importlib.util.module_from_spec(spec)
    sys.modules["color01_maths"] = module
    spec.loader.exec_module(module)
    return module


CM = load_color01_maths()


class Colour:
    __slots__ = ("rgb", "linear", "oklab", "luminance")

    def __init__(self, rgb):
        self.rgb = tuple(int(channel) for channel in rgb)
        self.linear = tuple(CM.srgb_to_linear(channel / 255.0) for channel in self.rgb)
        self.oklab = CM.linear_srgb_to_oklab(self.linear)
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


def parse_css_colour(text: str):
    text = text.strip()
    if text.startswith("#"):
        return (int(text[1:3], 16), int(text[3:5], 16), int(text[5:7], 16))
    if text.startswith("rgb"):
        inside = text[text.index("(") + 1:text.index(")")]
        parts = [piece.strip() for piece in inside.replace("/", ",").split(",")]
        if len(parts) > 3 and float(parts[3]) < 1.0:
            # Token beralpha tidak punya warna tercat sendiri: yang tercat adalah
            # hasil compositing-nya. Pasangan yang bersandar padanya masuk ke
            # `unresolved` dan tidak dihitung di angka mana pun — persis aturan
            # yang sudah dikunci di pair-policy.json -> excluded_by_construction.
            return None
        return tuple(int(round(float(piece))) for piece in parts[:3])
    raise AssertionError(f"warna CSS tidak dikenali: {text}")


def measure_value(kind: str, first: Colour, second: Colour) -> float:
    if kind == "contrast":
        return CM.contrast_ratio(first, second)
    if kind == "lightness_separation":
        return abs(first.oklab[0] - second.oklab[0])
    raise AssertionError(f"ukuran tidak dikenali {kind}")


def neighbours(colour: Colour):
    for delta in itertools.product((-1, 0, 1), repeat=3):
        yield Colour(tuple(min(255, max(0, colour.rgb[index] + delta[index])) for index in range(3)))


def quantization_floor(kind: str, first: Colour, second: Colour) -> float:
    nominal = measure_value(kind, first, second)
    worst = 0.0
    for left in neighbours(first):
        for right in neighbours(second):
            worst = max(worst, abs(measure_value(kind, left, right) - nominal))
    return worst


# ------------------------------------------------------------ colour resolution


def mode_of(histogram):
    return histogram[0][:3] if histogram else None


def farthest_rgb(histogram, support):
    if not histogram:
        return None
    base = histogram[0][:3]
    best = None
    for entry in histogram:
        if entry[3] < support:
            continue
        rgb = entry[:3]
        separation = sum((rgb[index] - base[index]) ** 2 for index in range(3))
        if best is None or separation > best[0]:
            best = (separation, rgb)
    return best[1] if best and best[0] > 0 else None


def resolve(read: dict, arm_data: dict, support: int):
    if read["type"] == "token":
        rgb = parse_css_colour(arm_data["tokens"][read["role"]])
        return Colour(rgb) if rgb is not None else None
    histogram = arm_data["histograms"].get(read["rect"])
    rgb = mode_of(histogram) if read["how"] == "mode" else farthest_rgb(histogram, support)
    if rgb is None:
        return None
    return Colour(rgb)


# ------------------------------------------------------------------- policy


def binding_and_threshold(pair: dict, policy: dict, thresholds: dict):
    """Apakah pasangan ini mengikat, dan pada ambang mana. Dihitung dari jenis + DOM."""
    kind = policy["kinds"][pair["kind"]]
    rule = kind["binding"]
    if rule is False:
        return False, kind["measure"], dotted(thresholds, kind["reference_threshold_key"]), "diagnostic"
    if rule == "only_on_control":
        on_control = any(site.get("control") for site in pair["sites"])
        if not on_control:
            return False, kind["measure"], dotted(thresholds, kind["threshold_key"]), "bukan kontrol"
        return True, kind["measure"], dotted(thresholds, kind["threshold_key"]), kind["threshold_key"]
    if pair["kind"] == "text":
        large = policy["large_text_rule"]
        every_site_large = all(
            (site.get("fontSize") or 0) >= large["minimum_px"]
            or ((site.get("fontSize") or 0) >= large["bold_minimum_px"]
                and (site.get("fontWeight") or 400) >= large["bold_minimum_weight"])
            for site in pair["sites"]
        )
        key = kind["large_threshold_key"] if every_site_large else kind["threshold_key"]
        return True, kind["measure"], dotted(thresholds, key), key
    return True, kind["measure"], dotted(thresholds, kind["threshold_key"]), kind["threshold_key"]


def target_surface(role_spec: dict):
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


def classify(roles, measure, surface):
    exact, named = surface
    if (roles, measure) in exact:
        return "optimized_target"
    if roles in named:
        return "named_weaker"
    return "holdout"


def normalise(label: str) -> str:
    """Label komposit dinormalkan di KEDUA sisi pencocokan.

    COLOR-04 menamainya `composite:<r>-<g>-<b>` sementara COLOR-03 menamainya
    `<sesuatu>-composite`; tanpa menormalkan keduanya, pasangan yang sebenarnya
    sama akan terhitung sebagai tidak tercakup.
    """
    if label.startswith("composite:") or label.endswith("-composite"):
        return "*composite*"
    return label


# ----------------------------------------------------------------- feasibility


def feasible_intervals(constraints: list[tuple[float, float]]):
    """Himpunan luminans yang memenuhi SELURUH tetangga, masing-masing pada ambangnya sendiri.

    Kontras WCAG hanya bergantung pada luminans relatif, jadi untuk satu tetangga
    berluminans Yn dengan ambang t himpunan yang memenuhi adalah gabungan dua
    interval:
        Y >= t*(Yn + 0,05) - 0,05     (lebih terang)
        Y <= (Yn + 0,05)/t - 0,05     (lebih gelap)

    Ambang BERBEDA antar tetangga — teks besar dituntut 3:1, teks normal 4,5:1 —
    sehingga batas bawah dan batas atas tidak lagi naik monoton bersama terhadap
    Yn, dan penyapuan satu titik potong tidak sah. Versi pertama fungsi ini
    memakai ambang paling ketat untuk seluruh himpunan; itu LEBIH KETAT daripada
    yang dituntut standar dan bisa melaporkan kemustahilan palsu. Karena jumlah
    tetangga kecil, seluruh 2^n pilihan cabang dienumerasi — eksak, bukan
    heuristik.
    """
    if not constraints:
        return [(0.0, 1.0)]
    if len(constraints) > 20:
        raise AssertionError("terlalu banyak tetangga untuk enumerasi cabang eksak")
    bounds = [(threshold * (value + 0.05) - 0.05, (value + 0.05) / threshold - 0.05)
              for value, threshold in constraints]
    intervals = []
    for mask in range(1 << len(bounds)):
        low, high = 0.0, 1.0
        for index, (lighter, darker) in enumerate(bounds):
            if mask >> index & 1:
                low = max(low, lighter)
            else:
                high = min(high, darker)
        low = max(low, 0.0)
        high = min(high, 1.0)
        if low <= high:
            intervals.append((low, high))
    merged = []
    for low, high in sorted(intervals):
        if merged and low <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], high))
        else:
            merged.append((low, high))
    return merged


def greedy_partition(constraints: list[tuple[float, float]]) -> int:
    """Batas ATAS untuk jumlah warna minimum yang dituntut peran ini.

    Greedy atas tetangga terurut luminans; kelompok non-kontigu mungkin lebih
    baik, jadi angka ini dilaporkan sebagai batas atas, bukan sebagai minimum.
    """
    ordered = sorted(constraints)
    groups = 0
    current: list[tuple[float, float]] = []
    for item in ordered:
        trial = current + [item]
        if feasible_intervals(trial):
            current = trial
        else:
            groups += 1
            current = [item]
    if current:
        groups += 1
    return groups


# ---------------------------------------------------------------------- main


def main() -> int:
    graph = read_json(HERE / "graph.json")
    policy = read_json(HERE / "pair-policy.json")
    thresholds = read_json(HERE / "thresholds.json")
    parent = read_json(COLOR03 / "thresholds.json")
    drifted = [key for key in thresholds["inherits"]["keys"]
               if dotted(thresholds, key) != dotted(parent, key)]
    if drifted:
        raise AssertionError(f"ambang COLOR-04 menyimpang dari COLOR-03 pada {drifted}")

    role_v1 = read_json(COLOR03 / "role-spec-v1-resolved.json")
    role_v2 = read_json(COLOR03 / "role-spec-v2-resolved.json")
    hand_graph = read_json(COLOR03 / "adjacency-spec.json")
    system03 = read_json(COLOR03 / "system.json")
    surfaces = {"v1": target_surface(role_v1), "v2": target_surface(role_v2)}
    support = thresholds["instrument"]["text_probe_minimum_pixel_support"]

    # ---------------------------------------------------------------- K2 audit
    findings = []
    unresolved = []
    for pair in graph["pairs"]:
        binding, measure, threshold, threshold_note = binding_and_threshold(pair, policy, thresholds)
        roles = frozenset((pair["a"], pair["b"]))
        record = {
            "key": pair["key"],
            "kind": pair["kind"],
            "variant": pair["variant"],
            "a": pair["a"],
            "b": pair["b"],
            "site_count": pair["site_count"],
            "binding": binding,
            "measure": measure,
            "threshold": threshold,
            "threshold_note": threshold_note,
            "class_under_v1": classify(roles, measure, surfaces["v1"]),
            "class_under_v2": classify(roles, measure, surfaces["v2"]),
            "arms": {},
        }
        broken = False
        for arm in ARMS:
            first = resolve(pair["read_a"], graph["arms"][arm], support)
            second = resolve(pair["read_b"], graph["arms"][arm], support)
            if first is None or second is None:
                unresolved.append({
                    "pair": pair["key"],
                    "kind": pair["kind"],
                    "arm": arm,
                    "reason": "salah satu sisi memakai token beralpha, jadi tidak punya warna tercat sendiri; "
                              "dikecualikan menurut pair-policy.json -> excluded_by_construction",
                })
                broken = True
                break
            value = measure_value(measure, first, second)
            floor = quantization_floor(measure, first, second)
            record["arms"][arm] = {
                "a_hex": first.hex,
                "b_hex": second.hex,
                "value": rounded([value])[0],
                "margin": rounded([value - threshold])[0],
                "quantization_floor": rounded([floor])[0],
                "margin_exceeds_quantization_floor": abs(value - threshold) > floor,
                "passed": value >= threshold,
            }
        if not broken:
            findings.append(record)

    binding_pairs = [item for item in findings if item["binding"]]
    summary = {}
    for arm in ARMS:
        failures = [item for item in binding_pairs if not item["arms"][arm]["passed"]]
        holdout = [item for item in binding_pairs if item["class_under_v2"] == "holdout"]
        holdout_failures = [item for item in holdout if not item["arms"][arm]["passed"]]
        summary[arm] = {
            "binding_total": len(binding_pairs),
            "binding_failures": len(failures),
            "failed_keys": [item["key"] for item in failures],
            "holdout_total": len(holdout),
            "holdout_failures": len(holdout_failures),
            "sites_covered_by_failures": sum(item["site_count"] for item in failures),
            "inside_quantization_floor": [item["key"] for item in binding_pairs
                                          if not item["arms"][arm]["margin_exceeds_quantization_floor"]],
        }

    # ------------------------------------------------------------- K1 coverage
    hand_binding = [pair for pair in hand_graph["pairs"] if pair["requirement"] == "binding"]
    hand_keys = {frozenset(normalise(role) for role in pair["roles"]) for pair in hand_binding}
    hand_all_keys = {frozenset(normalise(role) for role in pair["roles"])
                     for pair in hand_graph["pairs"]}
    for check in hand_graph["retired_checks"]["checks"]:
        hand_all_keys.add(frozenset(normalise(role) for role in check["roles"]))

    derived_seen = []
    for item in binding_pairs:
        key = frozenset((normalise(item["a"]), normalise(item["b"])))
        derived_seen.append({
            "key": item["key"],
            "a": item["a"],
            "b": item["b"],
            "in_hand_written_binding": key in hand_keys,
            "in_hand_written_at_all": key in hand_all_keys,
            "class_under_v2": item["class_under_v2"],
            "site_count": item["site_count"],
        })

    derived_keys_all = {frozenset((normalise(item["a"]), normalise(item["b"]))) for item in findings}
    hand_without_derived = []
    for pair in hand_binding:
        key = frozenset(normalise(role) for role in pair["roles"])
        if key not in derived_keys_all:
            hand_without_derived.append({"id": pair["id"], "roles": pair["roles"], "measure": pair["measure"]})
    hand_binding_not_binding_here = []
    derived_binding_keys = {frozenset((normalise(item["a"]), normalise(item["b"]))) for item in binding_pairs}
    for pair in hand_binding:
        key = frozenset(normalise(role) for role in pair["roles"])
        if key in derived_keys_all and key not in derived_binding_keys:
            hand_binding_not_binding_here.append({"id": pair["id"], "roles": pair["roles"], "measure": pair["measure"]})

    coverage = {
        "derived_pairs_total": len(findings),
        "derived_binding_total": len(binding_pairs),
        "derived_diagnostic_total": len(findings) - len(binding_pairs),
        "hand_written_binding_total": len(hand_binding),
        "derived_binding_missed_by_hand_written": [item for item in derived_seen if not item["in_hand_written_at_all"]],
        "derived_binding_seen_by_hand_written": len([item for item in derived_seen if item["in_hand_written_at_all"]]),
        "hand_written_binding_with_no_derived_counterpart": hand_without_derived,
        "hand_written_binding_that_policy_calls_diagnostic": hand_binding_not_binding_here,
        "derived_binding_by_class_under_v2": {
            name: len([item for item in binding_pairs if item["class_under_v2"] == name])
            for name in ("optimized_target", "named_weaker", "holdout")
        },
        "note": "pencocokan memakai himpunan nama peran; setiap label komposit dinormalkan ke *composite* di kedua sisi",
    }

    # ---------------------------------------------------------- K3 feasibility
    ramps = {family: [step["hex"] for step in steps] for family, steps in system03["ramps"].items()}
    family_of = {entry["role"]: entry["family"] for entry in role_v1["roles"]}
    family_of_v2 = {entry["role"]: entry["family"] for entry in role_v2["roles"]}

    feasibility = {}
    for arm in ARMS:
        per_role = {}
        marks = {}
        for item in binding_pairs:
            if item["measure"] != "contrast":
                continue
            marks.setdefault(item["a"], []).append(item)
        for role, items in sorted(marks.items()):
            thresholds_used = {item["threshold"] for item in items}
            backdrops = []
            for item in items:
                backdrops.append({
                    "against": item["b"],
                    "hex": item["arms"][arm]["b_hex"],
                    "luminance": rounded([Colour(parse_hex(item["arms"][arm]["b_hex"])).luminance])[0],
                    "threshold": item["threshold"],
                    "threshold_note": item["threshold_note"],
                })
            constraints = [(entry["luminance"], entry["threshold"]) for entry in backdrops]
            intervals = feasible_intervals(constraints)
            own_hex = items[0]["arms"][arm]["a_hex"]
            own_luminance = Colour(parse_hex(own_hex)).luminance
            in_feasible = any(low <= own_luminance <= high for low, high in intervals)
            family = family_of_v2.get(role) if arm == "c" else family_of.get(role)
            ramp_hits = []
            if family and family in ramps:
                for index, hexcode in enumerate(ramps[family], start=1):
                    lum = Colour(parse_hex(hexcode)).luminance
                    if any(low <= lum <= high for low, high in intervals):
                        ramp_hits.append({"step": index, "hex": hexcode})
            per_role[role] = {
                "neighbour_count": len(backdrops),
                "thresholds_seen": sorted(thresholds_used),
                "threshold_note": "tiap tetangga dipakai pada ambangnya SENDIRI; teks besar 3:1, teks normal 4,5:1, dihitung dari ukuran dan bobot di DOM",
                "backdrops": backdrops,
                "feasible_luminance_intervals": [[rounded([low])[0], rounded([high])[0]] for low, high in intervals],
                "feasible_set_empty": not intervals,
                "greedy_partition_upper_bound": greedy_partition(constraints),
                "own_hex": own_hex,
                "own_luminance": rounded([own_luminance])[0],
                "own_colour_inside_feasible_set": in_feasible,
                "family": family,
                "ramp_steps_inside_feasible_set": ramp_hits,
            }
        feasibility[arm] = {
            "roles": per_role,
            "roles_with_empty_feasible_set": sorted(role for role, value in per_role.items() if value["feasible_set_empty"]),
            "roles_needing_more_than_one_colour": {
                role: value["greedy_partition_upper_bound"]
                for role, value in per_role.items() if value["greedy_partition_upper_bound"] > 1
            },
        }

    receipt = {
        "schema_version": 1,
        "command": COMMAND,
        "runtime": {"python": platform.python_version(), "implementation": platform.python_implementation()},
        "inputs_sha256": {
            "graph_json": sha256(HERE / "graph.json"),
            "pair_policy_json": sha256(HERE / "pair-policy.json"),
            "thresholds_json": sha256(HERE / "thresholds.json"),
            "identity_spec_json": sha256(HERE / "identity-spec.json"),
            "deriver_js": sha256(HERE / "derive-graph.js"),
            "analyzer_py": sha256(Path(__file__).resolve()),
            "color03_specimen_html": sha256(COLOR03 / "specimen.html"),
            "color03_adjacency_spec_json": sha256(COLOR03 / "adjacency-spec.json"),
            "color03_system_json": sha256(COLOR03 / "system.json"),
            "color01_search_palette_py": sha256(COLOR01 / "search-palette.py"),
        },
        "specimen_untouched": {
            "file": "experiments/COLOR-03/specimen.html",
            "edited": False,
            "copied": False,
            "how": "palet ditimpa saat render lewat injeksi <style>; geometri identik menurut konstruksi",
        },
        "identity_arm": {key: graph["identity_arm"][key] for key in ("salt", "alias_free_verified", "role_count")},
        "derivation": {
            "elements_considered": graph["elements_considered"],
            "sites_total": graph["sites_total"],
            "unresolved_sites": graph["unresolved"],
            "foreground_cross_check": graph["foreground_cross_check"],
            "pixel_pairs_total": len(graph["pixel_derivation"]["pairs"]),
            "pixel_blend_boundary_skipped": graph["pixel_derivation"]["blend_boundary_pixels_skipped"],
        },
        "noise_floors": {
            "capture": graph["capture_floor"],
            "quantization": {
                "step_per_channel": thresholds["instrument"]["quantization_step_per_channel"],
                "reported_per_pair": "kunci quantization_floor pada tiap pasangan per lengan",
            },
            "colour_maths": "deterministik; nol sampling, nol noise",
            "declared_resolution": "selisih <= 1 pasangan antar lengan TIDAK dibaca sebagai selisih (COLOR-03 protocol.md, diwarisi)",
        },
        "statistics_note": "Angka utama adalah SENSUS atas graph yang diturunkan mekanis dari DOM, bukan sampel. Tidak ada distribusi sampling, jadi CI sampling tidak berlaku dan sengaja tidak dilaporkan.",
        "evidence_status": {
            "whole_graph_is_holdout": "graph turunan tidak pernah dibaca generator mana pun; role-spec-v1/v2 dikunci sebelum COLOR-04 ada",
            "coincidence_computed": "keberimpitan pasangan turunan dengan sasaran generator DIHITUNG (class_under_v1/v2), bukan diasumsikan",
        },
        "K1_coverage": coverage,
        "K2_audit": {"summary": summary, "pairs": findings, "unresolved": unresolved},
        "K3_feasibility": feasibility,
        "pixel_cross_check": graph["pixel_derivation"],
        "claims": {
            "taste_status": "BELUM TERUJI — ini mengukur kebenaran adjacency, bukan mutu",
            "completeness": "graph LENGKAP terhadap aturan penurunan yang dideklarasikan protocol.md, bukan lengkap secara mutlak; titik butanya dilaporkan",
            "selector_use": "dilarang dipakai memilih best-of-n (ATURAN-HARNESS.md 3.6)",
        },
    }
    (HERE / "graph-receipt.json").write_text(f"{json.dumps(receipt, indent=2, ensure_ascii=False)}\n", encoding="utf-8")

    print(f"K1 cakupan: {coverage['derived_binding_total']} pasangan mengikat diturunkan · "
          f"{len(coverage['derived_binding_missed_by_hand_written'])} tidak pernah dilihat graph tulisan tangan COLOR-03 · "
          f"{len(coverage['hand_written_binding_that_policy_calls_diagnostic'])} pasangan tulisan tangan yang kebijakan standar sebut diagnostic")
    print(f"    kelas graph turunan terhadap v2: {coverage['derived_binding_by_class_under_v2']}")
    print(f"lantai tangkapan: {json.dumps({arm: value['screenshots_byte_identical'] for arm, value in graph['capture_floor'].items()})}")
    for arm in ARMS:
        value = summary[arm]
        print(f"K2 arm {arm}: gagal {value['binding_failures']}/{value['binding_total']} mengikat · "
              f"holdout {value['holdout_failures']}/{value['holdout_total']} · "
              f"di dalam lantai {len(value['inside_quantization_floor'])}")
    for arm in ARMS:
        empty = feasibility[arm]["roles_with_empty_feasible_set"]
        more = feasibility[arm]["roles_needing_more_than_one_colour"]
        print(f"K3 arm {arm}: peran berhimpunan-layak KOSONG {empty or '-'} · butuh >1 warna {more or '-'}")
    return 0


def parse_hex(value: str):
    return (int(value[1:3], 16), int(value[3:5], 16), int(value[5:7], 16))


if __name__ == "__main__":
    raise SystemExit(main())
