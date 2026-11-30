---
name: pro-forma-modeling
description: Model a short-term rental's revenue, operating expenses, NOI, debt service, cash flow, cash-on-cash return, all-cash yield and break-even revenue, managed vs self-managed. Use for any 'does this property make money' question.
---

# Pro forma & cash-flow modeling

**Used by:** `investment-strategist`, `acquisitions-specialist`, `underwriting-analyst`, `financing-advisor`, `tax-accounting-advisor`

Build an honest annual pro forma. Always show self-managed and professionally managed side by side.

## Run the model
```bash
python3 .claude/skills/pro-forma-modeling/scripts/proforma.py --price 425000 --revenue 60000
```
Key flags (defaults in brackets, from `docs/05-operating-costs.md`): `--down` [0.25], `--rate` [0.07], `--term` [30], `--closing` [0.03], `--furnish` [35000], `--tax-rate` [0.018], `--insurance` [3500], `--hoa` [3000], `--utilities` [6000], `--pool-lawn` [2400], `--supplies-software` [2400], `--platform` [0.14], `--mgmt` [0.20], `--repairs` [0.05], `--capex` [0.05], `--stress`, `--json`.

## Rules
1. Revenue input = the conservative estimate (lower of AirDNA, BNBCalc, comp-set median). Never the top listing.
2. Cleaning fees are treated as guest-paid pass-through; if the owner pays cleaners, add the cost.
3. Use real quotes for insurance, HOA and tax when available; label every assumption as quote / estimate / default.
4. Report: NOI, annual debt service, cash flow, cash-on-cash, all-cash yield, break-even revenue (both management modes).
5. State what is excluded: principal paydown, depreciation and cost-segregation benefits, appreciation (upside); vacancy from storms, special assessments, insurance spikes (downside).

## Reference result
$425K Orlando-area pool home, 25% down at 7%: break-even about $69K/yr self-managed and $90K/yr managed vs an average listing of about $48.5K (`docs/10-investment-verdict.md`).
