# Product 06 pressure response review — run 2

## Reproducible issue

The paid answer to “How do I tend to respond when I feel under pressure?” used broad work-rhythm lines such as “variety can be energising while too many open commitments compete for attention.” It did not use the reader's individual personal-chart profile, and it gave no specific adjustment. The same old answer appeared for different profiles whenever their broader work themes matched.

## Change

The answer now draws from the chart-selected personal focus, pressure tendency and balancing action. It opens with the pressure response, states the personal-chart focus behind it, gives a useful action, and says the description is a tendency rather than a fixed reaction. The standalone answer selector preserves the full multi-sentence passage. It uses the day-based personal profile, so it does not rely on the hour pillar or a luck cycle.

Example:

- Before: `As pressure builds, variety can be energising while too many open commitments compete for attention.`
- After: `Under pressure, your personal chart links quality and attention to detail with this tendency: you may keep fixing small details, even when the work is already good enough. That can make it harder to finish. Choose the few details that truly matter. Let the rest be good enough for this version. This is a tendency, not a fixed reaction.`

## Verification

- Saved and compared the before/after 260-answer manifests. Five answers changed (Product 06 Q4, one per fixture); 255 stayed the same; none were added or removed. Full wording is in `comparison.md`.
- The official five-profile × seven-product regression passed and generated all 35 test-mode PDFs. Text was extracted from the Product 06 PDF for profile 1 and profile 3. Profile 3 says `Hour: Unknown`; the revised Q4 wording appears in that actual PDF. The fixture set spans New York, Seoul, London and Sydney. Its no-hour fixture shares a birth date and location with a known-time regression fixture, so it is counted only as an unknown-time regression case, never as a new holdout profile.
- A focused check covers the five baseline QA profiles plus a separate synthetic unknown-hour chart born in 1980 in Seoul. It checks the answer against each chart's selected personal profile and adjustment, and confirms no decade-cycle wording. This one extra unit-test input is not a five-profile holdout batch. The two related test files passed 40 tests. TypeScript project check and `git diff --check` passed.
- `editorial-answer-scores.csv` uses the same four-part manual answer-review rubric as earlier evidence and is separate from the automated publication diagnostic. The five changed answers' internal self-review averages 58.2/100 before and 95/100 after. These are subjective answer-level scores, not an independent review or Product 06 score.

## Remaining

The named scorecard files were not in this checkout. The supplied baseline remains 01 93.7, 02 92.6, 03 93.2, 04 90.9, 05 91.9, 06 90.7, 07 89.1; Product 07 remains the lowest known at 89.1. Product 06's overall score was not recalculated. No fresh five-profile holdout batch, independent scoring, customer feedback or visual inspection of every page was completed. The two-batch holdout and 95-point completion gate remain open.

No question, calculation method, birth-time policy, payment behavior, operating configuration or deployment changed.
