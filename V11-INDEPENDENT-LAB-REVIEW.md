# V11 independent local lab review: Backend, Forward-Deployed, Embedded

Scope: second AI reviewer, not the authors of these tracks. I read beginner setup, inspected lab code and transfer tasks, executed original tests and independently predicted/reran 14 changed input cases across all 14 gates. I used synthetic values, in-memory databases and a local C++17 compiler; no real customer environment, network service other than the repository's loopback HTTP test, hardware, Windows compiler, or learner account. This is runtime/editorial QA, not professional human curriculum review, learner outcome testing, or employer sign-off.

## First-run procedure and procedural results

- Root `learner-labs/START-HERE.md` explains current-directory checks, Python 3, Windows `py -3`, a browser/paper fallback and a real beginner edit. Its CSV change clearly differs from the bundled unit tests. A novice still needs a Python installation; no installer runs automatically.
- Backend/FDE from kit root: `node program-backend-fde.test.mjs` passed 18 module CLI commands plus their copyable Python snippets. Direct `python3 -B learner-labs/backend/test_lab.py` and FDE equivalent passed six tests each. The Backend Intro CLI calls handlers in-process; separate test performed an actual loopback HTTP POST with 201. The material states that the server’s state is per-process and not backed by a production database.
- Embedded from `learner-labs/embedded`: compiled `c++ -std=c++17 -O2 -Wall -Wextra -Wpedantic main.cpp monitor.cpp -o /tmp/.../monitor` without warnings. `python3 -B test_monitor.py` passed five fixture replays, CRLF, malformed record/clock, exact timing policy, bounded history, display, and error exits. Temporary outputs were removed. Original fixture exit codes normal=0, codec=1, boundaries=0, recovery=1, project=1 agreed with the documented distinction between record rejects and program failure. These are simulated partitions, timings and values, no actual hardware or real safety control. Unverified on Windows/MSVC despite documented alternative commands.
- On a read-only test runner, compilation required how a normal executable writes a temporary directory; this is an environment restriction, not a learner-code defect. Opening a browser module or copying sample output alone is not equivalent to making or running a transfer case.

## Independently solved and executed transfer cases

Each row was tested through the track's own APIs or compiled simulator, using changed fixture values rather than accepting a printed answer by inspection.

| Source gate | Changed input / expected reasoning | Observed |
| --- | --- | --- |
| backend-g1 Request and UI | Same empty DB, create Pens and Clips as separate operations, pending means loading not empty. | Two 201s, distinct IDs and a new read with length 2. |
| backend-g2 Persistence | Clay at books; move to craft with blank reason then valid note. | Rolled back books/0; committed craft/1. |
| backend-g3 Review and release | Independent fresh success and stale-write regression run in both orders. | Accepted write advances v2; stale gets 409 and cannot replace current title. Both sequence orders passed. |
| backend-g4 Operate and improve | Shuffle signal spans and omit one; try two DB spans for the same request. | Correct grouping with absent field; diagnosed duplicate as rejection. These are fixture timings only. |
| fde-g1 Discovery | New synthetic IDs S2/L2, inclusive five-minute window; invalid row both rejected and saved. | Exactly 5 passes; 6 fails. A reported rejection does not hide the invalid saved effect. |
| fde-g2 Integration | USD integer minor units 501, boolean amount, unsupported EUR. | 5.01, boolean rejected, EUR rejected rather than silently assuming USD. |
| fde-g3 Failure and rollout | Custom schedule +0/+4/+10; success at +4, independent exhaustion and invalid case. | Bounded success, escalation at cap, invalid stops immediately; no sleeps or remote attempts. |
| fde-g4 Adoption and handover | Dry-run classified as solo, with complete record then missing next owner. | Complete record does not imply operator validation; missing owner surfaced. |
| fde-g5 Enterprise depth | Two new tenant names, same synthetic event ID, valid different amount and wrong field version. | Separate local fact rows persist; mismatched field rejected with no other writes. |
| embedded-g1 C/C++ foundations | New short record, 85.0°C at exact 12 ms, 85.1°C, numeric zero. | Two accepted (850,0), two rejects; no truncated-field use, no confusing zero with missing. |
| embedded-g2 Signals and state | 30.0→28.1→28.0; tick after 2499 then exactly 2500 ms. | High, retains high, normal, fresh, then stale/unavailable at equality. |
| embedded-g3 I/O and debugging | Valid zero followed by timeout and tick. | Fresh zero shows normal; subsequent values are stale/unavailable, not fresh zero. |
| embedded-g4 Reliability | 12ms accepted; 13ms rejected; 12ms accepted; then exact stale boundary. | Two accepted, one deadline miss and freshness correctly reset by accepted sample only. |
| embedded-g5 Firmware or robotics depth | Replay benign display 300→timeout→279, pipe only its transcript into separate Python receiver. | high300 → unknown NA → normal279; no real hardware, motion or network. |

## Review notes

The projects go beyond canned output when learners actually perform the transfers: determinism requires constructing a known seed, modifying a condition, predicting the change, retaining appropriate failure evidence, and explaining the invariant. Backend rollback and migration exercises correctly separate single-process proof from multi-service behavior. FDE requires evidence provenance rather than inventing a customer result. Embedded setup separates simulator budget arithmetic from measured CPU latency and gives a meaningful independent input path via CSV. These are good foundations, not proof the learner implemented a complete app or deployed software.

Two concrete opportunities sent to the authors: (1) expose one concrete copy-and-run shell hop from extracted root to each write-your-own Backend/FDE scratch file location so a beginner does not see a module import failure between commands; (2) add a successful zero-item baseline check and a deliberately failing changed-output assertion in the first project review, then capture actual red/green output rather than screenshots. Some extension work deliberately remains a reasoned plan (e.g., compatibility during the post-backfill window and reviewer handoff), and should not be graded as an executed rollout. The lesson content was not modified by this review.
