# Ask Rafael from Node.js (Claude Agent SDK)

`ask-rafael.mjs` asks **Rafael**, the team's Tourism & Market Research Analyst, a question from the command line and prints his answer.

It loads Rafael from this project rather than copying him into the script:

- **Definition:** `.claude/agents/market-research-analyst.md` (persona, instructions, model `sonnet`, preloaded skills). The script runs it as the main agent with the SDK's `agent` option, the same as `claude --agent market-research-analyst`.
- **Knowledge folder:** every text file in `knowledge/market-research-analyst/` (`.md`, `.txt`, `.csv`, `.json`) is read and sent with your question. Rafael can also open other files there (and the `docs/` research) with his Read tool.

Built with the Claude Agent SDK for TypeScript/JavaScript ([overview](https://code.claude.com/docs/en/agent-sdk/overview), [subagents](https://code.claude.com/docs/en/agent-sdk/subagents)), package `@anthropic-ai/claude-agent-sdk` pinned at `0.3.332`.

## Requirements

- Node.js 18 or newer (`node --version`)
- An Anthropic API key from https://platform.claude.com (API usage is billed to that account)
- A copy of this repository (the script needs the `.claude/`, `knowledge/` and `docs/` folders next to `sdk/`)

## 1. Install

From the repository root:

```bash
cd sdk
```

```bash
npm install
```

## 2. Set your API key

macOS / Linux (current terminal only):

```bash
export ANTHROPIC_API_KEY="sk-ant-your-key-here"
```

Windows PowerShell (current window only):

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-your-key-here"
```

Never commit your key to the repository or paste it into a knowledge folder.

## 3. Check that Rafael loads (no API key needed, no cost)

```bash
node ask-rafael.mjs --check
```

Expected ending: `OK: Rafael loads correctly.` It shows his model, tools, skills and knowledge files, and confirms the SDK found the agent in `.claude/agents/`.

## 4. Ask a question

```bash
node ask-rafael.mjs "Compare Destin and Kissimmee for a first short-term rental: demand, seasonality, competition and revenue benchmarks."
```

Rafael's answer prints to the terminal. Progress (each search or file he reads) and the final cost print above it. To save only the answer to a file:

```bash
node ask-rafael.mjs "Is Orlando STR demand growing or shrinking in 2026?" > answer.md
```

## Safety and cost limits

- **Tools:** Rafael may use only `Read`, `Grep`, `Glob`, `WebSearch` and `WebFetch` without asking. Every other tool is denied (`permissionMode: "dontAsk"`), so the script never edits files or runs shell commands.
- **Spend cap:** $2.00 per question by default. Change it with an environment variable, e.g. `export RAFAEL_MAX_BUDGET_USD=5`.
- **Turn cap:** 30 agent turns by default (`RAFAEL_MAX_TURNS`).

## Troubleshooting

| Message | Fix |
|---|---|
| `ANTHROPIC_API_KEY is not set` | Do step 2 in the same terminal window you run the script from. |
| `Agent file not found` / `Knowledge folder not found` | Run the script from inside `sdk/` in a full copy of the repository. |
| `Run ended without an answer: error_max_budget_usd` | Raise `RAFAEL_MAX_BUDGET_USD` or ask a narrower question. |
| `Run ended without an answer: error_max_turns` | Raise `RAFAEL_MAX_TURNS`. |

## Ask a different expert

Change `AGENT` at the top of `ask-rafael.mjs` to any agent name in `.claude/agents/` (for example `insurance-advisor`); the knowledge folder follows automatically.
