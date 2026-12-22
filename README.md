# Fieldwork · Engineering Atlas

> **Public source snapshot v1.** Source was AI-assisted. These commits reconstruct real saved implementation snapshots in release order; Git dates record preparation of this history, not the earlier development dates. No human review, signing identity or employment outcome is implied.
> Build locally first: `python3 build.py`, then `node tests.js`. Proprietary planning materials, generated bundles, local/account data, deployment identifiers and credentials are not included. The hosting manifest is intentionally nonfunctional until *you* configure a deployment you control. Public source does not make the private hosted pilot or anyone’s progress public. External coursework and fonts retain their own terms. See [Release decisions](RELEASE-HISTORY.md).

A private, local-first career workbench with seven independent paths. Enter one from the atlas or pick a problem in the path finder. Try a judgment question, complete six proof-based checkpoints, choose a suggested project or define your own, then carry the evidence into the portfolio. The career desk works on day one: record interview answers and keep your own shortlist of real jobs.

## Run it
- **No installation:** open `dist/index.html` (or the separately supplied `Fieldwork-Engineering-Atlas.html`) in a modern desktop browser. Some browser/file viewers block scripts or persistence for local files. Prefer the hosted version or a loopback server if so.
- **From source on Windows:** extract this ZIP, open PowerShell in this folder, run `py -m http.server 8000 --bind 127.0.0.1`, then open http://127.0.0.1:8000 in the same browser each time. On macOS/Linux replace `py` with `python3`. No dependency install or API key required.
- Run `node tests.js` for six executable QA groups. Requires Node.js 18+.
- Run `py build.py` (Windows) or `python3 build.py` (macOS/Linux) to regenerate the self-contained `dist/index.html` with the current curriculum, styles, and runtime.

## Three-minute demonstration
1. Open Product & Backend Engineering. Answer its practice question and read the explanation.
2. In Curriculum, save a concrete result on the first task. Its progress changes to 1/6.
3. Switch to Data Engineering: progress starts at 0/6. Switch back and refresh: the original proof and 1/6 remain.
4. Select a project brief or write an independent one. Add an artifact in Project studio. Open Portfolio and export it as Markdown (includes only projects and saved evidence, not career notes).
5. Open Career desk, write an interview answer and add a role from a listing you found. Change its stage. No application is sent.

## What's included
- Product & Backend, Forward-Deployed, Applied AI & ML, Data, Platform/Infrastructure/Reliability, Security, and Embedded Systems & Robotics.
- 42 specific checkpoints across foundations, applied and advanced work; 14 project briefs with acceptance checks; self-defined projects; 7 judgment questions with feedback; 14 interview questions. Each path links to primary resources and a documented engineering example. Illustrative field scenarios are labeled separately.
- Working classification and persistence: all projects, fit notes, checkpoint proof, artifacts, interview responses and applications are scoped to the selected path.
- Plain HTML, CSS and modern JavaScript with no build-time dependencies. `data.js` is the curriculum; `app.js` implements routing, rendering and state. `tests.js` exercises the production modules using browser stubs. Styles include responsive breakpoints and reduced-motion/keyboard focus treatment.

## Boundaries
This is a prototype, not a certification, job feed, job application service or validated psychometric assessment. No user account, remote database, multi-device sync, server-side verification, or production authentication. Evidence is self-reported; no repository scraping or independent grading. Progress is saved using browser localStorage, scoped to its origin/profile, not shared across devices or between different copies/origins. Browsers can clear it; don't store sensitive personal information. Export is a readable portfolio, not a full progress backup. Resource links need internet. Source code and standalone page contain no user-specific progress.

Built from the available Technical Track engineering-handoff summary, with the Windows UI/UX Pro Max design guidance. The original 14 source documents were not available for file-by-file verification; this independently authored prototype curriculum is not represented as a verbatim transcription.

## Next engineering step
For multi-device use, migrate the keyed per-path progress to a tested authenticated API and relational model, with server-side validation, per-user access controls, deletion/export, and a versioned content schema. Preserve the offline demo as a regression fixture. Those features are intentionally not simulated in the interface.
