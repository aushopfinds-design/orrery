# Report answer rules and regression log

## 2026-11-14 — Shared rules and 35-report comparison

- **Problem:** Each product's answers did not have a single code-level rule reference, and the saved PDF regression test covered only three profiles and saved just one profile's PDFs.
- **Cause:** Shared editorial principles lived in the standard document, while automated review patterns and report-generation checks lived separately. The existing test generated 21 reports but did not keep a complete 35-report answer set.
- **Changed files/rules:** `src/report/report-answer-standard.ts` is the shared answer contract; `src/lib/report-quality-gate.ts` now reads its existing review patterns from there. `server/payments/master-report-pdfs.test.ts` now generates 5 profiles × 7 products, saves all 35 test PDFs, and exports 260 question-answer pairs with a common human-review checklist. `scripts/compare-report-answers.ts` compares each answer to a frozen baseline. GitHub Actions regenerates, compares, and retains the output for 14 days. `AGENTS.md` and `docs/REPORT_QUALITY_STANDARD.md` require this process for future report edits.
- **Customer answer changes:** None intended. Saju calculations, payment behavior, and PDF answer-generation rules were not changed.
- **Evidence:** 35 PDFs opened successfully; 260 of 260 answers present; focused report generation test passed; TypeScript project check passed; comparison to the new review baseline: 0 changed, 0 added, 0 removed answers.
- **Not checked:** Human judgment that a reader feels understood; live site deployment; sale-mode PDF. These remain separate checks.

## 2026-11-15 — Product 04 monthly wording

- **Issue and cause:** The monthly answer printed the internal phrase “conditional activity openings,” which is not natural customer English. A shared monthly template exposed its internal label directly.
- **Changed files/rule:** `src/report/purchase-timing-sections.ts` now explains possible openings and caution months in plain English. Related expectations in `src/report/purchase-narrative.test.ts` and `src/report/buyer-outline.test.ts` were updated.
- **Before/after:** 5 of 260 answers changed; all 5 were Product 04, question 6. The other 255 answers were unchanged.
- **Evidence:** 35 text reports generated; 260 answers present; the two focused wording checks passed. A broader run also had one unrelated existing career narrative test failure about “learning or support”; it was outside this edit and remains unresolved.
- **Not changed:** Monthly selection calculations, Saju logic, PDF layout, and live deployment.

## 2026-11-15 — Money wording in customer answers

- **Issue and cause:** Some income answers described chart placement with phrases such as “less visible areas,” “inner signs,” or “behind the main role.” The shared narrative templates passed internal chart language into customer-facing answers.
- **Changed files/rules:** `src/report/purchase-narrative.ts` now describes these as small or unclear income clues and ties them to work, contacts, plans, or responsibilities in plain language. `src/report/category-readings.ts` uses the same plain wording in the combined report. `src/report/personalised-choices.ts` explains that chart clues do not establish customer demand or payment. `src/report/buyer-outline.ts` uses the revised business-risk wording. Related text expectations were updated in `src/report/personalised-choices.test.ts` and `server/payments/career-customer-first.test.ts`.
- **Before/after:** 15 of 260 answers changed: 8 in Product 02, 2 in Product 05, and 5 in Product 07. The other 245 answers were unchanged. The checked customer text contained 0 occurrences of the target internal phrases after the edit.
- **Evidence:** 35 text reports generated; 260 answers present; no PDF files saved; 0 target-phrase hits in the generated English report text; the focused buyer-outline, personalised-choice, and career customer-first checks passed (36 tests).
- **Not changed:** Saju calculations, income-route selection, PDF layout, payment behavior, and live deployment.

## 2026-11-15 — Business long-range cycle answer

- **Issue and cause:** Product 05 showed “No ten-year cycle starts within this chart’s calculated range,” which was hard to understand and did not answer the timing question plainly. The shared fallback exposed a calculation-range note when no cycle start was selected.
- **Changed files/rules:** `src/report/buyer-outline.ts` now says that no clear new long-term business phase can be identified in the dates covered, and that yearly themes are review points rather than a launch date. `src/report/buyer-outline.test.ts` checks this wording.
- **Before/after:** 5 of 260 answers changed, all Product 05’s long-range-cycle answer. The other 255 answers were unchanged.
- **Evidence:** 35 text reports generated; 260 answers present; buyer-outline tests passed (29 tests); no PDF files saved.
- **Not changed:** Cycle calculations, Saju logic, PDF layout, payment behavior, and live deployment.

## 2026-11-15 — Destiny Collection final message

- **Issue and cause:** Product 07’s final answer repeated the opening summary by restating the work theme and relationship need. The shared final-message template rebuilt those same two themes instead of giving the reader a distinct closing step.
- **Changed files/rules:** `src/report/category-readings.ts` now closes with one practical check: compare a new work commitment’s time and duties with the reader’s relationship needs, then discuss a support or boundary if they conflict. `src/report/category-readings.test.ts` verifies the new answer.
- **Before/after:** 5 of 260 answers changed, all Product 07’s final answer across the five profiles. The other 255 answers were unchanged.
- **Evidence:** 35 text reports generated; 260 answers present; category-reading tests passed (13 tests); no PDF files saved.
- **Not changed:** Saju calculations, question set, PDF layout, payment behavior, and live deployment.

## 2026-11-15 — Regression checks aligned with current plain English

