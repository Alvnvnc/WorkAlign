#!/usr/bin/env python3
"""Deterministically search the COLOR-01 OKLCH grid for a valid palette."""

from __future__ import annotations

import hashlib
import json
import math
import platform
import sys
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Iterable


ALGORITHM_VERSION = "color-01-theme-search-v3-guard"
COMMAND = "python3 experiments/COLOR-01/search-palette.py"
HERE = Path(__file__).resolve().parent
PROTOCOL = HERE / "protocol.md"
THEME_PROTOCOL = HERE / "theme-protocol.md"
GUARD_PROTOCOL = HERE / "guard-protocol.md"
GAMUT_EPSILON = 1e-12
NORMAL_DISTANCE_MINIMUM = 0.15
NON_TEXT_CONTRAST_BASELINE = 3.0
NON_TEXT_CONTRAST_GUARD = 3.2
CVD_DISTANCE_BASELINE = 0.08
CVD_DISTANCE_GUARD = 0.10

# Table 1 from Machado, Oliveira, Fernandes (2009), flattened row-major.
# The source publishes matrices for severities 0.0 through 1.0 in steps of 0.1.
MACHADO_MATRICES = {
    "protan": (
        (1.000000, 0.000000, -0.000000, 0.000000, 1.000000, 0.000000, -0.000000, -0.000000, 1.000000),
        (0.856167, 0.182038, -0.038205, 0.029342, 0.955115, 0.015544, -0.002880, -0.001563, 1.004443),
        (0.734766, 0.334872, -0.069637, 0.051840, 0.919198, 0.028963, -0.004928, -0.004209, 1.009137),
        (0.630323, 0.465641, -0.095964, 0.069181, 0.890046, 0.040773, -0.006308, -0.007724, 1.014032),
        (0.539009, 0.579343, -0.118352, 0.082546, 0.866121, 0.051332, -0.007136, -0.011959, 1.019095),
        (0.458064, 0.679578, -0.137642, 0.092785, 0.846313, 0.060902, -0.007494, -0.016807, 1.024301),
        (0.385450, 0.769005, -0.154455, 0.100526, 0.829802, 0.069673, -0.007442, -0.022190, 1.029632),
        (0.319627, 0.849633, -0.169261, 0.106241, 0.815969, 0.077790, -0.007025, -0.028051, 1.035076),
        (0.259411, 0.923008, -0.182420, 0.110296, 0.804340, 0.085364, -0.006276, -0.034346, 1.040622),
        (0.203876, 0.990338, -0.194214, 0.112975, 0.794542, 0.092483, -0.005222, -0.041043, 1.046265),
        (0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998),
    ),
    "deutan": (
        (1.000000, 0.000000, -0.000000, 0.000000, 1.000000, 0.000000, -0.000000, -0.000000, 1.000000),
        (0.866435, 0.177704, -0.044139, 0.049567, 0.939063, 0.011370, -0.003453, 0.007233, 0.996220),
        (0.760729, 0.319078, -0.079807, 0.090568, 0.889315, 0.020117, -0.006027, 0.013325, 0.992702),
        (0.675425, 0.433850, -0.109275, 0.125303, 0.847755, 0.026942, -0.007950, 0.018572, 0.989378),
        (0.605511, 0.528560, -0.134071, 0.155318, 0.812366, 0.032316, -0.009376, 0.023176, 0.986200),
        (0.547494, 0.607765, -0.155259, 0.181692, 0.781742, 0.036566, -0.010410, 0.027275, 0.983136),
        (0.498864, 0.674741, -0.173604, 0.205199, 0.754872, 0.039929, -0.011131, 0.030969, 0.980162),
        (0.457771, 0.731899, -0.189670, 0.226409, 0.731012, 0.042579, -0.011595, 0.034333, 0.977261),
        (0.422823, 0.781057, -0.203881, 0.245752, 0.709602, 0.044646, -0.011843, 0.037423, 0.974421),
        (0.392952, 0.823610, -0.216562, 0.263559, 0.690210, 0.046232, -0.011910, 0.040281, 0.971630),
        (0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.011820, 0.042940, 0.968881),
    ),
    "tritan": (
        (1.000000, 0.000000, -0.000000, 0.000000, 1.000000, 0.000000, -0.000000, -0.000000, 1.000000),
        (0.926670, 0.092514, -0.019184, 0.021191, 0.964503, 0.014306, 0.008437, 0.054813, 0.936750),
        (0.895720, 0.133330, -0.029050, 0.029997, 0.945400, 0.024603, 0.013027, 0.104707, 0.882266),
        (0.905871, 0.127791, -0.033662, 0.026856, 0.941251, 0.031893, 0.013410, 0.148296, 0.838294),
        (0.948035, 0.089490, -0.037526, 0.014364, 0.946792, 0.038844, 0.010853, 0.193991, 0.795156),
        (1.017277, 0.027029, -0.044306, -0.006113, 0.958479, 0.047634, 0.006379, 0.248708, 0.744913),
        (1.104996, -0.046633, -0.058363, -0.032137, 0.971635, 0.060503, 0.001336, 0.317922, 0.680742),
        (1.193214, -0.109812, -0.083402, -0.058496, 0.979410, 0.079086, -0.002346, 0.403492, 0.598854),
        (1.257728, -0.139648, -0.118081, -0.078003, 0.975409, 0.102594, -0.003316, 0.501214, 0.502102),
        (1.278864, -0.125333, -0.153531, -0.084748, 0.957674, 0.127074, -0.000989, 0.601151, 0.399838),
        (1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.303900),
    ),
}

ROLE_ORDER = ("ground", "surface", "ink", "muted", "accent", "support")

# Lightness and chroma domains are the original COLOR-01 domains. Hue admission
# is now centered deterministically on each theme/variant role seed.
ROLE_BOUNDS = {
    "ground": (0.92, 1.0, True, 0.0, 0.065),
    "surface": (0.84, 0.92, False, 0.0, 0.065),
    "ink": (0.07, 0.34, True, 0.0, 0.10),
    "muted": (0.38, 0.58, True, 0.0, 0.10),
    "accent": (0.50, 0.72, True, 0.06, 0.25),
    "support": (0.50, 0.72, True, 0.06, 0.25),
}
ROLE_HUE_RADII = {
    "ground": 40.0,
    "surface": 30.0,
    "ink": 40.0,
    "muted": 40.0,
    "accent": 30.0,
    "support": 37.5,
}

