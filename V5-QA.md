# Fieldwork V5 product QA

## Scope
Independent check of the guided session and global Find integrated with the existing learning app. Use synthetic local staging state only; these checks did not access, mutate or publish a live workspace. Browser viewport sizes are not physical devices.

## Automated checks
Run `node v5-flow.test.mjs` from the source directory. Four groups passed against production scripts with deterministic DOM/storage doubles:
1. Create a session on the next unfinished chapter, save notes, open and return from the exact chapter, reload, resume from home, revise and finish. The previous proof remains intact, checkpoint completion stays unchanged, and dashboard and Markdown portfolio omit private notes.
2. Parallel path drafts are separate; latest-first session history is bounded to 12 entries; an empty observation cannot finish a session.
3. The unqualified Session desk chooses the most recently opened active session. An explicit valid path remains authoritative. An invalid path does not displace active work.
4. Find indexes 42 unique authored lesson routes, recognizes an exact lesson query, and returns no matches for a nonsense query.

The complete existing `node verify.mjs` release suites also exited successfully, including V4 regression, guide, review, planner, session state, Find dialog keyboard/fallback, old and current backups, SQLite Worker sync/erase/isolation, distribution integrity and local SQLite smoke tests.

## Managed Chromium observations
- At desktop, Ctrl+K focused the Find input on home and AI Review. “define the baseline” gave exactly one lesson; nonsense gave zero; Clear and Escape returned focus to Find. Pressing Enter opened and focused the expanded authored AI lesson.
- A synthetic AI session bound to “Define the baseline” retained a saved note when opening that lesson, returning and reloading. Home exposed “Resume practice session” pointed to AI. Revising the note and finishing produced a recent private log, while actual AI checkpoint count stayed 0 of 6. Learning desk Practice record showed metadata and did not repeat the private note. The staging session log is synthetic.
- 320/390 CSS-px frames (305/375 px usable client after scrollbars) fit the session desk and Find with no horizontal overflow. Start and Find were 44px targets. Find dialog measured 281/351px and focused its query field.
- At 768/770/820/900/1024 CSS px there was no horizontal overflow; 768 used the compact menu and desktop link groups had positive separation at each wider width.
- The generic Session desk precedence issue was corrected before final testing; workflow and path precedence passed. No release blocker identified in these exercised flows.

## Limits
Not a full accessibility or cross-browser audit. Ctrl+K was tested in Chromium; Cmd+K and touch hardware were not separately exercised. The selected hosted deployment/dashboard was not accessed or changed by this independent QA thread. Private note exclusion in Markdown was proven by automated export, not by reading real data.