- **Issue and cause:** Four existing checks still expected customer copy that had been replaced by the current plain-English templates. The reports contained the new wording, but the checks searched for old sentences.
- **Changed files/rules:** Updated the expectations in `src/report/release-quality.test.tsx`, `server/payments/final-quality-sample.test.ts`, `server/payments/six-product-review-pdfs.test.ts`, and `src/components/report/FullReportSamplePage.test.tsx` to verify the current monthly, cycle, and financial answers.
- **Before/after:** No customer answers changed. All 16 tests in those four files passed after the expectation updates.
- **Not changed:** Report content, Saju calculations, PDF layout, payment behavior, and live deployment.

## 2026-11-15 — Compatibility wording in Product 03

- **Issue and cause:** Some Product 03 answers described the absence of chart links as “no clear link or clash.” The shared relationship helper and buyer-answer formatter exposed comparison terminology and appended it even when the attraction answer was already complete.
- **Changed files/rules:** `src/report/purchase-narrative.ts` now describes ordinary relationship needs and routines in plain language. `src/report/buyer-outline.ts` removes the redundant attraction note and rewrites the routine explanation as real-life pace, schedules, and task sharing. `src/report/buyer-outline.test.ts` checks the customer-facing wording.
- **Before/after:** 10 of 260 answers changed, all in Product 03; 250 were unchanged. The checked phrases appeared 0 times in the generated English report text.
- **Evidence:** 35 text reports generated; 260 answers present; buyer-outline checks passed (29 tests); no PDF files saved.
- **Not changed:** Compatibility calculations, Saju logic, PDF layout, payment behavior, and live deployment.

## 2026-11-15 — QA expectations for plain-English answers

- **Issue and cause:** Several older tests required wording that the current reports intentionally avoid, including Han characters and internal chart labels. Other checks expected different profiles to use different wording even when their chart themes matched.
- **Changed files/rules:** Updated the expectations in `src/report/complete-personalization.test.ts`, `src/report/complete-reading.test.ts`, `src/report/purchase-narrative.test.ts`, `src/report/revision-r6.test.ts`, and `server/payments/product03-review-pdfs.test.ts`. They now check direct customer language, matching chart themes, and supported uncertainty rather than exact legacy phrases.
- **Before/after:** No customer answers changed in this step. The complete tracked test suite passed: 83 test files and 950 tests. TypeScript project check passed; `git diff --check` passed. The temporary 35-report text review test was removed.
- **Not changed:** Report content, Saju calculations, payment behavior, and live deployment.

## 2026-11-15 — Product 03 relationship timing wording

- **Problem and cause:** When neither partner had a flagged relationship period, Product 03 said “checked day-branch change signal.” This was internal chart language passed through the shared timing fallback.
- **Changed files/rule:** `src/report/purchase-narrative.ts` now says directly that the reading cannot single out a year, and clarifies that this does not predict an easy or difficult period. `src/report/purchase-narrative.test.ts` now checks the customer-facing sentence.
- **Before/after:** 1 of 260 answers changed (Product 03, profile 4, question 6); the other 259 were unchanged. The internal phrase appeared 0 times after the edit.
- **Evidence:** Regenerated 35 reports and compared all 260 answers; no PDFs were saved. The related narrative checks passed (28 tests).
- **Not changed:** Relationship timing calculations, Saju logic, PDF layout, payment behavior, and live deployment.

## 2026-11-15 — Plain-English income explanation

- **Problem and cause:** The annual money answer used “Specialist insight” and “paying audience,” labels that make a simple money question harder to understand. A shared chart-language template exposed the internal category name directly.
- **Changed files/rule:** `src/report/purchase-language.ts` now explains the income idea as solving a clear problem customers will pay to fix. `src/report/traditional-analysis.ts` uses the same plain explanation in traditional analysis text. `src/report/purchase-narrative.test.ts` checks the customer wording.
- **Before/after:** 3 of 260 answers changed, all Product 04 question 3 for profiles 2, 4 and 5; 257 were unchanged. The target phrase appeared 0 times in the generated answers after the edit.
- **Evidence:** Regenerated 35 reports and compared all 260 answers; no PDFs were saved. Related tests passed (29 tests).
- **Not changed:** Saju calculations, money-theme selection, PDF layout, payment behavior, and live deployment.

## 2026-11-15 — Targeted plain-English revision for low-scoring reports

- **Issue and cause:** The latest independent review found dense repeated themes in Product 07, unclear business timing labels, and a weak distinction between career-fit and future-priority answers. The career money answer also used an awkward list of chart areas.
- **Changed files/rules:** `src/report/category-readings.ts` gives Product 07 questions 1, 7, 8, 9, and 10 more distinct roles. `src/report/buyer-outline.ts` translates business timing labels into practical checks and separates the career future insight from the career-fit conclusion. `src/report/purchase-narrative.ts` fixes multi-item list punctuation and makes the business-fit explanation match the general commercial theme.
- **Evidence:** Regenerated 35 English text reports and extracted all 260 answers. `git diff --check` passed. Two blind evaluations found no fatal defects. The primary review scored 32/35 reports at 90+ and none at 95+; the second review placed five reports below 90, with some different borderline cases. No PDFs were created.
- **Not changed:** Saju calculations, profile data, report questions, PDF layout, payment behavior, or production deployment.

## 2026-11-15 — Final recheck of remaining low-score answers