# Seeds are engineering tie-breakers, not pass criteria or aesthetic claims.
# Each theme deliberately varies at least one signal hue by >=20 degrees for
# every pair of variants, as required by theme-protocol.md.
THEME_SPECS = {
    "mineral": {
        "description": "warm paper, carbon ink, oxide/cobalt signals",
        "base": {
            "ground": (0.96, 0.02, 85.0),
            "surface": (0.88, 0.03, 75.0),
            "ink": (0.20, 0.03, 250.0),
            "muted": (0.46, 0.03, 250.0),
        },
        "signals": ((35.0, 255.0), (10.0, 230.0), (60.0, 280.0)),
    },
    "grove": {
        "description": "pale leaf, green-black ink, leaf/magenta signals",
        "base": {
            "ground": (0.96, 0.02, 125.0),
            "surface": (0.88, 0.03, 115.0),
            "ink": (0.20, 0.03, 150.0),
            "muted": (0.46, 0.03, 150.0),
        },
        "signals": ((145.0, 335.0), (120.0, 310.0), (170.0, 10.0)),
    },
    "tide": {
        "description": "cool mist, navy ink, blue/amber signals",
        "base": {
            "ground": (0.96, 0.02, 220.0),
            "surface": (0.88, 0.03, 215.0),
            "ink": (0.20, 0.03, 255.0),
            "muted": (0.46, 0.03, 255.0),
        },
        "signals": ((250.0, 75.0), (225.0, 50.0), (275.0, 100.0)),
    },
    "orchid": {
        "description": "pale mauve, plum ink, violet/green signals",
        "base": {
            "ground": (0.96, 0.02, 320.0),
            "surface": (0.88, 0.03, 315.0),
            "ink": (0.20, 0.03, 325.0),
            "muted": (0.46, 0.03, 325.0),
        },
        "signals": ((300.0, 145.0), (275.0, 120.0), (325.0, 170.0)),
    },
}

LEGACY_MINERAL_1 = {
    "ground": "#faf1dc",
    "surface": "#e3d5c2",
    "ink": "#050e1a",
    "muted": "#515f6e",
    "accent": "#e45937",
    "support": "#468de5",
}


@dataclass(frozen=True)
class Candidate:
    rgb: tuple[int, int, int]
    linear: tuple[float, float, float]
    oklab: tuple[float, float, float]
    oklch: tuple[float, float, float]
    source_oklch: tuple[float, float, float]
    luminance: float

    @property
    def hex(self) -> str:
        return "#" + "".join(f"{channel:02x}" for channel in self.rgb)


def clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return min(high, max(low, value))


def srgb_to_linear(channel: float) -> float:
    if channel <= 0.04045:
        return channel / 12.92
    return ((channel + 0.055) / 1.055) ** 2.4


def linear_to_srgb(channel: float) -> float:
    if channel <= 0.0031308:
        return 12.92 * channel
    return 1.055 * (channel ** (1.0 / 2.4)) - 0.055


def oklch_to_oklab(oklch: tuple[float, float, float]) -> tuple[float, float, float]:
    lightness, chroma, hue = oklch
    radians = math.radians(hue)
    return lightness, chroma * math.cos(radians), chroma * math.sin(radians)


def oklab_to_oklch(oklab: tuple[float, float, float]) -> tuple[float, float, float]:
    lightness, a_axis, b_axis = oklab
    chroma = math.hypot(a_axis, b_axis)
    hue = math.degrees(math.atan2(b_axis, a_axis)) % 360.0 if chroma > 1e-12 else 0.0
    return lightness, chroma, hue


def oklab_to_linear_srgb(oklab: tuple[float, float, float]) -> tuple[float, float, float]:
    lightness, a_axis, b_axis = oklab
    l_root = lightness + 0.3963377774 * a_axis + 0.2158037573 * b_axis
    m_root = lightness - 0.1055613458 * a_axis - 0.0638541728 * b_axis
    s_root = lightness - 0.0894841775 * a_axis - 1.2914855480 * b_axis
    l_value, m_value, s_value = l_root**3, m_root**3, s_root**3
    return (
        +4.0767416621 * l_value - 3.3077115913 * m_value + 0.2309699292 * s_value,
        -1.2684380046 * l_value + 2.6097574011 * m_value - 0.3413193965 * s_value,
        -0.0041960863 * l_value - 0.7034186147 * m_value + 1.7076147010 * s_value,
    )


def linear_srgb_to_oklab(rgb: tuple[float, float, float]) -> tuple[float, float, float]:
    red, green, blue = rgb
    l_value = 0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue
    m_value = 0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue
    s_value = 0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue
    l_root = math.copysign(abs(l_value) ** (1.0 / 3.0), l_value)
    m_root = math.copysign(abs(m_value) ** (1.0 / 3.0), m_value)
    s_root = math.copysign(abs(s_value) ** (1.0 / 3.0), s_value)
    return (
        0.2104542553 * l_root + 0.7936177850 * m_root - 0.0040720468 * s_root,
        1.9779984951 * l_root - 2.4285922050 * m_root + 0.4505937099 * s_root,
        0.0259040371 * l_root + 0.7827717662 * m_root - 0.8086757660 * s_root,
    )


def distance(first: tuple[float, float, float], second: tuple[float, float, float]) -> float:
    return math.sqrt(sum((left - right) ** 2 for left, right in zip(first, second)))


def contrast_ratio(first: Candidate, second: Candidate) -> float:
    lighter = max(first.luminance, second.luminance)
    darker = min(first.luminance, second.luminance)
    return (lighter + 0.05) / (darker + 0.05)


def multiply_matrix(matrix: tuple[float, ...], rgb: tuple[float, float, float]) -> tuple[float, float, float]:
    red, green, blue = rgb
    return (
        matrix[0] * red + matrix[1] * green + matrix[2] * blue,
        matrix[3] * red + matrix[4] * green + matrix[5] * blue,
        matrix[6] * red + matrix[7] * green + matrix[8] * blue,
    )


@lru_cache(maxsize=None)
def simulated_oklab(candidate: Candidate, deficiency: str, severity_index: int) -> tuple[float, float, float]:
    transformed = multiply_matrix(MACHADO_MATRICES[deficiency][severity_index], candidate.linear)
    display_linear = tuple(clamp(channel) for channel in transformed)
    return linear_srgb_to_oklab(display_linear)  # type: ignore[arg-type]


def near_neutral(oklch: tuple[float, float, float]) -> bool:
    return oklch[1] <= 0.015


def circular_hue_distance(first: float, second: float) -> float:
    difference = abs((first - second) % 360.0)
    return min(difference, 360.0 - difference)


