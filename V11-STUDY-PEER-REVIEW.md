# V11 independent study peer review

Scope: 24 AI, Data and Embedded study units by other authors. I read the assigned activities and opened public sources using the hosted reader. I independently implemented bounded sample exercises in memory; I did not edit the study files, execute untrusted downloads or write participant data. This is an AI peer check, not an observed learner study.

## Results

- **AI study 01:** Implemented the requested count function from blank using Python stdlib. Mixed, empty, all-invalid and alternate empty-label fixtures matched the expected counts. Deliberately changing the fixture to produce one extra fee made the old assertion fail; restoring the fixture passed.
- **AI study 04:** Independently implemented the one-feature formula using the stated checkpoint. On training pairs (1,3), (2,5), (3,7), slope=2, intercept=1, held x=4 predicts 9. Changing the held label from 9 to 18 changed absolute error from 0 to 9 but did not alter the fitted parameters. A constant-feature case fell back to the training mean as specified.
- **Data study 01:** Blank stdlib CSV reader reproduced 2 accepted, 2 rejected and sum 9 for zero, 9, negative and missing. Replacing negative with zero produced 3 accepted, 1 rejected, sum 9. Empty/missing-column header fixtures were rejected.
- **Data study 02:** From an empty in-memory SQLite database, left join returned three orders, inner join returned two, and the unmatched buyer remained visible. Synthetic quantities reconciled to the fixture. A duplicate dimension key raised a constraint error. The author’s 16-unit AI/Data structure test also passed.
- **Embedded study:** Read all eight learner inputs and compared selected chapters to CS50 C, the WG21 conversion paper and Zephyr SMF, timing, testing and ring-queue docs. Verified the supplied setup, checker and intentional debug seed exist. Explicit simulated inputs, ordered exact output, no-board/no-network scope and a GCC/Clang-versus-MSVC distinction are clear. I did not compile all eight independently in this review.

## Source and navigation findings

All 21 distinct linked source URLs resolved in the reader across the 24 units. Major selected titles matched the sources: Python control flow, AI regression/evaluation/deployment, the DataTalks.Club data-ingestion/orchestration/modeling/shipping units and the named Embedded sections. The deployment notes acknowledge that the upstream practical material is partly outdated; V11 directs learners to selected concepts and supplies its own local work.

1. **Improve source navigation:** AI/Data Zoomcamp references used plain-text raw GitHub READMEs. Relative lessons are visible but not reliably actionable in the browser. Rendered first-party GitHub links work, including [ML validation framework](https://github.com/DataTalksClub/machine-learning-zoomcamp/blob/main/02-regression/04-validation-framework.md) and [Data joins/windows](https://github.com/DataTalksClub/data-engineering-zoomcamp/blob/main/01-python-sql-ingestion/02-sql-joins-aggregations-and-window-functions.md). Equivalent rendered module READMEs or direct lesson links preserve course provenance.
2. **Exact heading improvement:** AI study 07’s merged “Overview and Getting Started” does not appear as one heading in [SQLite FTS5](https://www.sqlite.org/fts5.html); use “1. Overview of FTS5,” “3. Full-text Query Syntax” and “3.2. FTS5 Phrases.” The original local exercise does not require installing FTS.
3. **Route sequencing:** AI study 04 demonstrates introductory fitting well, but its continuation targets a Gate 5 module before the Gate 2/3 applied lessons. Explain that the block deliberately previews mechanics, or choose an earlier next link while retaining the exact curriculum mapping. This is a navigation/labeling concern, not a failed experiment.

Reported these corrections to the authors/coordinator. They do not invalidate the sampled outputs. I did not verify every full activity or actual novice completion time.