- **Issue and cause:** Career profile 4 repeated weak earning clues across its money and blocker answers. Remaining reviewer deductions also noted limited real-world checks for Career profile 2, a work-only annual focus for Year profile 3, and weak chart grounding for Business profile 2.
- **Changed files/rules:** `src/report/purchase-narrative.ts` separates faint earning signs from practical earning limits and makes the Business evidence note readable. `src/report/buyer-outline.ts` turns the financial blocker answer into a bounded real-world check and adds the relationship theme to the yearly focus. The business evidence selector now accepts the customer-facing wording. `src/report/chart-verdicts.ts` gives the business fit answer a small paid-trial test.
- **Before/after:** 10 of 260 answers changed in this round. Final independent recheck: 35/35 reports scored 90 or higher; 0 scored 95 or higher; no fatal issues found.
- **Evidence:** Regenerated 35 text reports and extracted all 260 answers; `git diff --check` passed. No PDFs were created.
- **Not changed:** Saju calculations, report questions, PDF layout, payment behavior, or production deployment.

## 2026-12-05 — Product answers run inside Orrery

- The core now owns question-specific answer composition for the seven products. `answerReportQuestions` returns the official questions in catalogue order with a chart-based English answer for each. Paid PDFs use the same core composition rules. The application import paths forward to the core modules.
- Product 06 puts the blind spot before the strength it qualifies. Product 07 starts with personal conclusions for its three themes, cross-domain answer, three-year priority, fulfilment and final message. The priority uses a natal work theme and gives no specific year. Product 04 normalises the opening after the forecast period and the PDF test expects the current public title.
- The regression uses five synthetic profiles and checks all 52 engine answers per profile, the corresponding paid-report text and the 35 generated sandbox PDFs. It also rejects unexpanded template expressions. The types and app build passed. Live generation, live payment and independent editorial scores were outside this check.
- The pre-change and post-change manifests each contained 260 answers. The comparison found 30 revised answers (five in Product 06 and 25 in Product 07), with none added or removed. The focused checks passed 105 tests. The sandbox PDF run still reports unverified calculations for several products, so the result does not establish live readiness.

## 2026-12-05 — Personal career and money answers

- Product 02 now separates the conclusion, supporting chart pattern, and a practical example. It uses the outward work role and the daily work theme together for the career-fit answer. Employment, earning, financial pressure, and the closing insight each use a separate decision rule. The timing answers distinguish annual work signals from claims about future earnings.
- The public career sample now uses seven results from the paid reading engine with fixed fictional birth details. It displays the answer, explanation, and practical check when supplied. Research sources included the BaZi Lab published sample, the House of Four Pillars career and wealth report page, and the BaZi Insight career product page.
- The regression compares five profiles across seven products, including 35 career answers within 260 question/answer pairs. A separate pair with the same outward work theme and different daily themes produced different examples. The preview build and 58 targeted tests passed. No independent editorial score or live paid-delivery result was assigned by these checks.

## 2026-12-05 — Optional career priority

- Product 02 lets the reader choose changing jobs, earning more, or working independently. The preview opens with the selected question within its existing excerpt budget. The order saves the choice privately, and the purchased PDF places that answer and its practical check immediately after the cover. The closing summary puts the same question first.
- All seven questions and their underlying paid answers are preserved. Orders without a priority stay compatible with the existing report layout. The focused checkout test confirms the field is validated and saved in the encrypted order without adding it to Stripe metadata.

## 2026-12-05 — Chart reasons and two-profile examples

- The seven offered products each explain one featured answer in plain English, using the chart features tied to that answer. The PDF places the reason directly below the featured answer. Older report files and the legacy love product retain their existing rendering.
- Every public sample adds two different answers to the same featured question from fictional profiles. The answers use the paid engine. Readers can expand the associated reasons or reach the examples from the personal preview. Core order questions remain the same.

## 2026-12-05 — Production checkout and report validation

- The Vercel payment function now resolves the explicit ephemeris module paths in native Node ESM. The deployment includes the bundled independent checker.
- All seven products verify the birth year, month and day before live issuance. Paired products require both charts. An unconfirmed hour can be omitted only when the three confirmed pillars remain identical after omission. The fallback removes the hour-dependent decade cycle. Live checkout runs the report gate before creating a Stripe session.
- The annual priority answer and business explanations were tightened. The wellbeing and collection reason boxes now distinguish the chart areas behind the conclusion.

## 2026-12-05 — Hourly quality improvement checkpoint

- Baseline: 35 reports across five profiles, with no PDF at 95/100 on the editorial scale. The baseline scorecard and answer-level review are saved as TFK-35-Report-Scorecard.md and TFK-260-Answer-Scores.csv.
- Product 06 now gives a boundary chosen for the reader's work pattern. Customer work, repeatable delivery and urgent deadlines get different rules for when to accept another task.
- Product 07 replaces the stock timing sentence with the natal areas actually flagged by the annual comparison, without asserting a turning-point year. Its three-year answer starts with the calculated annual theme and explains how a later different theme changes the focus.
- Next editorial priorities include Product 04's annual priority and month choices, Product 05's long-term answer, and Product 07's cross-domain synthesis. Keep the edition and proof of change traceable. Structural pass counts are separate from the editorial 95-point goal.

## 2026-12-05 — Product 07 year answers tied to calculated comparisons

