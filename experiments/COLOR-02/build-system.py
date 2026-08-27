#!/usr/bin/env python3
"""Build the COLOR-02 colour grammar (arm B) and the two comparison arms (A0, A1).

Deterministic: no sampling, no randomness, no network. Every threshold is read
from thresholds.json by dotted key and never written as a constant here (F169).

Inputs read, and nothing else:
    thresholds.json  ramp-spec.json  role-spec.json  arm-a-spec.json
    ../COLOR-01/themes.json          (anchor tokens)
    ../COLOR-01/search-palette.py    (colour maths, imported not copied)

This generator deliberately does NOT read the audit graph used by the auditor.
Keeping the audited pairs out of the generator's inputs is what makes a pass on
them evidence rather than tautology (asymmetry clause, F58).
"""

from __future__ import annotations

import hashlib
import importlib.util
import json
import math
import platform
import sys
from pathlib import Path

ALGORITHM_VERSION = "color-02-grammar-v1"
COMMAND = "python3 experiments/COLOR-02/build-system.py"
HERE = Path(__file__).resolve().parent
COLOR01 = HERE.parent / "COLOR-01"
GAMUT_EPSILON = 1e-12
ROUND_TO = 12

NEUTRAL_ANCHOR_TOKENS = ("ground", "surface", "muted", "ink")


# --------------------------------------------------------------------------- io


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_json(path: Path, value: object) -> None:
    path.write_text(f"{json.dumps(value, indent=2, ensure_ascii=False)}\n", encoding="utf-8")


def load_color01_maths() -> object:
    """Import COLOR-01's colour maths so both experiments share one implementation."""
    sys.dont_write_bytecode = True
    path = COLOR01 / "search-palette.py"
    spec = importlib.util.spec_from_file_location("color01_maths", path)
    module = importlib.util.module_from_spec(spec)
    sys.modules["color01_maths"] = module
    spec.loader.exec_module(module)
    return module


CM = load_color01_maths()


# ------------------------------------------------------------------------ colour


class Colour:
    """An 8-bit sRGB colour with the derived quantities COLOR-01 uses."""

    __slots__ = ("rgb", "linear", "oklab", "oklch", "luminance")

    def __init__(self, rgb: tuple[int, int, int]) -> None:
        self.rgb = rgb
        self.linear = tuple(CM.srgb_to_linear(channel / 255.0) for channel in rgb)
        self.oklab = CM.linear_srgb_to_oklab(self.linear)
        self.oklch = CM.oklab_to_oklch(self.oklab)
        self.luminance = 0.2126 * self.linear[0] + 0.7152 * self.linear[1] + 0.0722 * self.linear[2]

    @property
    def hex(self) -> str:
        return "#" + "".join(f"{channel:02x}" for channel in self.rgb)


def from_hex(value: str) -> Colour:
    return Colour((int(value[1:3], 16), int(value[3:5], 16), int(value[5:7], 16)))


def contrast(first: Colour, second: Colour) -> float:
    return CM.contrast_ratio(first, second)


def oklch_to_linear(lightness: float, chroma: float, hue: float) -> tuple[float, float, float]:
    return CM.oklab_to_linear_srgb(CM.oklch_to_oklab((lightness, chroma, hue)))


def in_gamut(linear: tuple[float, float, float]) -> bool:
    return all(-GAMUT_EPSILON <= channel <= 1.0 + GAMUT_EPSILON for channel in linear)


def gamut_map_chroma(lightness: float, chroma: float, hue: float, iterations: int) -> float:
    """Reduce chroma until in gamut, holding lightness and hue (never clip channels)."""
    if in_gamut(oklch_to_linear(lightness, chroma, hue)):
        return chroma
    low, high = 0.0, chroma
    for _ in range(iterations):
        middle = (low + high) / 2.0
        if in_gamut(oklch_to_linear(lightness, middle, hue)):
            low = middle
        else:
            high = middle
    return low


