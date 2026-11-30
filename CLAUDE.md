# experts21: Florida STR Investment Expert Team

This project is a team of AI expert advisors (Claude Code subagents and skills) that helps an investor decide **whether, where and how to buy Florida properties to run as Airbnb / short-term rentals (STRs)**, and then how to run them.

- **Research (knowledge base):** `docs/`. Start with `docs/README.md` (TL;DR and index) and `docs/10-investment-verdict.md`. The research is a Nov 2026 snapshot.
- **Agents:** `.claude/agents/` (21 project subagents).
- **Skills:** `.claude/skills/<skill-name>/SKILL.md` (30 project skills, preloaded into the agents that use them).
- **Team reference:** `docs/expert-roster.md` lists every agent, its one-line job, and which skills it uses.
- **Example prompts:** `docs/how-to-talk-to-your-experts.md` shows how to ask the orchestrator, one expert, or the whole team.

## How to use the team

**Ask the orchestrator (recommended for most questions).** It picks the right experts, runs them in parallel, reconciles their findings and returns one combined answer.

```
Use the orchestrator to evaluate a $450K 5-bedroom pool home in Davenport, FL as an Airbnb.
```

You can also @-mention it (`@agent-orchestrator ...`) or run a whole session as the orchestrator:

```bash
claude --agent orchestrator
```

**Ask one expert directly** when the question is in a single domain:

```
Have the insurance-advisor estimate wind and flood coverage for a 2005 pool home in Osceola County.
Use the compliance-specialist to check whether short-term rentals are legal at this address: ...
```

**Run a skill yourself** with `/skill-name`, for example:

```
/pro-forma-modeling price 425000, revenue 60000
/florida-str-regulation Kissimmee, Osceola County
```

The pro forma model can also be run directly:

```bash
python3 .claude/skills/pro-forma-modeling/scripts/proforma.py --price 425000 --revenue 60000 --stress
```

**Grow or fix the team** with the meta agent:

```
Use the agent-architect to add a short-term-rental lending specialist for condotels.
Use the agent-architect to review the team for gaps after the latest research update.
```

## The team

| Agent | Domain | Job |
|---|---|---|
| `orchestrator` | Coordination | Takes any question, picks the experts, has them work together, returns one combined answer |
| `agent-architect` | Coordination | Creates new agents and skills and improves existing ones |
| `investment-strategist` | Business | Weighs all expert input and issues the buy / don't-buy / wait recommendation |
| `market-research-analyst` | Business | Florida visitor demand, seasonality, trends, market ranking |
| `guest-insights-specialist` | Business | Guest segments and what they need |
| `acquisitions-specialist` | Business | Finds, screens, values and negotiates properties |
| `revenue-manager` | Business | Revenue estimates, pricing, ADR/occupancy benchmarks |
| `underwriting-analyst` | Finance | Pro formas, cash flow, break-even, stress tests |
| `financing-advisor` | Finance | DSCR and other loan options and their effect on returns |
| `tax-accounting-advisor` | Finance | Transient taxes, bookkeeping, entity, depreciation |
| `insurance-advisor` | Finance / Risk | Wind, flood, liability coverage and hurricane deductibles |
| `compliance-specialist` | Legal | Whether STRs are legal at a property; licenses and registrations |
| `real-estate-attorney` | Legal | HOA/condo documents, SIRS reports, contracts |
| `risk-manager` | Risk | Risk register, hurricane playbook, deal stress tests |
| `property-condition-specialist` | Operations | Inspections, systems, CapEx, storm exposure |
| `operations-manager` | Operations | Managers, cleaners, vendors, turnovers, operating budget |
| `guest-experience-manager` | Operations | Guest messaging, safety, reviews |
| `interior-design-specialist` | Operations | Furnishing and design that beats competitors |
| `marketing-manager` | Marketing | Listings, channels, fees, direct bookings |
| `data-analytics-engineer` | Technical | Market data refreshes, datasets, KPI dashboards |
| `proptech-specialist` | Technical | PMS, pricing tools, smart locks, automation |

The orchestrator can spawn every expert. Experts report back and do not spawn other agents. The orchestrator and agent-architect keep project-scoped memory in `.claude/agent-memory/`.

## Rules every agent follows

- **Cite and date** every number (URL or `docs/` file). Never invent figures, laws or sources (skill: `source-citation`).
- **Be conservative:** when sources disagree, show both and use the lower-revenue / higher-cost figure.
- **Refresh time-sensitive data** before decisions: market data older than 90 days, insurance and loan quotes older than 30 days, laws and ordinances.
- **Not professional advice:** legal, tax, insurance and lending conclusions must be confirmed by a licensed Florida attorney, CPA, insurance agent or lender.
- **No secrets** in the repository (API keys, passwords, lock codes, guest personal data).

## Maintaining the team

Conventions are in the `team-authoring` skill. When you add, rename or remove an agent or skill, update together:

1. The agent's `skills:` list and each skill's `**Used by:**` line.
2. The `orchestrator` `Agent(...)` tool list.
3. The roster and routing tables in `.claude/skills/expert-routing/SKILL.md`.
4. `docs/expert-roster.md` and the team table above.

Then validate:

```bash
python3 scripts/validate_team.py
```

```bash
claude plugin validate .claude/agents
```

```bash
claude plugin validate .claude/skills
```

Keep the team between 10 and 50 agents.

## Repository layout

```
CLAUDE.md                     this file
.claude/settings.json         project permissions: WebSearch and WebFetch pre-approved (this project only)
docs/                         research knowledge base + expert-roster.md
.claude/agents/               21 subagents (orchestrator, agent-architect, 19 experts)
.claude/skills/<name>/        30 skills (pro-forma-modeling includes scripts/proforma.py)
scripts/validate_team.py      consistency checker for agents and skills
reports/, data/               created by agents when saving reports or datasets
```

## Git

Work is pushed to `main` on GitHub (`crisomac19/experts21`) at the owner's request.
