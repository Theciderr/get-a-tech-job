# Fieldwork beta pilot

**Goal:** Find where a learner gets stuck between choosing a path and saving credible evidence. This prototype has no built-in research telemetry. Run the pilot manually, with volunteers who opt in.

## 1. Invite and get consent

- Invite only people who opted in. Send the private preview or standalone build manually, using its supported access controls. Do not forward someone else’s access or credentials.
- Ask for a brief walkthrough using fictional tasks and notes. Participation and feedback are optional. Obtain separate permission before capturing a recording, screenshot, exact quote, or exported artifact.
- Say what you will keep, where, and for how long before collecting it. Use participant codes in notes and keep scheduling details separately. Honor requests to stop or remove notes; do not collect backup files, application details, credentials, or real project links.

**Optional invitation draft, not sent:** “Would you like to try a short walkthrough of Fieldwork, an engineering-learning prototype? I’m trying to see whether it’s clear how to choose a path, plan a session, and save one piece of evidence. Use sample data only. Feedback is optional, and I won’t record the session or keep screenshots unless you agree separately.”

## 2. Give one prompt at a time

1. **Discover:** Choose a path and explain why it fits the kind of work you want to try. Use Compare if you’re unsure.
2. **Plan and do:** Find Plan, choose achievable work, and open the Session desk. Complete a small checkpoint or lab using synthetic data.
3. **Prove and review:** Save a specific result, find it again, then open that path’s Review bench. Open Portfolio and explain what you would check before sharing an export.
4. **Privacy check:** Find Data & sync and explain why a workspace backup should not be sent in place of a portfolio export.

Success means the learner can find the relevant screen and complete the action without operational hints. A partial run or consent withdrawn is not a failure. Ask: “What did you expect to happen next?”

## 3. Capture only agreed observations

These are manual research checkpoints, not tracking events that the app emits.

| Checkpoint | Record only with consent |
| --- | --- |
| Path chosen | Unassisted / assisted / stopped; reason in the observer’s words |
| Session started | Whether learner reached the Session desk; first control they expected to use |
| Evidence saved | Whether learner could find saved proof again; no copy of the proof by default |
| Review found | Whether learner could explain what to do before re-reading notes |
| Export choice understood | Whether learner distinguished a private backup from a shareable portfolio export |

Observer note template: `Participant code | build | consent scope | task | result | exact screen/control | obstacle in observer’s words | suggested fix | delete by`. Capture approximate duration only if agreed. Prefer patterns across sessions to attributing individual feedback.

## 4. Change one thing and retest

Use observed obstacles to set the visual hierarchy: make the next task the primary action, keep guidance close to the control it explains, and place privacy notes next to exports. Fix the first repeated blocker and rerun the same prompt on a later build. Report counts with denominators and examples from the agreed notes; don’t infer retention, demand, or willingness to pay from a short pilot.


## V6 observation task
Ask a consenting tester to open a new decision case, predict before looking at feedback, and explain *why* one distractor fails. On a paired case, ask them to change exactly one input and say what should stay invariant. Can they locate the companion lesson and tell you when a retry is due? Repeat an unscored extra attempt: the date should not move. If you test at a later date, use a different synthetic example to distinguish recognition from transfer. Do not equate correct selections with professional proficiency; do not ask for real private account backups.


## V7: a first-minute onboarding test (no analytics)
Use the standalone reviewer board with a fresh workspace and give only this prompt: **“You’re curious about an engineering career. What would you try first?”** Before helping, ask what they think Fieldwork offers. Note the first chosen action, whether the two numbers make sense, their explanation after the sample, whether they can find a full case or the seven paths, and the first confusing phrase. After they record a full case, revisit Home and ask what is saved. Ask for a concise improvement with their device and viewport. Do not collect account data, associate observer notes with an identifiable learner without consent, or interpret tapping the expected choice as career readiness. Scrolling and keyboard focus are interaction details, not learning completions.
