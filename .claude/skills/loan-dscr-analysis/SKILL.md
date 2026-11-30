---
name: loan-dscr-analysis
description: 'Compare financing options for a Florida STR purchase (DSCR, conventional, cash, HELOC): rates, LTV, reserves, DSCR thresholds and their effect on cash flow. Use when choosing or stress-testing financing.'
---

# Loan & DSCR analysis

**Used by:** `underwriting-analyst`, `financing-advisor`

Show how financing changes returns. Reference: `docs/05-operating-costs.md`, `docs/09-risks.md`.

## Florida DSCR benchmarks (Oct 2026, DSCR Authority)
- Purchase LTV 75-80%; cash-out 70-75%; min DSCR 0.75-1.25; min FICO 620-680.
- Rate anchor about 7.00% (720 FICO / 75% LTV / DSCR 1.00-1.24). Coastal properties and condotels +0.25-0.50%.
- Non-warrantable condos / condotels: 65-70% LTV, DSCR 1.20+.
- Insurance sits inside PITIA, so an insurance spike can push DSCR below 1.0.

## Procedure
1. List options: DSCR loan, conventional second-home / investment loan, all-cash, HELOC or portfolio loan.
2. For each: rate, points, LTV, monthly P&I, required reserves, prepayment penalty, how the lender counts STR income.
3. DSCR = qualifying rent / PITIA (principal, interest, taxes, insurance, association dues). Show the ratio with real insurance quotes.
4. Feed each option into `pro-forma-modeling` and compare cash flow and cash-on-cash.
5. Recommend the option that keeps the deal positive in the base case with the smallest risk of breaching DSCR covenants.

## Output
Option comparison table, recommended structure, live quotes still needed (always get current lender quotes; rates move weekly).
