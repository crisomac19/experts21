---
name: property-search-valuation
description: Search Florida for-sale properties, analyze comps, price history and inventory, estimate fair value and a maximum offer based on STR income. Use when sourcing deals or deciding what to offer.
---

# Property search & valuation

**Used by:** `investment-strategist`, `acquisitions-specialist`, `underwriting-analyst`

Find candidates and decide what they are worth to an STR investor.

## Screening criteria (from `docs/10-investment-verdict.md`)
- STR-legal parcel: purpose-built vacation-home community or confirmed zoning; HOA allows short-term rentals.
- Orlando area: 4-8 BR with private pool. Panhandle: walk-to-beach. Built after ~2002; outside high-risk flood zones.
- Avoid: older condo buildings with underfunded reserves (SIRS), Miami Beach / City of Miami residential, markets in active correction (Cape Coral).

## Valuation
1. Sold comps in the same community, last 6 months; price per sq ft; days on market; price cuts.
2. Market leverage: Orlando inventory +67% since Nov 2023, median asking -9.5%, about 1 in 4 listings cut (`docs/09-risks.md`).
3. Income-based maximum price: back-solve the price at which the conservative revenue estimate still meets the target cash-on-cash, using `.claude/skills/pro-forma-modeling/scripts/proforma.py`.
4. Maximum offer = lower of comp value and income-based value; target at least 10% below recent comps.

## Output
Candidate table (address, price, beds, year built, HOA, flood zone, DOM, price cuts), fair-value range, income-based max price, recommended offer and leverage points, red flags.
