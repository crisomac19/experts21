---
name: scenario-stress-testing
description: Run bear/base/bull and shock scenarios (revenue -20%, rate +1%, insurance +30%, hurricane event) on a pro forma and judge whether the deal survives. Use before any offer, refinance or major spend.
---

# Scenario & stress testing

**Used by:** `investment-strategist`, `underwriting-analyst`, `financing-advisor`, `insurance-advisor`, `risk-manager`

Test whether a deal survives realistic bad years.

## Standard scenario set
| Scenario | Change vs base |
|---|---|
| Base | conservative revenue estimate |
| Revenue shock | revenue -20% |
| Rate shock | interest rate +1 point |
| Insurance shock | insurance +30% |
| Storm year | hurricane deductible (2-5% of insured value) + 2 weeks of lost revenue + 1 week of refunds |
| Combined bear | revenue -20%, insurance +30%, storm year |
| Bull | revenue +15% |

Run with `python3 .claude/skills/pro-forma-modeling/scripts/proforma.py --price P --revenue R --stress` (add `--insured-value` for the storm deductible).

## Pass / fail
- Base case cash flow >= 0, or the investor explicitly accepts a stated monthly carry.
- Combined bear case covered by cash reserves for at least 12 months.
- Lender DSCR stays >= the lender minimum (often 1.0-1.25) in the base case.

## Output
Scenario table (NOI, cash flow, cash-on-cash), months of reserves needed in the bear case, pass/fail verdict with the binding constraint named.
