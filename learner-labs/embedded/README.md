# Embedded lab: replay an indoor room monitor

This candidate is an ordinary indoor temperature-display simulator. It does not read hardware, direct motion, activate a heater, or provide a safety control. No network, hardware board, IDE, ROS installation, package manager, or third-party library is required. Temperature values, timers, faults and logs are fictional.

## Before your first run

You need a terminal opened in `learner-labs/embedded`, a C++17 compiler with its standard library, and Python 3 only for the tests or display extension. Use the browser-only learning material if a compiler is not available yet. Confirm your compiler with `c++ --version` (or `g++ --version` on Windows); a version message is not a test of the actual program.

macOS/Linux with a working C++17 compiler:

```sh
c++ -std=c++17 -O2 -Wall -Wextra -Wpedantic main.cpp monitor.cpp -o monitor
./monitor fixtures/normal.csv
./monitor fixtures/recovery.csv
python3 test_monitor.py
```

Windows PowerShell with a C++17-capable GCC installation in PATH:

```powershell
g++ -std=c++17 -O2 -Wall -Wextra -Wpedantic .\main.cpp .\monitor.cpp -o .\monitor.exe
.\monitor.exe .\fixtures\normal.csv
.\monitor.exe .\fixtures\recovery.csv
python .\test_monitor.py
```

Use `CXX` to select one existing compiler executable (for example `CXX=clang++ python3 test_monitor.py`). The tests compile into their own temporary directory and remove it. On Windows with Visual Studio Developer PowerShell and no GCC, the manual compile alternative is `cl /std:c++17 /EHsc /W4 main.cpp monitor.cpp /Fe:monitor.exe`; the Python harness expects a GCC/Clang-compatible command, so use the listed manual fixture runs for MSVC. This project was verified on Linux, not on a physical board or the learner's Windows computer.

## Data and state contract

- Input is a deliberately simple six-field, comma-delimited local file, not a general quoted CSV parser. Keep the exact header. Use decimal integers without spaces, comma quoting, or unit suffixes; end lines with LF or CRLF.
- The time column is a non-decreasing simulated monotonic clock within one replay: integer milliseconds from 0 to 86,400,000. The three per-stage serial durations are simulated inputs in 0–1000 ms; their sum is a **budget accounting** check, not measured execution time. Replaying another file starts an independent clock. Ties are allowed in file order; this does not model concurrency or timer rollover.
- `temp_c10` is ten times degrees Celsius: `300` means 30.0 °C; accepted range is -400 through 850. `sample` needs that field; `tick` and `timeout` require `NA` and zero stage costs. Numeric zero is a valid temperature.
- A sample is admitted at total simulated cost ≤12 ms. A later sample does not replace the previous reading or appear fresh. A timeout also makes old data stale; an accepted sample clears the fault. Age exactly 2,500 ms is stale. The display may retain the labelled last-known value in diagnostic output, but the separate display adapter never prints a stale value as current. The retained threshold latch is hidden during a fault and only reconsidered with an accepted sample.
- Temperature hysteresis: set high at ≥30.0 °C and clear at ≤28.0 °C; hold the prior latch strictly in between. There is no actuator or real control system.
- A fixed history keeps the last three **accepted sample row numbers**. Dropped history is not a count of missed samples, rejects, or real message delivery loss. The transcript lists all decisions for the input, while the history is a separate bounded diagnostic view.
- Exit 0 means the fixture format and chronology were valid; simulated timeouts/deadline misses are still allowed. Exit 1 means one or more record-level decode or chronology rejects, with the rest of the replay preserved. Exit 2 means usage, file, header, or read failure. Do not confuse a useful replay returning 1 with a compiler or startup error.

`normal.csv` introduces hysteresis and history; `codec.csv` isolates bounds and malformed rows; `boundaries.csv` includes exact budget and freshness edges; `recovery.csv` mixes timeout, late result and rejected rows; `project.csv` is a separate capstone fixture. Original test assertions in `test_monitor.py` are available after attempting the exercises. Copy a fixture to a new path before changing it. For review keep one baseline, the changed input and a note describing what was measured versus assumed.

## Optional simulated display adapter

After predicting which outputs can be displayed, use the transcript from a replay. This is a local file protocol, not ROS or a device connection.

```sh
./monitor fixtures/recovery.csv > monitor-output.csv
# First command deliberately exits 1 because of three bad input records.
python3 subscriber.py monitor-output.csv
```

PowerShell users can write UTF-8 without a byte-order mark, including older versions:

```powershell
$rows = .\monitor.exe .\fixtures\recovery.csv
$path = Join-Path (Get-Location).Path 'monitor-output.csv'
[System.IO.File]::WriteAllLines($path, [string[]]$rows, [System.Text.UTF8Encoding]::new($false))
python .\subscriber.py .\monitor-output.csv
```

The adapter renders fresh rows as `normal` or `high` with an integer reading; stale and missing rows as `unknown,NA`; invalid records as `ignored,NA`. It requires the original header and summary and refuses inconsistent states; it does not authenticate a file or replace application/device policy. A real hardware transfer would need board/driver verification, physical instrumentation, correct scheduling and device-specific limits, none measured here.
