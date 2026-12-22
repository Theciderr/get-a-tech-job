# Fieldwork V10 navigation decision

## Baseline, before IA consolidation

This is an independent source route audit of V9 and the V10 integration before IA consolidation, not a user study. A **navigation action** follows a page/view link or changes a route-select; answer selections, submit, disclosure expansion, scrolling and learning time are noted separately. Counts are representative routes using visible labels in source renderers, not guaranteed minima or live completion rates.

| User intent | V9 destination | Pre-IA V10 destination(s) | Diagnosis |
| --- | --- | --- | --- |
| Decide whether a role fits | Discover, Home path catalogue, role tabs, path finder, compare | Same, plus Role guides in Menu/footer, role curriculum overview, guide entry default Backend | Two doors to a role; different tracks can be selected implicitly. |
| Learn a skill | Path Curriculum (six saved checkpoints); beginner career stages | New role Curriculum (quality gates), original lesson workbench, beginner career stages | Two apparent curricula; a saved checkpoint and a teaching gate are different and should be named as such. |
| Test/build competence | Decision practice, path Practice lab, path Review bench, Project studio | Also independent check in each gate and Project briefs with another handoff to Project studio | Interactions have a reason to differ, but each is currently a sibling route with weak onward guidance. |
| Continue or show work | Home resume, Workspace, Portfolio, study plan, sessions, saved paths | Same plus private gate notes and manual jumps back to original lessons | Resume can land in a different layer than the learner was reading; Portfolio and Workspace are visibly separate destinations for the same broad intent. |
| Get/apply for work | First role and grow from Home, career plan and per-path Career desk | Same plus career and historical role-guide job references | Call the planning journey “Career plan” and the saved personal tracking destination “Applications”; historical signals are not live job listings. |
| Find exact source / manage account | Find, Reading room, guide, sync | Plus Field references/source connection inside role guides | Good secondary tools, not more primary categories. Module source links should be scoped to their gate. |

V9 header source: two primary destination links (Discover, Workspace), one Find button, four utility links (Reading room, Portfolio, Data & sync, Learner guide). Pre-IA V10 retains those and adds Career plan and Role guides in the Menu and footer, not as equivalent primary destinations. Path child nav has six labels (Explore, Curriculum, Practice lab, Project studio, Career desk, Review bench); new curriculum nav has four different view labels (Role overview, Curriculum, Project briefs, Field references). There are 15 explicit top-level route keys including Home plus six per-path child views; routes are not the same as navigational choices.

### Representative baseline paths from source

| Task | Representative pre-IA sequence | Navigation actions | Friction |
| --- | --- | ---: | --- |
| Beginner choose role → learn → check → lab → project → apply | Homepage role guides → choose non-default role → Start with first gate → check in place → Open original lesson workbench → Practice lab → Project studio → Career desk | **7**, plus check inputs/submit | Passing the check has no direct Lab continuation; brief/studio split adds two more when taken (Project briefs → Open brief → studio in place of direct studio). |
| Resume same reviewed gate | Workbench or Home Resume → original learning checkpoint → Role curriculum → Curriculum → choose original gate | **Up to 4 representative route transitions**, not an exact persisted active-gate return | Some cases reopen workbench checkpoint or note directly; that is not the same gate as the teaching layer. Avoid promising cross-device resume without synced gate data. |
| Change role while in curriculum | Engineering path selector → optionally choose desired gate | **1–2** | Existing selector preserves overview/learn/projects/field format, resets to new role's first/appropriate item. Preserve this rather than route to generic Home. |
| Grow while working | Home Grow while working, or Menu → Career plan → Grow while working | **1 from Home**, **3 via global menu elsewhere** | Keep a direct Home shortcut, but prefer one predictable home for career tools. |
| Exact reading title | Find → enter title → choose result and exact reading, or Reading room → apply title filter → open the matching source | **1–2 actual page/open transitions** plus Find activation/input | Aggregate Reading room and per-gate sources should coexist: finder vs context, not parent sections. |
| Export portfolio / learner data | Portfolio → export evidence; Data & sync → export full backup | **1 each** plus export action | These two exports differ: evidence is shareable, full backup is private. Keeping both visible as lateral actions in My work or Tools beats mixing them. |

### Pre-IA rendered baseline spot-check

