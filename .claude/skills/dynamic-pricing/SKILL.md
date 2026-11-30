---
name: dynamic-pricing
description: Set nightly rates, minimum stays, discounts and fees by season, event and booking pace for a Florida short-term rental. Use when launching a listing, reviewing pricing, or reacting to soft bookings.
---

# Dynamic pricing & yield management

**Used by:** `revenue-manager`, `marketing-manager`

Maximize revenue per available night, not occupancy alone.

## Procedure
1. Base rate = comp-set median ADR for the matching bedroom count; adjust toward the 60th-75th percentile only with stronger reviews and amenities.
2. Seasonal multipliers from `demand-seasonality-analysis`.
3. Event calendar: spring break, Easter, July 4, Thanksgiving, Christmas-New Year, school holidays (U.S. and UK for Orlando), park events, major sports and concerts.
4. Lead-time rules: hold rate far out in peak; discount unbooked nights inside 14 days in soft periods.
5. Minimum stays: peak 5-7 nights; shoulder 2-3; open orphan nights between bookings.
6. Weekly discounts (families expect them); pool-heat add-on ($15-40/night) in cooler months.
7. Cleaning fee about 52-83% of one night (Florida 3-5 BR median $210) (`docs/04-airbnb-rental-prices.md`).
8. Use a pricing tool (PriceLabs, Wheelhouse, Beyond) and review pace against comps weekly.

## Output
Month-by-month rate plan (base, min stay, discounts), event overrides, fee settings, KPIs to watch (pace, occupancy vs comps, ADR vs comps).
