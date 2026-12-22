"""Compile a learner-authored C++17 exercise and compare known local transcripts."""
import argparse
import os
from pathlib import Path
import subprocess
import sys
import tempfile

CASES = {
    1: (
        ("ordinary counts", "3 7\n", "sum 10\n"),
        ("both zero", "0 0\n", "sum 0\n"),
        ("upper limit", "100 100\n", "sum 200\n"),
        ("bad input", "3 word\n", "invalid\n"),
        ("out-of-range", "-1 7\n", "invalid\n"),
    ),
    2: (
        ("four values", "4 3 -4 0 7\n", "count 4 sum 6 max 7\n"),
        ("all below zero", "3 -9 -4 -7\n", "count 3 sum -20 max -4\n"),
        ("empty list", "0\n", "empty\n"),
        ("too many", "7\n", "invalid\n"),
        ("missing tail", "2 5\n", "invalid\n"),
    ),
    3: (
        ("typical tenths", "295\n", "c10 295\n"),
        ("lower exact", "-400\n", "c10 -400\n"),
        ("upper exact", "850\n", "c10 850\n"),
        ("literal zero", "0\n", "c10 0\n"),
        ("out-of-range", "-401\n", "invalid\n"),
        ("suffix", "29C\n", "invalid\n"),
        ("large integer", "99999999999999999999\n", "invalid\n"),
    ),
    4: (
        ("two thresholds", "4 299 300 281 280\n", "normal\nhigh\nhigh\nnormal\n"),
        ("inside band with no prior high", "2 289 281\n", "normal\nnormal\n"),
        ("same interior value with two histories", "5 290 300 290 280 290\n",
         "normal\nhigh\nhigh\nnormal\nnormal\n"),
    ),
    5: (
        ("just below", "299\n", "normal\n"),
        ("at limit", "300\n", "high\n"),
        ("just above", "301\n", "high\n"),
        ("zero", "0\n", "normal\n"),
        ("bad input", "bad\n", "invalid\n"),
    ),
    6: (
        ("no previous sample", "NA 50\n", "missing\n"),
        ("new sample", "400 400\n", "fresh 0\n"),
        ("one below the boundary", "400 2899\n", "fresh 2499\n"),
        ("expiry boundary", "400 2900\n", "stale 2500\n"),
        ("clock moved backward", "400 399\n", "invalid\n"),
        ("negative clock is invalid", "NA -1\n", "invalid\n"),
        ("out of supported replay range", "400 86400001\n", "invalid\n"),
    ),
    7: (
        ("timeout and recovery sequence",
         "7\ntick 1\nsample 10 0\ntimeout 20\ntick 21\nsample 30 -10\ntick 2529\ntick 2530\n",
         "missing\nfresh\nstale\nstale\nfresh\nfresh\nstale\n"),
        ("reject backward clock and preserve prior",
         "4\nsample 30 5\ntick 29\ntick 30\ntimeout 31\n",
         "fresh\nrejected\nfresh\nstale\n"),
        ("timeout before any sample", "2\ntimeout 0\ntick 1\n", "missing\nmissing\n"),
    ),
    8: (
        ("bounded history",
         "5\n2 3 4\n4 4 4\n5 5 3\n3 4 5\n2 3 6\n",
         "kept 4 rejected 1 last 2|4|5 dropped 1\n"),
        ("one exact and one above", "2\n2 6 4\n2 6 5\n",
         "kept 1 rejected 1 last 1 dropped 0\n"),
        ("none admitted", "2\n5 5 5\n300 1 1\n",
         "kept 0 rejected 2 last NA dropped 0\n"),
        ("no records", "0\n", "kept 0 rejected 0 last NA dropped 0\n"),
    ),
}


def checked(unit, source):
    compiler = os.environ.get("CXX") or ("g++" if os.name == "nt" else "c++")
    with tempfile.TemporaryDirectory(prefix="fieldwork-embedded-study-") as tmp:
        exe = Path(tmp) / ("exercise.exe" if os.name == "nt" else "exercise")
        try:
            build = subprocess.run([compiler, "-std=c++17", "-O0", "-g", "-Wall",
                                    "-Wextra", "-Wpedantic", str(source), "-o", str(exe)],
                                   capture_output=True, text=True, encoding="utf-8",
                                   timeout=25, check=False)
        except (OSError, subprocess.TimeoutExpired) as e:
            print(f"Compiler did not run: {e}", file=sys.stderr)
            return 2
        if build.stdout:
            print(build.stdout, end="")
        if build.stderr:
            print(build.stderr, file=sys.stderr, end="")
        if build.returncode:
            print("No executable result: fix the build diagnostics first.", file=sys.stderr)
            return 2
        failures = 0
        for description, data, want in CASES[unit]:
            try:
                result = subprocess.run([str(exe)], input=data, capture_output=True, text=True,
                                        encoding="utf-8", timeout=2, check=False)
                if result.returncode == 0 and result.stdout == want:
                    print("PASS", description)
                else:
                    failures += 1
                    print(f"FAIL {description}: input={data!r}; expected={want!r}; "
                          f"observed={result.stdout!r}; exit={result.returncode}")
            except (OSError, subprocess.TimeoutExpired, UnicodeError) as e:
                failures += 1
                print(f"FAIL {description}: execution did not produce a compatible result ({e})")
        print(f"{len(CASES[unit]) - failures}/{len(CASES[unit])} advertised cases matched")
        return 1 if failures else 0


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("unit", type=int, choices=sorted(CASES))
    p.add_argument("file", nargs="?", type=Path, help="your own written .cpp solution")
    p.add_argument("--cases", action="store_true", help="show the task fixtures without compiling")
    args = p.parse_args()
    if args.cases:
        for title, data, want in CASES[args.unit]:
            print(f"{title}: input={data!r}, expected={want!r}")
        return 0
    if not args.file or not args.file.is_file() or args.file.suffix != ".cpp":
        p.error("pass an existing learner-written .cpp file or choose --cases")
    return checked(args.unit, args.file.resolve())


if __name__ == "__main__":
    sys.exit(main())