- **Problem:** Product 07's answer to “Which years may be most important for me?” described a work/private theme without naming the years flagged by the existing five-year comparison. Its three-year focus named only the opening action and a vague later theme shift.
- **Change:** `packages/core/src/report/category-readings.ts` now lists only years whose annual comparison flags the natal work or private-life area, states which area to review, and distinguishes chart themes from predicted events. When no year is flagged, it says so and gives a real-world review signal. The three-year answer now gives one practical action for each of the three calculated years and names each year’s plain-English annual theme. No calculation, hour policy, question, payment, production setting, or deployment changed.
- **Before/after:** Saved the pre-edit 260-answer manifest. The post-edit comparison changed 10 of 260 answers (Product 07 Q6 and Q7 for five fixtures); 250 were unchanged, with none added or removed. Exact wording and answer-level editorial self-scores are in `docs/report-quality-2026-12-05/`.
- **Evidence:** `bun run report:regression` passed and generated 35 test-mode PDFs; all 260 answers were present. The five Product 07 PDFs contained ten questions and ten answers each. Q6/Q7 year claims were checked against the actual annual-plan dates; an unknown-time case and hour-variant invariance check are included. The two edited answers averaged 66.1 before and 90.6 after on a separately documented, internal four-part editorial rubric. These answer-level self-scores are not the automated publishing scores and do not establish a product-level pass.
- **Not checked:** Independent review of all 260 answers, all-page visual inspection, any fresh five-profile holdout batch, customer feedback, or overall product scores after this narrow edit. The supplied baseline Product 07 average remains 89.1; the scorecard source files were not in the branch. Product 04 monthly distinctions and Product 05 long-range business wording remain for later review.

## 2026-12-06 — Product 06 boundaries include the reader's close-life need

- **Problem:** Product 06 answered “What boundary could help protect my everyday balance?” with a chart-specific work limit, but did not connect that limit to the reader's distinct close-relationship need.
- **Change:** `personalBoundaryAction` now combines the existing month-stem work boundary with the relationship need selected by the verified day branch. It explains that another request can crowd out that need and gives a practical next step: ask which current task can wait or be shared before agreeing. The 12 English chart needs are drawn from `RELATIONSHIP_PROFILES`; corresponding Korean text is included for internal bilingual passage parity. No questions, chart calculations, birth-time policy, payment, production setting, or deployment changed.
- **Before/after:** The saved before and after manifests contain 260 answers each. Five Product 06 boundary answers changed; 255 were unchanged and none were added or removed. The exact pairs and a separate internal answer-level editorial score sheet are saved in `docs/report-quality-2026-12-06/`.
- **Evidence:** `FATE_MASTER_PDF_OUTPUT=docs/generated-pdfs/report-regression npx bun run report:regression` passed, generating/opening 35 test-mode PDFs for five distinct fixtures and all seven products. The targeted three-file Vitest run passed 21 tests. Product 06 PDFs were text-checked for the new Q7 answer; the complete PDF set was generated again in the official regression run. Editorial self-review of only the five changed answers averaged 81/100 before and 94/100 after on the same four-dimension rubric; these are subjective internal answer-level scores, not the automated publishing scores and not a Product 06 score.
- **Not checked:** Independent scoring; complete manual review of all 260 answers; visual inspection of every PDF page at mobile/A4 scale; fresh holdout batches; customer feedback; or new product-level scores. The scorecard sources named in the request were not present in the repository, so the supplied baseline is retained: 01 93.7, 02 92.6, 03 93.2, 04 90.9, 05 91.9, 06 90.7, 07 89.1. Product 04 priority/month distinctions and Product 05 long-term business flow remain unreviewed. The completion gate is not met.

## 2026-12-06 — Product 04 priority names its annual chart theme

- **Problem:** “What should I focus on most this year?” opened with a practical action but omitted the annual chart theme that made that action the priority. This was reproducible in all five baseline fixtures.
- **Change:** The answer now opens with the work theme extracted from the report's annual-theme answer, followed by its existing chart-selected practical action. For example, a specialist-knowledge chart now leads with “Your main work priority this year is the annual chart theme of specialist knowledge and independent thought,” then advises defining the scope and decision point for a difficult question. Existing 52 questions, calculation engine, hour policy, payment, operations and deployment are unchanged.
- **Before/after:** The pre-edit and post-edit manifests each contain 260 answers. Five Product 04 Q2 answers changed; 255 stayed the same, with none added or removed. Exact wording and answer-level editorial self-scores are saved in `docs/report-quality-2026-12-06/product-04-run-2/`.
- **Evidence:** The official 35-PDF test-mode regression passed; focused tests passed 44 tests across three files. The revised text was found in all five Product 04 PDFs and page 6 of the first profile was visually reviewed. The internal four-part editorial self-review of only these answers averaged 71.2 before and 93 after. These are not automated publication scores, independent ratings, or product-level scores.
- **Not checked:** Independent editorial scoring, complete visual review of every page, fresh holdout profiles, customer feedback or product-wide scores. Scorecard source files remain absent; supplied product baselines remain unchanged (lowest 07: 89.1). Product 04 month distinctions and Product 05 long-term business flow remain open. The 95-point and holdout completion gates are not met.

## 2026-12-06 — Product 05 long-term business flow

