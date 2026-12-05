# Product 06 answer-quality review — 2026-12-06

## Repository and reference state

- Work branch: `feature/orrery-report-quality-95`, starting at `bb261edb78ea04e81ec5226d34b8377f8668582f` (same as remote task branch at inspection).
- Operating branch: `feature/orrery-direct-answers`, inspected at `4e10e873cdf4356f3225780bb127c1658bebe7d5`.
- Read `docs/REPORT_QUALITY_STANDARD.md` and the latest entry in `docs/REPORT_ANSWER_CHANGELOG.md` before editing.
- `TFK-35-Report-Scorecard.md` and `TFK-260-Answer-Scores.csv` were not found in this checkout. The supplied product averages are therefore retained as the known baseline: 01 93.7; 02 92.6; 03 93.2; 04 90.9; 05 91.9; 06 90.7; 07 89.1. The lowest supplied baseline remains Product 07 at 89.1; no product-wide rescore was performed.

## Question and actual wording

Product 06 Q7: “What boundary could help protect my everyday balance?”

Before, for profile 1: “Set a time when you stop following up new customers or deals. Unless a buyer and a deadline are confirmed, leave new enquiries for your next work block.”

After, for profile 1: “Set a time when you stop following up new customers or deals. Unless a buyer and a deadline are confirmed, leave new enquiries for your next work block. Your close-relationship chart also points to being heard before someone offers a solution. If another request would crowd this out, ask which current task can wait or be shared before you agree.”

Across all five fixtures, the work-specific limits remain distinct. The final two sentences now use each profile's day-branch relationship need; that chart need is directly read from `RELATIONSHIP_PROFILES[dayBranch].need`. The ask to defer or share a current task gives a concrete next step without promising an outcome. Exact before/after wording for all five profiles is preserved in `editorial-answer-scores.csv` and `comparison.md`.

## Review and scores

The score sheet uses the same four explicit dimensions for each changed answer: direct answer (25), chart evidence (30), practical meaning and next step (25), and honest limits (20). Internal self-review averaged 81/100 before and 94/100 after across the five changed answers. This is a subjective answer-level editorial estimate, not independent review, not a product score, and not the automated publication diagnostic. Each revised answer remains below 95; the sheet records every profile, dimension and wording.

## Verification

- Official command: `FATE_MASTER_PDF_OUTPUT=docs/generated-pdfs/report-regression npx --yes bun run report:regression` — passed; generated and opened 35 test-mode PDFs, five fixtures × seven products, with 260 answers.
- Focused run: `npx --yes bun x vitest run src/report/personalised-choices.test.ts src/report/category-readings.test.ts server/payments/master-report-pdfs.test.ts` — 3 files and 21 tests passed.
- The Product 06 PDFs' Q7 answer text was checked in the five profile outputs. The official run generated the full set again. Automated report diagnostics were not used as editorial scores.
- Exact changed-answer comparison: `comparison.md` (5 changed, 0 added, 0 removed, of 260).

## Remaining work and limits

No fresh five-profile holdout batch was run. The scorecard's original 35-report detailed scores were unavailable, all 260 answers were not independently re-scored, and every page was not visually checked at mobile and A4 size. Product 04 priority and month distinctions and Product 05 long-term business flow remain outstanding. Unknown-hour and birthplace behavior were not separately varied in this Product 06 change; the new relationship need depends on day branch, not hour. The 95-point completion condition and two consecutive fresh holdout batches are not met. Payment and deployment were not touched.

Generated PDFs are available in `docs/generated-pdfs/report-regression/` in this working copy. The binary set (about 45 MB) is excluded from the text-only review commit; the manifests, comparison and score evidence are committed so the exact set can be regenerated with the command above.

## Product 04 Q6 — month-to-month reasons (run 3)

The next review was Product 04 Q6. The answer now keeps the selected months’ existing full chart-theme paragraphs beside the direct conclusion instead of putting them under a separate “Answer detail” label. The revised answers scored 91–92/100 in the internal, answer-level editorial self-review; the lowest is 91. The supplied product baselines above remain unchanged, with Product 07 at 89.1 as the lowest known product average. Details, exact before/after answers, and run-specific manifests are in [`product-04-run-3/README.md`](product-04-run-3/README.md). The separate generated test PDFs are under `docs/generated-pdfs/product04-run3-before/` and `docs/generated-pdfs/product04-run3-after/` in this working copy.
