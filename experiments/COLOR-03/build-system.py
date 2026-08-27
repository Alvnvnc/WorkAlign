#!/usr/bin/env python3
"""Build four arms of the COLOR-03 specimen: A0, A1, B (COLOR-02 rules), C (repaired).

Deterministic: no sampling, no randomness, no network. Every threshold is read
from thresholds.json by dotted key and never written as a constant here (F169).

Inputs read, and nothing else:
    thresholds.json  ramp-spec.json  role-spec-v1.json  role-spec-v2.json
    arm-a-spec.json
    ../COLOR-02/{thresholds,ramp-spec,role-spec,arm-a-spec,system}.json
    ../COLOR-02/build-system.py     (ramp + arm-A machinery, imported not copied)
    ../COLOR-01/themes.json         (anchor tokens)
    ../COLOR-01/search-palette.py   (colour maths, imported not copied)

Two guards make the comparison mean something and both fail hard:

  * arm B must reproduce COLOR-02's arm B byte for byte on the 26 roles COLOR-02
    had. If it does not, B is not COLOR-02 and B->C measures nothing.
  * every threshold COLOR-03 declares as inherited must equal COLOR-02's value,
    read from COLOR-02's file at run time.

This generator deliberately does NOT read the audit graph used by the auditor.
Keeping the audited pairs out of the generator's inputs is what makes a pass on
them evidence rather than tautology (asymmetry clause, F58).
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

ALGORITHM_VERSION = "color-03-reach-v1"
COMMAND = "python3 experiments/COLOR-03/build-system.py"
HERE = Path(__file__).resolve().parent
COLOR01 = HERE.parent / "COLOR-01"
COLOR02 = HERE.parent / "COLOR-02"


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_json(path: Path, value: object) -> None:
    path.write_text(f"{json.dumps(value, indent=2, ensure_ascii=False)}\n", encoding="utf-8")


def load_module(path: Path, name: str):
    """Import a sibling experiment's module so all three share one implementation."""
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


CB = load_module(COLOR02 / "build-system.py", "color02_build")
Colour = CB.Colour
contrast = CB.contrast
dotted = CB.dotted
rounded = CB.rounded


# ------------------------------------------------------------ spec inheritance


def resolve_spec(path: Path, chain: list[str] | None = None) -> dict:
    """Resolve an `inherit` chain. COLOR-03 never copies a COLOR-02 value; it merges."""
    chain = list(chain or [])
    spec = read_json(path)
    chain.append(str(path))
    parent = spec.get("inherit")
    if parent is None:
        spec["_inheritance_chain"] = chain
        return spec

    handled = {
        "inherit", "overrides", "roles_added", "roles_replaced",
        "required_distinct_pairs_added", "a0_mapping_additions", "a1_recipe_additions",
    }
    base = resolve_spec((path.parent / parent).resolve(), chain)
    merged = dict(base)
    merged.pop("inherit", None)
    for key, value in spec.items():
        if key not in handled:
            merged[key] = value

    if "roles_added" in spec:
        merged["roles"] = list(base["roles"]) + list(spec["roles_added"])
    if "roles_replaced" in spec:
        replacements = {entry["role"]: entry for entry in spec["roles_replaced"]}
        unknown = sorted(set(replacements) - {entry["role"] for entry in merged["roles"]})
        if unknown:
            raise AssertionError(f"roles_replaced names roles that do not exist: {unknown}")
        merged["roles"] = [replacements.get(entry["role"], entry) for entry in merged["roles"]]
    if "required_distinct_pairs_added" in spec:
        merged["required_distinct_pairs"] = (
            list(base["required_distinct_pairs"]) + list(spec["required_distinct_pairs_added"])
        )
    if "joint_solves" in spec:
        merged["joint_solves"] = spec["joint_solves"]
    if "a0_mapping_additions" in spec:
        merged["a0_mapping"] = {**base["a0_mapping"], **spec["a0_mapping_additions"]}
    if "a1_recipe_additions" in spec:
        merged["a1_recipe"] = {**base["a1_recipe"], **spec["a1_recipe_additions"]}
    for key, value in spec.get("overrides", {}).items():
        merged[key] = value

    merged["_inheritance_chain"] = chain
    merged["_local_keys"] = sorted(key for key in spec if not key.startswith("_"))
    return merged


# --------------------------------------------------------------- role solving


