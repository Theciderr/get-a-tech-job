# Embedded fluency sprints: four local delivery cycles

These are independent C++17 or Python stdlib build assignments and synthetic environmental telemetry contracts. They never connect to a board, service, account, robot or physical sensor. Publisher courses and official platform material are study references; the local evidence is separate. Zephyr and ROS are optional reading/comparison only. No paid service, toolchain installation, simulator image, network dependency or firmware flash is required to run the fixtures once your local compiler/interpreter is working. Work in your own clone/new local folder.

Open `learner-labs/embedded/fluency`. Implement one program per sprint. Use the original five-fixture monitor as a prior baseline/source of ideas, not as a program that already fulfills these contracts. The public checker supplies the fixture path as the next argument after your command, then the optional sprint arguments. Linux/macOS example:

```sh
c++ -std=c++17 -Wall -Wextra -Wpedantic s01.cpp -o decode
python3 verify_sprints.py 1 -- ./decode
python3 verify_sprints.py 2 --cases
```

Windows PowerShell: compile with a C++17-capable compiler and use `python .\verify_sprints.py 1 -- .\decode.exe`. For a script `python3 verify_sprints.py 4 -- python3 display.py` is equivalent. Only run the checker with your own local trusted programs. Expected stdout is exact, including newlines; negative outcomes are intentionally part of the public fixture. The checker compares specific outcomes; it does not certify safety, privacy, memory use, or professional mastery.

### Sprint 1: `decode <fixture>`

Read the exact CSV header `seq,sensor,kind,c10`. Input text is ordinary unquoted CSV. Count physical rows from 1 after the header. Recognize whole-decimal sequence 1…9999, sensor east or west, kind sample or timeout. A sample requires an integer c10 within -400…850 inclusive; timeout requires NA. Validate in this order: field count, sequence, sensor, kind, value. For a row reject use detail `shape`, `seq`, `sensor`, `kind`, or `value`, as appropriate. An accepted sample writes detail `sensor:number`; timeout writes sensor name only. Start with the header `row,status,detail`; statuses accepted, timeout, rejected. End with `summary accepted=<n> timeout=<n> rejected=<n>` and exit 0 for the provided structurally valid files, even if some row-level admissions fail. Preserve distinctions in underlying code. Repeated sequence numbers are intentionally not deduplicated by this decoder: parsing does not establish identity.

### Sprint 2: `freshness <fixture> <limit-ms>`

Input is whitespace-separated `tick t -`, `timeout t -`, or `sample t c10`, in file order. Use a configurable freshness threshold 1…10,000 ms, 0…86,400,000 integer event time, temperatures -400…850, one fake monotonic clock and non-decreasing accepted event timestamps. A backwards or malformed event produces invalid, preserves last good reading and does not advance the clock. A timeout triggers a fault while preserving last good reading; a tick does not reset it. An accepted sample updates last good and clears fault. Missing if none; stale if faulted or age ≥ limit; otherwise fresh. Diagnostic output is `row,status,age_ms,last_c10`, with NA for absent aging/reference fields. For invalid records age is NA and last good remains only the prior diagnostic. Exit 0 for advertised fixture replay.

### Sprint 3: `history <fixture> <capacity> <budget-ms>`

Input CSV header `id,read_ms,filter_ms,publish_ms`. IDs are synthetic uppercase single letters; costs are whole-decimal integers in 0…1000. For supplied fixtures IDs are unique. Invalid records count rejected and cannot change history. Classify each valid record by whether summed serial cost <= configured budget; otherwise increase missed count. Keep a fixed backing capacity at most 8; configured retention (0…8) keeps most recent admitted IDs, oldest first. If capacity zero, each admitted item immediately counts as an eviction. Program prints one line `accepted=<n> missed=<n> rejected=<n> retained=<IDs joined by | or NA> evicted=<n>`, exit 0. Use declared serial costs, not wall time. Logical retention = accepted minus evicted for each run.

### Sprint 4: `display <fixture>`

Opt into exactly two local display formats. First line `display-v1`, then `seq,c10,quality`, synthesizing the label legacy; or `display-v2`, then `source,seq,c10,quality`, where source is east or west. Positive sequence numbers are recorded, not used to deduplicate; identical sequences from different source names are separate. Accepted c10 is whole signed integer in -400…850. fresh requires it; missing requires NA; stale may carry an integer or NA. For valid transactions print `source,seq,status,value` followed by records: fresh renders known with the number; stale/missing renders unknown with NA. Validate the **entire** file before printing any display rows. Unsupported format prints only `unsupported version` and exits 2; invalid transcript prints only `invalid transcript` and exits 2. Valid replay exits 0. No live ROS, safety control, network ordering, credential or transport authentication is reflected here.

## Handoff discipline

For each sprint save your own brief, reference notes, a baseline transcript, one original negative fixture, your changes with version and reason, and a before/after transcript. Independently restate the behavior as a two-minute walkthrough including what was not tested. Don't claim the public examples prove your system is robust to an adversarial file or that you tested hardware. This is a private synthetic project; no real operator outcomes, measurements, contacts, credentials, or device records belong in submissions.
