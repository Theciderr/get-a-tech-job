"""A deterministic public checker for the four Embedded fluency projects."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
CASES = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))


def main(argv):
    delimiter = argv.index("--") if "--" in argv else len(argv)
    control, command = argv[:delimiter], argv[delimiter + 1:]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sprint", choices=tuple(CASES))
    parser.add_argument("--cases", action="store_true", help="show advertised fixtures and expected output")
    opts = parser.parse_args(control)
    if not opts.cases and not command:
        parser.error("provide your own local executable after -- or use --cases")
    matched = 0
    for name, arguments, code, expected in CASES[opts.sprint]:
        if opts.cases:
            print(f"{name} {arguments}: exit {code}\n{expected}", end="")
            continue
        try:
            run = subprocess.run([*command, str(HERE / "fixtures" / name), *arguments],
                                 capture_output=True, text=True, encoding="utf-8",
                                 timeout=3, check=False)
            ok = run.returncode == code and run.stdout == expected
            matched += int(ok)
            print(f"{'PASS' if ok else 'FAIL'} {name} {arguments}")
            if not ok:
                print(f"  Expected exit={code} output={expected!r}")
                print(f"  Observed exit={run.returncode} output={run.stdout!r}")
        except (OSError, UnicodeError, subprocess.TimeoutExpired) as error:
            print(f"FAIL {name}: {error}")
    if not opts.cases:
        total = len(CASES[opts.sprint])
        print(f"{matched}/{total} public cases matched")
        return 0 if matched == total else 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