- **Issue and cause:** Product 05 Q6 returned the same generic fallback across all five regression profiles. It ignored year-to-year paragraphs that already carried verified annual and ten-year business themes. Where independent hour verification removed the hour and no verified ten-year cycle remained, it also failed to say that the cycle evidence was unavailable.
- **Changed files/rule:** `packages/core/src/report/buyer-outline.ts` now summarizes distinct verified annual/long-term themes for known cycles, states when a ten-year cycle is unavailable, and treats annual evidence as short-term only. Unknown-time wording makes approximate decade dates explicit and withholds decade themes. Each path provides a capacity/demand check and does not name a launch date. Tests cover known themes, unavailable cycles, and unknown birth time.
- **Before/after:** 5 of 260 answers changed, all Product 05 Q6; 255 unchanged; 0 added or removed.
- **Evidence:** Final test-mode run generated all 35 PDFs and 260 answer records. Buyer-outline/category tests passed (45 tests); five-profile PDF regression passed; TypeScript project check and `git diff --check` passed. One resulting PDF page for a no-verified-cycle profile was extracted and visually reviewed. The editorial self-score is separately recorded for the five edited answers; it is not the automated publication diagnostic.
- **Remaining:** The old scorecard and last independent review artifact were unavailable; supplied baseline remains 01 93.7, 02 92.6, 03 93.2, 04 90.9, 05 91.9, 06 90.7, 07 89.1. Product 07 remains the lowest known at 89.1. No new holdout profile batch or independent editorial review was completed, and the 95-point completion gate is still open.
- **Not changed:** Calculation engine, 52 questions, payment or operational settings, or production deployment.

## 2026-12-06 — Product 07 important years name the annual chart reason

- **Issue:** Product 07 Q6 named a year and a work situation but omitted the annual chart theme and why the comparison singled out that area.
- **Change:** The opening now names the clearest year, the calculated annual theme and the affected work or private-life area together. It follows with a practical check and says the year is a chart review point, not a predicted event or exact date. The no-flag answer remains bounded to its checked five-year comparison. Annual comparisons use supported birth chart positions; unknown or mismatched birth hours do not add decade-cycle claims.
- **Before/after:** 4 of 260 answers changed, all Product 07 Q6; 256 were unchanged; none added or removed. Full manifests and changed-answer details are saved in `docs/report-quality-2026-12-06/product-07-run-4/`.
- **Evidence:** The official regression generated 35 test PDFs for five profiles and passed with 260 answers. The focused category-reading file passed 13 tests; the master PDF regression asserts important years against the calculated annual plan and checks the annual-theme explanation. TypeScript project check passed; the revised PDF page was visually checked. Question-level editorial self-scores are separate from automated publishing diagnostics.
- **Remaining:** Supplied baseline Product 07 remains 89.1. Its three-year answer was reviewed and left unchanged, at prior internal self-score 91. No fresh holdout batch or independent review of all reports was completed; the 95-point completion gate remains open.
- **Not changed:** The 52 question set, Saju calculation engine, payment flow, operating settings, and deployment.

## 2026-12-06 — Product 07 three-year priorities start with the first annual theme

- **Issue:** Product 07 Q7 listed three annual actions but gave them equal weight and separated the chart themes from their practical actions, leaving the reader without a clear first step.
- **Change:** The answer now starts with the first calculated year and pairs each year’s annual chart theme with its corresponding action. It calls these planning priorities, not promised events. A limited-range fallback only names available calculated years; the year boundary test confirms it does not add unsupported periods. Unknown birth-time cases continue to use annual comparisons only, with no decade-cycle claim.
- **Before/after:** 5 of 260 answers changed, all Product 07 Q7; 255 unchanged; 0 added or removed. The full answer comparison and a separate answer-level editorial self-score are saved in `docs/report-quality-2026-12-06/product-07-run-5/`.
- **Evidence:** The official five-profile × seven-product PDF regression passed and generated 35 test PDFs. Product 07 Q7 years are checked against calculated annual plan dates; the unknown-time decade-cycle exclusion and 2100 range boundary are covered. Fourteen category-reading tests passed; TypeScript project check and `git diff --check` passed. The changed answers’ internal editorial self-review averaged 95/100 after, separate from automated publication diagnostics and product-level scores.
- **Remaining:** Product 07's supplied baseline remains 89.1 and is still the lowest known product score. Fresh holdout profiles and comprehensive independent review remain outstanding; the 95-point completion gate is open.
- **Not changed:** The 52 questions, calculation engine, birth-time policy, payments, operating settings, and deployment.

## 2026-12-06 — Product 06 pressure response uses the personal chart

- **Issue:** Product 06 Q4, “How do I tend to respond when I feel under pressure?”, returned a broad work-rhythm sentence with no personal chart reason or specific adjustment. The same wording repeated when broader work themes matched.
- **Change:** The answer now links the selected personal-chart focus to its pressure tendency, follows with the profile's practical balance action, and says this is a tendency rather than a fixed reaction. The answer selector retains the full multi-sentence text. This profile is based on the day pillar and does not use hour or cycle claims.
- **Before/after:** 5 of 260 answers changed, all Product 06 Q4; 255 unchanged; none added or removed. Exact wording and the separate question-level editorial score sheet are saved in `docs/report-quality-2026-12-06/product-06-run-2/`.
- **Evidence:** The official five-profile × seven-product test-mode PDF regression generated 35 reports and passed. Product 06 PDF text for a known-time profile and an unknown-time regression fixture was inspected; the latter states `Hour: Unknown` and contains the updated answer. Five profile answers were checked against their selected personal-chart profile. The focused two-file test run passed 40 tests; TypeScript project check and `git diff --check` passed. Internal answer-level editorial self-review averages 58.2 before and 95 after; these scores are separate from automated publishing diagnostics and do not establish a product-level score.
- **Remaining:** The scorecard files were not present; supplied baseline scores remain unchanged, with Product 07 lowest at 89.1. The unknown-time PDF fixture shares a birth date and location with a known-time fixture and is not a new holdout person. No independent scoring, fresh five-profile holdout batch, full-page visual review, customer feedback, or new product-level score was completed. The 95-point completion gate remains open.
- **Not changed:** The 52 questions, Saju calculation method, birth-time policy, payment flow, operating settings, or deployment.

