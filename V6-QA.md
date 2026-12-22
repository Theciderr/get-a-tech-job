# Fieldwork V6 QA

## Benchmark scope
[LLM Dojo](https://llmdojo.dev/) shows lesson-embedded quick checks, browser labs and a 1/3/7-day return rhythm for missed checks; its [GPT-2 playground](https://llmdojo.dev/playground/gpt2) runs a real model. [Quant Memo Daily](https://quantmemo.com/daily) publishes one shared daily set, and its [interview hub](https://quantmemo.com/interviews) offers a question bank with worked solutions and timed mocks. Fieldwork applies answer-first practice and periodic review to 21 original decision scenarios across seven engineering paths. Each answer explains the reasoning and the fixture's limits; one scenario per path adds a linked, deterministic input experiment. The queue is personal and based on the local date, not a quiz shared worldwide. This test establishes product behavior, not educational efficacy, benchmark parity, code grading, model training, or mastery.

## Automated verification
Run `node v6-flow.test.mjs`. Five independent product-flow groups passed against production JavaScript and deterministic DOM/storage doubles:
1. All 21 case routes, 3 options each, one-to-one authored lesson references, worked answer hidden before submission.
2. Empty/wrong/hinted/unaided flows, hint stays assisted within the same workspace when leaving and returning before submit, and early repeated practice keeps existing record and review date. Legacy proof, private notes and session objects unchanged.
3. Due queue order, local America/New_York at midnight and repeated hour around both DST switches, calendar-day arithmetic across year rollover and leap day, 1/3/7-day scheduling and harmless early repeat. Today prioritizes a due review over open study and resumes open work when no review is due.
4. Dashboard and Find link to practice; no device-only requests; no session, proof, or portfolio promotion from practice.
5. Seven post-answer experiments keep a fixed baseline, can vary a single input, reject an invalid choice, and have no network dependency.

The full `node verify.mjs` release suites also passed, including V6 case/schedule/persistence/deployment checks and legacy curriculum, account sync/revision/erase, standalone packaging and local SQLite checks.

## Actual Chromium checks (synthetic staging only)
- Standalone FDE retry: keyboard-only radio selection and Enter submitted; focus moved to worked feedback, unaided correct scheduled +3 days. Moving E8 retries from 1 to 4 kept two unique orders and increased ignored duplicates to four. The related lesson opened and focused authored lesson 1-1; returning and resubmitting showed “Extra practice only” and left the same review date. Checkpoints remained 0/6.
- Cold-start review board: specifically reproduced two issues in earlier staging (opaque sandbox blob blocked hash navigation, then sandbox form restriction blocked Check). Retested corrected artifact: the 390 px Home CTA opened the FDE case, wrong answer focused worked feedback and showed review tomorrow, paired experiment updated, lesson-to-case return preserved repeat state and date, Reset restored First attempt, and 1440 px picker preserved the current route. In the reset frame, showing a hint alone did not reveal the answer, and correct-with-hint was marked assisted and due tomorrow.
- At 320/390 CSS px the prediction screen had no horizontal overflow (305/375 px client widths after scrollbars), and three option rows, submit and Find measured at least 44px high. The desktop alternate hero link measured ~12.08:1 against the base and ~8.93:1 against the brightest sampled gradient endpoint.
- Dashboard showed the next locally scheduled review and a direct practice link; Ctrl+K opened and focused the global Find input. All state created by this QA was synthetic and staging only. Browser checks did not access or alter live account data.

## Limits
Due labels recompute on render; an idle page is not a live countdown or reminder. An unsubmitted hint can reset after a full page refresh; this is not a proctored assessment. Phone-size tests were Chromium viewport checks, not physical handsets or a comprehensive accessibility review. Isolated reviewer activity intentionally does not become real workspace progress.