The later pre-IA source already exposed a contextual Lab link in the gate's independent-check panel. Running the shipped source scripts in the existing Node DOM/storage harness verified this exact chain: Home → Forward-Deployed role overview → Role curriculum → Start with the first gate → related Practice lab → Project studio → Career desk. **Six actual rendered-link transitions**, with the inline check not counted; the terminal page contained the Application tracker. This supersedes the seven-step conservative route estimate for that example. The observation was from rendered markup/route activations in the integration harness, not a real browser/user session. This showed that the principal IA defect was legibility and consistency, not a universally missing path.

## Decision and acceptance criteria

Four durable learner destinations, not four extra destinations beside the originals:

1. **Explore**: role atlas, chosen role overview, comparative fit and path switch. Path finder and Compare are child actions.
2. **Learn**: selected role gate view, stage/gate selector and source connection. The original checkpoint workbench stays routable for existing links and progress, presented as evidence/working notes rather than a second public curriculum.
3. **Practice & build**: role lab, independent decision practice, project brief, project studio and review. One role-aware hub can link to these; don't duplicate their state or placement. From Learn, exact gate check remains in place and has a direct same-role practice link.
4. **My work**: learner's resume, notes/progress, projects/evidence, portfolio and next career action. “Career plan” and “Applications” distinguish planning/readiness from saved applications.

**Tools** is secondary: Find/Reading room, plan, sessions, learner guide and Data & sync. Home remains an orientation/resume route, not a fifth primary destination. Keep direct legacy links and hashes routable rather than migrating data. Do not make the active role recover from a global default after switching tasks. Make breadcrumbs/active state describe where the learner is, including linked legacy views. Teach through a next action on each screen rather than by adding menu entries.

Target measured sequence: Explore → role → Learn → inline check → same-role Lab → brief → studio / evidence → application plan or desk, with explicit same-role onward links. Compare by fewer conceptual handoffs even if the workflow cannot be reduced to a single number. Resume exact teaching gate if genuinely recorded (do not claim persistence beyond observed behavior). Verify with fresh and seeded/returning state; include one keyboard route and representative mobile labels. Measure step changes using actual final behavior when available.

## Final validation

The final production source scripts were rerun through the repository's deterministic DOM/event harness with fictional state. Anchors were read from rendered active pages, followed using hash navigation, and verified against their destination content. This is not a live learner, mobile, or assistive-technology test. Broader path checks also run via node ia-acceptance.test.mjs; the browser/viewport work has its own QA record.

| Task | Observed final sequence | Count / outcome |
| --- | --- | --- |
| First visit, non-default role and end-to-end evidence journey | **Explore paths** → **Forward-Deployed Engineering** → **Start the first lesson** → submit the inline *Discovery* check → **Skip to the practice lab** (retains the source gate in its URL and offers Back to Discovery) → **Choose a project brief** → **Open brief** (Partner webhook connector with checks and synthetic fixture) → **Open project workspace** → **My work** → **Open application tracker** | **9 route activations**, plus separate inline answer selection/submit. Application form and company-field focus verified. No application sent and no progress written. This is richer than the 6-step baseline shortcut that bypassed the brief and explicit work transition; it is not evidence for a numerical speedup. |
| Resume same saved gate | Home **Reopen gate** → Data data-g3 | **1 route activation**; the saved synthetic observation appeared. This is resume from a meaningful saved observation, not bare reading history or cross-device sync. |
| Change path and keep learning | In Data lesson, choose **Embedded Systems & Robotics** in Engineering path | **1 route-select activation**; Embedded foundations opened and focus returned to the path selector. No new completion or record. |
| Grow while working | My work (Embedded) → **Grow while working** | **1 route activation**; the Embedded time-budget control appeared. |
| Find exact reading | My work → **Reading room**, type **Zephyr: Application Development** | **1 internal route activation**, one text-entry action. Exact HTTPS source link appeared; not opened or checked live during this audit. |
| Portfolio and private data | My work → **Open private portfolio**; return to My work → **Data & sync** | **1 route activation each**; portfolio offers evidence export without the private gate observation, settings offers private progress backup. No export or account action needed for this check. |

Consolidation outcome: primary choices are Explore paths, Learn, Practice & build and My work; Find and Tools are secondary. In the representative route, prominent links preserve role and an exact originating lesson through the lab. The old checkpoint workbench and deep links remain usable, but are not the advertised duplicate lesson route. The improvement is clearer choices and contextual handoffs, not fewer taps on every route. No production learning, time-to-competence, or usability-study claim is made.