## 2026-12-06 — Product 04 month answers explain the selected months

- **Issue:** Product 04 Q6 put its selected months in the main answer but separated each month’s already-calculated chart theme into “Answer detail.” This left the direct conclusion without the month-to-month distinction while scanning the answer.
- **Change:** `buyer-outline.ts` now keeps each selected month’s existing full theme paragraph in the Q6 answer itself. It preserves the selected months, the no-support fallback, and the existing limitation that a chart-based opening is not a guaranteed lucky month. No date-selection or calculation rule changed.
- **Before/after:** Five of 260 answers changed (Product 04 Q6 for five regression fixtures); 255 stayed the same; none were added or removed. Exact answers, a separate answer-level editorial sheet, and comparison are saved in `docs/report-quality-2026-12-06/product-04-run-3/`.
- **Evidence:** Official test-mode regression passed before and after, generating 35 PDFs each. The after manifest includes all 260 answers. Focused buyer-outline tests passed 33/33, including known-time and unknown-time fixtures. Text was checked in both PDFs and the known-time Q6 page was visually reviewed. Internal answer-level self-review averaged 68.6 before and 91.6 after on the four-part rubric; these are not automated publication scores or product-level scores.
- **Remaining:** Answer-level scores remain below 95, the lowest after-score for the five revised answers is 91, and Product 07 remains lowest on the supplied product baseline at 89.1. The requested baseline scorecard files were not in the repository; no product-wide rescore, unseen holdout batch, independent review, full-page visual inspection or customer feedback is claimed. The existing 35-report and two fresh-holdout completion gates remain unmet.
- **Not changed:** The 52 questions, Saju calculations, unknown-hour policy, payment flow, operational settings, or deployment.

## 2026-12-06 — Product 07 gives the decision alongside a single important year

When one year qualifies, Q6 now opens with the year and the decision prompted by the affected work or private-life area. The next sentence explains the selected annual theme. Previously the action followed an abstract description of the chart. A year still qualifies only under the existing annual comparison.

The regression generated 35 PDFs. Compared with product-04-run-3/answers-after.json, 4 of 260 answers changed, all Product 07 Q6. All five delivered Q6 paragraphs were checked against PDF text, including the unknown-time fixture. The category and PDF suites passed (15 tests). See product-07-action under docs/report-quality-2026-12-06 for the manifest, comparison and internal question-level editorial marks. The prior marks are from product-07-run-4. The single-year replies still use abstract wording in the second sentence. No new full-report scores or fresh holdout passes were established. The supplied minimum product baseline is 07 at 89.1. Rotation follow-up: inspect Product 01, then 02 and 03.

## 2026-12-06 — Product 01 identity uses a daily situation

The core English narrative now chooses a behavioural opening from the day stem, a possible everyday work situation from the month branch role and a practice from the existing day-stem profile. Previously Q1 named the day theme and ended with a generic caveat. Conditional wording leaves the reader free to decide whether the example fits. Matching chart inputs can still produce identical examples.

Starting task commit 3d9544f. The baseline manifest is product-07-action/answers-after.json. See docs/report-quality-2026-12-06/product-01-identity for exact pairs, the revised manifest and the answer-level editorial rubric. All 35 fixture PDFs were generated and all five Q1 passages were found in the actual Product 01 PDF text. Five of 260 primary answers changed. The four suites passed 25 tests. No fresh holdout, full report re-score or mobile visual inspection. The lowest supplied product baseline remains 07 at 89.1. Continue rotation with 02 and 03.

## 2026-12-06 — Product 02 timing when no year qualifies

The five baseline PDFs gave the same answer to “When might my career or money situation improve?” The old opening could suggest that improvement was unlikely throughout the decade. Q5 now states the limit of the chart comparison. When every potentially supportive year also carries work tension, the explanation identifies both signals. When no annual record qualifies for support, it says so. The first available year's calculated work theme supplies a concrete condition to check in a real offer. Missing records supply no dates.

Started from f7df5a3. The baseline is product-01-identity/answers-after.json. The official regression generated 35 PDFs, preserved all 52 questions, and changed five primary answers out of 260. Q5 explanation and practical-check text were inspected in all five Product 02 PDFs, including the unknown-time fixture. Profiles 1 and 3 suggest checking duties and authority; profiles 2, 4 and 5 suggest checking investigation time. No hour or luck-cycle claim was added. The focused paid-report suite, three timing-path tests and TypeScript project check passed. The PDF regression and focused paid-report suite each count as one Vitest test with multiple profiles. The editorial CSV assesses the whole Q5 passage. Its main remaining deduction is a broad explanation when no year passes the support rule. No fresh holdout or full-report editorial pass was performed. Supplied product baseline minimum remains 07 at 89.1. Next rotation: Product 03.