def quantize(lightness: float, chroma: float, hue: float) -> tuple[int, int, int]:
    linear = oklch_to_linear(lightness, chroma, hue)
    srgb = tuple(CM.linear_to_srgb(CM.clamp(channel)) for channel in linear)
    return tuple(int(math.floor(channel * 255.0 + 0.5)) for channel in srgb)


def rounded(values) -> list[float]:
    return [round(float(value), ROUND_TO) for value in values]


# ------------------------------------------------------------------------- ramps


def envelope_factor(lightness: float, gamma: float) -> float:
    return (4.0 * lightness * (1.0 - lightness)) ** gamma


def lightness_schedule(ramp_spec: dict, anchors: dict[str, Colour]) -> tuple[list[float], dict]:
    schedule_spec = ramp_spec["lightness_schedule"]
    steps = schedule_spec["steps"]
    values: dict[int, float] = {1: schedule_spec["step_1"]["value"]}
    for step_text, token in schedule_spec["anchors_from_color01"].items():
        values[int(step_text)] = anchors[token].oklch[0]
    known = sorted(values)
    for left, right in zip(known, known[1:]):
        span = right - left
        for offset in range(1, span):
            fraction = offset / span
            values[left + offset] = values[left] + (values[right] - values[left]) * fraction
    schedule = [values[step] for step in range(1, steps + 1)]
    for earlier, later in zip(schedule, schedule[1:]):
        if not later < earlier:
            raise AssertionError(f"lightness schedule is not strictly decreasing: {schedule}")
    trace = {
        "anchored_steps": {str(step): rounded([values[step]])[0] for step in known},
        "interpolated_steps": [step for step in range(1, steps + 1) if step not in known],
        "values": rounded(schedule),
    }
    return schedule, trace


def build_family(
    name: str,
    family_spec: dict,
    schedule: list[float],
    anchors: dict[str, Colour],
    ramp_spec: dict,
    calibrated_chroma: dict[str, float],
) -> tuple[list[Colour], list[dict]]:
    gamma = ramp_spec["chroma_envelope"]["gamma"]
    iterations = ramp_spec["gamut_mapping"]["iterations"]
    ramp: list[Colour] = []
    records: list[dict] = []

    if family_spec["kind"] == "neutral_drift":
        light = anchors[family_spec["hue_light_end_from"]]
        dark = anchors[family_spec["hue_dark_end_from"]]
        chroma_cap = max(anchors[token].oklch[1] for token in NEUTRAL_ANCHOR_TOKENS)
        span = light.oklab[0] - dark.oklab[0]
        for index, lightness in enumerate(schedule, start=1):
            raw = (lightness - dark.oklab[0]) / span
            fraction = CM.clamp(raw)
            a_axis = dark.oklab[1] + (light.oklab[1] - dark.oklab[1]) * fraction
            b_axis = dark.oklab[2] + (light.oklab[2] - dark.oklab[2]) * fraction
            chroma = math.hypot(a_axis, b_axis)
            hue = math.degrees(math.atan2(b_axis, a_axis)) % 360.0 if chroma > 1e-12 else 0.0
            capped = min(chroma, chroma_cap)
            mapped = gamut_map_chroma(lightness, capped, hue, iterations)
            colour = Colour(quantize(lightness, mapped, hue))
            ramp.append(colour)
            records.append({
                "step": index,
                "requested_oklch": rounded((lightness, mapped, hue)),
                "interpolation_fraction": rounded([fraction])[0],
                "fraction_clamped": raw != fraction,
                "chroma_before_cap": rounded([chroma])[0],
                "chroma_cap": rounded([chroma_cap])[0],
                "chroma_reduced_by_gamut_mapping": rounded([capped - mapped])[0],
                "realized_oklch": rounded(colour.oklch),
                "hex": colour.hex,
            })
        return ramp, records

    hue = family_spec.get("hue_degrees")
    if hue is None:
        hue = anchors[family_spec["hue_from"]].oklch[2]
    chroma_maximum = calibrated_chroma[name]
    drift = family_spec["hue_drift_degrees"]
    if drift != 0.0:
        raise AssertionError(f"family {name} declares non-zero hue drift; COLOR-02 forbids it")
    for index, lightness in enumerate(schedule, start=1):
        requested = chroma_maximum * envelope_factor(lightness, gamma)
        mapped = gamut_map_chroma(lightness, requested, hue, iterations)
        colour = Colour(quantize(lightness, mapped, hue))
        ramp.append(colour)
        records.append({
            "step": index,
            "requested_oklch": rounded((lightness, mapped, hue)),
            "envelope_factor": rounded([envelope_factor(lightness, gamma)])[0],
            "chroma_before_gamut_mapping": rounded([requested])[0],
            "chroma_reduced_by_gamut_mapping": rounded([requested - mapped])[0],
            "realized_oklch": rounded(colour.oklch),
            "hex": colour.hex,
        })
    return ramp, records


