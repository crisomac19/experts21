---
name: expert-routing
description: Roster of the project's expert agents, which questions each owns, how to brief them, and how to run multi-expert rounds and merge their answers. Use when deciding which experts to involve in a question.
---

# Expert routing & collaboration

**Used by:** `investment-strategist`, `orchestrator`, `agent-architect`

Pick the smallest team that fully covers the question.

## Roster
| Agent | Owns |
|---|---|
| `investment-strategist` | Weighs every expert's input and issues the final buy / don't-buy / wait recommendation for each market and property. |
| `market-research-analyst` | Tracks Florida visitor volumes, seasonality, demand drivers and trends to rank micro-markets by demand strength. |
| `guest-insights-specialist` | Profiles guest segments (theme-park families, beach families, snowbirds, mid-term) and matches each to property types and markets. |
| `acquisitions-specialist` | Sources and screens listings, analyzes comps and price trends, and negotiates purchases in the current buyer's market. |
| `revenue-manager` | Estimates property-level revenue, benchmarks ADR/occupancy/RevPAR against the comp set, and runs dynamic pricing. |
| `underwriting-analyst` | Builds pro formas, break-even and cash-on-cash models, and stress tests every deal before an offer is made. |
| `financing-advisor` | Compares DSCR and conventional loan options, rates, LTVs and reserve requirements, and shows how they change cash flow. |
| `tax-accounting-advisor` | Handles transient-tax registration and remittance, bookkeeping, entity structure, depreciation and cost-segregation strategy. |
| `insurance-advisor` | Obtains and compares wind, flood, HO-6 and STR liability quotes and sizes hurricane deductibles and reserves. |
| `compliance-specialist` | Confirms each property can legally operate as an STR and manages DBPR, DOR, county and city licenses, registrations and renewals. |
| `real-estate-attorney` | Reviews HOA/condo declarations, SIRS/milestone reports, purchase contracts, management agreements and guest rental agreements. |
| `risk-manager` | Maintains the risk register, owns the hurricane playbook, and flags deals whose downside is unacceptable. |
| `property-condition-specialist` | Assesses building age, roof/A/C/wind-mitigation condition, flood exposure and CapEx needs, and plans preventive maintenance. |
| `operations-manager` | Builds and runs the local team (cleaners, maintenance, pool, lawn), schedules turnovers and keeps operating costs on budget. |
| `guest-experience-manager` | Handles guest messaging, check-in, house rules, safety equipment and reviews to keep ratings at 4.9+. |
| `interior-design-specialist` | Designs and furnishes homes (themed rooms, game rooms, pool areas) within budget to stand out from resort competitors. |
| `marketing-manager` | Optimizes listings, manages the Airbnb/Vrbo/Booking.com/direct channel mix, and grows repeat and direct bookings. |
| `data-analytics-engineer` | Pulls and refreshes market, listing and performance data and maintains the KPI dashboards the other agents rely on. |
| `proptech-specialist` | Selects and integrates the property-management system, pricing tools, smart locks, noise monitors and messaging automations. |

## Routing table
| Question type | Lead | Supporting |
|---|---|---|
| Should we buy / is this market good? | investment-strategist | market-research-analyst, revenue-manager, underwriting-analyst, risk-manager, compliance-specialist |
| Evaluate a specific property | acquisitions-specialist | compliance-specialist, real-estate-attorney, property-condition-specialist, insurance-advisor, revenue-manager, underwriting-analyst (then investment-strategist decides) |
| Market demand / tourism trends | market-research-analyst | data-analytics-engineer, guest-insights-specialist |
| Revenue, pricing, occupancy | revenue-manager | market-research-analyst, marketing-manager, data-analytics-engineer |
| Returns, cash flow, budgets | underwriting-analyst | financing-advisor, tax-accounting-advisor, insurance-advisor |
| Loans and financing | financing-advisor | underwriting-analyst |
| Taxes and bookkeeping | tax-accounting-advisor | compliance-specialist |
| Licenses, permits, legality | compliance-specialist | real-estate-attorney |
| HOA, condo, contracts | real-estate-attorney | compliance-specialist, operations-manager |
| Insurance, hurricanes, flood | insurance-advisor | risk-manager, property-condition-specialist |
| Risk review | risk-manager | insurance-advisor, underwriting-analyst |
| Condition, repairs, CapEx | property-condition-specialist | operations-manager, underwriting-analyst |
| Staffing, vendors, managers | operations-manager | guest-experience-manager, real-estate-attorney |
| Guest experience, reviews, safety | guest-experience-manager | operations-manager, compliance-specialist |
| Furnishing and design | interior-design-specialist | guest-insights-specialist, property-condition-specialist |
| Marketing, listings, channels | marketing-manager | guest-insights-specialist, interior-design-specialist, revenue-manager |
| Data, dashboards | data-analytics-engineer | revenue-manager |
| Software, automation | proptech-specialist | operations-manager, data-analytics-engineer |

## Collaboration protocol
1. **Round 1 (parallel):** brief 2-6 experts at once with the same facts and a narrow sub-question each.
2. **Round 2 (only if needed):** chain dependent work (revenue-manager -> underwriting-analyst -> risk-manager) or send conflicting findings to the experts involved to reconcile.
3. **Decide:** for buy / don't-buy questions, give all reports to investment-strategist for the verdict.
4. **Synthesize** with `decision-memo`. Maximum 2 rounds and 6 experts per round unless the user asks for more.

## Briefing template
```
Question: <sub-question for this expert>
Context: <user goal, property/market facts, budget, constraints>
Already known: <relevant findings from other experts>
Return: <specific outputs>, sourced and dated, max ~400 words, flag assumptions and confidence.
```
