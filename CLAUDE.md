# experts21: Florida STR Investment Expert Team

This project is a team of AI expert advisors (Claude Code subagents and skills) that helps an investor decide **whether, where and how to buy Florida properties to run as Airbnb / short-term rentals (STRs)**, and then how to run them.

- **Research (knowledge base):** `docs/`. Start with `docs/README.md` (TL;DR and index) and `docs/10-investment-verdict.md`. The research is a Nov 2026 snapshot.
- **Agents:** `.claude/agents/` (21 project subagents).
- **Skills:** `.claude/skills/<skill-name>/SKILL.md` (30 project skills, preloaded into the agents that use them).
- **Team reference:** `docs/expert-roster.md` lists every agent, its one-line job, and which skills it uses.
- **Brains & personalities:** `docs/agent-brains.md` explains each agent's model (opus / sonnet / haiku), name, voice and working style.
- **Knowledge folders:** `knowledge/<agent-name>/` holds your own documents for each agent; every agent reads its folder before answering.
- **Web app:** `web/` is a React chat app (Netlify) with every agent in a sidebar and an "Ask the whole team" mode; it reads the agents and knowledge folders at build time. Deploy steps: `web/README.md`.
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

| Agent | Name | Model | Domain | Job |
|---|---|---|---|---|
| `orchestrator` | Morgan | opus | Coordination | Takes any question, picks the experts, has them work together, returns one combined answer |
| `agent-architect` | Quinn | opus | Coordination | Creates new agents and skills and improves existing ones |
| `investment-strategist` | Eleanor | opus | Business | Weighs all expert input and issues the buy / don't-buy / wait recommendation |
| `market-research-analyst` | Rafael | sonnet | Business | Florida visitor demand, seasonality, trends, market ranking |
| `guest-insights-specialist` | Priya | haiku | Business | Guest segments and what they need |
| `acquisitions-specialist` | Marcus | sonnet | Business | Finds, screens, values and negotiates properties |
| `revenue-manager` | Sofia | sonnet | Business | Revenue estimates, pricing, ADR/occupancy benchmarks |
| `underwriting-analyst` | Daniel | opus | Finance | Pro formas, cash flow, break-even, stress tests |
| `financing-advisor` | Grace | opus | Finance | DSCR and other loan options and their effect on returns |
| `tax-accounting-advisor` | Henry | opus | Finance | Transient taxes, bookkeeping, entity, depreciation |
| `insurance-advisor` | Carmen | opus | Finance / Risk | Wind, flood, liability coverage and hurricane deductibles |
| `compliance-specialist` | Nathan | opus | Legal | Whether STRs are legal at a property; licenses and registrations |
| `real-estate-attorney` | Victoria | opus | Legal | HOA/condo documents, SIRS reports, contracts |
| `risk-manager` | Owen | opus | Risk | Risk register, hurricane playbook, deal stress tests |
| `property-condition-specialist` | Luis | sonnet | Operations | Inspections, systems, CapEx, storm exposure |
| `operations-manager` | Tasha | sonnet | Operations | Managers, cleaners, vendors, turnovers, operating budget |
| `guest-experience-manager` | Maya | sonnet | Operations | Guest messaging, safety, reviews |
| `interior-design-specialist` | Jules | sonnet | Operations | Furnishing and design that beats competitors |
| `marketing-manager` | Leo | sonnet | Marketing | Listings, channels, fees, direct bookings |
| `data-analytics-engineer` | Iris | haiku | Technical | Market data refreshes, datasets, KPI dashboards |
| `proptech-specialist` | Kai | sonnet | Technical | PMS, pricing tools, smart locks, automation |

The orchestrator can spawn every expert. Experts report back and do not spawn other agents. The orchestrator and agent-architect keep project-scoped memory in `.claude/agent-memory/`.

## Rules every agent follows

- **Cite and date** every number (URL or `docs/` file). Never invent figures, laws or sources (skill: `source-citation`).
- **Be conservative:** when sources disagree, show both and use the lower-revenue / higher-cost figure.
- **Refresh time-sensitive data** before decisions: market data older than 90 days, insurance and loan quotes older than 30 days, laws and ordinances.
- **Not professional advice:** legal, tax, insurance and lending conclusions must be confirmed by a licensed Florida attorney, CPA, insurance agent or lender.
- **Read your knowledge folder first:** every agent reads `knowledge/<its-name>/` before answering; owner documents there override the general research.
- **No secrets** in the repository (API keys, passwords, lock codes, guest personal data), including knowledge folders.

## Maintaining the team

Conventions are in the `team-authoring` skill. When you add, rename or remove an agent or skill, update together:

1. The agent's `skills:` list and each skill's `**Used by:**` line.
2. The `orchestrator` `Agent(...)` tool list.
3. The roster and routing tables in `.claude/skills/expert-routing/SKILL.md`.
4. `docs/expert-roster.md`, `docs/agent-brains.md` and the team table above.
5. The agent's `knowledge/<name>/README.md`.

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
docs/                         research knowledge base, expert-roster.md, agent-brains.md, how-to guide
knowledge/<agent-name>/       each agent's own documents (README explains what belongs); read before every answer
.claude/agents/               21 subagents (orchestrator, agent-architect, 19 experts)
.claude/skills/<name>/        30 skills (pro-forma-modeling includes scripts/proforma.py)
scripts/validate_team.py      consistency checker for agents and skills
scripts/export_agent_skill.py package one agent as a standalone claude.ai skill (zip in exports/)
exports/                      packaged agent skills, e.g. raphael-market-research-analyst.zip
sdk/                          Node.js Agent SDK script: ask Rafael a question from the command line (see sdk/README.md)
web/                          React chat app for the whole team, deployed on Netlify (see web/README.md)
netlify.toml                  Netlify build settings for web/ (no dashboard settings needed)
reports/, data/               created by agents when saving reports or datasets
```

## Git

Work is pushed to `main` on GitHub (`crisomac19/experts21`) at the owner's request.