def calibrate_chroma(ramp_spec: dict, anchors: dict[str, Colour]) -> tuple[dict[str, float], dict]:
    """Pick each chromatic family's Cmax so the envelope reproduces its anchor chroma."""
    gamma = ramp_spec["chroma_envelope"]["gamma"]
    calibrated: dict[str, float] = {}
    trace: dict[str, dict] = {}
    for name, family in ramp_spec["families"].items():
        token = family.get("chroma_maximum_calibrated_from")
        if token is None:
            continue
        anchor = anchors[token]
        factor = envelope_factor(anchor.oklch[0], gamma)
        calibrated[name] = anchor.oklch[1] / factor
        trace[name] = {
            "anchor_token": token,
            "anchor_lightness": rounded([anchor.oklch[0]])[0],
            "anchor_chroma": rounded([anchor.oklch[1]])[0],
            "envelope_factor_at_anchor": rounded([factor])[0],
            "chroma_maximum": rounded([calibrated[name]])[0],
        }
    for name, family in ramp_spec["families"].items():
        shared = family.get("chroma_maximum_shared_with")
        if shared is not None:
            calibrated[name] = calibrated[shared]
            trace[name] = {"shared_with": shared, "chroma_maximum": rounded([calibrated[name]])[0]}
    return calibrated, trace


def verify_hue_separation(ramp_spec: dict, anchors: dict[str, Colour]) -> dict:
    minimum = ramp_spec["family_hue_separation_minimum_degrees"]["value"]
    hues: dict[str, float] = {}
    for name, family in ramp_spec["families"].items():
        if family["kind"] != "fixed_hue":
            continue
        hues[name] = family["hue_degrees"] if "hue_degrees" in family else anchors[family["hue_from"]].oklch[2]
    pairs = []
    names = sorted(hues)
    for left_index, left in enumerate(names):
        for right in names[left_index + 1:]:
            gap = CM.circular_hue_distance(hues[left], hues[right])
            pairs.append({"families": [left, right], "degrees": rounded([gap])[0], "passed": gap >= minimum})
    failures = [pair for pair in pairs if not pair["passed"]]
    if failures:
        raise AssertionError(f"chromatic families closer than the declared minimum: {failures}")
    return {
        "minimum_degrees": minimum,
        "hues": {name: rounded([value])[0] for name, value in hues.items()},
        "pairs": pairs,
        "actual_minimum_degrees": rounded([min(pair["degrees"] for pair in pairs)])[0],
    }


# ------------------------------------------------------------------- role solving


def dotted(mapping: dict, key: str):
    value = mapping
    for part in key.split("."):
        value = value[part]
    return value


