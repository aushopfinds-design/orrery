# Product 07, run 4 editorial review

## Starting point

The requested `TFK-35-Report-Scorecard.md` and `TFK-260-Answer-Scores.csv` were not present in the accessible repository or workspace search. The supplied baseline is therefore retained: Product 07 is lowest at 89.1 (01 93.7, 02 92.6, 03 93.2, 04 90.9, 05 91.9, 06 90.7, 07 89.1). The latest review available on the branch was the Product 05 run; its predecessor Product 07 answer-level review is saved under `docs/report-quality-2026-12-05/`.

## Reproduced issue and change

In four of five existing regression profiles, Product 07 Q6 (“Which years may be most important for me?”) named a review year and a real work situation but omitted the annual chart theme that made that year relevant. For example, the old answer named 2029 and sales duties/hours but did not say the annual theme was specialist knowledge and independent thought. The revised opening ties the year to both its calculated annual theme and the affected work area, then gives a concrete workload check and makes clear this is not an event prediction. A profile with no flagged year keeps the existing bounded answer.

Product 07 Q7 was also reviewed. It lists actions and themes for each of 2026, 2027 and 2028 and says these are chart emphasis, not promised events. It was left unchanged in this run; the prior internal answer-level average was 91/100, so further review remains open.

## Verification

- The repository’s five synthetic test profiles produced 35 test-mode PDFs and 260 answers before and after. Four answers changed (Product 07 Q6 for profiles 1, 3, 4 and 5); 256 were unchanged; no answers were added or removed. `comparison.md` contains the exact diff.
- Product 07 PDFs for profiles 1–4 mark the birth hour unknown. Q6 uses only the annual theme and comparisons with supported natal areas; Q7 uses the calculated 2026–2028 annual plan. Neither answer uses or claims an unverified decade cycle.
- The PDF page containing Q6 for profile 1 was text-extracted and visually reviewed. It renders without clipping and includes the revised opening. Actual PDFs are generated in `docs/generated-pdfs/product07-run4-before/` and `docs/generated-pdfs/product07-run4-final/`; they are kept locally rather than committed because the 35-PDF set is large.
- `src/report/category-readings.test.ts`: 13 tests passed. The official five-profile PDF regression passed, including exact year coverage and annual-theme evidence assertions. `npx bun x tsc -b --pretty false` passed.
- `editorial-answer-scores.csv` uses the prior Product 07 four-part internal rubric (direct answer /25, chart evidence /30, everyday next step /25, limitations /20). It is a question-level self-review, not a product score or the automated publishing score. Four revised answers self-score 95; the unchanged no-year answer remains 91. This is not an independent review.

## Remaining

The Product 07 product baseline remains 89.1, and the completion gate is open. The scorecard originals are still unavailable. No fresh holdout profile batch was used; no independent reviewer rescored all 35 reports or all 260 answers. Product 07 Q7 remains below 95 on the prior internal score. No payment, operating setting, or deployment was changed.
