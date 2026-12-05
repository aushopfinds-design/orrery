# Product 07 Q7 review — run 5

## Finding and change

The Q7 answer listed an action for each of the next three calculated years, but presented them with equal weight and did not tell the reader where to start. It also listed annual themes separately from the actions, making the chart reason harder to use. The answer now opens with the first year's priority, pairs each year's verified annual theme with its practical action, and describes them as planning priorities rather than promised events. A supported-range fallback names only available years and does not invent years beyond the calculation window.

Example wording:

- Before: `Your three-year priorities are: 2026: Ask whether the authority and pay match the responsibility attached to a role; 2027: Set the staffing, time and decision-making power before raising the target; 2028: Use the knowledge you already have, then choose further training for a specific gap. The calculated annual themes are recognised responsibility and clear standards in 2026, demanding targets and decisive action in 2027, training and dependable support in 2028; they describe chart emphasis, not promised events.`
- After: `Start with your 2026 priority — recognised responsibility and clear standards: Ask whether the authority and pay match the responsibility attached to a role. For 2027, focus on demanding targets and decisive action: Set the staffing, time and decision-making power before raising the target. For 2028, focus on training and dependable support: Use the knowledge you already have, then choose further training for a specific gap. These are practical priorities from the three calculated annual themes, not promised events.`

## Evidence

- Compared manifests: 260 answers before and after; 5 changed (Product 07 Q7, one per fixture), 255 unchanged, 0 added and 0 removed. See `comparison.md` and the two JSON manifests.
- The official regression generated all 35 test-mode PDFs across five profiles and seven products. Its Product 07 Q7 assertion checks that named years match the actual annual calculation. A second assertion excludes decade-cycle claims when birth time is unknown. Unknown-time profiles remain in the five-profile set; Q7 uses annual plans only.
- Focused category-reading tests: 14 passed, including the 2100 supported-range boundary that ensures the answer does not invent 2101 or 2102. Master PDF regression: 1 passed, generating the full 35-PDF set.
- `npx bun x tsc -b --pretty false` and `git diff --check` are also run for this change.
- `editorial-answer-scores.csv` records a separate internal answer-level self-review using the shared four-part rubric. It is not an automated publication score, independent review, or product-level score. The five changed answers score 91/100 before and 95/100 after in this internal review.

## Scope and remaining work

The scorecard source files `TFK-35-Report-Scorecard.md` and `TFK-260-Answer-Scores.csv` and a more recent independent scorecard were not available in this checkout. The supplied product baseline remains: 01 93.7, 02 92.6, 03 93.2, 04 90.9, 05 91.9, 06 90.7, 07 89.1. Product 07 is still the lowest known at 89.1; this narrow Q7 review does not change the product-level score. No holdout profiles or full manual review of all 260 answers were completed. The 95-point completion and two fresh-holdout-batch gates remain open.

No calculation engine, question set, birth-time policy, payment flow, operating configuration, or deployment was changed.
