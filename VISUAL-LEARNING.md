# Visual Learning — stage 3.1

This feature branch integrates the standalone engine into the question explanation UI. It is not deployed to the live site.
- visual-engine.js: classify(question) returns ready or needs-review. It requires a compatible topic, contextual cues and a consistent stored answer. It never changes the source question, calls an API, or writes a database.
- visual-templates.js: renderVisual(question) returns an accessible SVG figure or null. Render only in an answer-revealed context in the future UI integration. The renderer is not an exam-mode access-control boundary.
- 15 concept paths, 11 reusable diagrams. Unknown, inverse or ambiguous questions fail closed. All examples in tests are synthetic. This is a conservative heuristic, not a complete semantic or insurance-accuracy verifier.
- Offline account startup and expanded automatic classification belong to later stages.
- No course questions, IDs, personal progress, migrations or secrets belong in this module.

Run the new standalone tests: node tests/visual-engine.test.cjs
Run existing regression suites using their documented commands (Node 22 recommended).


## Stage 3.2
- Diagrams render automatically before the textual explanation after an answer, or when opening an existing review/library card. No extra disclosure button.
- Tapping the diagram opens a responsive fullscreen dialog. Close or Escape returns focus to the trigger. An unfinished exam (including a paused exam) suppresses visual hints; completed exam review allows them.
- A missing engine or unsupported question falls back to the unchanged text explanation. The diagram does not write history or question data.
- Version 4.3.3 is a branch preview, not a release. Script URLs and shell cache are synchronized. Offline authentication changes are deferred.
- Run node tests/visual-ui.test.cjs for synthetic integration checks. A real iPhone browser check is still required before release.


## Stage 3.3
Seven local calculators: deductible, commercial property coinsurance, ACV, replacement cost, occurrence/remaining aggregate, umbrella and auto liability split limits. All calculator amounts are independent synthetic examples, not extracted from course question values or saved to history. They appear automatically only when a conservative concept match is found in an answer/review context. Unmatched questions retain normal explanations. Fullscreen enlarges the static diagram; calculator controls remain inline.
Amounts are validated as nonnegative USD with at most two decimals, calculated in integer cents (BigInt ratio for coinsurance) and capped at modeled limits. Coinsurance follows the commercial property sequence (ratio, deductible, limit), not a universal homeowner rule. Actual terms and exclusions vary. No network/storage calls. Run node tests/visual-calculators.test.cjs.
Reference reading: Washington OIC "Learn how home insurance works"; Travelers "Calculating coinsurance"; California DOI "Automobile Insurance Text Version".


## Stage 3.4
Home > Visual Learning opens a standalone read-only library (no course import required). The catalog contains 15 concept-specific diagrams using the existing 11 reusable templates, and all seven interactive calculators in six categories. Search matches titles, descriptions, category labels and aliases; category and type filters combine. Diagram enlargement reuses the existing fullscreen dialog. Calculator inputs are temporary examples; filtering or leaving the library resets them. No question IDs, course material, account information, history or review state is written. The library is unavailable while an exam is unfinished, even if paused; resume and finish the exam first. Counts refer to catalog examples, not the number of matched course questions. Run node tests/visual-library.test.cjs. Actual mobile browser testing and full offline account startup remain pending.


## Stage 3.5 — offline study
Sign in online and choose Cloud account > Enable offline on this device. This permits local startup on a trusted personal device for seven days after verification; it is not cloud authentication. Cold offline startup requires matching local consent, stored session owner and account cache. Otherwise guest mode is used. Reconnect verifies the same account before cloud sync and preserves the active course session and stable attempt IDs. Lock offline access removes consent but keeps the account cache; online sign-out clears consent. Local browser storage is not encrypted by this app. Use a device passcode; do not enable on shared devices. Revocation cannot be checked offline. An online browser with an unreachable server will not automatically unlock a cold cache.
The service worker caches only explicit public shell URLs and waits for old clients to close before updating. First online load and successful cache installation are required. No private responses or auth data enter the service worker cache. Run node tests/offline-support.test.cjs. Actual iPhone and real cloud testing remain pending. No database changes.
