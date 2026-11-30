---
name: kpi-benchmarking
description: Track occupancy, ADR, RevPAR, booking pace, channel mix, review score and cost ratios against comps and budget, with alert thresholds. Use for performance reviews and dashboards.
---

# KPI dashboards & benchmarking

**Used by:** `investment-strategist`, `revenue-manager`, `operations-manager`, `marketing-manager`, `data-analytics-engineer`

Define and compare the numbers that matter.

## KPIs
| KPI | Formula |
|---|---|
| Occupancy | booked nights / available nights |
| ADR | room revenue / booked nights |
| RevPAR | room revenue / available nights |
| Booking pace | nights on the books vs same date last year / comps |
| Lead time | avg days between booking and arrival |
| Channel mix | revenue share by channel |
| Review score | average rating, last 12 months |
| Cost ratio | operating expenses / revenue |
| NOI margin | NOI / revenue |
| Cash-on-cash | annual cash flow / cash invested |

## Benchmarks
Market from `market-data-retrieval` (e.g. Orlando ~61% occupancy, $242 ADR, $148 RevPAR; U.S. Oct 2026 RevPAR $132); budget from `pro-forma-modeling`.

## Alerts
Occupancy more than 10 points below comps for 2 months; review score under 4.8; cost ratio more than 5 points over budget; pace more than 15% behind.

## Output
KPI table (actual / budget / comps / variance), alerts triggered, recommended actions.