def role_domain_contains(role: str, color: tuple[float, float, float], seed: tuple[float, float, float]) -> bool:
    lightness_minimum, lightness_maximum, maximum_inclusive, chroma_minimum, chroma_maximum = ROLE_BOUNDS[role]
    lightness_ok = lightness_minimum <= color[0] and (
        color[0] <= lightness_maximum if maximum_inclusive else color[0] < lightness_maximum
    )
    chroma_ok = chroma_minimum <= color[1] <= chroma_maximum
    neutral_ok = role in ("ground", "surface", "ink", "muted") and near_neutral(color)
    hue_ok = circular_hue_distance(color[2], seed[2]) <= ROLE_HUE_RADII[role]
    return lightness_ok and chroma_ok and (neutral_ok or hue_ok)


def role_domain_description(role: str, seed: tuple[float, float, float]) -> str:
    lightness_minimum, lightness_maximum, maximum_inclusive, chroma_minimum, chroma_maximum = ROLE_BOUNDS[role]
    maximum_bracket = "]" if maximum_inclusive else ")"
    chroma = f"C in [{chroma_minimum:.2f},{chroma_maximum:.3f}]"
    if chroma_minimum == 0.0:
        chroma = f"C <= {chroma_maximum:.3f}"
    neutral = "neutral or " if role in ("ground", "surface", "ink", "muted") else ""
    return (
        f"realized OKLCH L in [{lightness_minimum:.2f},{lightness_maximum:.2f}{maximum_bracket}, {chroma}, "
        f"{neutral}circular hue distance <= {ROLE_HUE_RADII[role]:g} degrees from variant seed {seed[2]:g} degrees"
    )


def enumerate_candidates() -> tuple[list[Candidate], dict[str, int]]:
    unique: dict[tuple[int, int, int], Candidate] = {}
    input_count = in_gamut_count = duplicate_count = 0
    for lightness_index in range(12):
        lightness = (lightness_index + 1) * 0.08
        for chroma_index in range(10):
            chroma = chroma_index * 0.03
            for hue_index in range(72):
                hue = hue_index * 5.0
                input_count += 1
                source = (lightness, chroma, hue)
                linear = oklab_to_linear_srgb(oklch_to_oklab(source))
                if any(channel < -GAMUT_EPSILON or channel > 1.0 + GAMUT_EPSILON for channel in linear):
                    continue
                in_gamut_count += 1
                srgb = tuple(linear_to_srgb(clamp(channel)) for channel in linear)
                rgb = tuple(int(math.floor(channel * 255.0 + 0.5)) for channel in srgb)
                if rgb in unique:
                    duplicate_count += 1
                    continue
                canonical_linear = tuple(srgb_to_linear(channel / 255.0) for channel in rgb)
                canonical_oklab = linear_srgb_to_oklab(canonical_linear)  # type: ignore[arg-type]
                unique[rgb] = Candidate(
                    rgb=rgb,  # type: ignore[arg-type]
                    linear=canonical_linear,  # type: ignore[arg-type]
                    oklab=canonical_oklab,
                    oklch=oklab_to_oklch(canonical_oklab),
                    source_oklch=source,
                    luminance=0.2126 * canonical_linear[0] + 0.7152 * canonical_linear[1] + 0.0722 * canonical_linear[2],
                )
    if input_count != 8640:
        raise AssertionError(f"grid enumeration produced {input_count}, expected exactly 8640")
    candidates = [unique[rgb] for rgb in sorted(unique)]
    counts = {
        "grid_inputs": input_count,
        "in_gamut_before_quantized_dedupe": in_gamut_count,
        "rejected_out_of_gamut": input_count - in_gamut_count,
        "quantized_rgb_duplicates": duplicate_count,
        "unique_quantized_rgb_candidates": len(candidates),
    }
    return candidates, counts


def self_tests() -> dict[str, object]:
    def assert_close(actual: float, expected: float, tolerance: float, label: str) -> None:
        if abs(actual - expected) > tolerance:
            raise AssertionError(f"{label}: got {actual}, expected {expected} +/- {tolerance}")

    black = Candidate((0, 0, 0), (0.0, 0.0, 0.0), (0.0, 0.0, 0.0), (0.0, 0.0, 0.0), (0.0, 0.0, 0.0), 0.0)
    white = Candidate((255, 255, 255), (1.0, 1.0, 1.0), linear_srgb_to_oklab((1.0, 1.0, 1.0)), (1.0, 0.0, 0.0), (1.0, 0.0, 0.0), 1.0)
    gray_linear = srgb_to_linear(119.0 / 255.0)
    gray = Candidate((119, 119, 119), (gray_linear,) * 3, linear_srgb_to_oklab((gray_linear,) * 3), (0.0, 0.0, 0.0), (0.0, 0.0, 0.0), gray_linear)
    assert_close(contrast_ratio(black, white), 21.0, 1e-12, "black/white WCAG contrast")
    assert_close(contrast_ratio(gray, white), 4.4780894536, 1e-9, "#777/white WCAG contrast")
    assert_close(srgb_to_linear(0.04045), 0.00313080495356, 1e-12, "sRGB decode breakpoint")
    assert_close(linear_to_srgb(srgb_to_linear(0.5)), 0.5, 1e-12, "sRGB transfer round trip")
    red_oklab = linear_srgb_to_oklab((1.0, 0.0, 0.0))
    red_reference = (0.6279553606, 0.2248630611, 0.1258462985)
    for index, (actual, expected) in enumerate(zip(red_oklab, red_reference)):
        assert_close(actual, expected, 2e-10, f"linear red to OKLab component {index}")
    red_round_trip = oklab_to_linear_srgb(red_oklab)
    for index, expected in enumerate((1.0, 0.0, 0.0)):
        assert_close(red_round_trip[index], expected, 2e-7, f"OKLab red round trip component {index}")
    red_oklch_round_trip = oklab_to_linear_srgb(oklch_to_oklab(oklab_to_oklch(red_oklab)))
    for index, expected in enumerate((1.0, 0.0, 0.0)):
        assert_close(red_oklch_round_trip[index], expected, 2e-7, f"OKLCH red round trip component {index}")
    identity = multiply_matrix(MACHADO_MATRICES["protan"][0], (0.2, 0.4, 0.6))
    for index, expected in enumerate((0.2, 0.4, 0.6)):
        assert_close(identity[index], expected, 1e-12, f"Machado severity 0 identity component {index}")
    if any(len(matrices) != 11 or any(len(matrix) != 9 for matrix in matrices) for matrices in MACHADO_MATRICES.values()):
        raise AssertionError("Machado table must contain 3 types x 11 matrices x 9 coefficients")
    return {
        "status": "passed",
        "tests": [
            "WCAG black/white contrast = 21:1",
            "WCAG #777/white contrast = 4.4780894536:1",
            "sRGB transfer breakpoint decode",
            "sRGB transfer round trip",
            "linear sRGB red to published OKLab reference",
            "OKLab red round trip",
            "OKLCH red round trip",
            "Machado severity 0 identity",
            "Machado matrix dimensions 3x11x9",
        ],
    }