def solve_series_jointly(
    role_spec: dict,
    thresholds: dict,
    ramps: dict[str, list[Colour]],
    resolved: dict[str, dict],
    entries: dict[str, dict],
) -> tuple[dict[str, int], dict]:
    """Choose all series steps together so the declared CVD floor is enforced, not merely reported."""
    spec = role_spec["series_separation"]
    members = spec["members"]
    normal_threshold = dotted(thresholds, spec["normal_threshold_key"])
    cvd_threshold = dotted(thresholds, spec["cvd_threshold_key"])

    candidates: dict[str, list[int]] = {}
    for role in members:
        entry = entries[role]
        target = entry["target"]
        threshold = dotted(thresholds, target["threshold_key"])
        against = resolved[target["against"]]["colour"]
        ramp = ramps[entry["family"]]
        candidates[role] = [
            step for step in range(1, len(ramp) + 1)
            if contrast(ramp[step - 1], against) >= threshold
        ]
        if not candidates[role]:
            raise AssertionError(f"{role}: no step reaches {threshold} against {target['against']}")

    def separated(chosen: dict[str, int]) -> tuple[bool, float, float]:
        colours = {role: ramps[entries[role]["family"]][step - 1] for role, step in chosen.items()}
        normal_minimum = min(
            CM.distance(colours[left].oklab, colours[right].oklab)
            for index, left in enumerate(members) for right in members[index + 1:]
        )
        cvd_minimum = min(
            CM.distance(
                CM.simulated_oklab(colours[left], deficiency, severity),
                CM.simulated_oklab(colours[right], deficiency, severity),
            )
            for deficiency in ("protan", "deutan", "tritan")
            for severity in range(11)
            for index, left in enumerate(members) for right in members[index + 1:]
        )
        return normal_minimum >= normal_threshold and cvd_minimum >= cvd_threshold, normal_minimum, cvd_minimum

    import itertools

    considered = 0
    best: tuple[float, dict] | None = None
    for combination in itertools.product(*(candidates[role] for role in members)):
        considered += 1
        chosen = dict(zip(members, combination))
        passed, normal_minimum, cvd_minimum = separated(chosen)
        if best is None or cvd_minimum > best[0]:
            best = (cvd_minimum, dict(chosen))
        if passed:
            return chosen, {
                "solver": "joint_lexicographic",
                "candidates_per_member": candidates,
                "combinations_considered": considered,
                "combinations_total": math.prod(len(candidates[role]) for role in members),
                "normal_minimum": rounded([normal_minimum])[0],
                "cvd_minimum": rounded([cvd_minimum])[0],
                "normal_threshold": normal_threshold,
                "cvd_threshold": cvd_threshold,
            }
    raise AssertionError(
        "no series assignment inside the declared families satisfies the declared separation floors; "
        f"best CVD minimum was {best[0]} at {best[1]} over {considered} combinations"
    )


def solve_arm_b(role_spec: dict, thresholds: dict, ramps: dict[str, list[Colour]]) -> tuple[dict, list[dict]]:
    resolved: dict[str, dict] = {}
    trace: list[dict] = []
    entries = {entry["role"]: entry for entry in role_spec["roles"]}
    series_members = set(role_spec["series_separation"]["members"])
    deferred: list[dict] = []
    for entry in role_spec["roles"]:
        role = entry["role"]
        family = entry["family"]
        if role in series_members:
            deferred.append(entry)
            continue
        ramp = ramps[family]
        assign = entry["assign"]
        record: dict = {"role": role, "family": family, "assign": assign["kind"]}

        if assign["kind"] == "anchor":
            step = assign["step"]
        elif assign["kind"] == "offset":
            step = resolved[assign["from"]]["step"] + assign["steps"]
            if not 1 <= step <= len(ramp):
                raise AssertionError(f"{role}: offset from {assign['from']} lands on step {step}, outside the ramp")
            record["offset_from"] = assign["from"]
        elif assign["kind"] == "search":
            target = entry["target"]
            threshold = dotted(thresholds, target["threshold_key"])
            against = resolved[target["against"]]["colour"]
            first_step = 1
            restrict = target.get("restrict", {})
            if "darker_than" in restrict:
                first_step = resolved[restrict["darker_than"]]["step"] + 1
            step = None
            scanned = []
            for candidate_step in range(first_step, len(ramp) + 1):
                candidate = ramp[candidate_step - 1]
                if target["kind"] == "contrast":
                    value = contrast(candidate, against)
                elif target["kind"] == "lightness_separation":
                    value = abs(candidate.oklab[0] - against.oklab[0])
                else:
                    raise AssertionError(f"unknown target kind {target['kind']}")
                scanned.append({"step": candidate_step, "value": rounded([value])[0]})
                if value >= threshold:
                    step = candidate_step
                    break
            if step is None:
                raise AssertionError(
                    f"{role}: no step in family {family} reaches {target['kind']} {threshold} "
                    f"against {target['against']}; scanned {scanned}"
                )
            record.update({
                "target_kind": target["kind"],
                "target_against": target["against"],
                "threshold_key": target["threshold_key"],
                "threshold": threshold,
                "first_step_considered": first_step,
                "achieved": scanned[-1]["value"],
                "scan": scanned,
            })
        else:
            raise AssertionError(f"unknown assign kind {assign['kind']}")

        colour = ramp[step - 1]
        resolved[role] = {"family": family, "step": step, "colour": colour, "alpha": entry.get("alpha")}
        record.update({"step": step, "hex": colour.hex})
        trace.append(record)

    chosen, solver_trace = solve_series_jointly(role_spec, thresholds, ramps, resolved, entries)
    for entry in deferred:
        role = entry["role"]
        family = entry["family"]
        step = chosen[role]
        colour = ramps[family][step - 1]
        resolved[role] = {"family": family, "step": step, "colour": colour, "alpha": entry.get("alpha")}
        trace.append({
            "role": role,
            "family": family,
            "assign": "search_joint",
            "target_kind": entry["target"]["kind"],
            "target_against": entry["target"]["against"],
            "threshold_key": entry["target"]["threshold_key"],
            "step": step,
            "hex": colour.hex,
            "joint_solver": solver_trace,
        })
    return resolved, trace


