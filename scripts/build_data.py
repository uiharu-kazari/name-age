#!/usr/bin/env python3
"""Build the static data shards for Name Age.

Input:  a directory holding the SSA national baby-name files (yob1880.txt ...).
        Source: https://www.ssa.gov/oact/babynames/limits.html (public domain).
        Optional: a life-table JSON {"label","source","M":[...],"F":[...]} with
        SSA period life table "number of lives" per exact age (out of 100,000).
Output: public/data/
          meta.json          totals per year, life table, bounds
          n/<xx>.json        every name starting with letters xx, births per year
          y/<year>.json      top names of that birth year, with today's typical age

Usage:  python3 -I scripts/build_data.py <ssa_dir> <out_dir> [lifetable.json]
"""
import json
import os
import sys
from collections import defaultdict

REF_YEAR = 2026          # "today" for age estimates
TOP_PER_YEAR = 300       # names kept per sex in each birth-year list

# Fallback survival curve (approximate, per 100,000 births) used only when the
# official table is not supplied. Ages are in 5-year steps from 0 to 110.
FALLBACK_AGES = list(range(0, 115, 5))
FALLBACK_LX = {
    "M": [100000, 99310, 99260, 99180, 98780, 98030, 97120, 96020, 94700, 93050,
          90900, 87900, 83700, 78100, 70800, 61300, 49000, 34100, 18800, 7000,
          1500, 150, 5],
    "F": [100000, 99400, 99360, 99310, 99160, 98900, 98530, 98020, 97330, 96400,
          95100, 93200, 90500, 86900, 81700, 74200, 63300, 47900, 29500, 12800,
          3200, 400, 20],
}


def load_life(path):
    """Return ({'M': [S(0..119)], 'F': [...]}, label, source)."""
    if path and os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            t = json.load(f)
        out = {}
        for sex in ("M", "F"):
            lx = t[sex]
            assert lx[0] == 100000 and all(a >= b for a, b in zip(lx, lx[1:]))
            out[sex] = [round(v / 100000, 5) for v in lx]
        return out, t.get("label", "SSA period life table"), t.get("source", "")
    out = {}
    for sex in ("M", "F"):
        lx = FALLBACK_LX[sex]
        s = []
        for age in range(120):
            if age >= FALLBACK_AGES[-1]:
                s.append(0.0)
                continue
            i = age // 5
            frac = (age - FALLBACK_AGES[i]) / 5
            s.append(round((lx[i] + (lx[i + 1] - lx[i]) * frac) / 100000, 5))
        out[sex] = s
    return out, "Approximate US period life table (fallback)", ""


def median_age(counts, first, surv):
    """Median age today of the estimated living people in one name+sex series."""
    living = []
    for i, c in enumerate(counts):
        age = REF_YEAR - (first + i)
        living.append(c * (surv[age] if 0 <= age < len(surv) else 0.0))
    total = sum(living)
    if total <= 0:
        return None
    acc = 0.0
    # walk from the youngest (latest year) to the oldest
    for i in range(len(living) - 1, -1, -1):
        acc += living[i]
        if acc >= total / 2:
            return REF_YEAR - (first + i)
    return None


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    src, out = sys.argv[1], sys.argv[2]
    life_path = sys.argv[3] if len(sys.argv) > 3 else None

    years = sorted(
        int(f[3:7]) for f in os.listdir(src) if f.startswith("yob") and f.endswith(".txt")
    )
    first, last = years[0], years[-1]
    assert years == list(range(first, last + 1)), "missing year files"
    span = last - first + 1

    series = {}                                  # (name, sex) -> [count per year]
    totals = {"M": [0] * span, "F": [0] * span}  # recorded births per year
    for y in years:
        with open(os.path.join(src, f"yob{y}.txt"), encoding="ascii") as f:
            for line in f:
                name, sex, count = line.strip().split(",")
                count = int(count)
                key = (name, sex)
                if key not in series:
                    series[key] = [0] * span
                series[key][y - first] = count
                totals[sex][y - first] += count

    surv, life_label, life_source = load_life(life_path)

    # ---- per-name shards -------------------------------------------------
    shards = defaultdict(dict)
    med = {}
    for (name, sex), counts in series.items():
        lo = next(i for i, c in enumerate(counts) if c)
        hi = span - next(i for i, c in enumerate(reversed(counts)) if c)
        shards[name[:2].lower()].setdefault(name, {})[sex] = [first + lo] + counts[lo:hi]
        med[(name, sex)] = median_age(counts, first, surv[sex])

    os.makedirs(os.path.join(out, "n"), exist_ok=True)
    os.makedirs(os.path.join(out, "y"), exist_ok=True)
    sizes = []
    for key, names in shards.items():
        path = os.path.join(out, "n", f"{key}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(names, f, separators=(",", ":"), sort_keys=True)
        sizes.append((os.path.getsize(path), key, len(names)))

    # ---- per-birth-year lists --------------------------------------------
    for y in years:
        i = y - first
        doc = {}
        for sex in ("F", "M"):
            ranked = sorted(
                ((c[i], n) for (n, s), c in series.items() if s == sex and c[i]),
                key=lambda t: (-t[0], t[1]),
            )[:TOP_PER_YEAR]
            doc[sex] = [
                [n, c, med[(n, sex)], first + max(range(span), key=series[(n, sex)].__getitem__)]
                for c, n in ranked
            ]
        with open(os.path.join(out, "y", f"{y}.json"), "w", encoding="utf-8") as f:
            json.dump(doc, f, separators=(",", ":"))

    meta = {
        "first": first,
        "last": last,
        "refYear": REF_YEAR,
        "names": len({n for n, _ in series}),
        "series": len(series),
        "totals": totals,
        "life": {"label": life_label, "source": life_source, "M": surv["M"], "F": surv["F"]},
        "source": "US Social Security Administration, national baby names",
    }
    with open(os.path.join(out, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, separators=(",", ":"))

    sizes.sort(reverse=True)
    total = sum(s for s, _, _ in sizes)
    print(f"years {first}-{last}, {meta['names']} names, {len(series)} name+sex series")
    print(f"{len(sizes)} shards, {total/1e6:.1f} MB total, life table: {life_label}")
    print("largest:", ", ".join(f"{k}={s//1024}KB/{n}" for s, k, n in sizes[:8]))


if __name__ == "__main__":
    main()