def seed_distance(role: str, candidate: Candidate, seeds: dict[str, tuple[float, float, float]]) -> float:
    return distance(candidate.oklab, oklch_to_oklab(seeds[role]))


def role_sort_key(
    role: str, candidate: Candidate, seeds: dict[str, tuple[float, float, float]]
) -> tuple[float, tuple[int, int, int]]:
    return seed_distance(role, candidate, seeds), candidate.rgb


def cvd_distances(accent: Candidate, support: Candidate) -> dict[str, float]:
    values: dict[str, float] = {}
    for deficiency in ("protan", "deutan", "tritan"):
        for severity_index in range(11):
            key = f"{deficiency}:{severity_index / 10:.1f}"
            values[key] = distance(
                simulated_oklab(accent, deficiency, severity_index),
                simulated_oklab(support, deficiency, severity_index),
            )
    return values


def search(
    candidates: list[Candidate], seeds: dict[str, tuple[float, float, float]]
) -> tuple[dict[str, Candidate], dict[str, object]]:
    domains = {
        role: sorted(
            (candidate for candidate in candidates if role_domain_contains(role, candidate.oklch, seeds[role])),
            key=lambda candidate, role=role: role_sort_key(role, candidate, seeds),
        )
        for role in ROLE_ORDER
    }
    empty = [role for role, domain in domains.items() if not domain]
    if empty:
        raise RuntimeError(f"empty role domains: {', '.join(empty)}")

    valid_series_pairs: list[tuple[float, tuple[int, int, int], tuple[int, int, int], Candidate, Candidate]] = []
    pair_counts = {
        "accent_support_pairs_considered": len(domains["accent"]) * len(domains["support"]),
        "rejected_normal_distance": 0,
        "rejected_cvd_distance": 0,
        "valid_before_contrast": 0,
    }
    for accent in domains["accent"]:
        for support in domains["support"]:
            if distance(accent.oklab, support.oklab) + 1e-15 < NORMAL_DISTANCE_MINIMUM:
                pair_counts["rejected_normal_distance"] += 1
                continue
            distances = cvd_distances(accent, support)
            if min(distances.values()) + 1e-15 < CVD_DISTANCE_GUARD:
                pair_counts["rejected_cvd_distance"] += 1
                continue
            objective = seed_distance("accent", accent, seeds) + seed_distance("support", support, seeds)
            valid_series_pairs.append((objective, accent.rgb, support.rgb, accent, support))
    valid_series_pairs.sort(key=lambda item: (item[0], item[1], item[2]))
    pair_counts["valid_before_contrast"] = len(valid_series_pairs)
    if not valid_series_pairs:
        raise RuntimeError("no accent/support pair satisfies normal and CVD distances")

    muted_cache: dict[tuple[tuple[int, int, int], tuple[int, int, int]], tuple[Candidate | None, int]] = {}
    pair_cache: dict[tuple[tuple[int, int, int], tuple[int, int, int]], tuple[tuple[Candidate, Candidate] | None, int]] = {}
    pair_indexes_by_ground = {
        ground.rgb: {
            index
            for index, (_, _, _, accent, support) in enumerate(valid_series_pairs)
            if contrast_ratio(accent, ground) + 1e-15 >= NON_TEXT_CONTRAST_GUARD
            and contrast_ratio(support, ground) + 1e-15 >= NON_TEXT_CONTRAST_GUARD
        }
        for ground in domains["ground"]
    }
    pair_indexes_by_ink = {
        ink.rgb: {
            index
            for index, (_, _, _, accent, support) in enumerate(valid_series_pairs)
            if contrast_ratio(ink, accent) + 1e-15 >= 4.5
            and contrast_ratio(ink, support) + 1e-15 >= 4.5
        }
        for ink in domains["ink"]
    }
    combinations = {
        "ground_surface_ink_triples_considered": 0,
        "triples_passing_ink_contrast": 0,
        "triples_with_muted_option": 0,
        "triples_with_series_pair_option": 0,
        "valid_complete_assignments": 0,
    }
    best: tuple[float, tuple[tuple[int, int, int], ...], dict[str, Candidate]] | None = None

    for ground in domains["ground"]:
        for surface in domains["surface"]:
            muted_key = (ground.rgb, surface.rgb)
            if muted_key not in muted_cache:
                eligible_muted = [
                    muted
                    for muted in domains["muted"]
                    if contrast_ratio(muted, ground) + 1e-15 >= 4.5
                    and contrast_ratio(muted, surface) + 1e-15 >= 4.5
                ]
                muted_cache[muted_key] = (eligible_muted[0] if eligible_muted else None, len(eligible_muted))
            muted, muted_option_count = muted_cache[muted_key]

            for ink in domains["ink"]:
                combinations["ground_surface_ink_triples_considered"] += 1
                if contrast_ratio(ink, ground) + 1e-15 < 7.0 or contrast_ratio(ink, surface) + 1e-15 < 7.0:
                    continue
                combinations["triples_passing_ink_contrast"] += 1
                if muted is None:
                    continue
                combinations["triples_with_muted_option"] += 1

                pair_key = (ground.rgb, ink.rgb)
                if pair_key not in pair_cache:
                    eligible_indexes = pair_indexes_by_ground[ground.rgb] & pair_indexes_by_ink[ink.rgb]
                    first_index = min(eligible_indexes) if eligible_indexes else None
                    first_pair = None
                    if first_index is not None:
                        first = valid_series_pairs[first_index]
                        first_pair = (first[3], first[4])
                    pair_cache[pair_key] = (first_pair, len(eligible_indexes))
                series_pair, series_option_count = pair_cache[pair_key]
                if series_pair is None:
                    continue
                combinations["triples_with_series_pair_option"] += 1
                combinations["valid_complete_assignments"] += muted_option_count * series_option_count
                accent, support = series_pair
                palette = {
                    "ground": ground,
                    "surface": surface,
                    "ink": ink,
                    "muted": muted,
                    "accent": accent,
                    "support": support,
                }
                objective = sum(seed_distance(role, palette[role], seeds) for role in ROLE_ORDER)
                lexical = tuple(palette[role].rgb for role in ROLE_ORDER)
                contender = (objective, lexical, palette)
                if best is None or contender[:2] < best[:2]:
                    best = contender

    if best is None:
        raise RuntimeError("no complete palette satisfies all hard constraints")
    stats: dict[str, object] = {
        "role_eligible_counts": {role: len(domains[role]) for role in ROLE_ORDER},
        "role_domain_definitions": {role: role_domain_description(role, seeds[role]) for role in ROLE_ORDER},
        "series_pair_counts": pair_counts,
        "search_counts": combinations,
        "objective": {
            "method": "minimum sum of six Euclidean OKLab distances to role seeds after all hard constraints pass",
            "value": best[0],
            "tie_break": "lexicographically smallest RGB tuples in role order",
        },
    }
    return best[2], stats


