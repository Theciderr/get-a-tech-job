# Fieldwork · designer handoff

## Premise
This is a manual people can actually use, not a catalogue of course promises. The landing page pairs an editorial cover with a real, replayable event; the numbered directory is quieter than the interactive workbench. The path guide, curriculum, lab, studio and career desk retain the same hierarchy, but a saved result changes the learner’s next action rather than just adding decoration.

## Decisions
| System | Choice | Reason |
|---|---|---|
| Display type | Fraunces bold for editorial titles; italic as a brief cover accent | Helps headings feel like a field manual rather than another dashboard. The final cover breaks intentionally at two lines across the tested widths. |
| Working type | DM Sans for instructions and controls; the platform’s monospace stack for small folio labels, IDs and measurements | Long instructions remain readable. Monospace identifies technical metadata; it is not the default body face. |
| Color | Aubergine ink, warm archival paper, chartreuse for actions and signals | Keeps the interface warm while preserving contrast. The current path also has a name, number and a unique diagram, so it never relies on color alone. |
| Imagery | Seven original SVG path glyphs plus a line-drawn input/check/evidence plate | Each graphic is tied to the type of work it represents. No stock images, external icon packs or remote font requests. |
| Navigation | Discover and Workspace are primary. Reading room, Portfolio and Data & sync are utilities. Mobile keeps Discover/Workspace visible and uses an accessible disclosure for the utilities. | The two most common journeys are one tap away. Escape returns focus to the menu button; the app never depends on hover. |
| Path navigation | Desktop rail; mobile section and path pickers. The three-stage curriculum map deep-links to practical steps. | Makes it possible to switch disciplines without confusing a track change with changing lessons. |
| Controls and motion | Primary/secondary/pressed/disabled/focus states, 44px targets on principal controls, 120–190 ms interaction timings. Optional route and status transitions; reduced-motion preference respected. | Motion confirms a transition rather than delaying reading. Keyboard and touch both have visible states. |
| Resource browsing | Search, path filters and saved readings; reveal nine more at a time with deliberate focus placement. | Avoids making the learner scan 49 full resource cards before finding a useful next action. |

## Five-minute human review
Open **Fieldwork-Designer-Review-v3.html** in a modern browser, not a file-preview application. The board embeds the actual final UI and starts with disposable in-memory data, not the owner’s account. If a previewer blocks scripts, serve the extracted source on loopback and open `offline/designer-review.html`. The public-facing product and the board are distinct: the review frame intentionally does not perform real account writes or open outside sites.

1. Use the 390px preset and begin on Home. Without help, locate the **first practical step in Applied AI & ML**. Note the first moment you are unsure what to do.
2. Start a lesson or lab, enter a short test observation, switch to another track, then find and resume the first task.
3. At desktop size, repeat a short task with Tab, Shift+Tab, Enter, Space and Escape. Can you see focus? Can every action be reached without hover?
4. Turn on your OS’s reduced-motion setting; repeat navigation and one action. Check buttons at rest, under hover, when focused, while pressed, and when disabled.
5. In the board’s feedback form, give one actionable recommendation: **screen + viewport/device, expected result, first confusion and a proposed change**. Attach a screenshot from your own device if helpful. Download your report as Markdown; nothing is sent automatically.

## Build and review evidence
Read `V3-visual-QA.md` for the two actual Chrome review passes (desktop, 1440px and 320/390px CSS viewport frames), observed issues and remaining limits. The release also preserves all functional and backend tests documented in QA.md. No independent human designer, physical handset or real multi-account production test is represented by this handoff.

The review prompted concrete changes: the first hero headline left a single article isolated on its own line, one dark teal button remained from v2, and narrow-screen path pickers misaligned. The final composition removes the orphan, restores the defined palette, promotes the live action on phones, and aligns both controls. A long native selected option can still truncate at 320px; the full path name appears above it and in the picker.

## Asset and dependency policy
Styles, four licensed WOFF subsets, and vector art are self-contained. The full font notices travel inside the built CSS and in FONTS-LICENSE.txt; see DESIGN-ASSETS.md for the original illustrations. No new client package, external font host, tracking service or animation runtime was introduced.