def evaluate_target(target: dict, candidate: Colour, lookup, thresholds: dict) -> tuple[bool, dict]:
    threshold = dotted(thresholds, target["threshold_key"])
    kind = target["kind"]
    if kind == "contrast":
        value = contrast(candidate, lookup(target["against"]))
        return value >= threshold, {"against": target["against"], "value": rounded([value])[0]}
    if kind == "lightness_separation":
        value = abs(candidate.oklab[0] - lookup(target["against"]).oklab[0])
        return value >= threshold, {"against": target["against"], "value": rounded([value])[0]}
    if kind == "contrast_against_all":
        values = {name: contrast(candidate, lookup(name)) for name in target["against_all"]}
        worst = min(values.values())
        return worst >= threshold, {
            "against_all": {name: rounded([value])[0] for name, value in values.items()},
            "worst": rounded([worst])[0],
            "worst_against": min(values, key=values.get),
        }
    raise AssertionError(f"unknown target kind {kind}")


def solve_joint_group(group, entries, thresholds, ramps, resolved) -> tuple[dict[str, int], dict]:
    """Solve a set of roles together because their targets reference each other.

    Same selection rule as COLOR-02's series solver: odometer over the declared
    order, first member moving slowest, first feasible combination wins — which
    is the earliest solution in the light-to-dark sense.
    """
    searchers = group["odometer_order"]
    members = group["roles"]
    ranges = [range(1, len(ramps[entries[role]["family"]]) + 1) for role in searchers]

    considered = 0
    rejected_out_of_ramp = 0
    for combination in itertools.product(*ranges):
        considered += 1
        steps = dict(zip(searchers, combination))
        broken = False
        for role in members:
            if role in steps:
                continue
            assign = entries[role]["assign"]
            if assign["kind"] != "offset":
                raise AssertionError(f"{role}: only offset members may be derived inside a joint solve")
            step = steps[assign["from"]] + assign["steps"]
            if not 1 <= step <= len(ramps[entries[role]["family"]]):
                broken = True
                break
            steps[role] = step
        if broken:
            rejected_out_of_ramp += 1
            continue

        def lookup(role: str) -> Colour:
            if role in steps:
                return ramps[entries[role]["family"]][steps[role] - 1]
            return resolved[role]["colour"]

        checks = {}
        satisfied = True
        for role in members:
            target = entries[role].get("target")
            if target is None:
                continue
            passed, detail = evaluate_target(target, lookup(role), lookup, thresholds)
            checks[role] = {"passed": passed, **detail}
            if not passed:
                satisfied = False
                break
        if satisfied:
            return steps, {
                "solver": "joint_odometer_lexicographic",
                "odometer_order": searchers,
                "combinations_considered": considered,
                "combinations_total": len(list(itertools.product(*ranges))),
                "rejected_offset_outside_ramp": rejected_out_of_ramp,
                "checks_at_solution": checks,
            }
    raise AssertionError(
        f"joint solve {group['id']} has no solution inside the declared step space "
        f"({considered} combinations tried)"
    )


def solve_grammar(role_spec: dict, thresholds: dict, ramps: dict) -> tuple[dict, list[dict]]:
    entries = {entry["role"]: entry for entry in role_spec["roles"]}
    series_members = set(role_spec["series_separation"]["members"])
    groups = role_spec.get("joint_solves", [])
    group_of = {role: group for group in groups for role in group["roles"]}

    resolved: dict[str, dict] = {}
    trace: list[dict] = []
    settled: set[str] = set()
    deferred: list[dict] = []

    def lookup(role: str) -> Colour:
        return resolved[role]["colour"]

    def commit(role: str, step: int, record: dict) -> None:
        family = entries[role]["family"]
        colour = ramps[family][step - 1]
        resolved[role] = {"family": family, "step": step, "colour": colour, "alpha": entries[role].get("alpha")}
        settled.add(role)
        trace.append({**record, "role": role, "family": family, "step": step, "hex": colour.hex})

    for entry in role_spec["roles"]:
        role = entry["role"]
        if role in settled:
            continue
        if role in series_members:
            deferred.append(entry)
            continue

        if role in group_of:
            group = group_of[role]
            steps, group_trace = solve_joint_group(group, entries, thresholds, ramps, resolved)
            for member in group["roles"]:
                commit(member, steps[member], {
                    "assign": "joint",
                    "joint_solve": group["id"],
                    "target_kind": (entries[member].get("target") or {}).get("kind"),
                })
            trace.append({"joint_solve": group["id"], "detail": group_trace})
            continue

        assign = entry["assign"]
        family = entry["family"]
        ramp = ramps[family]

        if assign["kind"] == "anchor":
            commit(role, assign["step"], {"assign": "anchor"})
            continue
        if assign["kind"] == "offset":
            step = resolved[assign["from"]]["step"] + assign["steps"]
            if not 1 <= step <= len(ramp):
                raise AssertionError(f"{role}: offset from {assign['from']} lands on step {step}, outside the ramp")
            commit(role, step, {"assign": "offset", "offset_from": assign["from"]})
            continue
        if assign["kind"] != "search":
            raise AssertionError(f"unknown assign kind {assign['kind']}")

        target = entry["target"]
        first_step = 1
        restrict = target.get("restrict", {})
        if "darker_than" in restrict:
            first_step = resolved[restrict["darker_than"]]["step"] + 1
        chosen = None
        scan = []
        for step in range(first_step, len(ramp) + 1):
            passed, detail = evaluate_target(target, ramp[step - 1], lookup, thresholds)
            scan.append({"step": step, **detail})
            if passed:
                chosen = step
                break
        if chosen is None:
            raise AssertionError(
                f"{role}: no step in family {family} satisfies {target['kind']} "
                f"{dotted(thresholds, target['threshold_key'])}; scanned {scan}"
            )
        commit(role, chosen, {
            "assign": "search",
            "target_kind": target["kind"],
            "threshold_key": target["threshold_key"],
            "threshold": dotted(thresholds, target["threshold_key"]),
            "first_step_considered": first_step,
            "achieved": scan[-1],
            "scan": scan,
        })

    chosen, solver_trace = CB.solve_series_jointly(role_spec, thresholds, ramps, resolved, entries)
    for entry in deferred:
        role = entry["role"]
        commit(role, chosen[role], {
            "assign": "search_joint",
            "target_kind": entry["target"]["kind"],
            "target_against": entry["target"]["against"],
            "threshold_key": entry["target"]["threshold_key"],
            "joint_solver": solver_trace,
        })
    return resolved, trace


