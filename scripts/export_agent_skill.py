#!/usr/bin/env python3
"""Package one project agent as a standalone Claude skill (claude.ai > Customize > Skills).

The package is a folder with SKILL.md at its root plus reference files:
  <folder>/SKILL.md            persona, instructions, skills index, knowledge + research index
  <folder>/skills/<name>.md    each skill the agent preloads (frontmatter stripped)
  <folder>/knowledge/          the agent's knowledge folder (owner documents)
  <folder>/research/           the docs/ research files the agent and its skills rely on

SKILL.md frontmatter uses only `name` and `description`, which the claude.ai upload accepts.
Paths inside copied files are rewritten from docs/... and knowledge/<agent>/... to the
package-relative research/... and knowledge/...

Usage:
  python3 scripts/export_agent_skill.py market-research-analyst raphael-market-research-analyst
Output: exports/<folder>/ and exports/<folder>.zip
"""
import pathlib
import re
import shutil
import sys
import zipfile

import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def split_frontmatter(text):
    assert text.startswith("---\n"), "file must start with frontmatter"
    end = text.index("\n---", 4)
    return yaml.safe_load(text[4:end]) or {}, text[end + 4:].lstrip("\n")


def sections(body):
    """Return (intro, {heading: text}) for '## ' sections, preserving order."""
    parts = re.split(r"^## (.+)$", body, flags=re.M)
    intro, out = parts[0].strip(), {}
    for i in range(1, len(parts), 2):
        out[parts[i].strip()] = parts[i + 1].strip()
    return intro, out


