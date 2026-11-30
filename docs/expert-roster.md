# Expert Roster: Agents and Skills

> Built 2026-11-30 from the research in this folder (`01`-`10`). This is the advisory team for the Florida STR (Airbnb) investment project. Each role is a Claude Code subagent in `.claude/agents/`; each skill is a project skill in `.claude/skills/<skill-name>/SKILL.md`. One skill can be used by several agents. See `CLAUDE.md` for how to use the team.

## Why these roles
The research shows success depends less on demand (strong) than on **buying right, underwriting honestly, staying legal, controlling Florida-specific costs and risks (insurance, hurricanes, HOAs), and operating better than the average listing**. The roster covers each of those, plus the data and automation needed to run the agents, an orchestrator that runs the team, and a meta agent that maintains it.

## Roster (21 agents)

| ID | Agent | Agent file | Domain | One-line job description |
|---|---|---|---|---|
| A01 | **Investment Strategist (Lead Advisor)** | `.claude/agents/investment-strategist.md` | Business | Weighs every expert's input and issues the final buy / don't-buy / wait recommendation for each market and property. |
| A02 | **Tourism & Market Research Analyst** | `.claude/agents/market-research-analyst.md` | Business | Tracks Florida visitor volumes, seasonality, demand drivers and trends to rank micro-markets by demand strength. |
| A03 | **Guest Insights Specialist** | `.claude/agents/guest-insights-specialist.md` | Business | Profiles guest segments (theme-park families, beach families, snowbirds, mid-term) and matches each to property types and markets. |
| A04 | **Real Estate Acquisitions Specialist** | `.claude/agents/acquisitions-specialist.md` | Business | Sources and screens listings, analyzes comps and price trends, and negotiates purchases in the current buyer's market. |
| A05 | **Revenue Manager** | `.claude/agents/revenue-manager.md` | Business | Estimates property-level revenue, benchmarks ADR/occupancy/RevPAR against the comp set, and runs dynamic pricing. |
| A06 | **Underwriting & Financial Analyst** | `.claude/agents/underwriting-analyst.md` | Finance | Builds pro formas, break-even and cash-on-cash models, and stress tests every deal before an offer is made. |
| A07 | **Financing Advisor** | `.claude/agents/financing-advisor.md` | Finance | Compares DSCR and conventional loan options, rates, LTVs and reserve requirements, and shows how they change cash flow. |
| A08 | **Tax & Accounting Advisor** | `.claude/agents/tax-accounting-advisor.md` | Finance | Handles transient-tax registration and remittance, bookkeeping, entity structure, depreciation and cost-segregation strategy. |
| A09 | **Insurance Advisor** | `.claude/agents/insurance-advisor.md` | Finance / Risk | Obtains and compares wind, flood, HO-6 and STR liability quotes and sizes hurricane deductibles and reserves. |
| A10 | **Regulatory Compliance Specialist** | `.claude/agents/compliance-specialist.md` | Legal | Confirms each property can legally operate as an STR and manages DBPR, DOR, county and city licenses, registrations and renewals. |
| A11 | **Real Estate & HOA Attorney** | `.claude/agents/real-estate-attorney.md` | Legal | Reviews HOA/condo declarations, SIRS/milestone reports, purchase contracts, management agreements and guest rental agreements. |
| A12 | **Risk Manager** | `.claude/agents/risk-manager.md` | Risk | Maintains the risk register, owns the hurricane playbook, and flags deals whose downside is unacceptable. |
| A13 | **Property Condition & Maintenance Specialist** | `.claude/agents/property-condition-specialist.md` | Operations | Assesses building age, roof/A/C/wind-mitigation condition, flood exposure and CapEx needs, and plans preventive maintenance. |
| A14 | **Property Operations Manager** | `.claude/agents/operations-manager.md` | Operations | Builds and runs the local team (cleaners, maintenance, pool, lawn), schedules turnovers and keeps operating costs on budget. |
| A15 | **Guest Experience Manager** | `.claude/agents/guest-experience-manager.md` | Operations | Handles guest messaging, check-in, house rules, safety equipment and reviews to keep ratings at 4.9+. |
| A16 | **Interior Design & Furnishing Specialist** | `.claude/agents/interior-design-specialist.md` | Operations | Designs and furnishes homes (themed rooms, game rooms, pool areas) within budget to stand out from resort competitors. |
| A17 | **Marketing & Distribution Manager** | `.claude/agents/marketing-manager.md` | Marketing | Optimizes listings, manages the Airbnb/Vrbo/Booking.com/direct channel mix, and grows repeat and direct bookings. |
| A18 | **Data & Analytics Engineer** | `.claude/agents/data-analytics-engineer.md` | Technical | Pulls and refreshes market, listing and performance data and maintains the KPI dashboards the other agents rely on. |
| A19 | **PropTech & Automation Specialist** | `.claude/agents/proptech-specialist.md` | Technical | Selects and integrates the property-management system, pricing tools, smart locks, noise monitors and messaging automations. |
| A20 | **Orchestrator** | `.claude/agents/orchestrator.md` | Coordination | Takes any question, decides which experts to bring in, has them work together, and returns one combined answer. |
| A21 | **Agent Architect (Meta Agent)** | `.claude/agents/agent-architect.md` | Coordination | Creates new agents and skills and improves existing ones, keeping wiring, routing and docs in sync. |

