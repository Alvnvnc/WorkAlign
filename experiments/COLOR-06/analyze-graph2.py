#!/usr/bin/env python3
"""Tiga keluaran COLOR-06 dari graph turunan DUA halaman.

L1  harga tiga aturan baru — berapa pasangan tiap aturan tambahkan, terpisah
                             mengikat vs diagnostic, plus audit positif palsu
                             dengan timbangan yang sama seperti K1 COLOR-04
L2  replikasi peringkat    — keempat lengan diaudit pada graph turunan halaman
                             KEDUA, geometri yang belum pernah ada saat berkas
                             aturan mereka ditulis
L3  kelayakan              — himpunan warna layak per peran di kedua halaman

Berkas ini adalah salinan-dan-perluas dari experiments/COLOR-04/analyze-graph.py.
Berkas COLOR-04 tidak disunting. Matematika warna tetap diimpor dari COLOR-01.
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

COMMAND = "python3 experiments/COLOR-06/analyze-graph2.py"
HERE = Path(__file__).resolve().parent
COLOR01 = HERE.parent / "COLOR-01"
COLOR03 = HERE.parent / "COLOR-03"
COLOR04 = HERE.parent / "COLOR-04"
ROUND_TO = 12
ARMS = ("a0", "a1", "b", "c")
PAGES = ("p1", "p2")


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


def parse_hex(value: str):
    return (int(value[1:3], 16), int(value[3:5], 16), int(value[5:7], 16))


def parse_css_colour(text: str):
    text = text.strip()
    if text.startswith("#"):
        return (int(text[1:3], 16), int(text[3:5], 16), int(text[5:7], 16))
    if text.startswith("rgb"):
        inside = text[text.index("(") + 1:text.index(")")]
        parts = [piece.strip() for piece in inside.replace("/", ",").split(",")]
        if len(parts) > 3 and float(parts[3]) < 1.0:
            return None
        return tuple(int(round(float(piece))) for piece in parts[:3])
    raise AssertionError(f"warna CSS tidak dikenali: {text}")


def measure_value(kind: str, first: Colour, second: Colour) -> float:
    if kind == "contrast":
        return CM.contrast_ratio(first, second)
    if kind == "oklab_distance":
        return CM.distance(first.oklab, second.oklab)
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
    # Perilaku identik dengan COLOR-04: 'mode' memakai modus jendela, selebihnya
    # memakai piksel terjauh. Menyimpang di sini akan membuat angka K2 COLOR-04
    # tidak tereproduksi, dan guard di main() akan menangkapnya.
    rgb = mode_of(histogram) if read["how"] == "mode" else farthest_rgb(histogram, support)
    if rgb is None:
        return None
    return Colour(rgb)


# ------------------------------------------------------------------- policy


def extended_kinds(policy: dict, rule_spec: dict) -> dict:
    """Enam jenis COLOR-04 dibaca dari berkasnya; dua jenis baru dari rule-spec.

    pair-policy.json COLOR-04 TIDAK disunting (protocol.md, kriteria berhenti 2).
    """
    kinds = dict(policy["kinds"])
    for rule in rule_spec["new_rules"]:
        emitted = rule["kind_emitted"]
        if emitted in kinds:
            continue
        if rule["id"] == "text_flow":
            kinds[emitted] = {
                "binding": "only_when_colour_only_link",
                "measure": "contrast",
                "threshold_key": rule["binding_condition"]["threshold_key"],
                "basis": rule["binding_condition"]["basis"],
            }
        elif rule["id"] == "mark_set":
            kinds[emitted] = {
                "binding": False,
                "measure": rule["diagnostic_measure"],
                "reference_threshold_key": rule["diagnostic_reference_key"][0],
                "basis": rule["binding_basis"],
            }
        else:
            raise AssertionError(f"aturan baru tanpa pemetaan jenis: {rule['id']}")
    return kinds


def binding_and_threshold(pair: dict, kinds: dict, policy: dict, thresholds: dict):
    """Apakah pasangan ini mengikat, dan pada ambang mana. Dihitung dari jenis + DOM."""
    kind = kinds[pair["kind"]]
    rule = kind["binding"]
    if rule is False:
        return False, kind["measure"], dotted(thresholds, kind["reference_threshold_key"]), "diagnostic"
    if rule == "only_on_control":
        on_control = any(site.get("control") for site in pair["sites"])
        if not on_control:
            return False, kind["measure"], dotted(thresholds, kind["threshold_key"]), "bukan kontrol"
        return True, kind["measure"], dotted(thresholds, kind["threshold_key"]), kind["threshold_key"]
    if rule == "only_when_colour_only_link":
        # Varian dihitung MEKANIS oleh deriver dari DOM: tautan, dan tidak ada
        # isyarat non-warna terhadap teks sekitarnya.
        binding = pair["variant"] == "colour_only_link"
        note = kind["threshold_key"] if binding else "tautan diberi isyarat non-warna, atau bukan tautan"
        return binding, kind["measure"], dotted(thresholds, kind["threshold_key"]), note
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
    if label.startswith("composite:") or label.endswith("-composite"):
        return "*composite*"
    return label


# ----------------------------------------------------------------- feasibility


def feasible_intervals(constraints: list[tuple[float, float]]):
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


def luminance_span(hexcode: str) -> tuple[float, float]:
    """Luminans terendah dan tertinggi di bawah perturbasi +/-1 byte pada tiap kanal."""
    values = [colour.luminance for colour in neighbours(Colour(parse_hex(hexcode)))]
    return min(values), max(values)


def infeasibility_gap(spans: list[tuple[float, float, float]]) -> tuple[float, float]:
    """Seberapa jauh himpunan layak dari tidak-kosong, dan seberapa jauh setelah derau.

    `spans` berisi (Y_nominal, Y_min, Y_max, ambang) tiap tetangga. Untuk tiap
    pilihan cabang, batas bawah naik oleh tetangga sisi-terang dan batas atas
    turun oleh tetangga sisi-gelap; keduanya monoton terhadap Y, jadi kasus
    terburuk kuantisasi diperoleh dengan memakai Y_min pada cabang terang dan
    Y_max pada cabang gelap. Enumerasi 2^n eksak, bukan heuristik.

    Mengembalikan (celah nominal, celah kasus-terburuk). Celah > 0 berarti KOSONG.
    Bila celah kasus-terburuk <= 0, kekosongan itu berada DI DALAM lantai
    kuantisasi dan tidak boleh dibaca sebagai kemustahilan.
    """
    if not spans:
        return (-1.0, -1.0)
    nominal_gap = None
    worst_gap = None
    for mask in range(1 << len(spans)):
        low_nominal, high_nominal = 0.0, 1.0
        low_worst, high_worst = 0.0, 1.0
        for index, (value, low_value, high_value, threshold) in enumerate(spans):
            if mask >> index & 1:
                low_nominal = max(low_nominal, threshold * (value + 0.05) - 0.05)
                low_worst = max(low_worst, threshold * (low_value + 0.05) - 0.05)
            else:
                high_nominal = min(high_nominal, (value + 0.05) / threshold - 0.05)
                high_worst = min(high_worst, (high_value + 0.05) / threshold - 0.05)
        gap = low_nominal - high_nominal
        nominal_gap = gap if nominal_gap is None else min(nominal_gap, gap)
        gap_worst = low_worst - high_worst
        worst_gap = gap_worst if worst_gap is None else min(worst_gap, gap_worst)
    return nominal_gap, worst_gap


def greedy_partition(constraints: list[tuple[float, float]]) -> int:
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


# ------------------------------------------------------------------ per page


def audit_page(graph: dict, kinds: dict, policy: dict, thresholds: dict, surfaces: dict, support: int):
    findings = []
    unresolved = []
    for pair in graph["pairs"]:
        binding, measure, threshold, threshold_note = binding_and_threshold(pair, kinds, policy, thresholds)
        roles = frozenset((pair["a"], pair["b"]))
        record = {
            "key": pair["key"],
            "kind": pair["kind"],
            "variant": pair["variant"],
            "a": pair["a"],
            "b": pair["b"],
            "rules": pair["rules"],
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
            "failure_rate": rounded([len(failures) / len(binding_pairs)])[0] if binding_pairs else None,
            "failed_keys": [item["key"] for item in failures],
            "holdout_total": len(holdout),
            "holdout_failures": len(holdout_failures),
            "sites_covered_by_failures": sum(item["site_count"] for item in failures),
            "inside_quantization_floor": [item["key"] for item in binding_pairs
                                          if not item["arms"][arm]["margin_exceeds_quantization_floor"]],
        }
    return findings, binding_pairs, summary, unresolved


def feasibility_for(binding_pairs, role_v1, role_v2, ramps):
    family_of = {entry["role"]: entry["family"] for entry in role_v1["roles"]}
    family_of_v2 = {entry["role"]: entry["family"] for entry in role_v2["roles"]}
    out = {}
    for arm in ARMS:
        per_role = {}
        marks = {}
        for item in binding_pairs:
            if item["measure"] != "contrast":
                continue
            marks.setdefault(item["a"], []).append(item)
        for role, items in sorted(marks.items()):
            backdrops = [{
                "against": item["b"],
                "hex": item["arms"][arm]["b_hex"],
                "luminance": rounded([Colour(parse_hex(item["arms"][arm]["b_hex"])).luminance])[0],
                "threshold": item["threshold"],
                "threshold_note": item["threshold_note"],
                "kind": item["kind"],
            } for item in items]
            constraints = [(entry["luminance"], entry["threshold"]) for entry in backdrops]
            intervals = feasible_intervals(constraints)
            spans = []
            for entry in backdrops:
                low_value, high_value = luminance_span(entry["hex"])
                spans.append((entry["luminance"], low_value, high_value, entry["threshold"]))
            gap_nominal, gap_worst = infeasibility_gap(spans)
            own_hex = items[0]["arms"][arm]["a_hex"]
            own_luminance = Colour(parse_hex(own_hex)).luminance
            family = family_of_v2.get(role) if arm == "c" else family_of.get(role)
            ramp_hits = []
            if family and family in ramps:
                for index, hexcode in enumerate(ramps[family], start=1):
                    lum = Colour(parse_hex(hexcode)).luminance
                    if any(low <= lum <= high for low, high in intervals):
                        ramp_hits.append({"step": index, "hex": hexcode})
            per_role[role] = {
                "neighbour_count": len(backdrops),
                "thresholds_seen": sorted({item["threshold"] for item in items}),
                "backdrops": backdrops,
                "feasible_luminance_intervals": [[rounded([low])[0], rounded([high])[0]] for low, high in intervals],
                "feasible_set_empty": not intervals,
                "infeasibility_gap_luminance": rounded([gap_nominal])[0],
                "infeasibility_gap_after_quantization": rounded([gap_worst])[0],
                "emptiness_survives_quantization_floor": (not intervals) and gap_worst > 0,
                "greedy_partition_upper_bound": greedy_partition(constraints),
                "own_hex": own_hex,
                "own_luminance": rounded([own_luminance])[0],
                "own_colour_inside_feasible_set": any(low <= own_luminance <= high for low, high in intervals),
                "family": family,
                "ramp_steps_inside_feasible_set": ramp_hits,
            }
        out[arm] = {
            "roles": per_role,
            "roles_with_empty_feasible_set": sorted(role for role, value in per_role.items() if value["feasible_set_empty"]),
            "roles_with_empty_set_surviving_quantization": sorted(
                role for role, value in per_role.items() if value["emptiness_survives_quantization_floor"]),
            "roles_needing_more_than_one_colour": {
                role: value["greedy_partition_upper_bound"]
                for role, value in per_role.items() if value["greedy_partition_upper_bound"] > 1
            },
        }
    return out


# ---------------------------------------------------------------------- main


def main() -> int:
    thresholds = read_json(HERE / "thresholds.json")
    rule_spec = read_json(HERE / "rule-spec.json")
    policy = read_json(COLOR04 / "pair-policy.json")

    # --- ambang WAJIB dibaca dari sumbernya dan diverifikasi identik (F169)
    parent04 = read_json(COLOR04 / "thresholds.json")
    drifted = [key for key in thresholds["inherits"]["keys"]
               if dotted(thresholds, key) != dotted(parent04, key)]
    if drifted:
        raise AssertionError(f"ambang COLOR-06 menyimpang dari COLOR-04 pada {drifted}")
    parent03 = read_json(COLOR03 / "thresholds.json")
    also = thresholds["inherits"]["also_inherits"]
    drifted03 = [key for key in also["keys"] if dotted(thresholds, key) != dotted(parent03, key)]
    if drifted03:
        raise AssertionError(f"ambang COLOR-06 menyimpang dari COLOR-03 pada {drifted03}")

    role_v1 = read_json(COLOR03 / "role-spec-v1-resolved.json")
    role_v2 = read_json(COLOR03 / "role-spec-v2-resolved.json")
    hand_graph = read_json(COLOR03 / "adjacency-spec.json")
    system03 = read_json(COLOR03 / "system.json")
    receipt04 = read_json(COLOR04 / "graph-receipt.json")
    surfaces = {"v1": target_surface(role_v1), "v2": target_surface(role_v2)}
    support = thresholds["instrument"]["text_probe_minimum_pixel_support"]
    kinds = extended_kinds(policy, rule_spec)
    ramps = {family: [step["hex"] for step in steps] for family, steps in system03["ramps"].items()}

    graphs = {page: read_json(HERE / f"graph-{page}.json") for page in PAGES}
    pages = {}
    for page in PAGES:
        findings, binding_pairs, summary, unresolved = audit_page(
            graphs[page], kinds, policy, thresholds, surfaces, support)
        pages[page] = {
            "label": graphs[page]["specimen_label"],
            "specimen": graphs[page]["specimen"],
            "elements_considered": graphs[page]["elements_considered"],
            "sites_total": graphs[page]["sites_total"],
            "sites_by_rule": graphs[page]["sites_by_rule"],
            "pairs_total": len(findings),
            "binding_total": len(binding_pairs),
            "diagnostic_total": len(findings) - len(binding_pairs),
            "summary": summary,
            "pairs": findings,
            "unresolved_pairs": unresolved,
            "unresolved_sites": graphs[page]["unresolved"],
            "capture_floor": graphs[page]["capture_floor"],
            "foreground_cross_check": graphs[page]["foreground_cross_check"],
            "pixel_derivation": graphs[page]["pixel_derivation"],
            "feasibility": feasibility_for(binding_pairs, role_v1, role_v2, ramps),
        }

    # ------------------------------------------------------------- L1: harga aturan
    rule_cost = {}
    for page in PAGES:
        per_rule = {}
        for rule in rule_spec["new_rules"]:
            rid = rule["id"]
            only = [item for item in pages[page]["pairs"] if item["rules"] == [rid]]
            shared = [item for item in pages[page]["pairs"]
                      if rid in item["rules"] and item["rules"] != [rid]]
            per_rule[rid] = {
                "declared_binding": rule["binding"],
                "pairs_added_exclusively": len(only),
                "of_which_binding": len([item for item in only if item["binding"]]),
                "of_which_diagnostic": len([item for item in only if not item["binding"]]),
                "pairs_also_reached_by_old_rules": len(shared),
                "added_keys": [item["key"] for item in only],
                "binding_keys": [item["key"] for item in only if item["binding"]],
            }
        rule_cost[page] = per_rule

    # sensitivitas yang dituntut rule-spec: apa yang berbalik bila selisih bobot
    # TIDAK dihitung sebagai isyarat non-warna
    weight_sensitivity = {}
    for page in PAGES:
        flips = []
        for item in pages[page]["pairs"]:
            if item["kind"] != "text_flow" or item["binding"]:
                continue
            graph_pair = next(entry for entry in graphs[page]["pairs"] if entry["key"] == item["key"])
            if all(site.get("isLink") and site.get("weight_only_cue") for site in graph_pair["sites"]):
                flips.append(item["key"])
        weight_sensitivity[page] = {
            "pairs_that_would_become_binding": flips,
            "count": len(flips),
            "note": "isyarat non-warna satu-satunya pada pasangan ini adalah selisih bobot font; "
                    "ambang instrument.text_flow_weight_cue_minimum_delta menentukannya",
        }

    # audit positif palsu, timbangan yang sama seperti K1 COLOR-04
    false_positive_audit = {}
    for page in PAGES:
        rows = []
        for item in pages[page]["pairs"]:
            if item["kind"] not in ("containment", "mark_set", "text_flow"):
                continue
            if not any(rid in item["rules"] for rid in ("containment_flush", "mark_set", "text_flow")):
                continue
            rows.append({
                "key": item["key"],
                "kind": item["kind"],
                "rules": item["rules"],
                "binding": item["binding"],
                "class_under_v2": item["class_under_v2"],
            })
        false_positive_audit[page] = {
            "pairs_from_new_rules": len(rows),
            "binding": len([row for row in rows if row["binding"]]),
            "diagnostic": len([row for row in rows if not row["binding"]]),
            "note": "sebuah aturan baru yang MENGIKAT tanpa dasar standar akan melahirkan kegagalan palsu; "
                    "dua dari tiga aturan sengaja dinyatakan TIDAK mengikat di rule-spec.json sebelum hasil terlihat",
            "rows": rows,
        }

    # ---------------------------------------------- L2: replikasi peringkat
    replication = {
        "resolution": "selisih <= 1 pasangan TIDAK dibaca sebagai selisih (diwarisi COLOR-03/COLOR-04)",
        "per_page": {},
    }
    for page in PAGES:
        replication["per_page"][page] = {
            arm: {
                "binding_failures": pages[page]["summary"][arm]["binding_failures"],
                "binding_total": pages[page]["summary"][arm]["binding_total"],
                "failure_rate": pages[page]["summary"][arm]["failure_rate"],
                "holdout_failures": pages[page]["summary"][arm]["holdout_failures"],
                "holdout_total": pages[page]["summary"][arm]["holdout_total"],
            } for arm in ARMS
        }
    gap_p1 = pages["p1"]["summary"]["a1"]["binding_failures"] - pages["p1"]["summary"]["b"]["binding_failures"]
    gap_p2 = pages["p2"]["summary"]["a1"]["binding_failures"] - pages["p2"]["summary"]["b"]["binding_failures"]
    replication["b_beats_a1_gap"] = {"p1": gap_p1, "p2": gap_p2}
    replication["S4_verdict"] = "terkonfirmasi" if gap_p2 >= 2 else "MELESET"
    replication["S4_null_clause"] = (
        "Bila selisih B/A1 pada halaman kedua <= 1 atau terbalik, temuan F244/F245 "
        "'tata bahasa membeli generalisasi' WAJIB dinyatakan BERGANTUNG PADA HALAMAN."
    )
    rate_shift = {}
    for arm in ARMS:
        first = pages["p1"]["summary"][arm]["failure_rate"]
        second = pages["p2"]["summary"][arm]["failure_rate"]
        rate_shift[arm] = rounded([(second - first) * 100.0])[0]
    replication["failure_rate_shift_percentage_points"] = rate_shift
    replication["S5_verdict"] = ("terkonfirmasi"
                                 if len([arm for arm in ARMS if abs(rate_shift[arm]) >= 5.0]) >= 2
                                 else "MELESET")

    # --------------------------------- reproduksi angka K2 COLOR-04 pada p1
    color04_keys = {pair["key"] for pair in read_json(COLOR04 / "graph.json")["pairs"]}
    legacy_only = [item for item in pages["p1"]["pairs"] if item["key"] in color04_keys and item["binding"]]
    reproduction = {
        "note": "membatasi p1 pada pasangan yang COLOR-04 juga punya harus mengembalikan angka K2 COLOR-04 persis",
        "binding_total_now": len(legacy_only),
        "binding_total_color04": receipt04["K2_audit"]["summary"]["a0"]["binding_total"],
        "per_arm": {},
        "matches": True,
    }
    for arm in ARMS:
        now = len([item for item in legacy_only if not item["arms"][arm]["passed"]])
        was = receipt04["K2_audit"]["summary"][arm]["binding_failures"]
        reproduction["per_arm"][arm] = {"now": now, "color04": was, "same": now == was}
        if now != was:
            reproduction["matches"] = False
    if reproduction["binding_total_now"] != reproduction["binding_total_color04"]:
        reproduction["matches"] = False
    if not reproduction["matches"]:
        raise AssertionError(f"angka K2 COLOR-04 tidak tereproduksi: {json.dumps(reproduction, ensure_ascii=False)}")

    # ------------------------------------ cakupan graph tulisan tangan (p1)
    hand_binding = [pair for pair in hand_graph["pairs"] if pair["requirement"] == "binding"]
    hand_all_keys = {frozenset(normalise(role) for role in pair["roles"]) for pair in hand_graph["pairs"]}
    for check in hand_graph["retired_checks"]["checks"]:
        hand_all_keys.add(frozenset(normalise(role) for role in check["roles"]))
    derived_binding_p1 = [item for item in pages["p1"]["pairs"] if item["binding"]]
    derived_all_keys_p1 = {frozenset((normalise(item["a"]), normalise(item["b"]))) for item in pages["p1"]["pairs"]}
    coverage_p1 = {
        "derived_binding_total": len(derived_binding_p1),
        "derived_binding_missed_by_hand_written": [
            {"key": item["key"], "a": item["a"], "b": item["b"]}
            for item in derived_binding_p1
            if frozenset((normalise(item["a"]), normalise(item["b"]))) not in hand_all_keys],
        "hand_written_binding_with_no_derived_counterpart": [
            {"id": pair["id"], "roles": pair["roles"], "measure": pair["measure"]}
            for pair in hand_binding
            if frozenset(normalise(role) for role in pair["roles"]) not in derived_all_keys_p1],
        "color04_comparison": {
            "derived_binding_total_color04": receipt04["K1_coverage"]["derived_binding_total"],
            "hand_written_binding_with_no_derived_counterpart_color04":
                len(receipt04["K1_coverage"]["hand_written_binding_with_no_derived_counterpart"]),
        },
    }

    receipt = {
        "schema_version": 1,
        "command": COMMAND,
        "runtime": {"python": platform.python_version(), "implementation": platform.python_implementation()},
        "inputs_sha256": {
            "graph_p1_json": sha256(HERE / "graph-p1.json"),
            "graph_p2_json": sha256(HERE / "graph-p2.json"),
            "rule_spec_json": sha256(HERE / "rule-spec.json"),
            "thresholds_json": sha256(HERE / "thresholds.json"),
            "specimen_2_html": sha256(HERE / "specimen-2.html"),
            "deriver_js": sha256(HERE / "derive-graph2.js"),
            "analyzer_py": sha256(Path(__file__).resolve()),
            "color04_pair_policy_json": sha256(COLOR04 / "pair-policy.json"),
            "color04_graph_json": sha256(COLOR04 / "graph.json"),
            "color03_specimen_html": sha256(COLOR03 / "specimen.html"),
            "color01_search_palette_py": sha256(COLOR01 / "search-palette.py"),
        },
        "guards": {
            "reproduction_of_color04_pairs": graphs["p1"]["reproduction_guard"],
            "reproduction_of_color04_K2_numbers": reproduction,
            "colour_literal_scan_page_two": graphs["p2"]["colour_literal_scan"],
            "thresholds_read_not_copied": "seluruh kunci diverifikasi identik terhadap COLOR-04 dan COLOR-03 saat dijalankan (F169)",
        },
        "noise_floors": {
            "capture": {page: pages[page]["capture_floor"] for page in PAGES},
            "quantization": {
                "step_per_channel": thresholds["instrument"]["quantization_step_per_channel"],
                "reported_per_pair": "kunci quantization_floor pada tiap pasangan per lengan",
            },
            "colour_maths": "deterministik; nol sampling, nol noise",
            "declared_resolution": "selisih <= 1 pasangan antar lengan TIDAK dibaca sebagai selisih",
        },
        "statistics_note": "Angka utama adalah SENSUS atas graph yang diturunkan mekanis dari DOM, bukan sampel. "
                           "Tidak ada distribusi sampling, jadi CI sampling tidak berlaku dan sengaja tidak dilaporkan.",
        "L1_rule_cost": {
            "per_page": rule_cost,
            "weight_cue_sensitivity": weight_sensitivity,
            "false_positive_audit": false_positive_audit,
        },
        "L2_replication": replication,
        "L3_feasibility": {page: pages[page]["feasibility"] for page in PAGES},
        "coverage_page_one": coverage_p1,
        "pages": {page: {key: value for key, value in pages[page].items() if key != "feasibility"} for page in PAGES},
        "claims": {
            "taste_status": "BELUM TERUJI — ini mengukur kebenaran adjacency, bukan mutu",
            "completeness": "graph LENGKAP terhadap aturan penurunan yang dideklarasikan rule-spec.json, bukan lengkap secara mutlak",
            "selector_use": "dilarang dipakai memilih best-of-n (ATURAN-HARNESS.md 3.6)",
            "new_arm": "tidak ada lengan baru dibuat; tidak ada palet diubah",
        },
    }
    (HERE / "graph2-receipt.json").write_text(f"{json.dumps(receipt, indent=2, ensure_ascii=False)}\n", encoding="utf-8")

    print(f"guard reproduksi COLOR-04: pasangan {graphs['p1']['reproduction_guard']['reproduced']}"
          f"/{graphs['p1']['reproduction_guard']['color04_pairs']} · "
          f"angka K2 sama di keempat lengan: {reproduction['matches']}")
    print(f"literal warna di specimen-2: {len(graphs['p2']['colour_literal_scan']['findings'])}")
    for page in PAGES:
        print(f"[{page}] {pages[page]['label']}: pasangan {pages[page]['pairs_total']} "
              f"(mengikat {pages[page]['binding_total']} · diagnostic {pages[page]['diagnostic_total']})")
        for rid, value in rule_cost[page].items():
            print(f"    L1 {rid}: +{value['pairs_added_exclusively']} pasangan "
                  f"(mengikat {value['of_which_binding']} · diagnostic {value['of_which_diagnostic']})")
        for arm in ARMS:
            item = pages[page]["summary"][arm]
            print(f"    L2 arm {arm}: gagal {item['binding_failures']}/{item['binding_total']} · "
                  f"holdout {item['holdout_failures']}/{item['holdout_total']} · "
                  f"di dalam lantai {len(item['inside_quantization_floor'])}")
        for arm in ARMS:
            block = pages[page]["feasibility"][arm]
            empty = block["roles_with_empty_feasible_set"]
            survives = block["roles_with_empty_set_surviving_quantization"]
            gaps = {role: block["roles"][role]["infeasibility_gap_luminance"] for role in empty}
            print(f"    L3 arm {arm}: KOSONG {empty or '-'} · tahan lantai {survives or '-'} · celah {gaps or '-'}")
    print(f"S4 selisih B lawan A1: p1 {gap_p1} · p2 {gap_p2} -> {replication['S4_verdict']}")
    print(f"S5 pergeseran laju (poin persen): {rate_shift} -> {replication['S5_verdict']}")
    print(f"sensitivitas isyarat bobot: {json.dumps(weight_sensitivity, ensure_ascii=False)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
