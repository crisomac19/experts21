---
name: competitive-set-analysis
description: Build a comp set of similar short-term rentals and measure where a property ranks on price, occupancy, revenue, amenities and reviews. Use when estimating revenue, pricing, or deciding how to differentiate.
---

# Competitive set analysis

**Used by:** `market-research-analyst`, `acquisitions-specialist`, `revenue-manager`, `interior-design-specialist`, `marketing-manager`

Define who the property really competes with and where it ranks.

## Comp set rules
- Same micro-market (same resort community or within about 1-2 miles; for beach, same distance band to the sand).
- Bedrooms within +/-1, similar sleeping capacity, same key amenity (private pool, beach access).
- Active in the last 12 months with at least 10 reviews. Aim for 10-20 comps.

## Capture per comp
ADR, occupancy, annual revenue (AirDNA or listing calendar estimate), review score and count, minimum stay, cleaning fee, amenities, photo and title quality, Superhost / Premier status.

## Procedure
1. Pull comps (see `market-data-retrieval`).
2. Rank the subject property by percentile on revenue, ADR, occupancy and review score.
3. Identify gaps winners share (heated pool, game room, themed rooms, professional photos, multi-channel).
4. Note price pressure from identical neighbors in purpose-built resorts.
5. Context: ~40,000 listings in the Orlando/Kissimmee AirDNA market; Destin supply shrinking (`docs/03-competitors.md`).

## Output
Comp table, subject percentile, top 3 differentiation moves, revenue range implied (25th / 50th / 75th percentile).