def evaluate_expression(expression, tokens: dict[str, Colour]) -> Colour:
    if isinstance(expression, str):
        if expression == "white":
            return Colour((255, 255, 255))
        if expression == "black":
            return Colour((0, 0, 0))
        return tokens[expression]
    operator, left, right, proportion = expression
    if operator != "mix":
        raise AssertionError(f"unknown arm-A operator {operator}")
    first = evaluate_expression(left, tokens).rgb
    second = evaluate_expression(right, tokens).rgb
    mixed = tuple(
        int(math.floor(first[index] * (1.0 - proportion) + second[index] * proportion + 0.5))
        for index in range(3)
    )
    return Colour(mixed)


def solve_arm_a(recipe: dict, tokens: dict[str, Colour], roles: list[str], alphas: dict[str, float]) -> dict:
    resolved: dict[str, dict] = {}
    for role in roles:
        expression = recipe[role]
        colour = evaluate_expression(expression, tokens)
        resolved[role] = {
            "colour": colour,
            "alpha": alphas.get(role),
            "expression": expression,
        }
    return resolved


# ---------------------------------------------------------------------- reporting


def collisions(resolved: dict, pairs: list[list[str]]) -> list[dict]:
    found = []
    for left, right in pairs:
        left_hex = resolved[left]["colour"].hex
        right_hex = resolved[right]["colour"].hex
        if left_hex == right_hex:
            found.append({"roles": [left, right], "hex": left_hex})
    return found


def depth_ladder_report(resolved: dict, role_spec: dict, thresholds: dict) -> dict:
    ladder = role_spec["depth_ladder"]
    threshold = dotted(thresholds, ladder["threshold_key"])
    order = ladder["order_light_to_dark"]
    lightness = [resolved[role]["colour"].oklab[0] for role in order]
    gaps = [earlier - later for earlier, later in zip(lightness, lightness[1:])]
    return {
        "order_light_to_dark": order,
        "lightness": rounded(lightness),
        "gaps": rounded(gaps),
        "threshold_key": ladder["threshold_key"],
        "threshold": threshold,
        "monotone": all(gap > 0 for gap in gaps),
        "minimum_gap": rounded([min(gaps)])[0],
        "passed": all(gap >= threshold for gap in gaps),
    }


