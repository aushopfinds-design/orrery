# Product 07 answer review — 2026-12-05

## Scope and source records

The requested `TFK-35-Report-Scorecard.md` and `TFK-260-Answer-Scores.csv` were not present on the latest work branch. The supplied baseline product averages were used to identify the next target: 01 93.7, 02 92.6, 03 93.2, 04 90.9, 05 91.9, 06 90.7, and 07 89.1. The latest repository review record was the 2026-12-05 checkpoint at the end of `docs/REPORT_ANSWER_CHANGELOG.md`; `docs/REPORT_QUALITY_STANDARD.md` was followed.

## Change

Product 07 questions 6 and 7 now answer with the years and annual themes calculated for that reader:

- **Q6, important years:** name only years where the five-year annual comparison flags the natal work or private-life pillar. The answer says which area to review and explains that a flagged year is not a predicted event or exact date. If no year is flagged, it says so and suggests using real changes as a review point.
- **Q7, three-year focus:** give a separate practical action for each of the next three calculated annual comparisons, followed by the corresponding plain-English annual chart themes and a no-promise limit.

No birth calculation, birth-time handling, question wording, payment, production setting, or deployment was changed. Existing question counts remain 7 for products 01–06 and 10 for product 07.

## Before and after evidence

`answers-before.json` was saved before editing. `../generated-pdfs/report-regression/answers.json` is the post-change answer manifest. `comparison.md` records the exact before/after wording: 260 answers compared, 10 changed (the five profiles' two Product 07 answers), and 0 added or removed. The other 250 answers were unchanged.

The separate `editorial-answer-scores.csv` scores only the 10 edited answers. Its four criteria are direct answer (25), chart evidence (30), everyday meaning and next step (25), and limitation/uncertainty (20). Using the same internal reviewer rubric, the 10 edited answers average **66.1 before** and **90.6 after**. These are answer-level editorial self-review scores, not the publisher's automated diagnostic or an independent review. Every edited answer remains below 95; they do not establish a new Product 07 average or an overall report score.

## Checks performed

- `FATE_MASTER_PDF_OUTPUT=docs/generated-pdfs/report-regression bun run report:regression`: passed; generated and opened 35 test-mode PDFs for the five existing synthetic fixtures × seven products. All 35 PDFs have more than one page; 260 question/answer entries were present.
- The five Product 07 PDFs were text-extracted and checked for all 10 questions and answers. Q6 and Q7 appear on pages 9 and 10 in the inspected sample. The English text was visually inspected in that PDF at the rendered page size; both answers are readable.
- The 35 PDFs total about 45 MB. They were generated and inspected during this run; the branch commit retains the answer manifests and comparison but omits the large PDF binaries. The documented regression command recreates them.
- `src/report/category-readings.test.ts` and `server/payments/master-report-pdfs.test.ts` cover the new answer behavior. The regression checks each stated Q6 year against the calculated natal work/private comparison, and each Q7 year against the three calculated annual points. An unknown-time case is included and alternate unverified entered hours must produce the same collection report.
- The baseline scorecard/CSV source files were unavailable, so the earlier per-question scores cannot be independently reconciled. No new profiles were used in this run. The two final 5-profile holdout batches have not been started.

## Remaining review priorities

Current supplied baseline averages remain the only comparable product-level scores: Product 07 is lowest at 89.1, followed by 06 at 90.7 and 04 at 90.9. No product is certified at 95. Product 04's annual priority/month distinctions and Product 05's long-range business-cycle answer were inspected in the 35-report set but were not changed in this run. They remain future review targets along with the remaining products. Independent editorial review of all 260 answers, visual inspection of every PDF page, two fresh holdout batches, and customer feedback are still outstanding.
