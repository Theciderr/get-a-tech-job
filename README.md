# Fieldwork · Engineering Field Manual (v4)

> **Public source snapshot v4.** Source was AI-assisted. These commits reconstruct real saved implementation snapshots in release order; Git dates record preparation of this history, not the earlier development dates. No human review, signing identity or employment outcome is implied.
> Build locally first: `python3 build.py`, then `node verify.mjs`. Proprietary planning materials, generated bundles, local/account data, deployment identifiers and credentials are not included. The hosting manifest is intentionally nonfunctional until *you* configure a deployment you control. Public source does not make the private hosted pilot or anyone’s progress public. External coursework and fonts retain their own terms. See [Release decisions](RELEASE-HISTORY.md).

A private, practice-first engineering learning platform. This edition adds a voluntary weekly study planner, seven review briefs with a private-draft-to-portfolio handoff, and a learner guide with export-only feedback. Existing learner snapshots remain readable; new fields are optional. No account is required to use the offline edition. The private hosted edition can also save to the signed-in learner’s account.

## For a designer or UI/UX reviewer
Open **offline/designer-review.html**. It previews the real interface at 320, 390, 768 or 1440 CSS pixels with a fresh in-memory workspace. The five-minute test brief and optional Markdown feedback form are included. This file can be shared without granting access to a learner’s private account. See **DESIGN.md**, **V3-visual-QA.md**, **DESIGN-ASSETS.md** and **FONTS-LICENSE.txt**.

To regenerate the board after rebuilding the app: run `py make-review.py` on Windows or `python3 make-review.py` on macOS/Linux. Then run `node verify.mjs`.

## For learners
1. **Try the work.** On the landing page, deliver a sample event, then replay it. Compare deliveries with created records. This is a deterministic local example, not live customer traffic.
2. **Discover a path.** Search skills such as SQL, compare two or three paths, or bookmark one. The path finder recommends a starting point based on which work interests you, not a diagnostic assessment.
3. **Learn and build.** Each path has a role guide, a judgment question, a working browser sandbox, six guided lessons, companion readings, a documented industry case, two possible capstones, and space to propose your own. Record the evidence that shows what you achieved.
4. **Use the work.** The dashboard links to your next incomplete checkpoint. The Reading room links each resource to a practical exercise. Write and review interview responses, log real jobs you find, and export your portfolio as Markdown. No job listings are invented, and no application is sent.
5. **Keep your progress.** Data & sync shows the current storage mode. On the hosted version, use **Save to account** to place your current work in your verified private account. Saves to the account are manual. Export a private JSON backup for device migration. Restore validates it and asks before replacing anything.

### Open the offline edition
Open `offline/index.html` in a normal browser, or use the standalone HTML supplied separately. Some file-preview applications block scripts. If persistence for local files is restricted, serve the extracted folder from the loopback command below. Use the same browser/profile and address when resuming. The primary-source readings need an internet connection; the interface and the seven labs do not.

## Covers seven independent paths
Product & Backend Engineering; Forward-Deployed Engineering; Applied AI & ML Engineering; Data Engineering; Platform, Infrastructure & Reliability; Security Engineering; Embedded Systems & Robotics. Each includes distinct foundations, applied and advanced checkpoints. Path switching does not clear another path’s work. Evidence and reflections are self-reported; this is practice, not a certification or automatic grading service.

## Developers: no npm installation or API key
The app is plain HTML/CSS/JavaScript. Node.js **24+** and Python **3.9+** run the complete build and test suite. Commands below run from the extracted source folder.

| Task | Windows PowerShell | macOS / Linux |
|---|---|---|
| Rebuild both editions | `py build.py` | `python3 build.py` |
| Run every automated suite | `node verify.mjs` | `node verify.mjs` |
| Browser-only source preview | `py -m http.server 8000 --bind 127.0.0.1` | `python3 -m http.server 8000 --bind 127.0.0.1` |
| Full local demo, with synthetic account + SQLite | `node dev-server.mjs 8080 demo` | Same |

For the source preview, visit http://127.0.0.1:8000. For the full local demo, visit http://127.0.0.1:8080. The demo server allows only loopback requests, trusts no incoming identity headers, and uses a fixed synthetic learner label. Its `.dev-data/` database contains your local demo work and should not be shared. To try an isolated synthetic learner, stop the process and run with a different label. **Never expose the development server to a network or use it for real sign-ins.** No public server should accept caller-supplied identity headers.

## Source map
- `data.js`: base path definitions and documented case links.
- `learning.js`: 42 taught lessons, 126 lab steps, prerequisites, outcomes, progression examples, guided primary-source readings and interview rubrics.
- `atlas.js`: landing demo, onboarding, search, bookmarks, comparisons and dashboard.
- `course.js`, `labs.js`, `operations.js`: lesson reader and notebooks; seven deterministic simulations; private backup/restore/account data controls.
- `app.js`, `styles.css`, `index.html`: routing, accessible forms, project/career/portfolio operations, theme and responsive UI.
- `validation.js`, `sync.js`, `worker.mjs`, `drizzle/`: shared schema, manual sync, authenticated storage API and schema migration. See **SYNC.md** for the security model and conflict behavior.
- `build.py`: emits `offline/index.html` (no API) and a single private-Sites Worker `dist/server/index.js`. The included distribution has been generated and tested; modify source files and rerun the build rather than editing generated ones.
- `tests.js`, `v2-tests.js`, `labs-tests.js`, `backend-tests.mjs`, `erase-tests.mjs`, and `distribution-tests.mjs` form the repeatable suite. QA.md distinguishes simulated tests from actual browser checks.

## Data boundaries
The app uses no analytics, ad scripts, tracking pixels, external fonts, or inference service. Illustrative company scenarios and lab fixtures are labeled; documented industry cases link to their original publications. Resource links open other sites. The Markdown portfolio omits job tracking, lesson notes, and interview drafts. JSON backups contain private work in plaintext; do not share them or paste secrets, confidential code or client data into exercises.

The account-backed Worker must sit behind the hosting platform’s trusted identity dispatcher. The downloadable project has a placeholder deployment project ID, not a live credential. Configure a legitimate Site ID and a **private** access policy before deploying. The published Site keeps its separately managed identity and access settings; building this source does not publish anything.

## Product scope
This release is designed for a private learner pilot. It does not offer live vacancies, automatic applications, enrollment billing, grading of external code, organizational admin tools, or accreditation. A broad paid/public rollout is a separate step: decide support and retention policies, audit the published sharing settings, establish monitoring/restore drills, test multiple real consenting user accounts and target devices, and validate capacity for the expected audience. No public launch or third-party contact is performed by running this code.

The curriculum was independently authored against the available Technical Track handoff summary; the original 14 project documents were not available for a one-to-one audit. The project’s Windows UI/UX Pro Max guidance was used.