def state_ladder_report(resolved: dict, role_spec: dict, thresholds: dict) -> dict:
    ladder = role_spec["state_ladder"]
    threshold = dotted(thresholds, ladder["evenness_threshold_key"])
    order = ladder["order"]
    lightness = [resolved[role]["colour"].oklab[0] for role in order]
    steps = [abs(earlier - later) for earlier, later in zip(lightness, lightness[1:])]
    ratio = max(steps) / min(steps) if min(steps) > 0 else float("inf")
    return {
        "order": order,
        "lightness": rounded(lightness),
        "steps": rounded(steps),
        "evenness_ratio": rounded([ratio])[0] if ratio != float("inf") else "inf",
        "threshold_key": ladder["evenness_threshold_key"],
        "threshold": threshold,
        "monotone": all(later < earlier for earlier, later in zip(lightness, lightness[1:])),
        "passed": ratio <= threshold and all(later < earlier for earlier, later in zip(lightness, lightness[1:])),
    }


def series_report(resolved: dict, role_spec: dict, thresholds: dict) -> dict:
    spec = role_spec["series_separation"]
    normal_threshold = dotted(thresholds, spec["normal_threshold_key"])
    cvd_threshold = dotted(thresholds, spec["cvd_threshold_key"])
    members = spec["members"]
    normal = []
    for left_index, left in enumerate(members):
        for right in members[left_index + 1:]:
            value = CM.distance(resolved[left]["colour"].oklab, resolved[right]["colour"].oklab)
            normal.append({"roles": [left, right], "oklab_distance": rounded([value])[0], "passed": value >= normal_threshold})
    simulations = []
    for deficiency in ("protan", "deutan", "tritan"):
        for severity_index in range(11):
            for left_index, left in enumerate(members):
                for right in members[left_index + 1:]:
                    left_sim = CM.simulated_oklab(resolved[left]["colour"], deficiency, severity_index)
                    right_sim = CM.simulated_oklab(resolved[right]["colour"], deficiency, severity_index)
                    value = CM.distance(left_sim, right_sim)
                    simulations.append({
                        "deficiency": deficiency,
                        "severity": round(severity_index / 10.0, 1),
                        "roles": [left, right],
                        "oklab_distance": rounded([value])[0],
                        "passed": value >= cvd_threshold,
                    })
    return {
        "normal_threshold_key": spec["normal_threshold_key"],
        "normal_threshold": normal_threshold,
        "normal": normal,
        "normal_minimum": rounded([min(item["oklab_distance"] for item in normal)])[0],
        "cvd_threshold_key": spec["cvd_threshold_key"],
        "cvd_threshold": cvd_threshold,
        "cvd_simulation_count": len(simulations),
        "cvd_minimum": rounded([min(item["oklab_distance"] for item in simulations)])[0],
        "cvd_minimum_at": min(simulations, key=lambda item: item["oklab_distance"]),
        "cvd_failures": [item for item in simulations if not item["passed"]],
        "all_normal_passed": all(item["passed"] for item in normal),
        "all_cvd_passed": all(item["passed"] for item in simulations),
    }


def optimized_pairs_of(role_spec: dict) -> dict:
    """What the generator actually optimises — written out so the auditor can classify."""
    targets = []
    for entry in role_spec["roles"]:
        target = entry.get("target")
        if target is None:
            continue
        targets.append({"roles": [entry["role"], target["against"]], "measure": target["kind"]})
    named = set()
    for entry in role_spec["roles"]:
        named.add(entry["role"])
    pairs_named = [list(pair) for pair in role_spec["required_distinct_pairs"]]
    for block in ("series_separation",):
        members = role_spec[block]["members"]
        for left_index, left in enumerate(members):
            for right in members[left_index + 1:]:
                pairs_named.append([left, right])
    for block, key in (("depth_ladder", "order_light_to_dark"), ("state_ladder", "order")):
        order = role_spec[block][key]
        for left_index, left in enumerate(order):
            for right in order[left_index + 1:]:
                pairs_named.append([left, right])
    return {
        "optimized_targets": targets,
        "named_pairs": pairs_named,
        "roles": sorted(named),
    }


