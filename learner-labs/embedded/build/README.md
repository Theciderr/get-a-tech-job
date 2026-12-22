# Build challenge: a trustworthy room-status display

Start with `spec.hpp`, `starter.cpp` and `test.cpp`. Implement **two** functions yourself: accepting a replayed observation and computing its display state. This is a harmless, single-threaded environmental display, not a thermostat, actuator or physical device. Use the reference only after writing your own prediction and first attempt. If you use it, explicitly say which parts you consulted and which test you authored independently.

## What to build

1. `offer(state, at_ms, c10, cost_ms)`
   - Reject a reading outside inclusive -400…850, any cost above 3,000, or a timestamp earlier than the last event. A reject changes **nothing**, including the clock.
   - For valid input record its event clock. If its cost exceeds 12 ms, mark a fault and return `late`; preserve the last good value/time and the threshold latch.
   - Otherwise keep an owned sample, reset the fault, set the latch for ≥300, clear it for ≤280, and retain it strictly between those thresholds. Return `kept`. A value of zero and time/cost zero are valid.
2. `show(state, at_ms)`
   - Return `missing` if no good sample yet exists.
   - Otherwise return `unknown` if a fault is active, if the query time is earlier than the latest event or admitted sample, or if the sample is at least 2,500 ms old. Check before subtracting unsigned time.
   - Otherwise return `high` or `normal` according to the remembered latch.
3. Supplied `timeout` advances its event clock only when chronological, marks a fault and writes no reading. Inputs are already decoded; you do not need to build a parser or run a real timer.

## Run the proof

From `learner-labs/embedded/build`, Linux/macOS with C++17:

```sh
c++ -std=c++17 -Wall -Wextra -Wpedantic starter.cpp test.cpp -o attempt
./attempt
```

Windows PowerShell with C++17 GCC toolchain already on PATH:

```powershell
g++ -std=c++17 -Wall -Wextra -Wpedantic .\starter.cpp .\test.cpp -o .\attempt.exe
.\attempt.exe
```

The starter is intentionally incomplete. It compiles, then only **1/12** supplied scenarios pass and it exits 1; that is expected before you make a change. Implement your functions until all **12/12** pass. Do not alter or remove the supplied tests to force a pass. Add one test of your own with an explicit expected output before running it: for example, ask whether a timed-out state recovers into the preserved in-band latch or its new threshold edge.

## Optional reference check (separate)

```sh
c++ -std=c++17 -Wall -Wextra -Wpedantic reference.cpp test.cpp -o example
./example
```

Use `g++` and `example.exe` similarly on Windows. This reference is one implementation of the toy policy and passes the supplied tests. Comparing to it is not evidence of original work; report whether you consulted it. The surrounding monitor replay is a richer example; do not copy emitter or parsing code into this mini-challenge.

Keep a short reproducibility note with your changes, run command and output, one failure observed before your fix, one original scenario, and the scope. These tests demonstrate only sampled logical behavior under a fake clock, not device timing, thread safety, sensing accuracy or production readiness.
