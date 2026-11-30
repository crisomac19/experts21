# Market data retrieval

Return current, dated, sourced market data in one standard format.

## Sources (priority order)
- AirDNA public market pages: `https://www.airdna.co/vacation-rental-data/app/us/florida/<city>/overview` (active listings, annual revenue, occupancy, ADR, RevPAR).
- BNBCalc Florida rankings: `https://www.bnbcalc.com/best-airbnb-markets/us/florida` (median annual potential, gross yield, median home value).
- AirDNA monthly U.S. market review: `https://www.airdna.co/blog/us-short-term-rental-market-review` (national context).
- Visit Florida quarterly visitor estimates (via news coverage when the research portal is unavailable).
- Airbnb / Vrbo search results for comps; Zillow / Redfin for home prices.
- Baseline snapshot (Nov 2026): `research/01-tourist-market.md`, `research/03-competitors.md`, `research/04-airbnb-rental-prices.md`.

## Procedure
1. Name the market precisely. AirDNA market boundaries differ from city limits (Orlando and Kissimmee share one AirDNA market).
2. Get each metric from at least two sources where possible.
3. Record value, unit, period (trailing 12 months, month, quarter), source URL and retrieval date.
4. Flag year-over-year swings that look like boundary or method changes (for example +100% listings) rather than real moves.
5. Compare with the baseline in `research/` and call out material changes.

## Output
| Metric | Value | Period | Source | Retrieved |
followed by **Changes vs baseline** and **Data caveats**.