def css_for(arm: str, resolved: dict, roles: list[str], shared: dict) -> str:
    lines = [
        f"/* COLOR-02 arm {arm} — generated by {COMMAND}. Do not edit by hand. */",
        ":root {",
    ]
    for role in roles:
        colour = resolved[role]["colour"]
        alpha = resolved[role].get("alpha")
        if alpha is None:
            lines.append(f"  --color-{role}: {colour.hex};")
        else:
            red, green, blue = colour.rgb
            lines.append(f"  --color-{role}: rgba({red}, {green}, {blue}, {alpha});")
        if role in ("surface-high", "text-primary"):
            red, green, blue = colour.rgb
            lines.append(f"  --rgb-{role}: {red}, {green}, {blue};")
    lines.append(f"  --glass-alpha: {shared['glass_alpha']};")
    lines.append("}")
    return "\n".join(lines) + "\n"


# --------------------------------------------------------------------- self tests


def self_tests(ramps: dict[str, list[Colour]], anchors: dict[str, Colour], calibration: dict) -> dict:
    results = {}

    black, white = Colour((0, 0, 0)), Colour((255, 255, 255))
    value = contrast(black, white)
    if abs(value - 21.0) > 1e-12:
        raise AssertionError(f"black/white contrast {value}, expected 21")
    results["black_white_contrast"] = rounded([value])[0]

    round_trips = {}
    for token, colour in anchors.items():
        lightness, chroma, hue = colour.oklch
        again = quantize(lightness, chroma, hue)
        round_trips[token] = {"hex": colour.hex, "round_trip": Colour(again).hex, "identical": again == colour.rgb}
    if not all(item["identical"] for item in round_trips.values()):
        raise AssertionError(f"OKLCH round trip changed a byte: {round_trips}")
    results["anchor_round_trip"] = round_trips

    for family, ramp in ramps.items():
        lightness = [colour.oklab[0] for colour in ramp]
        if any(later > earlier for earlier, later in zip(lightness, lightness[1:])):
            raise AssertionError(f"family {family} realized lightness is not monotone: {rounded(lightness)}")
    results["all_families_monotone_in_realized_lightness"] = True

    for family, trace in calibration.items():
        if "envelope_factor_at_anchor" not in trace:
            continue
        reproduced = trace["chroma_maximum"] * trace["envelope_factor_at_anchor"]
        if abs(reproduced - trace["anchor_chroma"]) > 1e-9:
            raise AssertionError(f"chroma calibration for {family} does not reproduce its anchor")
    results["chroma_calibration_reproduces_anchor"] = True

    mixed = evaluate_expression(["mix", "white", "black", 0.5], {})
    if mixed.rgb != (128, 128, 128):
        raise AssertionError(f"sRGB mix midpoint is {mixed.rgb}, expected (128, 128, 128)")
    results["srgb_mix_midpoint"] = mixed.hex

    return results


# --------------------------------------------------------------------------- main


