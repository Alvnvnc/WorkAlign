#!/usr/bin/env python3
"""Evaluate frozen COLOR-05 arm G on training graph A and independent graph B."""

from __future__ import annotations

import hashlib
import importlib.util
import itertools
import json
import platform
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
COLOR01 = HERE.parent / "COLOR-01" / "search-palette.py"
COLOR03 = HERE.parent / "COLOR-03"
ROUND_TO = 12


def load_maths():
    spec = importlib.util.spec_from_file_location("color05_maths", COLOR01)
    module = importlib.util.module_from_spec(spec)
    sys.modules["color05_maths"] = module
    spec.loader.exec_module(module)
    return module


CM = load_maths()


def read_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def sha256(path: Path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rounded(value):
    return round(float(value), ROUND_TO)


def dotted(value, key):
    cursor = value
    for part in key.split("."):
        cursor = cursor[part]
    return cursor


class Colour:
    __slots__ = ("rgb", "alpha", "linear", "oklab", "luminance")

    def __init__(self, rgb, alpha=1.0):
        self.rgb = tuple(int(round(channel)) for channel in rgb)
        self.alpha = float(alpha)
        self.linear = tuple(CM.srgb_to_linear(channel / 255.0) for channel in self.rgb)
        self.oklab = CM.linear_srgb_to_oklab(self.linear)
        self.luminance = 0.2126 * self.linear[0] + 0.7152 * self.linear[1] + 0.0722 * self.linear[2]

    @property
    def hex(self):
        return "#" + "".join(f"{channel:02x}" for channel in self.rgb)


def parse_colour(text):
    text = text.strip().lower()
    if re.fullmatch(r"#[0-9a-f]{6}", text):
        return Colour(tuple(int(text[index:index + 2], 16) for index in (1, 3, 5)))
    match = re.fullmatch(r"rgba?\(([^)]+)\)", text)
    if not match:
        raise AssertionError(f"unsupported CSS colour {text}")
    parts = [float(piece.strip()) for piece in match.group(1).split(",")]
    return Colour(parts[:3], parts[3] if len(parts) == 4 else 1.0)


def css_tokens(path: Path):
    text = path.read_text(encoding="utf-8")
    return {role: parse_colour(value) for role, value in re.findall(r"--color-([a-z0-9-]+):\s*([^;]+);", text)}


def over(foreground: Colour, backdrop: Colour):
    alpha = foreground.alpha + backdrop.alpha * (1 - foreground.alpha)
    if alpha == 0:
        return Colour((0, 0, 0), 0)
    rgb = [
        (foreground.rgb[index] * foreground.alpha
         + backdrop.rgb[index] * backdrop.alpha * (1 - foreground.alpha)) / alpha
        for index in range(3)
    ]
    return Colour(rgb, alpha)


def compose_chain(chain, tokens):
    result = Colour((0, 0, 0), 0)
    for layer in reversed(chain or []):
        if layer.get("role"):
            colour = tokens[layer["role"]]
        else:
            rgba = layer["rgba"]
            colour = Colour((rgba["r"], rgba["g"], rgba["b"]), rgba["a"])
        result = over(colour, result)
    return result


def edge_colours(edge, graph, tokens):
    first = tokens[edge["a"]]
    if edge["kind"] == "text_pair":
        return first, tokens[edge["b"]]
    witnesses = {item["id"]: item for item in graph["witnesses"]["dom"]}
    witness = witnesses.get(edge.get("dom_witness"))
    chain = None
    if witness:
        if edge["kind"] in ("border", "outline"):
            chain = witness[f"{edge['variant']}_chain"]
        else:
            chain = witness.get("backdrop_chain")
    second = compose_chain(chain, tokens) if chain else tokens.get(edge["b"])
    if second is None:
        raise AssertionError(f"cannot resolve final composite for {edge['kind']} {edge['a']} {edge['b']}")
    return first, second


def contrast(first, second):
    return CM.contrast_ratio(first, second)


def neighbours(colour):
    for delta in itertools.product((-1, 0, 1), repeat=3):
        yield Colour(tuple(min(255, max(0, colour.rgb[index] + delta[index])) for index in range(3)))


def quantization_floor(first, second):
    nominal = contrast(first, second)
    return max(abs(contrast(left, right) - nominal) for left in neighbours(first) for right in neighbours(second))


def normalize_label(label):
    if label.startswith("composite:") or label.startswith("declared-composite:"):
        return "*composite*"
    return label


def relation_key(edge):
    roles = sorted((normalize_label(edge["a"]), normalize_label(edge["b"])))
    return f"{edge['kind']}|{roles[0]}|{roles[1]}"


def evaluate_graph(graph, tokens):
    grouped = {}
    for edge in graph["edges"]:
        if not edge["binding"]:
            continue
        first, second = edge_colours(edge, graph, tokens)
        value = contrast(first, second)
        floor = quantization_floor(first, second)
        item = {
            "site": edge["site"],
            "raw_labels": [edge["a"], edge["b"]],
            "threshold_key": edge["threshold_key"],
            "threshold": edge["threshold_value"],
            "a_hex": first.hex,
            "b_hex": second.hex,
            "value": rounded(value),
            "margin": rounded(value - edge["threshold_value"]),
            "quantization_floor": rounded(floor),
            "margin_exceeds_quantization_floor": abs(value - edge["threshold_value"]) > floor,
            "passed": value >= edge["threshold_value"],
        }
        grouped.setdefault(relation_key(edge), []).append(item)
    pairs = []
    for key, sites in sorted(grouped.items()):
        worst = min(sites, key=lambda item: item["value"] / item["threshold"])
        pairs.append({
            "key": key,
            "kind": key.split("|", 1)[0],
            "site_count": len(sites),
            "passed": all(item["passed"] for item in sites),
            "inside_quantization_floor": any(not item["margin_exceeds_quantization_floor"] for item in sites),
            "worst_site": worst,
            "sites": sites,
        })
    return {
        "binding_pair_total": len(pairs),
        "binding_pair_failures": len([pair for pair in pairs if not pair["passed"]]),
        "failed_keys": [pair["key"] for pair in pairs if not pair["passed"]],
        "inside_quantization_floor": [pair["key"] for pair in pairs if pair["inside_quantization_floor"]],
        "pairs": pairs,
    }


def subset(result, keys):
    pairs = [pair for pair in result["pairs"] if pair["key"] in keys]
    return {
        "pair_total": len(pairs),
        "pair_failures": len([pair for pair in pairs if not pair["passed"]]),
        "failed_keys": [pair["key"] for pair in pairs if not pair["passed"]],
    }


def series_report(tokens, thresholds):
    labels = ["series-1", "series-2", "series-3"]
    colours = [tokens[label] for label in labels]
    normal_threshold = dotted(thresholds, "engineering.series_pairwise_oklab_normal_minimum")
    cvd_threshold = dotted(thresholds, "engineering.series_pairwise_oklab_cvd_minimum")
    normal = []
    for left, right in itertools.combinations(range(3), 2):
        value = CM.distance(colours[left].oklab, colours[right].oklab)
        normal.append({"roles": [labels[left], labels[right]], "distance": rounded(value), "passed": value >= normal_threshold})
    simulations = []
    for deficiency in ("protan", "deutan", "tritan"):
        for severity in range(11):
            for left, right in itertools.combinations(range(3), 2):
                value = CM.distance(
                    CM.simulated_oklab(colours[left], deficiency, severity),
                    CM.simulated_oklab(colours[right], deficiency, severity),
                )
                simulations.append({
                    "deficiency": deficiency,
                    "severity": severity / 10,
                    "roles": [labels[left], labels[right]],
                    "distance": rounded(value),
                    "passed": value >= cvd_threshold,
                })
    minimum = min(simulations, key=lambda item: item["distance"])
    return {
        "hex": {label: colour.hex for label, colour in zip(labels, colours)},
        "normal_threshold_key": "engineering.series_pairwise_oklab_normal_minimum",
        "normal_threshold": normal_threshold,
        "normal_pairs": normal,
        "normal_minimum": min(item["distance"] for item in normal),
        "cvd_threshold_key": "engineering.series_pairwise_oklab_cvd_minimum",
        "cvd_threshold": cvd_threshold,
        "cvd_simulation_count": len(simulations),
        "cvd_minimum": minimum["distance"],
        "cvd_minimum_at": minimum,
        "cvd_failures": [item for item in simulations if not item["passed"]],
    }


def cue_report(captures, arm):
    capture = next(item for item in captures["captures"]
                   if item["page"] == "b" and item["arm"] == arm
                   and item["viewport"]["name"] == "desktop" and item["replicate"] == 1)
    cues = capture["series_cues"]
    patterns = []
    for cue in cues:
        dash = cue["stroke_dasharray"]
        if dash in ("none", ""):
            pattern = "solid"
        elif cue["stroke_linecap"] == "round" and dash.startswith("2px"):
            pattern = "dotted"
        else:
            pattern = "dashed"
        patterns.append(pattern)
    return {
        "marks": cues,
        "patterns": patterns,
        "all_three_direct_labels_present": len(cues) == 3 and all(cue["direct_label"] for cue in cues),
        "solid_dashed_dotted_present": sorted(patterns) == ["dashed", "dotted", "solid"],
    }


def main():
    output = HERE / "eval-receipt.json"
    if output.exists():
        raise AssertionError("eval-receipt.json already exists; evaluation is one-shot")
    graph_a = read_json(HERE / "graph-a.json")
    graph_b = read_json(HERE / "graph-b.json")
    train = read_json(HERE / "train-receipt.json")
    captures = read_json(HERE / "actual-captures.json")
    thresholds = read_json(COLOR03 / "thresholds.json")
    tokens = {"b": css_tokens(COLOR03 / "arm-b.css"), "g": css_tokens(HERE / "arm-g.css")}

    if sha256(HERE / "arm-g.css") != train["arm_g_sha256"]:
        raise AssertionError("arm G drifted after training")
    if sha256(HERE / "graph-a.json") != train["graph_a_sha256"]:
        raise AssertionError("graph A drifted after training")
    if not all(value["screenshots_byte_identical"] for value in captures["capture_floor"].values()):
        raise AssertionError("actual capture floor failed")

    evaluated = {
        page: {arm: evaluate_graph(graph, tokens[arm]) for arm in ("b", "g")}
        for page, graph in (("a", graph_a), ("b", graph_b))
    }
    seen_a = {relation_key(edge) for edge in graph_a["edges"] if edge["binding"]}
    keys_b = {pair["key"] for pair in evaluated["b"]["b"]["pairs"]}
    novel_b = keys_b - seen_a
    seen_b = keys_b & seen_a
    holdout = {
        "novel_b": {arm: subset(evaluated["b"][arm], novel_b) for arm in ("b", "g")},
        "seen_in_a": {arm: subset(evaluated["b"][arm], seen_b) for arm in ("b", "g")},
    }
    capacity = train["capacity"]["guards"]
    cues = {arm: cue_report(captures, arm) for arm in ("b", "g")}
    series = {arm: series_report(tokens[arm], thresholds) for arm in ("b", "g")}

    predictions = {
        "R1": {
            "passed": evaluated["a"]["b"]["binding_pair_failures"] - evaluated["a"]["g"]["binding_pair_failures"] >= 2,
            "baseline_failures": evaluated["a"]["b"]["binding_pair_failures"],
            "g_failures": evaluated["a"]["g"]["binding_pair_failures"],
        },
        "R2": {
            "passed": evaluated["b"]["b"]["binding_pair_failures"] - evaluated["b"]["g"]["binding_pair_failures"] >= 2,
            "baseline_failures": evaluated["b"]["b"]["binding_pair_failures"],
            "g_failures": evaluated["b"]["g"]["binding_pair_failures"],
        },
        "R3": {
            "passed": holdout["novel_b"]["g"]["pair_failures"] - holdout["novel_b"]["b"]["pair_failures"] <= 1,
            "baseline_novel_failures": holdout["novel_b"]["b"]["pair_failures"],
            "g_novel_failures": holdout["novel_b"]["g"]["pair_failures"],
            "count_resolution": 1,
        },
        "R4": {"passed": all(capacity.values()), **capacity},
        "R5": {
            "passed": all(cues[arm]["all_three_direct_labels_present"] and cues[arm]["solid_dashed_dotted_present"] for arm in ("b", "g")),
            "cues": cues,
        },
    }
    receipt = {
        "schema_version": 1,
        "command": "python3 experiments/COLOR-05/evaluate.py",
        "runtime": {"python": platform.python_version(), "implementation": platform.python_implementation()},
        "inputs_sha256": {
            "graph_a": sha256(HERE / "graph-a.json"),
            "graph_b": sha256(HERE / "graph-b.json"),
            "arm_b": sha256(COLOR03 / "arm-b.css"),
            "arm_g": sha256(HERE / "arm-g.css"),
            "train_receipt": sha256(HERE / "train-receipt.json"),
            "actual_captures": sha256(HERE / "actual-captures.json"),
            "thresholds": sha256(COLOR03 / "thresholds.json"),
            "evaluator": sha256(Path(__file__)),
            "colour_maths": sha256(COLOR01),
        },
        "noise_floors": {
            "capture": captures["capture_floor"],
            "colour": "deterministic final-colour compositing; no sampling",
            "quantization": "per pair, worst absolute contrast delta under +/-1 byte on both colours",
            "count_resolution_pairs": 1,
            "sampling": "one-page census for A and one-page census for B; no sampling CI",
        },
        "graphs": {
            "a": {"dom_witnesses": len(graph_a["witnesses"]["dom"]), "pixel_witnesses": len(graph_a["witnesses"]["pixel"]), "semantic_edges": len(graph_a["semantic_edges"]), "evaluation": evaluated["a"]},
            "b": {"dom_witnesses": len(graph_b["witnesses"]["dom"]), "pixel_witnesses": len(graph_b["witnesses"]["pixel"]), "semantic_edges": len(graph_b["semantic_edges"]), "evaluation": evaluated["b"]},
        },
        "holdout": holdout,
        "capacity": train["capacity"],
        "unsolved_roles": train["unsolved_roles"],
        "series_diagnostic": series,
        "predictions": predictions,
        "aggregate_score": None,
        "claim_boundary": "Tests graph transfer on one training page and one independent holdout page; does not test taste, quality, expertise, or universality.",
    }
    output.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")

    lines = [
        "# COLOR-05 — hasil",
        "",
        "Graph-aware G dipelajari pada A dan dibekukan sebelum graph B diturunkan. Hasil ini menguji transfer adjacency pada satu halaman holdout independen; taste, mutu, expert, dan universalitas tidak diuji.",
        "",
        "## Hasil praregistrasi",
        "",
        "| Prediksi | B | G | Status |",
        "|---|---:|---:|---|",
        f"| R1 · kegagalan pasangan A | {predictions['R1']['baseline_failures']} | {predictions['R1']['g_failures']} | {'lulus' if predictions['R1']['passed'] else 'meleset'} |",
        f"| R2 · kegagalan pasangan B | {predictions['R2']['baseline_failures']} | {predictions['R2']['g_failures']} | {'lulus' if predictions['R2']['passed'] else 'meleset'} |",
        f"| R3 · kegagalan novel-B | {predictions['R3']['baseline_novel_failures']} | {predictions['R3']['g_novel_failures']} | {'lulus' if predictions['R3']['passed'] else 'meleset'} |",
        f"| R4 · penjaga kapasitas | — | — | {'lulus' if predictions['R4']['passed'] else 'meleset'} |",
        f"| R5 · label langsung + pola seri | — | — | {'lulus' if predictions['R5']['passed'] else 'meleset'} |",
        "",
        "Sumber angka: `eval-receipt.json` → `predictions`, `holdout`, dan `capacity`. Resolusi count adalah 1 pasangan; selisih ≤1 tidak dibaca sebagai perbedaan.",
        "",
        "## Lantai derau",
        "",
        "Dua PNG desktop untuk setiap halaman×lengan identik byte; hash per kondisi ada di `actual-captures.json` → `capture_floor`. Warna dan compositing deterministik tanpa sampling; lantai kuantisasi ±1 byte dilaporkan per pasangan di `eval-receipt.json` → `graphs.*.evaluation.*.pairs.*.sites`. Sensus hanya satu A dan satu B, sehingga tidak ada CI sampling.",
        "",
        "## Diagnostik terpisah",
        "",
        f"- Distinct RGBA B/G: {train['capacity']['baseline']['distinct_rgba_declarations']}/{train['capacity']['g']['distinct_rgba_declarations']}; role count B/G: {train['capacity']['baseline']['role_count']}/{train['capacity']['g']['role_count']}.",
        f"- Role unsolved: {', '.join(train['unsolved_roles']) if train['unsolved_roles'] else 'tidak ada'}.",
        f"- Minimum jarak seri normal B/G: {series['b']['normal_minimum']:.12f}/{series['g']['normal_minimum']:.12f}; minimum CVD B/G: {series['b']['cvd_minimum']:.12f}/{series['g']['cvd_minimum']:.12f}. Sumber `eval-receipt.json` → `series_diagnostic`; nilai ambang dibaca dari `COLOR-03/thresholds.json`.",
        "- DOM witness, pixel witness, dan semantic edge dilaporkan sebagai count terpisah di `eval-receipt.json` → `graphs`; tidak digabung menjadi skor.",
    ]
    (HERE / "results.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("COLOR-05 evaluation written; " + ", ".join(f"{key}={'pass' if value['passed'] else 'miss'}" for key, value in predictions.items()))


if __name__ == "__main__":
    main()