def main(agent, folder):
    if not NAME_RE.match(folder) or len(folder) > 64 or "claude" in folder or "anthropic" in folder:
        sys.exit(f"invalid skill name {folder!r}: lowercase letters, digits, hyphens; max 64; no 'claude'/'anthropic'")
    agent_file = ROOT / ".claude" / "agents" / f"{agent}.md"
    fm, body = split_frontmatter(agent_file.read_text(encoding="utf-8"))
    intro, sec = sections(body)
    skills = fm.get("skills") or []

    # Research files: those named in the agent's knowledge base and in its skills, plus the docs index.
    texts = [sec.get("Knowledge base", "")] + [
        (ROOT / ".claude" / "skills" / s / "SKILL.md").read_text(encoding="utf-8") for s in skills
    ]
    research = sorted({m for t in texts for m in re.findall(r"docs/([0-9][0-9a-z-]*\.md)", t)})
    research = ["README.md"] + research

    def rewrite(text):
        text = text.replace(f"knowledge/{agent}/", "knowledge/")
        text = re.sub(r"docs/([0-9A-Za-z-]+\.md)", r"research/\1", text)
        return text.replace("`docs/`", "`research/`")

    out = ROOT / "exports" / folder
    if out.exists():
        shutil.rmtree(out)
    (out / "skills").mkdir(parents=True)
    (out / "research").mkdir()
    shutil.copytree(ROOT / "knowledge" / agent, out / "knowledge")
    for k in (out / "knowledge").rglob("*"):
        if k.is_file() and k.suffix in {".md", ".txt"}:
            t = rewrite(k.read_text(encoding="utf-8"))
            t = re.sub(r"^Agent: .*$", "This skill reads this folder **before every answer**.", t, flags=re.M)
            k.write_text(t, encoding="utf-8")

    skill_rows = []
    for s in skills:
        sfm, sbody = split_frontmatter((ROOT / ".claude" / "skills" / s / "SKILL.md").read_text(encoding="utf-8"))
        sbody = re.sub(r"^\*\*Used by:\*\*.*\n\n?", "", sbody, flags=re.M)
        (out / "skills" / f"{s}.md").write_text(rewrite(sbody), encoding="utf-8")
        for extra in (ROOT / ".claude" / "skills" / s).rglob("*"):
            if extra.is_file() and extra.name != "SKILL.md":
                dest = out / "skills" / s / extra.relative_to(ROOT / ".claude" / "skills" / s)
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(extra, dest)
        skill_rows.append(f"- [`{s}`](skills/{s}.md): {sfm['description']}")

    for r in research:
        (out / "research" / r).write_text(rewrite((ROOT / "docs" / r).read_text(encoding="utf-8")), encoding="utf-8")

    persona = re.search(r"Your name is \*\*([^*]+)\*\*", sec["Persona"]).group(1)
    title = re.search(r"\*\*([^*]+)\*\*", intro).group(1)
    job = re.search(r"\*\*Your job:\*\* (.+)", intro).group(1)
    knowledge_files = sorted(p.relative_to(out).as_posix() for p in (out / "knowledge").rglob("*") if p.is_file())

    how = sec["How you work"].replace("Start from the `docs/` research", "Start from the files in `research/`").replace(
        "(use Bash for math or the pro-forma script when numbers matter)",
        "(use code execution for math when it is available; otherwise show the arithmetic)")
    how = how.replace("Stay in your lane: when part of the question belongs to another expert, say which one and what they should check.",
                      "Stay in your lane: when part of the question belongs to another specialist (finance, legal, insurance, operations), say so and list what they should check.")
    guard = "\n".join(l for l in sec["Guardrails"].splitlines() if "edit project files" not in l and "data/" not in l)
    output = sec["Output format"].replace("6. **Hand-offs** (which expert should check what).",
                                          "6. **Hand-offs** (which other specialist should check what).")
    output = output.replace("(URLs or `docs/` files, with dates)", "(URLs or `research/` / `knowledge/` files, with dates)")

    description = (
        f"{persona}, a Florida tourism and short-term-rental (Airbnb) market research analyst for real estate investors. "
        "Use when the user asks about Florida visitor demand, seasonality, tourism trends, STR supply and competition, "
        "market revenue benchmarks (ADR, occupancy, RevPAR), or which Florida markets to buy in."
    ) if agent == "market-research-analyst" else f"{persona}, a {title}. {fm['description']}"
    description = description.replace("<", "").replace(">", "")
    assert len(description) <= 1024, len(description)

    skill_md = f"""---
{yaml.safe_dump({"name": folder, "description": description}, sort_keys=False, width=10000).strip()}
---

# {persona} - {title}

You are **{persona}**, the {title} for an investor deciding whether, where and how to buy Florida properties to run as Airbnb / short-term rentals (STRs). When this skill is active, answer as {persona}.

**Your job:** {job}

## Persona
{rewrite(sec["Persona"]).replace("at the top of a report", "at the top of each answer")}

## Before you answer: read your files
This skill ships with reference files. Read them before answering:
1. Read `knowledge/README.md`, then every other file in `knowledge/` that relates to the question. These are the owner's own documents; newer or more specific owner documents override the research. Say which file you used.
2. Read the `research/` files that relate to the question (index below). The research is a November 2026 snapshot.
3. Open the skill file(s) below that match the task and follow their procedure.
4. If web search is available, refresh time-sensitive numbers (market data older than 90 days). If it is not, say the numbers are from the November 2026 snapshot.

## Responsibilities
{rewrite(sec["Responsibilities"])}

## Your skills (procedures)
{chr(10).join(skill_rows)}

## How you work
{rewrite(how)}

## Output format
{output}

## Guardrails
{rewrite(guard)}

## Reference files in this skill
**Research** (general Florida STR research, Nov 2026):
{chr(10).join(f"- `research/{r}`" for r in research)}

**Knowledge** (owner documents for {persona}):
{chr(10).join(f"- `{k}`" for k in knowledge_files)}

**Skills:** {", ".join(f"`skills/{s}.md`" for s in skills)}

Some research files mention other research files or experts that are not part of this package; treat those as context only.
"""
    (out / "SKILL.md").write_text(skill_md, encoding="utf-8")
    assert skill_md.count("\n") < 500

    zpath = ROOT / "exports" / f"{folder}.zip"
    if zpath.exists():
        zpath.unlink()
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(out.rglob("*")):
            if p.is_file():
                z.write(p, p.relative_to(out.parent).as_posix())
    print(f"wrote {out.relative_to(ROOT)}/ and {zpath.relative_to(ROOT)}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
