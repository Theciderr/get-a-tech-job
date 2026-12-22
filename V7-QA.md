# Fieldwork V7 QA: first visit and returning work

## What was compared
Final V6's isolated fresh Home offered a link to the featured FDE case. Getting the first worked response required opening that link, choosing a radio answer, and checking it. V7 delivers one explained, ungraded sample answer directly on Home with one answer activation; the jump control is optional. The full recorded FDE flow now requires the sample answer, the next link, a radio choice and Check. That distinction matters: observed action counts do not establish onboarding completion rates, speed of human learning, conversion, or better learning outcomes.

## Two observed design rounds
- Initial browser round: 320px choice rows ended at y=768 in a 780px frame, which placed them below a 667px fold; a non-spoiler copy-only revision initially pushed them later still. The first heading also gave away “One order.” Desktop had an orphan lead word and a tall card.
- Final: neutral “Two messages arrive.”, shorter introductory promise and receipt rows, and a prominent “Try the shop puzzle” keyboard jump. The final 320×667 frame put both answer controls at y=591.6–635.6 (31.4px inside the fold); 390×780 at y=561.8–605.8 and 1440×900 at y=398.9–442.9. Both answer buttons measured 44px high. All three frames passed the horizontal width check (client and content widths 305, 375, and 1425 CSS px after scrollbars). The wider layout no longer needs the screen reader or visual user to infer an answer from the title.
- Keyboard at 320: Jump Enter focuses the question (a programmatically focusable label); wrong Enter focuses the outlined feedback position; reset returns focus to the first choice, and the positive Space action reports the distinct positive explanation. The sample does not create an account, a checkpoint, an artifact, or a review date.

## End-to-end browser evidence
- The disposable review board starts in the cold branch. Actual correct sample → full FDE case opened the exact partner retry scenario; optional “Read the case terms” defined order/receipt and acknowledgment without exposing the worked answer. Only the subsequent real prediction submission switched Home to returning mode. The resulting Home still linked to the always-available beginner route.
- A separate standalone staged, previously active synthetic workspace loaded the returning Home and its AI Session desk target. Opening the beginner introduction and navigating Home again retained the returning branch and AI route. No live account data was accessed or changed.
- The cold Home catalogue exposed seven distinct paths. The “Not sure where to start?” disclosure opened the path finder; the finder exposed “Skip to all paths.” A study plan remains optional.
- The review-board reset restored a clean first visit. These are browser viewport checks, not physical phone tests. Reduced-motion behavior was verified by the release suite's JavaScript/CSS assertions, not by toggling a device accessibility setting.

## Automated checks
`node v7-flow.test.mjs`: three groups passed against production scripts and isolated DOM/storage doubles. Coverage: genuinely fresh defaults including seven initialized-but-empty path records; both preview answers, focus and reset with zero local writes or requests; correct handoff to the mapped authored case; distinct returning Home for existing proof, saved plan, active session, and due practice, with stored data unchanged. Full existing engineering release checks also passed, preserving earlier practice/lesson/sync and artifact isolation verification.