# ------------------------------------------------------------------- reporting


def optimized_surface(role_spec: dict) -> dict:
    """What the generator actually optimises, written out so a reader can check the classifier."""
    targets = []
    for entry in role_spec["roles"]:
        target = entry.get("target")
        if target is None:
            continue
        if target["kind"] == "contrast_against_all":
            for against in target["against_all"]:
                targets.append({"roles": [entry["role"], against], "measure": "contrast"})
        else:
            targets.append({"roles": [entry["role"], target["against"]], "measure": target["kind"]})
    named = [list(pair) for pair in role_spec["required_distinct_pairs"]]
    members = role_spec["series_separation"]["members"]
    for left, right in itertools.combinations(members, 2):
        named.append([left, right])
    for block, key in (("depth_ladder", "order_light_to_dark"), ("state_ladder", "order")):
        for left, right in itertools.combinations(role_spec[block][key], 2):
            named.append([left, right])
    return {"optimized_targets": targets, "named_pairs": named,
            "roles": sorted(entry["role"] for entry in role_spec["roles"])}


def css_for(arm: str, resolved: dict, roles: list[str], shared: dict) -> str:
    lines = [f"/* COLOR-03 arm {arm} — generated by {COMMAND}. Do not edit by hand. */", ":root {"]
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


# ----------------------------------------------------------------------- guards


def verify_inherited_thresholds(thresholds: dict) -> dict:
    """COLOR-03's numbers are a verified mirror of COLOR-02's, never a silent copy."""
    declared = Path(thresholds["inherits"]["file"])
    parent_path = HERE.parent.parent / declared
    if parent_path.resolve() != (COLOR02 / "thresholds.json").resolve():
        raise AssertionError(f"inherits.file menunjuk {parent_path}, bukan berkas ambang COLOR-02")
    parent = read_json(parent_path)
    checked = {}
    drifted = []
    for key in thresholds["inherits"]["keys"]:
        mine, theirs = dotted(thresholds, key), dotted(parent, key)
        checked[key] = {"color03": mine, "color02": theirs, "identical": mine == theirs}
        if mine != theirs:
            drifted.append(key)
    if drifted:
        raise AssertionError(f"ambang COLOR-03 menyimpang dari COLOR-02 pada {drifted}; hasil tidak sebanding")
    return {"source": "experiments/COLOR-02/thresholds.json", "keys_checked": len(checked),
            "all_identical": True, "detail": checked}


def verify_arm_b_reproduces_color02(resolved_b: dict) -> dict:
    expected = read_json(COLOR02 / "system.json")["arms"]["b"]
    mismatches = []
    for role, hex_value in expected.items():
        actual = resolved_b[role]["colour"].hex
        if actual != hex_value:
            mismatches.append({"role": role, "color02": hex_value, "color03_arm_b": actual})
    if mismatches:
        raise AssertionError(
            "lengan B TIDAK mereproduksi COLOR-02; perbandingan B->C batal. " f"Selisih: {mismatches}"
        )
    return {"source": "experiments/COLOR-02/system.json -> arms.b", "roles_compared": len(expected),
            "all_identical": True}