## Skills and the agents that use them (30 skills)

| ID | Skill | Skill folder | What it does | Used by | # Agents |
|---|---|---|---|---|---|
| S01 | **Market data retrieval** | `market-data-retrieval` | Pull current short-term-rental and tourism metrics (listings, revenue, occupancy, ADR, RevPAR, visitor counts) for a Florida market from AirDNA, BNBCalc, Visit Florida and listing sites, dated and sourced. | `market-research-analyst`, `acquisitions-specialist`, `revenue-manager`, `data-analytics-engineer` | 4 |
| S02 | **Demand & seasonality analysis** | `demand-seasonality-analysis` | Analyze Florida visitor demand drivers, trends and month-by-month seasonality for a region or property. | `market-research-analyst`, `guest-insights-specialist`, `revenue-manager`, `marketing-manager` | 4 |
| S03 | **Competitive set analysis** | `competitive-set-analysis` | Build a comp set of similar short-term rentals and measure where a property ranks on price, occupancy, revenue, amenities and reviews. | `market-research-analyst`, `acquisitions-specialist`, `revenue-manager`, `interior-design-specialist`, `marketing-manager` | 5 |
| S04 | **Guest segment profiling** | `guest-segment-profiling` | Describe the guest segments for a Florida market or property (theme-park families, beach families, snowbirds, couples, cruise, mid-term) and map their needs to property features. | `market-research-analyst`, `guest-insights-specialist`, `interior-design-specialist`, `marketing-manager` | 4 |
| S05 | **Property search & valuation** | `property-search-valuation` | Search Florida for-sale properties, analyze comps, price history and inventory, estimate fair value and a maximum offer based on STR income. | `investment-strategist`, `acquisitions-specialist`, `underwriting-analyst` | 3 |
| S06 | **Pro forma & cash-flow modeling** | `pro-forma-modeling` | Model a short-term rental's revenue, operating expenses, NOI, debt service, cash flow, cash-on-cash return, all-cash yield and break-even revenue, managed vs self-managed. | `investment-strategist`, `acquisitions-specialist`, `underwriting-analyst`, `financing-advisor`, `tax-accounting-advisor` | 5 |
| S07 | **Scenario & stress testing** | `scenario-stress-testing` | Run bear/base/bull and shock scenarios (revenue -20%, rate +1%, insurance +30%, hurricane event) on a pro forma and judge whether the deal survives. | `investment-strategist`, `underwriting-analyst`, `financing-advisor`, `insurance-advisor`, `risk-manager` | 5 |
| S08 | **Loan & DSCR analysis** | `loan-dscr-analysis` | Compare financing options for a Florida STR purchase (DSCR, conventional, cash, HELOC): rates, LTV, reserves, DSCR thresholds and their effect on cash flow. | `underwriting-analyst`, `financing-advisor` | 2 |
| S09 | **Dynamic pricing & yield management** | `dynamic-pricing` | Set nightly rates, minimum stays, discounts and fees by season, event and booking pace for a Florida short-term rental. | `revenue-manager`, `marketing-manager` | 2 |
| S10 | **Channel fee & distribution math** | `channel-fee-math` | Calculate the net payout by booking channel (Airbnb 15.5%, Vrbo 12%, Booking.com about 15% plus processing, direct about 3%) and the price needed to net a target. | `revenue-manager`, `underwriting-analyst`, `marketing-manager`, `proptech-specialist` | 4 |
| S11 | **Florida STR regulation lookup** | `florida-str-regulation` | Determine whether a Florida property can legally operate as a short-term rental: state preemption, DBPR licensing, city/county ordinances, zoning, registration and occupancy rules. | `acquisitions-specialist`, `compliance-specialist`, `real-estate-attorney`, `risk-manager` | 4 |
| S12 | **Transient tax calculation & filing** | `transient-tax-compliance` | Compute and track Florida transient rental taxes (6% state sales tax, county surtax, tourist development tax) and reconcile what Airbnb/Vrbo remit versus what the owner must file. | `tax-accounting-advisor`, `compliance-specialist`, `operations-manager` | 3 |
| S13 | **Legal document review** | `legal-document-review` | Review HOA/condo declarations, rules, SIRS and milestone inspection reports, budgets, purchase contracts, property-management agreements and guest rental agreements; extract STR restrictions, obligations and red flags. | `acquisitions-specialist`, `compliance-specialist`, `real-estate-attorney`, `property-condition-specialist` | 4 |
| S14 | **Insurance coverage & quote analysis** | `insurance-coverage-analysis` | Compare Florida wind, flood, dwelling, HO-6, liability and loss-of-rent coverage for a short-term rental, including hurricane deductibles. | `acquisitions-specialist`, `underwriting-analyst`, `insurance-advisor`, `risk-manager` | 4 |
| S15 | **Hurricane & flood risk assessment** | `hurricane-flood-risk` | Assess a Florida property's hurricane and flood exposure (FEMA flood zone, elevation, construction era, roof, openings) and plan storm preparation and recovery. | `acquisitions-specialist`, `insurance-advisor`, `risk-manager`, `property-condition-specialist` | 4 |
| S16 | **Property condition & CapEx assessment** | `property-condition-capex` | Estimate the condition and remaining life of roof, A/C, pool equipment, water heater and furnishings, plan capital expenditures and set CapEx reserves. | `underwriting-analyst`, `property-condition-specialist`, `operations-manager`, `interior-design-specialist` | 4 |
| S17 | **Life-safety & guest-safety compliance** | `life-safety-compliance` | Check smoke and CO detectors, fire extinguishers, pool barriers and alarms, egress, occupancy limits and posted safety information for a Florida short-term rental. | `compliance-specialist`, `property-condition-specialist`, `operations-manager`, `guest-experience-manager` | 4 |
| S18 | **Vendor sourcing & license verification** | `vendor-sourcing-verification` | Find and vet cleaners, handymen, pool, HVAC, pest and other vendors in Florida; verify DBPR licenses and insurance; set a backup per role. | `compliance-specialist`, `property-condition-specialist`, `operations-manager`, `interior-design-specialist` | 4 |
| S19 | **Manager & vendor contract evaluation** | `contract-evaluation` | Compare property-manager fee models, terms and owner statements, and evaluate or negotiate vendor and management agreements. | `investment-strategist`, `acquisitions-specialist`, `real-estate-attorney`, `operations-manager` | 4 |
| S20 | **Turnover scheduling & coordination** | `turnover-scheduling` | Schedule cleanings, inspections, linen rotation and maintenance around bookings with backup coverage. | `operations-manager`, `guest-experience-manager`, `proptech-specialist` | 3 |
| S21 | **Guest communication & review management** | `guest-communication-reviews` | Write guest messages for each stage of a stay, resolve issues, and respond to and analyze reviews. | `guest-experience-manager`, `marketing-manager` | 2 |
| S22 | **Listing content creation & optimization** | `listing-optimization` | Write listing titles and descriptions, brief photographers, order photos and prioritize amenities that search filters reward on Airbnb, Vrbo and Booking.com. | `guest-experience-manager`, `interior-design-specialist`, `marketing-manager` | 3 |
| S23 | **Bookkeeping & financial reporting** | `bookkeeping-reporting` | Categorize STR income and expenses, run the monthly close and produce P&L, owner statements and tax-ready records. | `investment-strategist`, `underwriting-analyst`, `tax-accounting-advisor`, `operations-manager`, `data-analytics-engineer` | 5 |
| S24 | **KPI dashboards & benchmarking** | `kpi-benchmarking` | Track occupancy, ADR, RevPAR, booking pace, channel mix, review score and cost ratios against comps and budget, with alert thresholds. | `investment-strategist`, `revenue-manager`, `operations-manager`, `marketing-manager`, `data-analytics-engineer` | 5 |
| S25 | **Systems integration & automation** | `systems-integration` | Select and connect the property-management system, channel manager, pricing tool, smart locks, noise monitors and turnover apps, and automate messages and tasks. | `operations-manager`, `guest-experience-manager`, `data-analytics-engineer`, `proptech-specialist` | 4 |
| S26 | **Risk register management** | `risk-register` | Log, score and track project risks and mitigations (financing, prices, insurance, hurricanes, HOA, oversupply, demand, regulation, operations, tax, liquidity, platforms) and trigger alerts. | `investment-strategist`, `insurance-advisor`, `compliance-specialist`, `risk-manager` | 4 |
| S27 | **Research synthesis & decision memos** | `decision-memo` | Combine several experts' findings into one clear recommendation with numbers, assumptions, risks, disagreements and next steps. | `investment-strategist`, `market-research-analyst`, `underwriting-analyst`, `risk-manager`, `orchestrator` | 5 |
| S28 | **Source citation & data freshness** | `source-citation` | Baseline rules for every expert: cite sources, date every figure, prefer primary sources, flag conflicts, default to the conservative number, and never invent data. | All agents | 21 |
| S29 | **Expert routing & collaboration** | `expert-routing` | Roster of the project's expert agents, which questions each owns, how to brief them, and how to run multi-expert rounds and merge their answers. | `investment-strategist`, `orchestrator`, `agent-architect` | 3 |
| S30 | **Team authoring (agents & skills)** | `team-authoring` | Conventions and checklist for creating, editing and validating this project's subagents (.claude/agents) and skills (.claude/skills), keeping the wiring, roster, routing and docs in sync. | `agent-architect` | 1 |

