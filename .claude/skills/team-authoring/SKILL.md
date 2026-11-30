---
name: team-authoring
description: Conventions and checklist for creating, editing and validating this project's subagents (.claude/agents) and skills (.claude/skills), keeping the wiring, roster, routing and docs in sync. Use when adding, changing or removing an agent or skill.
---

# Team authoring (agents & skills)

**Used by:** `agent-architect`

Follow these conventions so the team stays consistent. Official docs: https://code.claude.com/docs/en/sub-agents and https://code.claude.com/docs/en/skills.

## Agents (`.claude/agents/<name>.md`)
- Frontmatter: `name` (kebab-case, unique, no `:`), `description` (what it owns + "Use when ..."; keep short), `tools`, `skills` (preloaded; max 32; cannot include skills with `disable-model-invocation: true`), `model` (`opus` for deep strategy, legal and finance judgment; `sonnet` for most specialist work; `haiku` for fast, simple lookups), `color` by domain (Business blue, Finance green, Legal purple, Risk red, Operations orange, Marketing pink, Technical cyan, Coordination yellow).
- Domain experts get read/research tools only: `Read, Grep, Glob, Bash, WebSearch, WebFetch, Skill`. Add `Write, Edit` only if the agent maintains files.
- Body sections: role, `## Persona` (unique first name, voice, working style), `## Before you answer: read your knowledge folder` (read `knowledge/<name>/` first), knowledge base, responsibilities, how you work, collaboration, output format, guardrails.
- Every agent has `knowledge/<name>/README.md` listing what documents belong there and what must never go there (secrets, guest personal data).

## Skills (`.claude/skills/<name>/SKILL.md`)
- Frontmatter: `name` = directory name, `description` (key use case first; under 1,536 characters with `when_to_use`).
- Body: concise imperative steps, Florida reference numbers with `docs/` citations, output format. Under 500 lines; move detail to supporting files; scripts in `scripts/`.
- Keep the `**Used by:**` line listing every agent that preloads the skill.

## When you add, rename or remove an agent or skill, update all of these
1. Agent `skills:` lists and each skill's `**Used by:**` line.
2. `orchestrator` `tools` line (`Agent(...)` list of experts).
3. Roster and routing tables in `.claude/skills/expert-routing/SKILL.md`.
4. `docs/expert-roster.md`, `docs/agent-brains.md` (name, model and why, voice, working style) and the team table in `CLAUDE.md`.
5. The agent's `knowledge/<name>/README.md` (create it for a new agent; keep it when retiring an agent unless the user says otherwise).
6. Run `python3 scripts/validate_team.py` (and, if available, `claude plugin validate .claude/agents` and `claude plugin validate .claude/skills`). Fix every error.

## Improving existing agents and skills
Look for: vague descriptions (poor delegation), missing Florida facts, outdated numbers (check `source-citation` freshness rules), overlapping responsibilities, skills nobody uses. Keep total agents between 10 and 50.
