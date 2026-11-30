---
name: market-data-retrieval
description: Pull current short-term-rental and tourism metrics (listings, revenue, occupancy, ADR, RevPAR, visitor counts) for a Florida market from AirDNA, BNBCalc, Visit Florida and listing sites, dated and sourced. Use when an answer needs fresh market numbers.
---

# Market data retrieval

**Used by:** `market-research-analyst`, `acquisitions-specialist`, `revenue-manager`, `data-analytics-engineer`

Return current, dated, sourced market data in one standard format.

## Sources (priority order)
- AirDNA public market pages: `https://www.airdna.co/vacation-rental-data/app/us/florida/<city>/overview` (active listings, annual revenue, occupancy, ADR, RevPAR).
- BNBCalc Florida rankings: `https://www.bnbcalc.com/best-airbnb-markets/us/florida` (median annual potential, gross yield, median home value).
- AirDNA monthly U.S. market review: `https://www.airdna.co/blog/us-short-term-rental-market-review` (national context).
- Visit Florida quarterly visitor estimates (via news coverage when the research portal is unavailable).
- Airbnb / Vrbo search results for comps; Zillow / Redfin for home prices.
- Baseline snapshot (Nov 2026): `docs/01-tourist-market.md`, `docs/03-competitors.md`, `docs/04-airbnb-rental-prices.md`.

## Procedure
1. Name the market precisely. AirDNA market boundaries differ from city limits (Orlando and Kissimmee share one AirDNA market).
2. Get each metric from at least two sources where possible.
3. Record value, unit, period (trailing 12 months, month, quarter), source URL and retrieval date.
4. Flag year-over-year swings that look like boundary or method changes (for example +100% listings) rather than real moves.
5. Compare with the baseline in `docs/` and call out material changes.

## Output
| Metric | Value | Period | Source | Retrieved |
followed by **Changes vs baseline** and **Data caveats**.
