# Visual Learning — stage 3.1

This branch adds a standalone engine only. Nothing is wired into the live app yet.
- visual-engine.js: classify(question) returns ready or needs-review. It requires a compatible topic, contextual cues and a consistent stored answer. It never changes the source question, calls an API, or writes a database.
- visual-templates.js: renderVisual(question) returns an accessible SVG figure or null. Render only in an answer-revealed context in the future UI integration. The renderer is not an exam-mode access-control boundary.
- 15 concept paths, 11 reusable diagrams. Unknown, inverse or ambiguous questions fail closed. All examples in tests are synthetic. This is a conservative heuristic, not a complete semantic or insurance-accuracy verifier.
- Calculators, full-screen UI, library, offline startup and display timing integration belong to later stages.
- No course questions, IDs, personal progress, migrations or secrets belong in this module.

Run the new standalone tests: node tests/visual-engine.test.cjs
Run existing regression suites using their documented commands (Node 22 recommended).
