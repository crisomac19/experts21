#!/usr/bin/env python3
"""Validate the expert team: subagents in .claude/agents and skills in .claude/skills.

Checks that frontmatter parses, names are valid and unique, every preloaded skill exists,
every skill is used by at least one agent, each skill's "Used by" line matches the agents
that preload it, the orchestrator can spawn every expert, the routing roster lists every
expert, each agent has a valid model (opus/sonnet/haiku), a unique persona name and a
knowledge/<name>/README.md it is told to read, docs/expert-roster.md, docs/agent-brains.md
and CLAUDE.md mention every agent, and the team size is 10-50.

Usage: python3 scripts/validate_team.py   (exit code 1 on errors)
"""
import pathlib
import re
import sys

import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
AGENTS_DIR = ROOT / ".claude" / "agents"
SKILLS_DIR = ROOT / ".claude" / "skills"
COORDINATORS = {"orchestrator", "agent-architect"}
NAME_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")
ALLOWED_MODELS = {"opus", "sonnet", "haiku"}
errors, warnings = [], []
personas = {}


def frontmatter(path):
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        errors.append(f"{path}: frontmatter must start on the first line")
        return {}, text
    end = text.find("\n---", 4)
    if end == -1:
        errors.append(f"{path}: unterminated frontmatter")
        return {}, text
    try:
        data = yaml.safe_load(text[4:end]) or {}
    except yaml.YAMLError as exc:
        errors.append(f"{path}: YAML error: {exc}")
        return {}, text
    return data, text[end + 4:]


# Skills
skills = {}
for f in sorted(SKILLS_DIR.glob("*/SKILL.md")):
    data, body = frontmatter(f)
    name = data.get("name", f.parent.name)
    if name != f.parent.name:
        errors.append(f"{f}: name '{name}' differs from folder '{f.parent.name}'")
    if not NAME_RE.match(name):
        errors.append(f"{f}: invalid skill name '{name}'")
    if not data.get("description"):
        errors.append(f"{f}: missing description")
    elif len(str(data["description"]) + str(data.get("when_to_use", ""))) > 1536:
        warnings.append(f"{f}: description + when_to_use over 1,536 characters (will be truncated)")
    if len(body.splitlines()) > 500:
        warnings.append(f"{f}: SKILL.md over 500 lines")
    m = re.search(r"\*\*Used by:\*\*(.*)", body)
    used_by = set(re.findall(r"`([a-z0-9-]+)`", m.group(1))) if m else None
    if used_by is None:
        errors.append(f"{f}: missing '**Used by:**' line")
    skills[name] = {"data": data, "used_by": used_by or set(), "path": f}

# Agents
agents = {}
for f in sorted(AGENTS_DIR.rglob("*.md")):
    data, body = frontmatter(f)
    name = data.get("name")
    if not name:
        errors.append(f"{f}: missing name")
        continue
    if not NAME_RE.match(name) or len(name) > 256:
        errors.append(f"{f}: invalid agent name '{name}'")
    if name in agents:
        errors.append(f"{f}: duplicate agent name '{name}'")
    if not data.get("description"):
        errors.append(f"{f}: missing description")
    if not body.strip():
        errors.append(f"{f}: empty system prompt")
    preload = data.get("skills") or []
    if len(preload) > 32:
        errors.append(f"{f}: more than 32 preloaded skills")
    for s in preload:
        if s not in skills:
            errors.append(f"{f}: preloads unknown skill '{s}'")
        elif skills[s]["data"].get("disable-model-invocation") in (True, "true"):
            errors.append(f"{f}: cannot preload '{s}' (disable-model-invocation: true)")
    if data.get("model") not in ALLOWED_MODELS:
        errors.append(f"{f}: model must be one of {sorted(ALLOWED_MODELS)} (got {data.get('model')!r})")
    persona = re.search(r"## Persona\nYour name is \*\*([^*]+)\*\*", body)
    if not persona:
        errors.append(f"{f}: missing '## Persona' section with 'Your name is **Name**'")
    elif persona.group(1) in personas:
        errors.append(f"{f}: persona name '{persona.group(1)}' already used by '{personas[persona.group(1)]}'")
    else:
        personas[persona.group(1)] = name
    if f"knowledge/{name}/" not in body:
        errors.append(f"{f}: system prompt does not tell the agent to read knowledge/{name}/")
    if not (ROOT / "knowledge" / name / "README.md").exists():
        errors.append(f"missing knowledge/{name}/README.md")
    agents[name] = {"data": data, "skills": set(preload), "path": f}

# Cross-checks
for s, info in skills.items():
    actual = {a for a, i in agents.items() if s in i["skills"]}
    if not actual:
        errors.append(f"skill '{s}' is not used by any agent")
    if info["used_by"] != actual:
        errors.append(f"skill '{s}': Used by line {sorted(info['used_by'])} != agents preloading it {sorted(actual)}")

experts = set(agents) - COORDINATORS
for c in COORDINATORS:
    if c not in agents:
        errors.append(f"missing coordinator agent '{c}'")

orch = agents.get("orchestrator")
if orch:
    tools = str(orch["data"].get("tools", ""))
    m = re.search(r"Agent\(([^)]*)\)", tools)
    spawnable = {x.strip() for x in m.group(1).split(",")} if m else set()
    if spawnable != experts:
        errors.append(f"orchestrator Agent(...) list mismatch: missing {sorted(experts - spawnable)}, extra {sorted(spawnable - experts)}")

routing = SKILLS_DIR / "expert-routing" / "SKILL.md"
if routing.exists():
    text = routing.read_text(encoding="utf-8")
    for e in sorted(experts):
        if f"`{e}`" not in text:
            errors.append(f"expert-routing roster does not list '{e}'")

kdir = ROOT / "knowledge"
if kdir.exists():
    for d in sorted(p for p in kdir.iterdir() if p.is_dir()):
        if d.name not in agents:
            warnings.append(f"knowledge/{d.name}/ has no matching agent")

for doc in (ROOT / "docs" / "expert-roster.md", ROOT / "docs" / "agent-brains.md", ROOT / "CLAUDE.md"):
    if doc.exists():
        text = doc.read_text(encoding="utf-8")
        for a in sorted(agents):
            if a not in text:
                errors.append(f"{doc.name} does not mention agent '{a}'")
    else:
        errors.append(f"missing {doc.relative_to(ROOT)}")

if not 10 <= len(agents) <= 50:
    errors.append(f"team size {len(agents)} is outside 10-50")

for w in warnings:
    print("WARN ", w)
for e in errors:
    print("ERROR", e)
print(f"\n{len(agents)} agents, {len(skills)} skills, {len(errors)} errors, {len(warnings)} warnings")
sys.exit(1 if errors else 0)
