# Product 04 month-answer review — 2026-12-06 (run 3)

## Repository and evidence

- Started on `feature/orrery-report-quality-95` at `7ba1aac3da8a14bd46fb0b17b3fc0150c55fe079`; fetched the task branch at `48f77eed39a45c70ac83b8610bc6a2cd8662dd12` and confirmed the local branch already contained it. The operating branch `feature/orrery-direct-answers` was inspected at `4e10e873cdf4356f3225780bb127c1658bebe7d5`.
- Preserved the six existing untracked generated-PDF directories. The requested `TFK-35-Report-Scorecard.md` and `TFK-260-Answer-Scores.csv` were not present. Retained the supplied product baselines: 01 93.7; 02 92.6; 03 93.2; 04 90.9; 05 91.9; 06 90.7; 07 89.1. No new product-wide score is claimed; Product 07 remains the lowest known at 89.1.
- Read `docs/REPORT_QUALITY_STANDARD.md`, the latest changelog entry, and the previous Product 04 review. The actual pre-change manifest was regenerated and saved before editing.

## Finding and change

Product 04 Q6 asks, “Which months have more supportive chart relationships?” The actual PDF put the selected months and the non-guarantee limitation in the main answer, then separated each month’s chart theme into “Answer detail.” That made it harder to see why the months differed while scanning the paid answer.

For profile 1, before: “The clearest months to move a plan forward are May 2027, July 2027. These are chart-based opportunities, not guaranteed lucky months.”

After: “The clearest months to move a plan forward are May 2027, July 2027. These are chart-based opportunities, not guaranteed lucky months. May 2027: New customers, deals and changing fees stand out. Clear responsibilities and professional standards also matter. July 2027: Demanding targets call for firmer decisions. You also need space to work through a specialist question.”

The new text uses the existing selected dates and each date’s existing monthly theme/detail. It makes the difference concrete, preserves the chart-based limitation, and does not claim an event. No calculation or date-selection logic changed. The same answer assembly works with unknown birth time; the unknown-time regression fixture continues to show `Hour: Unknown` and does not add hour claims.

## Answer-level review

The separate editorial sheet applies the established internal four-part rubric to the five changed answers only: direct answer (25), chart evidence (30), everyday meaning/next step (25), and limits (20). Subjective self-review averages 68.6 before and 91.6 after. Per-answer after scores are 91–92 and remain below 95. These are not independent ratings, automated publishing scores, or product-level scores.

## Verification

- Before edit: `FATE_MASTER_PDF_OUTPUT=docs/generated-pdfs/product04-run3-before npx --yes bun run report:regression` passed; produced 35 test-mode PDFs and 260 answers. Its `answers.json` was saved as `answers-before.json`.
- After edit: the same official command with output `docs/generated-pdfs/product04-run3-after` passed and produced 35 PDFs. The `answers.json` was saved as `answers-after.json`.
- `npx --yes bun scripts/compare-report-answers.ts ...` compared the manifests: 5 changed answers (Product 04 Q6 for each profile), 255 unchanged, 0 added, 0 removed.
- Focused test `npx --yes bun x vitest run src/report/buyer-outline.test.ts` passed 33/33. Its new check verifies that known-time and unknown-time fixtures put the first selected month’s existing theme in the answer and do not render a detached `Answer detail` for Q6.
- Text extraction checked the known-time profile 1 PDF and unknown-time profile 3 PDF. The known-time PDF’s page 10 was rendered and visually checked at A4; the answer remains within the page. This was not a full-page visual review of all 35 reports.
- Automated report diagnostics were not used as editorial scores.

## Still open

No fresh, unseen five-profile holdout batch was run. Independent editorial review, all-page visual inspection, complete re-scoring of all 260 answers, and new product-wide scores remain outstanding. Product 05’s long-term flow and the other product-specific review rounds continue. The baseline 95 gate and both distinct holdout gates are unmet. Payments, operating configuration, calculations, question set, and deployment were not changed.

Generated PDFs remain available in the two `docs/generated-pdfs/product04-run3-*` output directories in this working copy; this text-only review commit keeps reproducible manifests and comparison evidence rather than committing the large binary set.