## 2026-12-06 — Product 03 explains closeness when no pair signal stands out

Standalone Q5 previously dropped both personal care needs when the day and month comparisons were neutral. The answer now keeps the shared or distinct day-branch needs already in the source chapter. It preserves the limit on shared routines and illustrates emotional support and task sharing with two different questions. A neutral pair comparison alone cannot establish incompatibility. No timing or hour data is needed for this change.

Starting SHA c12066b. Before manifest: product-02-timing/answers-after.json. After manifest, exact pairs and answer-level editorial deductions are in product-03-closeness. The official regression generated 35 PDFs. Three of 260 primary answers changed, all standalone Product 03 Q5, with 257 unchanged. Verified all five Q5 answers in delivered PDF text, including the unknown-hour fixture. Rendered and inspected profile 1 page 12. Buyer-outline suite (34 final tests), paid compatibility PDF suite, master PDF regression and TypeScript project check passed. The original scorecard filenames were absent from this checkout. Retain supplied product averages 93.7/92.6/93.2/90.9/91.9/90.7/89.1. Internal scores in the CSV cover the changed replies only. Full baseline editorial scoring, mobile page review and both fresh holdout passes remain open. The priority and rotation passes now include all seven products; revisit the lowest baseline, Product 07, next.

## 2026-12-06 — Product 07, when the chart singles out no year

Parent fa94b5f. Q6 now explains which two annual comparisons failed to distinguish a year and gives a work decision based on the verified month theme. An empty annual series gets a separate data-limit answer. The measured change is Seoul P2 alone. All 260 primary answers were paired (one changed, 259 identical). All five Q6 passages matched extracted text in their regenerated PDFs. The category, personalised choices and master PDF suites passed 24 tests including known/unknown time and issuance of 35 PDFs. The TypeScript project check passed.

Recovered the two original 2026-12-05 records, TFK-35-Report-Scorecard.md and TFK-260-Answer-Scores.csv. They evaluate 779c938. The historical lowest PDF is P2/07 at 88.8, and 89.1 is the product average. P2 Q6 was 81 then. P3 is P1 with its hour omitted and is a regression case only. The rubric scores holistically with weights 50/20/15/10/5. Recent branch review CSVs using different weights cannot establish a pass against that original rubric. The adjacent editorial.csv uses the original rubric for both versions of the changed answer. See product-07-no-year/comparison.md and answers-after.json. Full current 35-PDF editorial scores and two independent fresh holdout passes remain unverified.

## 2026-12-06 — Product 07, what to focus on over the next three years

Started from 75eb213. The old Q7 stacked a theme label and an instruction for each year. P2, P4 and P5 received the same paragraph despite different verified month roles. Q7 now opens with the first year's decision, relates that year to the personal annual comparison and uses the birth-month role to show where to apply it. Each later year gets one action. A shortened comparison stops at the last available year; an empty comparison gives no dated advice.

Regenerated 35 baseline and 35 revised PDFs. The baseline manifest matched the prior committed manifest. Exactly five Q7 answers changed across 260 paired answers, with 52 questions retained. Compared all ten relevant PDF passages to the manifests after normalizing whitespace and the PDF dash. Inspected revised P2 page 10 visually. The category and master PDF suites passed 16 tests; the pillar and timezone suites passed 95 tests; TypeScript passed. No full mobile visual pass.

See product-07-three-year-actions for the after manifest, paired text and five answer-level editorial assessments. Used the original 2026-12-05 holistic rubric (directness 50, personalisation 20, English 15, economy 10, consistency 5). Original scores refer to a different text at 779c938. Current report-wide scores and both fresh holdout passes remain open. Next priority: revisit Product 06 boundaries.

## 2026-12-06 — Product 06, a boundary the reader can say aloud

Parent e03f349. The English Q7 opening already gave a work limit based on the birth month. Its ending sent all five readers back to task sharing even when their day-branch need was to be heard or to have time for their own interests. Keep the work limit and give a first-person example for the verified private need. The listening examples explicitly let the reader request support. Known and unknown time use the same evidence policy.

Regenerated 35 PDFs before and 35 after; baseline manifest reproduced byte for byte. Across 260 answers only the five Product 06 Q7s changed. All 35 Product 06 primary answer passages matched extracted PDF text on both sides after punctuation/whitespace normalization. Visually inspected Seoul page 9. TypeScript and 104 focused calculation, personalisation and PDF tests passed. Mobile and full-page visual coverage remain open.

The product-06-spoken-boundary directory holds the complete after manifest, exact changes and a 35-row editorial.csv. Scores apply to the primary answers using the December 5 original holistic rubric (directness 50, personalisation 20, plain English 15, economy 10, consistency 5). Historical Q7 was 82 for all five in the original CSV at 779c938; the newer parent already had tailored work limits. Revised Product 06 PDF means by profile: 92.3, 92.4, 92.3, 92.3, 92.6. Q6's generic opening and failure to name the strength in the primary answer is the biggest remaining deduction (87 for P1/P3). This is a separate question from Q7. Current cross-product minimum and both fresh holdout passes remain unverified. Continue rotation with Product 04.

## 2026-12-06 — Product 04, one work priority the reader can act on

