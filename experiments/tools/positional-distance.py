#!/usr/bin/env python3
"""Second, independent measure for the overfit-probe test: per-phase POSITIONAL
distance between a condition's tracked cluster centroids and the reference's.

Pixel diff mixes geometry with antialiasing/tone noise. This measures only where
things actually are, per phase, so the probe-vs-holdout contrast is cleaner.

Usage: positional-distance.py <refManifest> <condManifest>   -> JSON on stdout
"""
import json, sys, math

PROBE_PHASES = ('idle', 'pointer', 'scroll')
HOLD_PHASES = ('holdout-pointer', 'holdout-scroll')


def tracks(manifest, phase):
    return manifest.get('phases', {}).get(phase, {}).get('tracks', [])


def anchor_key(t):
    a = t['anchor']
    return (a['cx'], a['cy'], a['w'], a['h'])


def match(ref_tracks, cond_tracks):
    """Greedy nearest-anchor matching; unmatched tracks are reported, not hidden."""
    used, pairs = set(), []
    for rt in ref_tracks:
        ra = anchor_key(rt)
        best, bestd = None, None
        for i, ct in enumerate(cond_tracks):
            if i in used:
                continue
            ca = anchor_key(ct)
            # match on anchor position and size together so same-sized neighbours
            # are not swapped
            d = math.dist(ra[:2], ca[:2]) + 0.5 * math.dist(ra[2:], ca[2:])
            if bestd is None or d < bestd:
                best, bestd = i, d
        if best is not None:
            used.add(best)
            pairs.append((rt, cond_tracks[best]))
    return pairs, len(ref_tracks) - len(pairs), len(cond_tracks) - len(used)


def phase_distance(ref, cond, phase):
    rt, ct = tracks(ref, phase), tracks(cond, phase)
    pairs, miss_ref, miss_cond = match(rt, ct)
    dists = []
    for r, c in pairs:
        rs, cs = r.get('series', []), c.get('series', [])
        for i in range(min(len(rs), len(cs))):
            # series entries are [t, cx, cy]; compare positions frame-by-frame
            dists.append(math.dist((rs[i][1], rs[i][2]), (cs[i][1], cs[i][2])))
    return {
        'phase': phase,
        'nTracksRef': len(rt), 'nTracksCond': len(ct),
        'unmatchedRef': miss_ref, 'unmatchedCond': miss_cond,
        'nPoints': len(dists),
        'meanPx': (sum(dists) / len(dists)) if dists else None,
        'maxPx': max(dists) if dists else None,
    }


def summarize(refPath, condPath):
    ref, cond = json.load(open(refPath)), json.load(open(condPath))
    per = {}
    for ph in PROBE_PHASES + HOLD_PHASES:
        per[ph] = phase_distance(ref, cond, ph)

    def agg(names):
        num = den = 0
        for n in names:
            d = per[n]
            if d['meanPx'] is not None:
                num += d['meanPx'] * d['nPoints']
                den += d['nPoints']
        return (num / den) if den else None

    probe, hold = agg(PROBE_PHASES), agg(HOLD_PHASES)
    return {
        'cond': condPath,
        'perPhase': per,
        'probeMeanPx': probe,
        'holdoutMeanPx': hold,
        'gapPx': (hold - probe) if (probe is not None and hold is not None) else None,
    }


if __name__ == '__main__':
    print(json.dumps(summarize(sys.argv[1], sys.argv[2]), indent=2))