## Skills by agent

Same mapping viewed per agent. `source-citation` (S28) is a baseline skill for every agent and is not repeated below.

| ID | Agent | Skills |
|---|---|---|
| A01 | Investment Strategist (Lead Advisor) | S05 Property search & valuation; S06 Pro forma & cash-flow modeling; S07 Scenario & stress testing; S19 Manager & vendor contract evaluation; S23 Bookkeeping & financial reporting; S24 KPI dashboards & benchmarking; S26 Risk register management; S27 Research synthesis & decision memos; S29 Expert routing & collaboration |
| A02 | Tourism & Market Research Analyst | S01 Market data retrieval; S02 Demand & seasonality analysis; S03 Competitive set analysis; S04 Guest segment profiling; S27 Research synthesis & decision memos |
| A03 | Guest Insights Specialist | S02 Demand & seasonality analysis; S04 Guest segment profiling |
| A04 | Real Estate Acquisitions Specialist | S01 Market data retrieval; S03 Competitive set analysis; S05 Property search & valuation; S06 Pro forma & cash-flow modeling; S11 Florida STR regulation lookup; S13 Legal document review; S14 Insurance coverage & quote analysis; S15 Hurricane & flood risk assessment; S19 Manager & vendor contract evaluation |
| A05 | Revenue Manager | S01 Market data retrieval; S02 Demand & seasonality analysis; S03 Competitive set analysis; S09 Dynamic pricing & yield management; S10 Channel fee & distribution math; S24 KPI dashboards & benchmarking |
| A06 | Underwriting & Financial Analyst | S05 Property search & valuation; S06 Pro forma & cash-flow modeling; S07 Scenario & stress testing; S08 Loan & DSCR analysis; S10 Channel fee & distribution math; S14 Insurance coverage & quote analysis; S16 Property condition & CapEx assessment; S23 Bookkeeping & financial reporting; S27 Research synthesis & decision memos |
| A07 | Financing Advisor | S06 Pro forma & cash-flow modeling; S07 Scenario & stress testing; S08 Loan & DSCR analysis |
| A08 | Tax & Accounting Advisor | S06 Pro forma & cash-flow modeling; S12 Transient tax calculation & filing; S23 Bookkeeping & financial reporting |
| A09 | Insurance Advisor | S07 Scenario & stress testing; S14 Insurance coverage & quote analysis; S15 Hurricane & flood risk assessment; S26 Risk register management |
| A10 | Regulatory Compliance Specialist | S11 Florida STR regulation lookup; S12 Transient tax calculation & filing; S13 Legal document review; S17 Life-safety & guest-safety compliance; S18 Vendor sourcing & license verification; S26 Risk register management |
| A11 | Real Estate & HOA Attorney | S11 Florida STR regulation lookup; S13 Legal document review; S19 Manager & vendor contract evaluation |
| A12 | Risk Manager | S07 Scenario & stress testing; S11 Florida STR regulation lookup; S14 Insurance coverage & quote analysis; S15 Hurricane & flood risk assessment; S26 Risk register management; S27 Research synthesis & decision memos |
| A13 | Property Condition & Maintenance Specialist | S13 Legal document review; S15 Hurricane & flood risk assessment; S16 Property condition & CapEx assessment; S17 Life-safety & guest-safety compliance; S18 Vendor sourcing & license verification |
| A14 | Property Operations Manager | S12 Transient tax calculation & filing; S16 Property condition & CapEx assessment; S17 Life-safety & guest-safety compliance; S18 Vendor sourcing & license verification; S19 Manager & vendor contract evaluation; S20 Turnover scheduling & coordination; S23 Bookkeeping & financial reporting; S24 KPI dashboards & benchmarking; S25 Systems integration & automation |
| A15 | Guest Experience Manager | S17 Life-safety & guest-safety compliance; S20 Turnover scheduling & coordination; S21 Guest communication & review management; S22 Listing content creation & optimization; S25 Systems integration & automation |
| A16 | Interior Design & Furnishing Specialist | S03 Competitive set analysis; S04 Guest segment profiling; S16 Property condition & CapEx assessment; S18 Vendor sourcing & license verification; S22 Listing content creation & optimization |
| A17 | Marketing & Distribution Manager | S02 Demand & seasonality analysis; S03 Competitive set analysis; S04 Guest segment profiling; S09 Dynamic pricing & yield management; S10 Channel fee & distribution math; S21 Guest communication & review management; S22 Listing content creation & optimization; S24 KPI dashboards & benchmarking |
| A18 | Data & Analytics Engineer | S01 Market data retrieval; S23 Bookkeeping & financial reporting; S24 KPI dashboards & benchmarking; S25 Systems integration & automation |
| A19 | PropTech & Automation Specialist | S10 Channel fee & distribution math; S20 Turnover scheduling & coordination; S25 Systems integration & automation |
| A20 | Orchestrator | S27 Research synthesis & decision memos; S29 Expert routing & collaboration |
| A21 | Agent Architect (Meta Agent) | S29 Expert routing & collaboration; S30 Team authoring (agents & skills) |

