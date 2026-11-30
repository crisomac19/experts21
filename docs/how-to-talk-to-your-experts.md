# How to Talk to Your Experts

There are three ways to ask a question, from most common to least:

1. **Ask the orchestrator** for anything that touches more than one area (the usual case).
2. **Ask one expert** when the question clearly belongs to a single area.
3. **Ask the whole team** for a full review of a big decision.

Open Claude Code in this project folder first (`claude`). The full list of experts is in [expert-roster.md](expert-roster.md).

---

## 1. Ask the orchestrator (several experts, one answer)

Start your message with "Use the orchestrator to ..." or type `@agent-orchestrator`. The orchestrator picks the experts, runs them at the same time, sorts out where they disagree and gives you one combined answer. It ends with an **Experts consulted** list showing who worked on what.

The more facts you include (price, address or area, bedrooms, budget, how you'd finance it), the better the answer.

### Example 1: Evaluate a specific property

```
Use the orchestrator to evaluate this property as an Airbnb: 5-bedroom, 4-bath pool home
in a vacation-rental resort in Davenport, FL, listed at $465,000, built in 2008, HOA $350/month.
I'd put 25% down with a DSCR loan. Is it legal to rent short-term, what would it earn,
would it cash-flow, what are the risks, and should I make an offer? If yes, at what price?
```

**Experts likely involved:** `acquisitions-specialist` (lead), `compliance-specialist`, `real-estate-attorney`, `property-condition-specialist`, `insurance-advisor`, `revenue-manager`, `underwriting-analyst`, `financing-advisor`, `risk-manager`. `investment-strategist` gives the final verdict.

### Example 2: Choose where to buy

```
Use the orchestrator to compare Kissimmee/Davenport, Destin, and Daytona Beach for my first
short-term rental. Budget: $150,000 cash to invest. Rank the three markets on demand,
expected revenue, purchase prices, insurance and hurricane risk, and local rules,
and tell me which one you'd pick and why.
```

**Experts likely involved:** `investment-strategist` (lead), `market-research-analyst`, `revenue-manager`, `underwriting-analyst`, `insurance-advisor`, `risk-manager`, `compliance-specialist`.

### Example 3: Plan the launch of a property you already bought

```
Use the orchestrator to build a 60-day launch plan for a 4-bedroom pool home I just closed on
near Disney (Kissimmee, Osceola County). I live out of state. Cover licenses and tax registration,
furnishing budget and themes, insurance, cleaners and a property manager vs. self-managing,
software, listing and pricing for the first 3 months. Put it in a week-by-week checklist.
```

**Experts likely involved:** `operations-manager` (lead), `compliance-specialist`, `tax-accounting-advisor`, `interior-design-specialist`, `insurance-advisor`, `proptech-specialist`, `marketing-manager`, `revenue-manager`, `guest-experience-manager`.

### Example 4: Fix a property that is underperforming

```
Use the orchestrator to diagnose my Airbnb: 4-bedroom pool home in ChampionsGate.
Last 12 months: 48% occupancy, $210 average nightly rate, $36,800 revenue, 4.6-star rating,
listed only on Airbnb, self-managed. Comparable homes nearby seem to do much better.
Why am I behind, what should I change first, and how much more could I earn?
Save the result as a report.
```

**Experts likely involved:** `revenue-manager` (lead), `marketing-manager`, `guest-experience-manager`, `interior-design-specialist`, `data-analytics-engineer`, `operations-manager`. Because you asked for a report, the orchestrator also saves it to `reports/<date>-<topic>.md`.

### Tips for orchestrator prompts
- Say what decision you need to make ("should I make an offer", "which market", "what to change first").
- Ask for a format if you want one: "a one-page memo", "a checklist", "a table".
- Add "save it as a report" to keep the answer in `reports/`.
- Follow up in the same conversation ("now stress-test that at 8% interest"); the orchestrator reuses what it found.

---

## 2. Ask one specific expert

Use this when the question sits squarely in one area. It's faster and cheaper than going through the orchestrator.

**Option A: name the expert in plain language**

```
Have the insurance-advisor estimate annual wind, flood and liability insurance for a
2008 pool home in Osceola County insured for $400,000, including my hurricane deductible.
```

```
Use the compliance-specialist to check whether short-term rentals under 30 days are allowed
in unincorporated Hillsborough County and what I need to register before January 2027.
```

**Option B: @-mention the expert** (type `@` and pick it, or type it out)

```
@agent-underwriting-analyst run a pro forma and stress test for a $425,000 purchase
with $60,000 expected revenue, 25% down at 7%.
```

**Option C: make one expert the whole session** (every message goes to that expert)

```bash
claude --agent revenue-manager
```

Agent names to use with any of these options:

| Area | Expert |
|---|---|
| Final buy / don't buy / wait call | `investment-strategist` |
| Tourism demand and market trends | `market-research-analyst` |
| Who the guests are and what they want | `guest-insights-specialist` |
| Finding, valuing and negotiating properties | `acquisitions-specialist` |
| Revenue and nightly pricing | `revenue-manager` |
| Cash flow, returns, stress tests | `underwriting-analyst` |
| Loans and financing | `financing-advisor` |
| Rental taxes, bookkeeping, LLC, depreciation | `tax-accounting-advisor` |
| Insurance and hurricane deductibles | `insurance-advisor` |
| Whether renting is legal; licenses | `compliance-specialist` |
| HOA and condo documents, contracts | `real-estate-attorney` |
| Risk review and hurricane plan | `risk-manager` |
| Inspections, repairs, big-ticket replacements | `property-condition-specialist` |
| Managers, cleaners, vendors, daily operations | `operations-manager` |
| Guest messages, safety, reviews | `guest-experience-manager` |
| Furnishing and design | `interior-design-specialist` |
| Listings, booking sites, direct bookings | `marketing-manager` |
| Market data refreshes and dashboards | `data-analytics-engineer` |
| Software, smart locks, automation | `proptech-specialist` |

You can also run a single skill (a checklist or calculator) without any agent, for example `/pro-forma-modeling price 425000, revenue 60000` or `/transient-tax-compliance Orange County`.

---

## 3. Ask the whole team

The orchestrator normally uses the **smallest** team that covers the question (up to 6 experts per round). To bring in **every** expert, say so explicitly:

```
Use the orchestrator and consult all 19 experts: I have $200,000 to invest and want to buy
my first Florida short-term rental within 6 months. Each expert should give me the top
3 things I must get right in their area, then combine everything into one plan with a
clear go / no-go recommendation, a budget, a timeline, and the biggest risks. Save it as a report.
```

Or run the whole session through the orchestrator so every question goes to the team:

```bash
claude --agent orchestrator
```

**Things to know about whole-team questions**
- They take longer and use more of your usage allowance than a focused question; use them for big decisions.
- You still get **one** combined answer, with an "Experts consulted" list.
- Where experts disagree, the answer says so and explains which view was used. When the numbers conflict, it uses the more cautious one.

---

## Good to know

- Answers cite their sources and dates. The built-in research is a **November 2026** snapshot; ask for "fresh data" when timing matters.
- Web search is pre-approved for this project, so experts can look up current numbers without asking.
- The experts give research and decision support, **not** legal, tax, insurance or lending advice. Confirm those parts with a licensed Florida professional.
- Missing an expert? Ask: `Use the agent-architect to add a <role> expert for <purpose>.`