def rounded_vector(values: Iterable[float]) -> list[float]:
    return [round(value, 12) for value in values]


def candidate_record(
    role: str, candidate: Candidate, seeds: dict[str, tuple[float, float, float]]
) -> dict[str, object]:
    return {
        "hex": candidate.hex,
        "rgb": list(candidate.rgb),
        "source_grid_oklch": rounded_vector(candidate.source_oklch),
        "realized_oklch_after_rgb_quantization": rounded_vector(candidate.oklch),
        "realized_oklab_after_rgb_quantization": rounded_vector(candidate.oklab),
        "linear_srgb_after_rgb_quantization": rounded_vector(candidate.linear),
        "relative_luminance": round(candidate.luminance, 12),
        "seed_distance_oklab": round(seed_distance(role, candidate, seeds), 12),
    }


def contrast_checks(palette: dict[str, Candidate]) -> list[dict[str, object]]:
    definitions = (
        ("ink", "ground", 7.0, 7.0, "project ink target"),
        ("ink", "surface", 7.0, 7.0, "project ink target"),
        ("muted", "ground", 4.5, 4.5, "WCAG normal text"),
        ("muted", "surface", 4.5, 4.5, "WCAG normal text"),
        ("ink", "accent", 4.5, 4.5, "WCAG normal text"),
        ("ink", "support", 4.5, 4.5, "WCAG normal text"),
        ("accent", "ground", NON_TEXT_CONTRAST_BASELINE, NON_TEXT_CONTRAST_GUARD, "WCAG non-text/UI + project guard"),
        ("support", "ground", NON_TEXT_CONTRAST_BASELINE, NON_TEXT_CONTRAST_GUARD, "WCAG non-text/UI + project guard"),
    )
    checks = []
    for foreground, background, baseline, selection_minimum, basis in definitions:
        value = contrast_ratio(palette[foreground], palette[background])
        checks.append(
            {
                "foreground": foreground,
                "background": background,
                "ratio": round(value, 12),
                "minimum": baseline,
                "baseline_minimum": baseline,
                "selection_minimum": selection_minimum,
                "basis": basis,
                "baseline_passed": value + 1e-15 >= baseline,
                "guard_passed": value + 1e-15 >= selection_minimum,
                "passed": value + 1e-15 >= selection_minimum,
            }
        )
    return checks