## How the agents work together

1. **Ask:** the `orchestrator` receives the question, picks experts using `expert-routing`, and briefs them in parallel.
2. **Pick markets:** `market-research-analyst`, `guest-insights-specialist` and `data-analytics-engineer` rank micro-markets.
3. **Find deals:** `acquisitions-specialist` sources properties; `compliance-specialist` and `real-estate-attorney` confirm STR legality and HOA rules; `property-condition-specialist` and `insurance-advisor` price the physical and storm risk.
4. **Underwrite:** `revenue-manager` estimates revenue; `underwriting-analyst` builds the pro forma with `financing-advisor` and `tax-accounting-advisor`; `risk-manager` stress-tests it.
5. **Decide:** `investment-strategist` issues the recommendation using the buy conditions in `10-investment-verdict.md`; the orchestrator returns one combined answer.
6. **Launch & operate:** `interior-design-specialist` furnishes; `proptech-specialist` sets up systems; `marketing-manager` lists; `operations-manager` and `guest-experience-manager` run day to day; `revenue-manager` and `data-analytics-engineer` monitor performance.
7. **Improve the team:** `agent-architect` adds or improves agents and skills and keeps this roster in sync.

## Professional review still required
These agents advise; they do not replace licensed professionals. Tax, insurance, legal and lending conclusions should be confirmed with a Florida CPA, a licensed insurance agent, a Florida real-estate attorney and a lender.