Parent 561adcb. Q2 previously repeated the overview label before giving an instruction. Seoul, London and Sydney received identical abstract advice. Q2 now gives the decision first, then combines the calculated annual theme with a work example selected from the verified birth-month role. For the same specialist year, Seoul checks recurring quality problems before taking another order; the deadline-led profiles compare the consequences of competing deadlines. The revision uses the purchased period and introduces no new dates. The collection's included annual chapter uses the same wording; the collection's ten primary answers did not change.

Generated 35 PDFs before and 35 after. The parent manifest reproduced byte for byte. Of 260 primary answers, five changed, all standalone Product 04 Q2. Compared all 35 Product 04 answer passages with their PDFs on both sides after whitespace and punctuation normalization. Visually checked revised Seoul page 6. Buyer outline (including known/unknown time), master PDFs, pillars, timezone, purchase narrative and category suites passed 173 tests. TypeScript passed. Full mobile layout review was outside this pass.

See product-04-year-priorities for exact pairs, the revised manifest and 35 question-level editorial assessments. Used the December 5 original holistic rubric (directness 50, personalisation 20, everyday English 15, economy 10, consistency 5). At the original baseline Q2 was 93/85/93/85/85; the parent text had since changed. Current Product 04 report means in fixture order are 92.6/92.0/92.1/92.0/92.4. Q6 scores 89 in P2/P3/P4: the three quieter months can look like recommendations after the answer says none qualifies. Q7 gives different actions without saying why those months need closer attention. Next rotation: Product 05 long-term business flow. Current full-set minimum, mobile visual coverage and both fresh holdout passes remain open.

## 2026-12-06 — Product 05, when two long-term business themes differ

Parent 4f4abca. The opening of Q6 in the New York known-time PDF said no clear new phase could be identified, then described two distinct long-term themes in the checked annual comparisons. The opening now names the change in emphasis. The dates identify observations in the comparisons, without assigning an exact cycle start. The practical example links training support to reserving the owner's attention for work that needs specialist knowledge. An unavailable or approximate cycle takes precedence over any explicit start line in the source chapter. The unknown-hour test injects conflicting legacy text to exercise that precedence.

The parent regression regenerated 35 PDFs and reproduced the previous manifest byte for byte. The revised 35 PDFs yield one changed primary answer out of 260 (P1 Q6), with no questions added or removed. Compared all 35 business primary answers with their actual PDFs before and after, normalized for whitespace and punctuation. Visually inspected P1 page 11. The five revised calculation, outline, category and issuance suites and TypeScript were checked. No full mobile visual inspection.

See product-05-cycle-change for the revised manifest, exact comparison and 35 question-level editorial assessments. Scores use the December 5 holistic standard (directness 50, personalisation 20, plain English 15, economy 10, consistency 5). The original CSV scored all five Q6s at 86 on 779c938; the previous commit already had more individual detail. Current Product 05 PDF means are 93.3/92.6/92.9/92.1/92.1. Q7 scores 88 across all five: the opening answers with years and “added demands” without naming the business risk. The no-cycle fallback still gives a broad staffing and sales check. Current whole-set minimum and both fresh holdout passes remain unverified. Continue the rotation with Product 01.

## 2026-12-06 — Batch review across all 35 baseline PDFs

Parent 0a1c479. See batch-04-05-06/scorecard.md, editorial.csv, comparison.md and answers-after.json. Product 05 now answers the offer, suitability, partner, financial risk, expansion, cycle and caution questions with distinct decisions. Product 06 names the everyday cost of a strength and Product 04 no longer lists quiet months as recommendations when none qualifies. All 260 answers compared; 39 changed and 221 remained identical. The final five business reports pass on the original editorial rubric. Products 01–04 and 06–07 remain below threshold. Prioritize Product 07's lowest report (90.7) and the recurring weak answers across the other products in the next batch. The final 173 focused tests and TypeScript passed. No holdout set has qualified. No deployment or operational changes.

## 2026-12-06 — Personality and collection batch

Parent 7020fc8. Revised four personality answers (identity, work and private traits, pressure triggers, relationship needs) and three collection answers (opportunity, overlooked strength, conditions for fulfilment). Verified 35 revised and 225 identical answers in the delivered baseline PDFs. See [PDF scores and review scope](report-quality-2026-12-06/batch-personality-collection/scorecard.md), [question-level evidence](report-quality-2026-12-06/batch-personality-collection/editorial.csv) and [before and after](report-quality-2026-12-06/batch-personality-collection/comparison.md). Ten of 35 pass. Business and personality pass for all baseline profiles. Career and money has the lowest remaining PDF (P2, 91.29). No fresh holdout round. TypeScript, the seven focused suites and the added delivered-answer regression passed. No deployment.

## 2026-12-06 — Income, strengths and decision-year answers

Parent e26dad9. Product 01 now distinguishes indirect pay clues, answers both sides of the strengths question, and gives a concrete decision for the affected area of a highlighted year. Product 02 compares the same work across pay structures and separates a possible financial obstacle from an established cause. Product 07 connects recurring behaviour to a concrete action and identifies the annual themes behind all available three-year priorities. See [scorecard](report-quality-2026-12-06/batch-income-and-priorities/scorecard.md), [answer scores](report-quality-2026-12-06/batch-income-and-priorities/editorial.csv) and [before/after](report-quality-2026-12-06/batch-income-and-priorities/comparison.md). 31 changed, 229 identical. All five life reports now pass. 15/35 passed, 20 below, none unreviewed. Lowest remaining report is Product 04 P5 (92.43 displayed); prioritise the month-specific reasons for caution next. No holdout or deployment.
