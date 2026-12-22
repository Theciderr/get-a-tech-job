"""Run the public true-zero Embedded exercises with a local C++17 toolchain."""
import argparse
import os
from pathlib import Path
import subprocess
import tempfile

CASES = {
    1: (("small count", "3\n", "sample 3\n"),
        ("zero is real", "0\n", "sample 0\n"),
        ("top count", "9\n", "sample 9\n"),
        ("outside range", "-1\n", "invalid\n"),
        ("wrong type", "lamp\n", "invalid\n")),
    2: (("mixed labels", "4 0 1 1 0\n", "dark 2 bright 2\n"),
        ("empty", "0\n", "dark 0 bright 0\n"),
        ("all bright", "2 1 1\n", "dark 0 bright 2\n"),
        ("not a binary flag", "2 1 2\n", "invalid\n"),
        ("missing input", "3 0 1\n", "invalid\n"),
        ("too many", "9\n", "invalid\n")),
    3: (("below target", "2 5\n", "gap 3\n"),
        ("exact target", "6 6\n", "gap 0\n"),
        ("already above", "8 2\n", "gap 0\n"),
        ("incorrect input", "nine 3\n", "invalid\n"),
        ("outside toy range", "11 6\n", "invalid\n")),
    4: (("equal maximum retains earliest index", "4 4 8 5 8\n", "peak 8 first 1\n"),
        ("last item is maximal", "3 1 2 3\n", "peak 3 first 2\n"),
        ("single zero", "1 0\n", "peak 0 first 0\n"),
        ("empty input list", "0\n", "empty\n"),
        ("fifth item not allowed", "5\n", "invalid\n"),
        ("bad reading", "2 1 99\n", "invalid\n")),
    5: (("object maintains only valid readings",
         "6\nQ\nR 0\nR -1\nQ\nX\nR 5\n",
         "unknown\nready 0\ninvalid\nready 0\nunknown\nready 5\n"),
        ("no reading has been recorded", "1\nQ\n", "unknown\n"),
        ("forgotten value stays unknown", "4\nR 9\nX\nX\nQ\n",
         "ready 9\nunknown\nunknown\nunknown\n")),
    6: (("normal with mixed signs", "3 2 -3 5\n", "accepted 3 rejected 0 sum 4\n"),
        ("exact bounds and well-formed invalid value", "3 -9 9 10\n",
         "accepted 2 rejected 1 sum 0\n"),
        ("invalid token gives no false partial summary", "3 1 lamp 3\n", "invalid\n"),
        ("empty fixture", "0\n", "accepted 0 rejected 0 sum 0\n"),
        ("one rejected count is separate from zero", "2 0 -10\n",
         "accepted 1 rejected 1 sum 0\n")),
}



TRANSFER = {
    1: (("ordinary tray count", "3\n", "pair 6\n"),
        ("zeros stay valid", "0\n", "pair 0\n"),
        ("largest allowed", "9\n", "pair 18\n"),
        ("invalid value", "-2\n", "invalid\n"),
        ("missing number", "lamp\n", "invalid\n")),
    2: (("split at the edge", "4 0 3 4 9\n", "low 2 clear 2\n"),
        ("exact cutoff", "2 4 4\n", "low 0 clear 2\n"),
        ("zero records", "0\n", "low 0 clear 0\n"),
        ("last slot absent", "3 1 2\n", "invalid\n"),
        ("bad range", "2 4 12\n", "invalid\n")),
    3: (("first direction", "2 5\n", "distance 3 far\n"),
        ("reverse direction, same distance", "5 2\n", "distance 3 far\n"),
        ("exactly near edge", "1 3\n", "distance 2 near\n"),
        ("equal", "0 0\n", "distance 0 near\n"),
        ("bad value", "10 3\n", "invalid\n")),
    4: (("preserve first-seen order", "6 7 2 7 0 2 9\n", "distinct 7|2|0|9\n"),
        ("zero labels are legitimate", "3 0 0 0\n", "distinct 0\n"),
        ("empty", "0\n", "distinct NA\n"),
        ("invalid label", "2 3 10\n", "invalid\n"),
        ("over maximum count", "7\n", "invalid\n")),
    5: (("invalid add leaves both fields, reset clears both",
         "7\nQ\nA 0\nA 3\nA 8\nQ\nX\nA -5\n",
         "count 0 total 0\ncount 1 total 0\ncount 2 total 3\ninvalid\ncount 2 total 3\ncount 0 total 0\ncount 1 total -5\n"),
        ("two independent edits", "4\nA -5\nA 5\nX\nQ\n",
         "count 1 total -5\ncount 2 total 0\ncount 0 total 0\ncount 0 total 0\n"),
        ("starts empty", "1\nQ\n", "count 0 total 0\n")),
    6: (("distinguish reading zero, absent and failed transport",
         "5\nR 0\nM\nT\nR -9\nR 10\n",
         "sample 0\nmissing\ntimed out\nsample -9\ninvalid\n"),
        ("at valid upper boundary", "1\nR 9\n", "sample 9\n"),
        ("bad reading input", "3\nR 2\nR lamp\nM\n", "sample 2\ninvalid\n"),
        ("empty", "0\n", "")),
}


def run(unit, file, compiler, transfer=False):
    cases=(TRANSFER if transfer else CASES)[unit]
    with tempfile.TemporaryDirectory(prefix="fieldwork-embedded-foundation-") as d:
        exe=Path(d)/("exercise.exe" if os.name=="nt" else "exercise")
        try:
            result=subprocess.run([compiler,"-std=c++17","-g","-Wall","-Wextra",
                                   "-Wpedantic",str(file.resolve()),"-o",str(exe)],
                                  check=False,timeout=25)
        except (OSError,subprocess.TimeoutExpired) as e:
            print(f"Could not run the C++ compiler: {e}")
            return 2
        if result.returncode:
            print("No executable produced. Fix the first compile/link diagnostic.")
            return 2
        matched=0
        for name,given,want in cases:
            try:
                case=subprocess.run([str(exe)],input=given,text=True,capture_output=True,
                                    encoding="utf-8",timeout=2,check=False)
                ok=case.returncode==0 and case.stdout==want
                if ok:
                    matched+=1
                print(("PASS " if ok else "FAIL ")+name)
                if not ok:
                    print(f"  supplied {given!r}; expected {want!r}; "
                          f"observed {case.stdout!r}; exit {case.returncode}")
            except (OSError,subprocess.TimeoutExpired,UnicodeError) as e:
                print(f"FAIL {name}: no matching runnable output ({e})")
        print(f"{matched}/{len(cases)} public outputs matched")
        return 0 if matched==len(cases) else 1


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("unit",type=int,choices=tuple(CASES))
    p.add_argument("file",type=Path,nargs="?")
    p.add_argument("--cases",action="store_true",help="display the public fixtures without compiling")
    p.add_argument("--transfer",action="store_true",help="check the independent second-build examples")
    a=p.parse_args()
    if a.cases:
        for label,stdin,expected in (TRANSFER if a.transfer else CASES)[a.unit]:
            print(f"{label}: input {stdin!r}; expected {expected!r}")
    elif a.file and a.file.is_file() and a.file.suffix==".cpp":
        raise SystemExit(run(a.unit,a.file,os.environ.get("CXX")
                             or ("g++" if os.name=="nt" else "c++"), a.transfer))
    else:
        p.error("create a local .cpp source first or use --cases")
