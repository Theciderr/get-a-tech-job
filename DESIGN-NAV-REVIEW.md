# V10 navigation review: course to practical work

## Problem observed in the renderer

The path page exposed four broad curriculum tabs followed by an extra desktop sidebar and a separate mobile gate chooser, then asked learners to leave for an “original lesson workbench.” That label identifies an implementation seam instead of a learner task. The adjacent next-gate button competed with the independent check, and the lab appeared as an isolated link without explaining what to do after it. Project briefs did not visibly connect the artifact to career practice.

## Design guidance used

Reviewed the Windows-installed UI/UX Pro Max, design-taste-frontend and Impeccable guidance, including the Operate/Read section and craft floor. Also ran the local UI/UX navigation query. I used its predictable back/deep-link and visible keyboard-focus guidance; the prototype adopts a **44 CSS px minimum height** for scoped principal course actions as a product target, not a claim that the web standard requires 44 px. The learning surface is for reading and doing: precise labels, one action with emphasis at a time, native disclosures, restrained styling and task-specific feedback are more useful than an extra compositional layer or motion.

## What changed

- Course tabs are local, plainly labeled **Role overview, Lessons, Project briefs, Sources**, with a single native **Lesson list** rather than different mobile/desktop menus. The selected lesson, named previous/next destinations and path title remain visible without color.
- Role overview gives first lesson the primary slot. New learners can instead open the matching foundational route without losing the path context.
- In a lesson, reading leads through the illustrative example and guided workshop; the jump buttons focus the workshop/check heading without changing the URL. **Check my answer** is the only dominant action until feedback is shown. Feedback moves focus to its result and then promotes **Open hands-on lab**. Editing an answer clears stale feedback and restores Check as the main action.
- Practice, project and interview links are grouped as outcomes rather than a second menu. The lab carries the source gate so it can offer an exact return. The earlier checkpoint and proof workflow stays reachable under **Additional exercises and evidence saving**; its link also carries the source gate. Project briefs still open the real project workspace and offer interview practice. The check does not save or mark proof.
- The existing query and legacy path routes remain valid. No new locks, fake progress, extra account step or automatic submission were added.

## Verification and limits

The dedicated renderer tests exercise all 34 gate routes, active location, stage sequence, route binding to lab/project/career, focused jumps, feedback and path switch, one primary action, and unchanged input state. The existing curriculum and feedback suites also passed. These tests use a simulated DOM, not actual viewport measurements. Browser checks should include 320/390 px and desktop, keyboard-only moves through the native lesson disclosure/check, exact return from the wired lab and evidence tools, and accessibility-tree inspection; this document does not assert those visual checks or a measured change in learner performance.

