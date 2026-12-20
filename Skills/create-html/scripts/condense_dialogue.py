#!/usr/bin/env python3
"""Condense a Government Transparency Project dialogue CSV into a compact
analysis view: a header with duration and per-speaker segment counts, then one
line per segment: index|H:MM:SS|speaker-surname|leading text.

Read the condensed file instead of the raw CSV when mapping topics and agenda
breaks; pull exact rows from the CSV (by the index shown) when quoting.

Usage:
  python3 condense_dialogue.py "Output/Dialogue/Meeting - 8526.CSV" [more.CSV ...] [-o OUTDIR] [-w WIDTH]

Writes {basename}.condensed.txt next to each input (or into OUTDIR).
Expected columns: Start, End, Start (sec), End (sec), Speaker, Role, Dialogue, Diarized As
(only Start, End, Speaker, Dialogue are required).
"""
import argparse, csv, os, sys


def condense(path: str, outdir: str | None, width: int) -> str:
    with open(path, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    if not rows:
        raise SystemExit(f"{path}: no rows")
    missing = {c for c in ("Start", "Speaker", "Dialogue") if c not in rows[0]}
    if missing:
        raise SystemExit(f"{path}: missing column(s) {sorted(missing)}")

    counts: dict[str, int] = {}
    for r in rows:
        counts[r["Speaker"]] = counts.get(r["Speaker"], 0) + 1

    base = os.path.basename(path).rsplit(".", 1)[0]
    out = os.path.join(outdir or os.path.dirname(path) or ".", base + ".condensed.txt")
    with open(out, "w", encoding="utf-8") as f:
        dur = rows[-1].get("End", rows[-1]["Start"])
        f.write(f"FILE: {os.path.basename(path)}  rows={len(rows)}  duration={dur}\n")
        f.write("SPEAKERS: " + ", ".join(
            f"{k} ({v})" for k, v in sorted(counts.items(), key=lambda x: -x[1])) + "\n\n")
        for i, r in enumerate(rows):
            text = " ".join(r["Dialogue"].split())
            snip = text[:width] + ("..." if len(text) > width else "")
            spk = (r["Speaker"].split()[-1] if r["Speaker"].strip() else "?")
            f.write(f"{i}|{r['Start'][:7]}|{spk}|{snip}\n")
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("csvs", nargs="+", help="dialogue CSV file(s)")
    ap.add_argument("-o", "--outdir", default=None, help="directory for condensed files")
    ap.add_argument("-w", "--width", type=int, default=110, help="snippet width (chars)")
    args = ap.parse_args()
    if args.outdir:
        os.makedirs(args.outdir, exist_ok=True)
    for p in args.csvs:
        out = condense(p, args.outdir, args.width)
        print(f"{out}  ({os.path.getsize(out)} bytes)")


if __name__ == "__main__":
    main()
