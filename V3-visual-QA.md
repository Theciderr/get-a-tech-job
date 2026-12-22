# Fieldwork V3 visual QA

## Acceptance criteria

- A new learner can recognize what the site offers, try the sample and open a path without inventing prerequisites.
- On desktop, the masthead, page title, primary action, and next meaningful content have clearly different visual weight; aligned edges and consistent padding keep the flow readable.
- At 320 and 390 CSS px, the viewport stays free of horizontal overflow on landing, atlas, curriculum, and lab. Navigation labels do not split mid-word. Essential tap targets are at least 44 CSS px in height.
- A keyboard user can reach the skip link, move to main content, open and close a compact navigation menu if present, and continue a lesson without losing focus. Focus is visible against both dark and light surfaces.
- Essential ordinary text reaches 4.5:1 contrast; don't mistake screenshots or a global scan for per-element contrast verification.
- Decorative motion has a reduced-motion CSS override. Keep CSS inspection, actual browser geometry and real device/assistive technology testing as separate kinds of evidence.
- Desktop and mobile use an actual managed Chromium instance. The narrow checks use same-origin iframes at the stated widths, not physical handsets. No data was added to or removed from the private production workspace.

## Regression baseline

Executed before V3 styling changes: `node tests.js`, `node v2-tests.js`, `node labs-tests.js`, `node backend-tests.mjs`, and `node erase-tests.mjs`. All passed (6 legacy + 15 V2 groups, all seven lab models, 5 Worker/SQLite groups, and standalone/account erase regressions). The browser rounds below evaluate the V3 integrated build rather than this baseline.

## First launch and correction

Chromium staging reviewed at desktop and at 320, 390 and 1440 CSS pixels in responsive fixtures. Navigation was visually aligned, brand was announced as current on home, and primary mobile controls measured 44 px. At 320, Enter opened the menu and Escape returned focus to the visibly outlined toggle. Layout showed no horizontal overflow on sampled home, catalogue, curriculum or lab; 320/390 client widths were 305/375 after scrollbars, and desktop 1440 client width was 1425. The learner desk exposed seven labeled progress indicators and the next assignment. The Advanced stage link opened and focused lesson 5. Path switch preserved the selected lab section. Reading pagination went from 9 to 18 of 49 and focused the first new resource.

**Findings sent to design:** The desktop hero headline left “An” on a line by itself; the inherited secondary button's dark teal clashed with the aubergine page; the first bench-test action was below the mobile fold; and the two mobile path selects were misaligned when one label wrapped at 320 px. Contrast readings on flat computed backgrounds were 13.91:1 normal masthead text, 7.08:1 body supporting text, and 11.81:1 on the primary button. These are spot checks rather than a full accessibility audit.

## Final browser retest

The final staged desktop hero uses “Engineering / in practice.” in two intentional lines and an aubergine secondary CTA. At 320 and 390 CSS px the home and curriculum still have no horizontal overflow. On the 850px-tall test frames, the 44px Deliver event button was entirely visible (bottom y=849 and y=810 respectively); a shorter screen may still need a short scroll. Tapping Deliver and Replay at 390 showed two deliveries and a duplicate ignored. The curriculum selectors are in aligned rows, each 44px tall, with 161px / 222px field widths; the selected native path label can still truncate visually at 320px, but the exact label is available to assistive tools, the full option menu and the nearby heading. No release-blocking visual defects found in tested routes.

`node verify.mjs` passed all release suites after the final integration: 6 legacy checks, 3 new menu/motion checks, 15 V2 checks, seven lab models / 19 inputs, 5 Worker SQLite checks, erase client, deployment package, and local SQLite smoke test. The reduced-motion preference was verified in JavaScript/CSS unit tests, not through a device-wide accessibility setting. Chromium test frames are not physical devices; no live account data was touched. Screens were visually inspected in the browser tooling; reusable screenshot files were not exported.