def cvd_checks(palette: dict[str, Candidate]) -> dict[str, object]:
    accent, support = palette["accent"], palette["support"]
    normal = distance(accent.oklab, support.oklab)
    values = cvd_distances(accent, support)
    minimum_key = min(values, key=lambda key: (values[key], key))
    entries = [
        {
            "deficiency": key.split(":")[0],
            "severity": float(key.split(":")[1]),
            "distance_oklab": round(value, 12),
            "minimum": CVD_DISTANCE_BASELINE,
            "baseline_minimum": CVD_DISTANCE_BASELINE,
            "selection_minimum": CVD_DISTANCE_GUARD,
            "baseline_passed": value + 1e-15 >= CVD_DISTANCE_BASELINE,
            "guard_passed": value + 1e-15 >= CVD_DISTANCE_GUARD,
            "passed": value + 1e-15 >= CVD_DISTANCE_GUARD,
        }
        for key, value in values.items()
    ]
    return {
        "normal_distance_oklab": round(normal, 12),
        "normal_minimum": NORMAL_DISTANCE_MINIMUM,
        "normal_passed": normal + 1e-15 >= NORMAL_DISTANCE_MINIMUM,
        "simulations": entries,
        "simulation_count_including_three_identity_severity_0_runs": len(entries),
        "deficient_simulation_count_excluding_severity_0": sum(entry["severity"] > 0.0 for entry in entries),
        "minimum_simulated_distance_oklab": round(values[minimum_key], 12),
        "minimum_location": {
            "deficiency": minimum_key.split(":")[0],
            "severity": float(minimum_key.split(":")[1]),
        },
        "simulated_minimum": CVD_DISTANCE_BASELINE,
        "simulated_baseline": CVD_DISTANCE_BASELINE,
        "simulated_guard_minimum": CVD_DISTANCE_GUARD,
        "all_baselines_passed": all(value + 1e-15 >= CVD_DISTANCE_BASELINE for value in values.values()),
        "all_guards_passed": all(value + 1e-15 >= CVD_DISTANCE_GUARD for value in values.values()),
        "all_passed": all(value + 1e-15 >= CVD_DISTANCE_GUARD for value in values.values()),
    }


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_json(path: Path, value: object) -> None:
    path.write_text(json.dumps(value, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def variant_seeds(theme: str, variant_index: int) -> dict[str, tuple[float, float, float]]:
    spec = THEME_SPECS[theme]
    seeds = dict(spec["base"])
    accent_hue, support_hue = spec["signals"][variant_index]
    seeds["accent"] = (0.62, 0.18, accent_hue)
    seeds["support"] = (0.62, 0.16, support_hue)
    return seeds


def validate_theme_specs() -> None:
    if tuple(THEME_SPECS) != ("mineral", "grove", "tide", "orchid"):
        raise AssertionError("theme registry must contain mineral, grove, tide, orchid in that order")
    for theme, spec in THEME_SPECS.items():
        signals = spec["signals"]
        if len(signals) != 3:
            raise AssertionError(f"{theme} must define exactly three signal seed variants")
        for left in range(3):
            for right in range(left + 1, 3):
                accent_difference = circular_hue_distance(signals[left][0], signals[right][0])
                support_difference = circular_hue_distance(signals[left][1], signals[right][1])
                if max(accent_difference, support_difference) + 1e-15 < 20.0:
                    raise AssertionError(f"{theme} variants {left + 1}/{right + 1} lack 20-degree signal separation")


def usage_rules() -> dict[str, str]:
    return {
        "ground": "Primary light field.",
        "surface": "Secondary field; not a text color.",
        "ink": "Body text, labels, and primary lines.",
        "muted": "Secondary normal-size text on ground or surface.",
        "accent": "Action and data series A; use with a label and solid stroke.",
        "support": "Action and data series B; use with a label and dashed stroke.",
        "color_redundancy": "Series must retain labels and solid/dashed cues; color alone is insufficient.",
    }


def provenance() -> dict[str, object]:
    return {
        "protocol": "protocol.md",
        "protocol_sha256": sha256(PROTOCOL),
        "theme_protocol": "theme-protocol.md",
        "theme_protocol_sha256": sha256(THEME_PROTOCOL),
        "guard_protocol": "guard-protocol.md",
        "guard_protocol_sha256": sha256(GUARD_PROTOCOL),
        "generator": "search-palette.py",
        "generator_sha256": sha256(Path(__file__)),
        "wcag_sources": [
            "https://www.w3.org/TR/WCAG22/#contrast-minimum",
            "https://www.w3.org/TR/WCAG22/#non-text-contrast",
            "https://www.w3.org/TR/WCAG22/#use-of-color",
        ],
        "cvd_sources": [
            "https://doi.org/10.1109/TVCG.2009.113",
            "https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html",
        ],
        "conversion_sources": [
            "Bjorn Ottosson, A perceptual color space for image processing (OKLab), 2020-12-23",
            "IEC 61966-2-1 sRGB transfer function as used by WCAG 2.2",
        ],
    }


def palette_result(
    theme: str,
    variant_index: int,
    palette: dict[str, Candidate],
    seeds: dict[str, tuple[float, float, float]],
    search_stats: dict[str, object],
) -> dict[str, object]:
    contrasts = contrast_checks(palette)
    cvd = cvd_checks(palette)
    all_passed = all(check["passed"] for check in contrasts) and cvd["normal_passed"] and cvd["all_passed"]
    if not all_passed:
        raise AssertionError(f"{theme}-{variant_index + 1} failed final independent validation")
    return {
        "id": f"{theme}-{variant_index + 1}",
        "variant": variant_index + 1,
        "tokens": {role: palette[role].hex for role in ROLE_ORDER},
        "seeds_oklch": {role: list(seeds[role]) for role in ROLE_ORDER},
        "role_domains": {
            "basis": "realized quantized-RGB OKLCH; neutral admission applies only to ground/surface/ink/muted",
            "definitions": search_stats["role_domain_definitions"],
            "eligible_counts": search_stats["role_eligible_counts"],
        },
        "selected": {role: candidate_record(role, palette[role], seeds) for role in ROLE_ORDER},
        "search": {
            "objective": search_stats["objective"],
            "series_pair_counts": search_stats["series_pair_counts"],
            "combination_counts": search_stats["search_counts"],
        },
        "validation": {
            "contrast_checks": contrasts,
            "contrast_check_count": len(contrasts),
            "minimum_contrast_ratio": min(check["ratio"] for check in contrasts),
            "cvd_accent_support": cvd,
            "distance_check_count": 1 + cvd["simulation_count_including_three_identity_severity_0_runs"],
            "all_constraints_passed": True,
        },
    }


def runtime_javascript(registry: dict[str, object]) -> str:
    embedded = json.dumps(registry, indent=2, sort_keys=True)
    return f"""/* Generated by search-palette.py; synchronous standalone browser runtime. */
(function (root) {{
  'use strict';

  var registry = {embedded};
  var roles = ['ground', 'surface', 'ink', 'muted', 'accent', 'support'];
  var active = null;
  var storagePrefix = 'workalign-color-palette:';

  function normalizeTheme(name) {{
    return typeof name === 'string' && registry.themes[name] ? name : 'mineral';
  }}

  function palettesFor(theme) {{
    return registry.themes[theme].palettes;
  }}

  function paletteById(theme, id) {{
    var palettes = palettesFor(theme);
    for (var index = 0; index < palettes.length; index += 1) {{
      if (palettes[index].id === id) return palettes[index];
    }}
    return null;
  }}

  function hashIndex(theme, seed, length) {{
    var text = theme + '\\u0000' + String(seed);
    var hash = 2166136261;
    for (var index = 0; index < text.length; index += 1) {{
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }}
    return (hash >>> 0) % length;
  }}

  function sessionPalette(theme) {{
    var palettes = palettesFor(theme);
    try {{
      var stored = root.sessionStorage.getItem(storagePrefix + theme);
      var existing = paletteById(theme, stored);
      if (existing) return existing;
      if (!root.crypto || typeof root.crypto.getRandomValues !== 'function') return null;
      var random = new Uint32Array(1);
      root.crypto.getRandomValues(random);
      var selected = palettes[random[0] % palettes.length];
      root.sessionStorage.setItem(storagePrefix + theme, selected.id);
      return selected;
    }} catch (error) {{
      return null;
    }}
  }}

  function persist(theme, palette) {{
    try {{
      root.sessionStorage.setItem(storagePrefix + theme, palette.id);
    }} catch (error) {{
      // Storage is optional; applying the palette remains synchronous.
    }}
  }}

  function choose(theme, options) {{
    var palettes = palettesFor(theme);
    var selected = paletteById(theme, options.palette);
    if (!selected && Object.prototype.hasOwnProperty.call(options, 'seed')) {{
      selected = palettes[hashIndex(theme, options.seed, palettes.length)];
    }}
    if (!selected) selected = sessionPalette(theme);
    return selected || palettes[0];
  }}

  function apply(theme, options) {{
    var normalizedTheme = normalizeTheme(theme);
    var normalizedOptions = options && typeof options === 'object' ? options : {{}};
    var selected = choose(normalizedTheme, normalizedOptions);
    if (normalizedOptions.persist) persist(normalizedTheme, selected);
    var element = root.document.documentElement;
    for (var index = 0; index < roles.length; index += 1) {{
      var role = roles[index];
      element.style.setProperty('--color-' + role, selected.tokens[role]);
    }}
    element.setAttribute('data-color-theme-active', normalizedTheme);
    element.setAttribute('data-color-palette-active', selected.id);
    active = {{ theme: normalizedTheme, palette: selected.id, tokens: Object.assign({{}}, selected.tokens) }};
    root.dispatchEvent(new CustomEvent('workaligncolorchange', {{ detail: current() }}));
    return current();
  }}

  function randomize(theme) {{
    var normalizedTheme = normalizeTheme(theme || (active && active.theme));
    var palettes = palettesFor(normalizedTheme);
    var currentIndex = -1;
    if (active && active.theme === normalizedTheme) {{
      for (var index = 0; index < palettes.length; index += 1) {{
        if (palettes[index].id === active.palette) currentIndex = index;
      }}
    }}
    if (currentIndex < 0) currentIndex = 0;
    var offset = 1;
    if (palettes.length > 2 && root.crypto && typeof root.crypto.getRandomValues === 'function') {{
      try {{
        var random = new Uint32Array(1);
        root.crypto.getRandomValues(random);
        offset += random[0] % (palettes.length - 1);
      }} catch (error) {{
        offset = 1;
      }}
    }}
    var selected = palettes[(currentIndex + offset) % palettes.length];
    return apply(normalizedTheme, {{ palette: selected.id, persist: true }});
  }}

  function current() {{
    if (!active) return null;
    return {{ theme: active.theme, palette: active.palette, tokens: Object.assign({{}}, active.tokens) }};
  }}

  root.WorkalignColor = {{ registry: registry, apply: apply, randomize: randomize, current: current }};

  var query = new URLSearchParams(root.location.search);
  var requestedTheme = query.has('theme')
    ? query.get('theme')
    : root.document.documentElement.getAttribute('data-color-theme');
  var initialOptions = {{}};
  if (query.has('palette')) initialOptions.palette = query.get('palette');
  if (query.has('paletteSeed')) initialOptions.seed = query.get('paletteSeed');
  apply(normalizeTheme(requestedTheme), initialOptions);
}})(window);
"""


def write_artifacts(
    results: dict[str, list[dict[str, object]]],
    candidate_counts: dict[str, int],
    tests: dict[str, object],
) -> None:
    mineral_1 = results["mineral"][0]

    generated_provenance = provenance()
    themes = {
        "schema_version": 2,
        "algorithm_version": ALGORITHM_VERSION,
        "provenance": generated_provenance,
        "theme_order": list(THEME_SPECS),
        "palette_count": sum(len(palettes) for palettes in results.values()),
        "themes": {
            theme: {
                "description": THEME_SPECS[theme]["description"],
                "palettes": results[theme],
            }
            for theme in THEME_SPECS
        },
    }
    write_json(HERE / "themes.json", themes)

    runtime_registry = {
        "schema_version": 2,
        "algorithm_version": ALGORITHM_VERSION,
        "provenance": {
            "theme_protocol_sha256": generated_provenance["theme_protocol_sha256"],
            "guard_protocol_sha256": generated_provenance["guard_protocol_sha256"],
            "generator_sha256": generated_provenance["generator_sha256"],
        },
        "themes": {
            theme: {
                "description": THEME_SPECS[theme]["description"],
                "palettes": [
                    {"id": palette["id"], "tokens": palette["tokens"]}
                    for palette in results[theme]
                ],
            }
            for theme in THEME_SPECS
        },
    }
    (HERE / "palette-themes.js").write_text(runtime_javascript(runtime_registry), encoding="utf-8")

    palette_json = {
        "schema_version": 3,
        "algorithm_version": ALGORITHM_VERSION,
        "default_theme": "mineral",
        "default_palette": "mineral-1",
        "tokens": mineral_1["tokens"],
        "usage": usage_rules(),
        "selected": mineral_1["selected"],
        "provenance": {
            "theme_protocol_sha256": generated_provenance["theme_protocol_sha256"],
            "guard_protocol_sha256": generated_provenance["guard_protocol_sha256"],
            "generator_sha256": generated_provenance["generator_sha256"],
        },
    }
    write_json(HERE / "palette.json", palette_json)

    css_lines = [
        "/* Generated by search-palette.py; default mineral-1 guard-valid tokens. */",
        ":root {",
        *[f"  --color-{role}: {mineral_1['tokens'][role]};" for role in ROLE_ORDER],
        "}",
        "",
        "/* Mandatory non-color series redundancy from COLOR-01 protocol.md. */",
        ".series-a { stroke: var(--color-accent); stroke-dasharray: none; }",
        ".series-b { stroke: var(--color-support); stroke-dasharray: 8 5; }",
        "",
    ]
    (HERE / "palette.css").write_text("\n".join(css_lines), encoding="utf-8")

    flat_results = [palette for theme in THEME_SPECS for palette in results[theme]]
    contrast_checks_total = sum(palette["validation"]["contrast_check_count"] for palette in flat_results)
    machado_checks_total = sum(
        palette["validation"]["cvd_accent_support"]["simulation_count_including_three_identity_severity_0_runs"]
        for palette in flat_results
    )
    normal_checks_total = len(flat_results)
    exact_counts = {
        "themes": len(results),
        "palettes": len(flat_results),
        "tokens": len(flat_results) * len(ROLE_ORDER),
        "contrast_checks_per_palette": 8,
        "contrast_checks_total": contrast_checks_total,
        "normal_distance_checks_per_palette": 1,
        "normal_distance_checks_total": normal_checks_total,
        "machado_distance_checks_per_palette": 33,
        "machado_distance_checks_total": machado_checks_total,
        "distance_checks_total": normal_checks_total + machado_checks_total,
        "machado_severity_above_zero_checks_total": sum(
            palette["validation"]["cvd_accent_support"]["deficient_simulation_count_excluding_severity_0"]
            for palette in flat_results
        ),
    }
    expected_counts = {
        "themes": 4,
        "palettes": 12,
        "tokens": 72,
        "contrast_checks_per_palette": 8,
        "contrast_checks_total": 96,
        "normal_distance_checks_per_palette": 1,
        "normal_distance_checks_total": 12,
        "machado_distance_checks_per_palette": 33,
        "machado_distance_checks_total": 396,
        "distance_checks_total": 408,
        "machado_severity_above_zero_checks_total": 360,
    }
    if exact_counts != expected_counts:
        raise AssertionError(f"audit count mismatch: {exact_counts}")

    validation_minima = {
        "contrast_ratio": min(
            check["ratio"]
            for palette in flat_results
            for check in palette["validation"]["contrast_checks"]
        ),
        "normal_distance_oklab": min(
            palette["validation"]["cvd_accent_support"]["normal_distance_oklab"] for palette in flat_results
        ),
        "machado_distance_oklab": min(
            palette["validation"]["cvd_accent_support"]["minimum_simulated_distance_oklab"]
            for palette in flat_results
        ),
    }
    contrast_palette, contrast_minimum = min(
        (
            (palette, check)
            for palette in flat_results
            for check in palette["validation"]["contrast_checks"]
        ),
        key=lambda item: (item[1]["ratio"], item[0]["id"], item[1]["foreground"], item[1]["background"]),
    )
    normal_palette = min(
        flat_results,
        key=lambda palette: (palette["validation"]["cvd_accent_support"]["normal_distance_oklab"], palette["id"]),
    )
    machado_palette = min(
        flat_results,
        key=lambda palette: (palette["validation"]["cvd_accent_support"]["minimum_simulated_distance_oklab"], palette["id"]),
    )
    validation_minimum_locations = {
        "contrast_ratio": {
            "palette": contrast_palette["id"],
            "foreground": contrast_minimum["foreground"],
            "background": contrast_minimum["background"],
            "baseline_minimum": contrast_minimum["baseline_minimum"],
            "selection_minimum": contrast_minimum["selection_minimum"],
        },
        "normal_distance_oklab": {
            "palette": normal_palette["id"],
            "minimum": NORMAL_DISTANCE_MINIMUM,
        },
        "machado_distance_oklab": {
            "palette": machado_palette["id"],
            "location": machado_palette["validation"]["cvd_accent_support"]["minimum_location"],
            "baseline_minimum": CVD_DISTANCE_BASELINE,
            "selection_minimum": CVD_DISTANCE_GUARD,
        },
    }
    all_passed = all(palette["validation"]["all_constraints_passed"] for palette in flat_results)
    if not all_passed:
        raise AssertionError("not all 12 palettes passed independent validation")

    generated_files = ["palette.json", "palette.css", "themes.json", "palette-themes.js", "receipt.json"]
    receipt = {
        "schema_version": 3,
        "algorithm": {
            "version": ALGORITHM_VERSION,
            "command": COMMAND,
            "language": "Python 3 standard library only",
            "python_runtime": platform.python_version(),
            "determinism": "No random search input, clock, locale-dependent sorting, or network access; RGB lexical ties are explicit.",
        },
        "provenance": generated_provenance,
        "grid": {
            "enumeration_order": "L outer, C middle, h inner; each ascending",
            "L": {"count": 12, "values": [round((index + 1) * 0.08, 12) for index in range(12)]},
            "C": {"count": 10, "values": [round(index * 0.03, 12) for index in range(10)]},
            "h_degrees": {"count": 72, "values": [index * 5 for index in range(72)]},
            "candidate_counts": candidate_counts,
            "decisions": {
                "gamut": f"reject an unquantized linear-sRGB channel outside [0,1] by more than floating tolerance {GAMUT_EPSILON}",
                "quantization": "encode to sRGB, clamp accepted floating residue, then byte = floor(channel*255 + 0.5)",
                "deduplication": "RGB byte tuple; retain first source in deterministic grid order",
                "validation_color": "decode emitted quantized RGB bytes back to linear sRGB; every constraint inspects that color",
            },
        },
        "theme_search": {
            "theme_order": list(THEME_SPECS),
            "variant_rule": "exactly three per theme; every variant pair differs by at least 20 degrees on accent or support seed hue",
            "role_domain_rule": "original L/C bounds with circular hue domains derived around each variant's role seeds",
            "selection_rule": "exhaust each variant's role domains; select global minimum seed-distance sum among hard-valid assignments",
            "status": "constraint-valid; aesthetic quality remains untested by humans",
        },
        "hard_constraints": {
            "contrast": {
                "wcag_baselines": {"normal_text": 4.5, "large_text": 3.0, "non_text_graphical_object_or_ui": 3.0},
                "ink_vs_ground_and_surface": 7.0,
                "muted_vs_ground_and_surface": 4.5,
                "ink_on_accent_and_support": 4.5,
                "accent_and_support_vs_ground_wcag_baseline": NON_TEXT_CONTRAST_BASELINE,
                "accent_and_support_vs_ground_selection_guard": NON_TEXT_CONTRAST_GUARD,
            },
            "cvd": {
                "normal_accent_support_oklab_distance": NORMAL_DISTANCE_MINIMUM,
                "each_simulated_accent_support_oklab_distance_baseline": CVD_DISTANCE_BASELINE,
                "each_simulated_accent_support_oklab_distance_selection_guard": CVD_DISTANCE_GUARD,
                "matrix_application": "official Machado 2009 Table 1 matrix multiplied by quantized color's linear sRGB",
                "post_matrix_decision": "clip each simulated linear RGB channel to [0,1] before converting to OKLab",
                "types": ["protan", "deutan", "tritan"],
                "severities": [index / 10 for index in range(11)],
                "runs": "33 per palette including three severity-0 identity runs; 30 have severity > 0",
            },
            "color_use": "Labels and solid/dashed stroke styles remain mandatory; palette validity alone cannot satisfy WCAG 1.4.1.",
        },
        "audit": {
            "exact_counts": exact_counts,
            "validation_minima": validation_minima,
            "validation_minimum_locations": validation_minimum_locations,
            "all_12_palettes_independently_passed": all_passed,
            "all_12_palettes_pass_guard_bands": all_passed,
            "legacy_default_tokens_unchanged": mineral_1["tokens"] == LEGACY_MINERAL_1,
            "self_tests": tests,
        },
        "palettes": flat_results,
        "generated_files": generated_files,
        "generated_file_sha256": {
            name: sha256(HERE / name) for name in generated_files if name != "receipt.json"
        },
    }
    write_json(HERE / "receipt.json", receipt)


def main() -> int:
    import time

    started = time.perf_counter()
    validate_theme_specs()
    tests = self_tests()
    candidates, candidate_counts = enumerate_candidates()
    results: dict[str, list[dict[str, object]]] = {}
    for theme in THEME_SPECS:
        results[theme] = []
        for variant_index in range(3):
            seeds = variant_seeds(theme, variant_index)
            palette, search_stats = search(candidates, seeds)
            results[theme].append(palette_result(theme, variant_index, palette, seeds, search_stats))
        token_sets = {tuple(results[theme][index]["tokens"][role] for role in ROLE_ORDER) for index in range(3)}
        if len(token_sets) != 3:
            raise AssertionError(f"{theme} search did not emit three distinct palettes")
    write_artifacts(results, candidate_counts, tests)
    elapsed = time.perf_counter() - started
    print(f"{ALGORITHM_VERSION}: self-tests passed; 12/12 palettes passed")
    print(
        "candidates: "
        f"{candidate_counts['grid_inputs']} grid, "
        f"{candidate_counts['in_gamut_before_quantized_dedupe']} in gamut, "
        f"{candidate_counts['unique_quantized_rgb_candidates']} unique RGB"
    )
    for theme in THEME_SPECS:
        for palette in results[theme]:
            print(f"selected {palette['id']}: " + ", ".join(f"{role}={palette['tokens'][role]}" for role in ROLE_ORDER))
    print(f"elapsed: {elapsed:.3f}s")
    print("wrote: palette.json, palette.css, themes.json, palette-themes.js, receipt.json")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (AssertionError, RuntimeError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        raise SystemExit(1)