def verify_v2_diff(v1: dict, v2: dict) -> dict:
    by_v1 = {entry["role"]: entry for entry in v1["roles"]}
    by_v2 = {entry["role"]: entry for entry in v2["roles"]}
    added = sorted(set(by_v2) - set(by_v1))
    removed = sorted(set(by_v1) - set(by_v2))
    changed = sorted(role for role in by_v1 if role in by_v2 and by_v1[role] != by_v2[role])
    declared = v2["diff_summary"]
    report = {"roles_added": added, "roles_removed": removed, "roles_changed": changed,
              "declared": declared}
    if added or removed:
        raise AssertionError(f"v2 menambah/menghapus peran ({added}/{removed}); protokol COLOR-03 dilanggar")
    if len(changed) != declared["roles_changed"]:
        raise AssertionError(f"v2 mengubah {len(changed)} peran ({changed}), dideklarasikan {declared['roles_changed']}")
    if v1.get("joint_solves"):
        raise AssertionError("v1 tidak boleh punya joint_solves; itu perbaikan milik v2")
    return report


# --------------------------------------------------------------------- main


def main() -> int:
    paths = {
        "thresholds_json": HERE / "thresholds.json",
        "ramp_spec_json": HERE / "ramp-spec.json",
        "role_spec_v1_json": HERE / "role-spec-v1.json",
        "role_spec_v2_json": HERE / "role-spec-v2.json",
        "arm_a_spec_json": HERE / "arm-a-spec.json",
        "color02_thresholds_json": COLOR02 / "thresholds.json",
        "color02_ramp_spec_json": COLOR02 / "ramp-spec.json",
        "color02_role_spec_json": COLOR02 / "role-spec.json",
        "color02_arm_a_spec_json": COLOR02 / "arm-a-spec.json",
        "color02_system_json": COLOR02 / "system.json",
        "color02_build_system_py": COLOR02 / "build-system.py",
        "color01_themes_json": COLOR01 / "themes.json",
        "color01_search_palette_py": COLOR01 / "search-palette.py",
        "build_system_py": Path(__file__).resolve(),
    }

    thresholds = read_json(paths["thresholds_json"])
    threshold_mirror = verify_inherited_thresholds(thresholds)

    ramp_spec = resolve_spec(paths["ramp_spec_json"])
    role_v1 = resolve_spec(paths["role_spec_v1_json"])
    role_v2 = resolve_spec(paths["role_spec_v2_json"])
    arm_a_spec = resolve_spec(paths["arm_a_spec_json"])
    v2_diff = verify_v2_diff(role_v1, role_v2)

    registry = read_json(paths["color01_themes_json"])
    anchor_spec = ramp_spec["anchor_source"]
    palette = next(
        item for item in registry["themes"][anchor_spec["theme"]]["palettes"]
        if item["id"] == anchor_spec["palette"]
    )
    anchors = {token: CB.from_hex(value) for token, value in palette["tokens"].items()}

    schedule, schedule_trace = CB.lightness_schedule(ramp_spec, anchors)
    calibrated, calibration_trace = CB.calibrate_chroma(ramp_spec, anchors)
    hue_separation = CB.verify_hue_separation(ramp_spec, anchors)

    ramps: dict[str, list[Colour]] = {}
    ramp_records: dict[str, list[dict]] = {}
    for family, family_spec in ramp_spec["families"].items():
        ramps[family], ramp_records[family] = CB.build_family(
            family, family_spec, schedule, anchors, ramp_spec, calibrated
        )

    tests = CB.self_tests(ramps, anchors, calibration_trace)

    roles = [entry["role"] for entry in role_v1["roles"]]
    alphas = {entry["role"]: entry["alpha"] for entry in role_v1["roles"] if "alpha" in entry}
    if [entry["role"] for entry in role_v2["roles"]] != roles:
        raise AssertionError("urutan peran v1 dan v2 berbeda; kedua lengan tidak sebanding")

    resolved_b, trace_b = solve_grammar(role_v1, thresholds, ramps)
    resolved_c, trace_c = solve_grammar(role_v2, thresholds, ramps)
    arm_b_guard = verify_arm_b_reproduces_color02(resolved_b)

    resolved_a0 = CB.solve_arm_a(arm_a_spec["a0_mapping"], anchors, roles, alphas)
    resolved_a1 = CB.solve_arm_a(arm_a_spec["a1_recipe"], anchors, roles, alphas)

    arms = {"a0": resolved_a0, "a1": resolved_a1, "b": resolved_b, "c": resolved_c}
    spec_of = {"a0": role_v1, "a1": role_v1, "b": role_v1, "c": role_v2}
    shared = arm_a_spec["shared_structure"]

    arm_reports = {}
    for arm, resolved in arms.items():
        role_spec = spec_of[arm]
        arm_reports[arm] = {
            "rule_file": "role-spec-v2.json" if arm == "c" else "role-spec-v1.json",
            "tokens": {role: resolved[role]["colour"].hex for role in roles},
            "alpha": {role: resolved[role].get("alpha") for role in roles if resolved[role].get("alpha") is not None},
            "distinct_colours": len({resolved[role]["colour"].hex for role in roles}),
            "role_collisions": CB.collisions(resolved, role_spec["required_distinct_pairs"]),
            "depth_ladder": CB.depth_ladder_report(resolved, role_spec, thresholds),
            "state_ladder": CB.state_ladder_report(resolved, role_spec, thresholds),
            "series": CB.series_report(resolved, role_spec, thresholds),
        }
        (HERE / f"arm-{arm}.css").write_text(css_for(arm, resolved, roles, shared), encoding="utf-8")

    write_json(HERE / "role-spec-v1-resolved.json", role_v1)
    write_json(HERE / "role-spec-v2-resolved.json", role_v2)

    system = {
        "schema_version": 1,
        "algorithm_version": ALGORITHM_VERSION,
        "roles": roles,
        "role_count": len(roles),
        "lightness_schedule": schedule_trace,
        "chroma_calibration": calibration_trace,
        "family_hue_separation": hue_separation,
        "ramps": ramp_records,
        "arm_b_resolution": trace_b,
        "arm_c_resolution": trace_c,
        "arms": {arm: report["tokens"] for arm, report in arm_reports.items()},
        "optimized_surface_v1": optimized_surface(role_v1),
        "optimized_surface_v2": optimized_surface(role_v2),
    }
    write_json(HERE / "system.json", system)

    receipt = {
        "schema_version": 1,
        "algorithm_version": ALGORITHM_VERSION,
        "command": COMMAND,
        "runtime": {
            "python": platform.python_version(),
            "implementation": platform.python_implementation(),
            "note": "dicatat agar perbedaan floating-point lintas runtime tidak tersamarkan",
        },
        "determinism": {"sampling": "none", "randomness": "none",
                        "token_resolution": "1/255 per channel", "derived_precision": f"1e-{CB.ROUND_TO}"},
        "inputs_sha256": {name: sha256(path) for name, path in paths.items()},
        "imported_not_copied": {
            "colour_maths": "experiments/COLOR-01/search-palette.py",
            "ramp_and_arm_a_machinery": "experiments/COLOR-02/build-system.py",
            "reason": "satu implementasi untuk tiga eksperimen; selisih antar lengan tidak boleh lahir dari konversi atau ramp yang berbeda",
        },
        "inheritance": {
            "ramp_spec": ramp_spec["_inheritance_chain"],
            "role_spec_v1": role_v1["_inheritance_chain"],
            "role_spec_v2": role_v2["_inheritance_chain"],
            "arm_a_spec": arm_a_spec["_inheritance_chain"],
        },
        "guards": {
            "inherited_thresholds": threshold_mirror,
            "arm_b_reproduces_color02": arm_b_guard,
            "v2_minus_v1": v2_diff,
        },
        "anchors": {token: {"hex": colour.hex, "oklch": rounded(colour.oklch)}
                    for token, colour in anchors.items()},
        "self_tests": tests,
        "arms": arm_reports,
        "shared_specimen_structure": shared,
        "claims": {
            "constraint_status": "constraint-valid pada sasaran yang dideklarasikan berkas aturan masing-masing lengan",
            "taste_status": "BELUM TERUJI — generator ini tidak mengklaim mutu, keindahan, atau kelayakan kirim",
            "gate_use": "dilarang dipakai sebagai pemilih best-of-n (ATURAN-HARNESS.md 3.6)",
        },
    }
    write_json(HERE / "receipt.json", receipt)

    print(f"peran: {len(roles)} · penjaga ambang warisan: lulus · penjaga lengan B = COLOR-02: lulus")
    print(f"v2 - v1: {v2_diff['roles_changed']} peran berubah, {len(v2_diff['roles_added'])} ditambah")
    for arm in ("a0", "a1", "b", "c"):
        report = arm_reports[arm]
        print(
            f"arm {arm}: {report['distinct_colours']} warna berbeda untuk {len(roles)} peran, "
            f"{len(report['role_collisions'])} tabrakan pada pasangan yang wajib berbeda"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