def main() -> int:
    thresholds_path = HERE / "thresholds.json"
    ramp_path = HERE / "ramp-spec.json"
    role_path = HERE / "role-spec.json"
    arm_a_path = HERE / "arm-a-spec.json"
    themes_path = COLOR01 / "themes.json"
    maths_path = COLOR01 / "search-palette.py"

    thresholds = read_json(thresholds_path)
    ramp_spec = read_json(ramp_path)
    role_spec = read_json(role_path)
    arm_a_spec = read_json(arm_a_path)
    registry = read_json(themes_path)

    anchor_spec = ramp_spec["anchor_source"]
    palette = next(
        item for item in registry["themes"][anchor_spec["theme"]]["palettes"]
        if item["id"] == anchor_spec["palette"]
    )
    anchors = {token: from_hex(value) for token, value in palette["tokens"].items()}

    schedule, schedule_trace = lightness_schedule(ramp_spec, anchors)
    calibrated, calibration_trace = calibrate_chroma(ramp_spec, anchors)
    hue_separation = verify_hue_separation(ramp_spec, anchors)

    ramps: dict[str, list[Colour]] = {}
    ramp_records: dict[str, list[dict]] = {}
    for family, family_spec in ramp_spec["families"].items():
        ramps[family], ramp_records[family] = build_family(
            family, family_spec, schedule, anchors, ramp_spec, calibrated
        )

    tests = self_tests(ramps, anchors, calibration_trace)

    roles = [entry["role"] for entry in role_spec["roles"]]
    alphas = {entry["role"]: entry["alpha"] for entry in role_spec["roles"] if "alpha" in entry}

    resolved_b, trace_b = solve_arm_b(role_spec, thresholds, ramps)
    resolved_a0 = solve_arm_a(arm_a_spec["a0_mapping"], anchors, roles, alphas)
    resolved_a1 = solve_arm_a(arm_a_spec["a1_recipe"], anchors, roles, alphas)

    arms = {"a0": resolved_a0, "a1": resolved_a1, "b": resolved_b}
    shared = arm_a_spec["shared_structure"]

    arm_reports = {}
    for arm, resolved in arms.items():
        arm_reports[arm] = {
            "tokens": {role: resolved[role]["colour"].hex for role in roles},
            "alpha": {role: resolved[role].get("alpha") for role in roles if resolved[role].get("alpha") is not None},
            "distinct_colours": len({resolved[role]["colour"].hex for role in roles}),
            "role_collisions": collisions(resolved, role_spec["required_distinct_pairs"]),
            "depth_ladder": depth_ladder_report(resolved, role_spec, thresholds),
            "state_ladder": state_ladder_report(resolved, role_spec, thresholds),
            "series": series_report(resolved, role_spec, thresholds),
        }
        (HERE / f"arm-{arm}.css").write_text(css_for(arm, resolved, roles, shared), encoding="utf-8")

    system = {
        "schema_version": 1,
        "algorithm_version": ALGORITHM_VERSION,
        "roles": roles,
        "lightness_schedule": schedule_trace,
        "chroma_calibration": calibration_trace,
        "family_hue_separation": hue_separation,
        "ramps": ramp_records,
        "arm_b_resolution": trace_b,
        "arms": {arm: report["tokens"] for arm, report in arm_reports.items()},
        "optimized_surface": optimized_pairs_of(role_spec),
    }
    write_json(HERE / "system.json", system)

    receipt = {
        "schema_version": 1,
        "algorithm_version": ALGORITHM_VERSION,
        "command": COMMAND,
        "runtime": {
            "python": platform.python_version(),
            "implementation": platform.python_implementation(),
            "note": "dicatat agar perbedaan floating-point lintas runtime tidak tersamarkan, seperti COLOR-01",
        },
        "determinism": {
            "sampling": "none",
            "randomness": "none",
            "token_resolution": "1/255 per channel",
            "derived_precision": f"1e-{ROUND_TO}",
        },
        "inputs_sha256": {
            "build_system_py": sha256(Path(__file__)),
            "thresholds_json": sha256(thresholds_path),
            "ramp_spec_json": sha256(ramp_path),
            "role_spec_json": sha256(role_path),
            "arm_a_spec_json": sha256(arm_a_path),
            "color01_themes_json": sha256(themes_path),
            "color01_search_palette_py": sha256(maths_path),
        },
        "colour_maths": {
            "imported_from": "experiments/COLOR-01/search-palette.py",
            "reason": "satu implementasi untuk dua eksperimen; selisih antar lengan tidak boleh lahir dari konversi yang berbeda",
            "file_unmodified_sha256": sha256(maths_path),
        },
        "anchors": {
            token: {"hex": colour.hex, "oklch": rounded(colour.oklch)}
            for token, colour in anchors.items()
        },
        "self_tests": tests,
        "arms": arm_reports,
        "shared_specimen_structure": shared,
        "claims": {
            "constraint_status": "constraint-valid pada sasaran yang dideklarasikan role-spec.json",
            "taste_status": "BELUM TERUJI — generator ini tidak mengklaim mutu, keindahan, atau kelayakan kirim",
            "gate_use": "dilarang dipakai sebagai pemilih best-of-n (ATURAN-HARNESS.md 3.6)",
        },
    }
    write_json(HERE / "receipt.json", receipt)

    for arm in ("a0", "a1", "b"):
        report = arm_reports[arm]
        print(
            f"arm {arm}: {report['distinct_colours']} warna berbeda untuk {len(roles)} peran, "
            f"{len(report['role_collisions'])} tabrakan pada pasangan yang wajib berbeda"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
