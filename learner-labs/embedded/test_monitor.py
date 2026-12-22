"""Compile and replay the release exercises. No network, clocks, boards or sensors."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile

BASE = Path(__file__).resolve().parent
HEADER = "row,at_ms,event,outcome,quality,last_c10,age_ms,cost_ms,indicator"
NORMAL = [
    HEADER,
    "1,0,tick,tick,missing,NA,NA,0,unavailable",
    "2,100,sample,accepted,fresh,295,0,7,normal",
    "3,200,sample,accepted,fresh,300,0,12,high",
    "4,300,sample,accepted,fresh,289,0,5,high",
    "5,310,sample,accepted,fresh,280,0,3,normal",
    "6,500,tick,tick,fresh,280,190,0,normal",
    "summary accepted=4 ticks=2 timeouts=0 deadline_misses=0 rejected=0 history_drops=1 recent_sample_rows=3|4|5",
]
RECOVERY = [
    HEADER,
    "1,0,tick,tick,missing,NA,NA,0,unavailable",
    "2,100,sample,accepted,fresh,300,0,7,high",
    "3,500,timeout,sensor-timeout,stale,300,400,0,unavailable",
    "4,600,sample,deadline-miss,stale,300,500,13,unavailable",
    "5,700,sample,accepted,fresh,290,0,12,high",
    "6,3199,tick,tick,fresh,290,2499,0,high",
    "7,3200,tick,tick,stale,290,2500,0,unavailable",
    "8,3300,sample,accepted,fresh,280,0,0,normal",
    "9,NA,invalid,clock-regression,unchanged,280,NA,NA,unchanged",
    "10,NA,invalid,temperature-format-or-range,unchanged,280,NA,NA,unchanged",
    "11,NA,invalid,field-count,unchanged,280,NA,NA,unchanged",
    "12,3500,tick,tick,fresh,280,200,0,normal",
    "summary accepted=3 ticks=4 timeouts=1 deadline_misses=1 rejected=3 history_drops=0 recent_sample_rows=2|5|8",
]


def run(binary, fixture):
    return subprocess.run([str(binary), str(fixture)], capture_output=True, text=True,
                          encoding="utf-8", check=False)


def assert_csv(proc, code, expected):
    assert proc.returncode == code, (proc.returncode, proc.stderr)
    assert not proc.stderr, proc.stderr
    assert proc.stdout.splitlines() == expected, proc.stdout


def main():
    with tempfile.TemporaryDirectory(prefix="fieldwork-embedded-") as tmp:
        tmp = Path(tmp)
        binary = tmp / ("monitor.exe" if os.name == "nt" else "monitor")
        compiler = os.environ.get("CXX") or ("g++" if os.name == "nt" else "c++")
        subprocess.run(
            [compiler, "-std=c++17", "-O2", "-Wall", "-Wextra", "-Wpedantic", "-Werror",
             str(BASE / "main.cpp"), str(BASE / "monitor.cpp"), "-o", str(binary)],
            check=True,
        )

        normal = run(binary, BASE / "fixtures/normal.csv")
        assert_csv(normal, 0, NORMAL)
        recovered = run(binary, BASE / "fixtures/recovery.csv")
        assert_csv(recovered, 1, RECOVERY)
        again = run(binary, BASE / "fixtures/recovery.csv")
        assert again.stdout == recovered.stdout

        codec = run(binary, BASE / "fixtures/codec.csv")
        assert codec.returncode == 1
        rec = codec.stdout.splitlines()
        assert rec[1].endswith("fresh,-400,0,4,normal")
        assert rec[2].endswith("fresh,850,0,4,high")
        assert "temperature-format-or-range" in rec[3]
        assert "temperature-format-or-range" in rec[4]
        assert "field-count" in rec[5]
        assert "non-sample-must-use-NA" in rec[6]
        assert rec[7].endswith("fresh,0,0,4,normal")

        borders = run(binary, BASE / "fixtures/boundaries.csv")
        assert borders.returncode == 0
        outputs = [r.split(",") for r in borders.stdout.splitlines()[1:-1]]
        assert [r[-1] for r in outputs] == [
            "normal", "high", "high", "normal", "unavailable",
            "unavailable", "high", "high", "unavailable",
        ], outputs
        assert outputs[4][3] == "deadline-miss" and outputs[4][5] == "280"
        assert borders.stdout.splitlines()[-1].endswith("history_drops=2 recent_sample_rows=3|4|7")
        project = run(binary, BASE / "fixtures/project.csv")
        assert project.returncode == 1
        assert project.stdout.splitlines()[-1].endswith(
            "deadline_misses=1 rejected=1 history_drops=2 recent_sample_rows=6|9|11"
        )

        windows = tmp / "windows.csv"
        windows.write_bytes((BASE / "fixtures/normal.csv").read_text(encoding="utf-8")
                            .replace("\n", "\r\n").encode("utf-8"))
        assert_csv(run(binary, windows), 0, NORMAL)
        broken = tmp / "invalid-header.csv"
        broken.write_text("not,the,real,header\n", encoding="utf-8")
        process = run(binary, broken)
        assert process.returncode == 2 and "header" in process.stderr
        missing = run(binary, tmp / "missing.csv")
        assert missing.returncode == 2 and "open fixture" in missing.stderr
        noargs = subprocess.run([str(binary)], capture_output=True, text=True, check=False)
        assert noargs.returncode == 2 and "usage:" in noargs.stderr

        transcript = tmp / "recovery-output.csv"
        transcript.write_text(recovered.stdout, encoding="utf-8")
        shown = subprocess.run([sys.executable, str(BASE / "subscriber.py"), str(transcript)],
                               capture_output=True, text=True, check=False)
        assert_csv(shown, 0, [
            "row,display,c10", "1,unknown,NA", "2,high,300", "3,unknown,NA",
            "4,unknown,NA", "5,high,290", "6,high,290", "7,unknown,NA",
            "8,normal,280", "9,ignored,NA", "10,ignored,NA", "11,ignored,NA",
            "12,normal,280",
        ])
        transcript.write_text(recovered.stdout.replace("stale,300,400,0,unavailable",
                                                       "stale,300,400,0,normal"),
                              encoding="utf-8")
        rejected = subprocess.run([sys.executable, str(BASE / "subscriber.py"), str(transcript)],
                                  capture_output=True, text=True, check=False)
        assert rejected.returncode == 2 and not rejected.stdout
        assert "inconsistent monitor state" in rejected.stderr
        print("PASS 5 fixture replays; warning-clean C++17; deterministic recovery and CRLF;")
        print("PASS decode/clock/deadline/freshness boundaries, drop accounting, display policy and setup exits.")


if __name__ == "__main__":
    main()
