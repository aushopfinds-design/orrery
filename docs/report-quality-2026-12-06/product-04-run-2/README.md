# Product 04 annual priority review — 2026-12-06 (run 2)

## Repository and references

- Task branch `feature/orrery-report-quality-95` started clean at `76e8f6e8465b579d6fdb7881b158cccb0703de56`; operating branch `feature/orrery-direct-answers` was separately checked at `4e10e873cdf4356f3225780bb127c1658bebe7d5`.
- Read `docs/REPORT_QUALITY_STANDARD.md`, the committed 2026-12-06 Product 06 review and the latest changelog entry before editing.
- `TFK-35-Report-Scorecard.md` and `TFK-260-Answer-Scores.csv` are absent from this checkout. Retain the provided baselines: 01 93.7, 02 92.6, 03 93.2, 04 90.9, 05 91.9, 06 90.7, 07 89.1. Product 07 remains the lowest supplied overall score; no product-wide rescore is claimed.

## Finding and change

Product 04 Q2 asks “What should I focus on most this year?” Before this edit, the first answer sentence gave an action but did not say which annual chart theme made it the priority. For example, profile 2 received: “Give a difficult question a defined scope and a point at which to decide.”

The answer now opens: “Your main work priority this year is the annual chart theme of specialist knowledge and independent thought.” It follows with the previous practical action: “Give a difficult question a defined scope and a point at which to decide.” For profiles 1 and 3, the opening names “recognised responsibility and clear standards,” then preserves the existing prompt to check authority and pay against responsibility. The annual work theme is parsed from the existing annual-theme chapter; no calculation or timing rule changed. The answer connects the theme to a practical decision and makes no event promise.

## Answer-level editorial scores

`editorial-answer-scores.csv` scores the five changed answers on one internal four-part scale: direct answer (25), chart evidence (30), practical meaning and next step (25), limitations and uncertainty (20). The self-review averages 71.2 before and 93 after. It is subjective and internal, not independent; it is not the automated publication score and not a Product 04 score. The revised answers still score below the required 95 threshold.

## Verification

- Saved pre-edit manifest, then ran the official `FATE_MASTER_PDF_OUTPUT=docs/generated-pdfs/report-regression-after npx bun run report:regression`; generation and opening of 35 test PDFs passed (five fixtures × seven products, 260 answers).
- Focused run: `npx bun x vitest run src/report/buyer-outline.test.ts src/report/category-readings.test.ts server/payments/master-report-pdfs.test.ts` passed 3 files / 44 tests. It covers the revised question with an hour-known chart and an unknown-hour chart; existing calculation tests also check unknown-hour invariance.
- Compared all 260 answers: 5 revised (Product 04 Q2 across the five fixtures), 255 unchanged, none added or removed. The existing 52-question set and all product question counts remain intact.
- Text extraction confirmed the revised answer in all five Product 04 PDFs. Page 6 of profile 1's PDF was rendered and visually inspected at 1200 px; the answer is readable on the page.
- Automated report diagnostics were not used as editorial scores.

## Remaining work

A fresh holdout batch was not run. Independent scoring and full visual inspection of every PDF page at mobile/A4 scale remain outstanding. Product-level scores are not updated. Product 05's long-term business flow and further Product 04 month-to-month distinctions remain open. The existing 35-report ≥95 gate and two consecutive fresh five-profile holdout gates are not met. Payment, deployment and operational settings were not changed.

The 35 PDFs (about 45 MB) are generated under `docs/generated-pdfs/report-regression-after/` in this working copy and are excluded from the text-only commit. Manifests, comparison and editorial scores are committed so the results can be reproduced.
