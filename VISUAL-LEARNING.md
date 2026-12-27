# Visual Learning — stage 3.1

This feature branch integrates the standalone engine into the question explanation UI. It is not deployed to the live site.
- visual-engine.js: classify(question) returns ready or needs-review. It requires a compatible topic, contextual cues and a consistent stored answer. It never changes the source question, calls an API, or writes a database.
- visual-templates.js: renderVisual(question) returns an accessible SVG figure or null. Render only in an answer-revealed context in the future UI integration. The renderer is not an exam-mode access-control boundary.
- 15 concept paths, 11 reusable diagrams. Unknown, inverse or ambiguous questions fail closed. All examples in tests are synthetic. This is a conservative heuristic, not a complete semantic or insurance-accuracy verifier.
- The dedicated library, offline account startup and expanded automatic classification belong to later stages.
- No course questions, IDs, personal progress, migrations or secrets belong in this module.

Run the new standalone tests: node tests/visual-engine.test.cjs
Run existing regression suites using their documented commands (Node 22 recommended).


## Stage 3.2
- Diagrams render automatically before the textual explanation after an answer, or when opening an existing review/library card. No extra disclosure button.
- Tapping the diagram opens a responsive fullscreen dialog. Close or Escape returns focus to the trigger. An unfinished exam (including a paused exam) suppresses visual hints; completed exam review allows them.
- A missing engine or unsupported question falls back to the unchanged text explanation. The diagram does not write history or question data.
- Version 4.3.1 is a branch preview, not a release. Script URLs and shell cache are synchronized. Offline authentication changes are deferred.
- Run node tests/visual-ui.test.cjs for synthetic integration checks. A real iPhone browser check is still required before release.


## Stage 3.3
Seven local calculators: deductible, commercial property coinsurance, ACV, replacement cost, occurrence/remaining aggregate, umbrella and auto liability split limits. All calculator amounts are independent synthetic examples, not extracted from course question values or saved to history. They appear automatically only when a conservative concept match is found in an answer/review context. Unmatched questions retain normal explanations. Fullscreen enlarges the static diagram; calculator controls remain inline.
Amounts are validated as nonnegative USD with at most two decimals, calculated in integer cents (BigInt ratio for coinsurance) and capped at modeled limits. Coinsurance follows the commercial property sequence (ratio, deductible, limit), not a universal homeowner rule. Actual terms and exclusions vary. No network/storage calls. Run node tests/visual-calculators.test.cjs.
Reference reading: Washington OIC "Learn how home insurance works"; Travelers "Calculating coinsurance"; California DOI "Automobile Insurance Text Version".
