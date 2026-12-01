#!/usr/bin/env node
// Build-time data step: reads the expert team from this repository and generates
//   netlify/lib/agents-data.mjs  - full data for the Netlify Function (system prompts,
//                                   skills, knowledge folders, research). Server-side only.
//   src/generated/agents.json    - public data for the browser (names, personas, models).
//                                   Contains no prompts or knowledge files.
//
// Sources (relative to the repo root):
//   .claude/agents/*.md            agent definitions (frontmatter + system prompt)
//   .claude/skills/<name>/SKILL.md skills each agent preloads
//   knowledge/<agent>/**           each agent's knowledge folder
//   docs/*.md                      research files each agent and its skills cite

import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const WEB = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = join(WEB, "..");
const read = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const TEXT_EXT = new Set([".md", ".txt", ".csv", ".json"]);
const MAX_KNOWLEDGE_CHARS = 150_000; // per agent

const DOMAIN_BY_COLOR = {
  yellow: "Coordination", blue: "Business", green: "Finance", purple: "Legal",
  red: "Risk", orange: "Operations", pink: "Marketing", cyan: "Technical",
};
const DOMAIN_ORDER = ["Coordination", "Business", "Finance", "Legal", "Risk", "Operations", "Marketing", "Technical"];

// Minimal reader for this project's flat YAML frontmatter (scalars and "- item" lists).
function parseFile(path) {
  const text = read(path);
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${relative(ROOT, path)}: missing frontmatter`);
  const fm = {};
  let listKey = null;
  for (const line of m[1].split("\n")) {
    const item = line.match(/^- (.+)$/);
    if (item && listKey) { fm[listKey].push(item[1].trim()); continue; }
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const value = kv[2].trim().replace(/^'(.*)'$/s, "$1").replace(/''/g, "'").replace(/^"(.*)"$/s, "$1");
    if (value === "") { fm[kv[1]] = []; listKey = kv[1]; } else { fm[kv[1]] = value; listKey = null; }
  }
  return { fm, body: m[2].trim() };
}

function section(body, heading) {
  const m = body.match(new RegExp(`^## ${heading}\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, "m"));
  return m ? m[1].trim() : "";
}

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...listFiles(p));
    else out.push(p);
  }
  return out;
}

const agentsDir = join(ROOT, ".claude", "agents");
const files = readdirSync(agentsDir).filter((f) => f.endsWith(".md"));
const agents = [];

for (const f of files) {
  const { fm, body } = parseFile(join(agentsDir, f));
  const name = fm.name;
  const title = (body.match(/\*\*([^*]+)\*\*/) || [])[1] || name;
  const job = (body.match(/\*\*Your job:\*\* (.+)/) || [])[1] || "";
  const persona = (body.match(/Your name is \*\*([^*]+)\*\*/) || [])[1] || title;
  const voice = (body.match(/\*\*Voice:\*\* (.+)/) || [])[1] || "";
  const style = (body.match(/\*\*Working style:\*\* (.+)/) || [])[1] || "";
  const skills = Array.isArray(fm.skills) ? fm.skills : [];

  // Preloaded skills (full content, as Claude Code injects them).
  const skillTexts = skills.map((s) => {
    const p = join(ROOT, ".claude", "skills", s, "SKILL.md");
    if (!existsSync(p)) throw new Error(`${name}: skill '${s}' not found`);
    const { body: sb } = parseFile(p);
    return { name: s, text: sb.replace(/^\*\*Used by:\*\*.*\n+/m, "") };
  });

  // Research files cited by the agent's knowledge base and its skills.
  const cited = new Set(
    [section(body, "Knowledge base"), ...skillTexts.map((s) => s.text)]
      .flatMap((t) => [...t.matchAll(/docs\/([\w-]+\.md)/g)].map((m) => m[1])),
  );
  const research = [...cited].sort()
    .filter((d) => existsSync(join(ROOT, "docs", d)))
    .map((d) => ({ path: `docs/${d}`, text: read(join(ROOT, "docs", d)) }));

  // Knowledge folder (owner documents).
  let total = 0;
  const knowledge = listFiles(join(ROOT, "knowledge", name)).map((p) => {
    const rel = relative(ROOT, p).split("\\").join("/");
    if (!TEXT_EXT.has(extname(p).toLowerCase())) return { path: rel, text: null, note: "binary file; not available in the web app" };
    const text = read(p);
    if (total + text.length > MAX_KNOWLEDGE_CHARS) return { path: rel, text: null, note: "skipped: knowledge size limit reached" };
    total += text.length;
    return { path: rel, text };
  });

  const webNote = `## Running in the web app
You are answering in the team's web chat app, not in Claude Code.
- You cannot read files, run commands or spawn other agents here. Your knowledge folder, the research files you rely on, and your skills are included below in full: wherever your instructions say to read a file, use the copy below.
- Each question tells you today's date and whether web search is on. When it is on, refresh the time-sensitive figures your answer depends on before answering (follow the instructions in the question); when it is off, say your figures are from the Nov 2026 snapshot.
- Knowledge files named like \`YYYY-MM-DD-*.md\` that say "Saved from the expert-team web app" are earlier research notes saved by the owner: use them as dated sources, and prefer a newer live search for anything time-sensitive.
- Write in Markdown. Keep the report format from your instructions unless the user asks for something else.`;

  const systemPrompt = [
    body,
    webNote,
    `## Your skills (preloaded)\n\n${skillTexts.map((s) => `### Skill: ${s.name}\n\n${s.text}`).join("\n\n")}`,
    `## Your knowledge folder (knowledge/${name}/)\n\n${knowledge.map((k) => k.text === null ? `### ${k.path}\n(${k.note})` : `### ${k.path}\n\n${k.text}`).join("\n\n") || "(empty)"}`,
    `## Research you rely on (Nov 2026 snapshot)\n\n${research.map((r) => `### ${r.path}\n\n${r.text}`).join("\n\n")}`,
  ].join("\n\n---\n\n");

  agents.push({
    name, persona, title, job, voice, style,
    model: fm.model, color: fm.color, domain: DOMAIN_BY_COLOR[fm.color] || "Other",
    description: fm.description, skills,
    knowledgeFiles: knowledge.map((k) => k.path),
    researchFiles: research.map((r) => r.path),
    systemPrompt,
  });
}

agents.sort((a, b) =>
  DOMAIN_ORDER.indexOf(a.domain) - DOMAIN_ORDER.indexOf(b.domain) || a.persona.localeCompare(b.persona));

const experts = agents.filter((a) => !["orchestrator", "agent-architect"].includes(a.name)).map((a) => a.name);
if (!agents.find((a) => a.name === "orchestrator")) throw new Error("orchestrator agent not found");

// Server-side module (imported by the Netlify Function; bundled by esbuild).
mkdirSync(join(WEB, "netlify", "lib"), { recursive: true });
writeFileSync(join(WEB, "netlify", "lib", "agents-data.mjs"),
  `// GENERATED by scripts/build-data.mjs at build time. Do not edit.\n` +
  `export const AGENTS = ${JSON.stringify(Object.fromEntries(agents.map((a) => [a.name, a])))};\n` +
  `export const EXPERTS = ${JSON.stringify(experts)};\n`);

// Public data for the browser: no prompts, no knowledge file contents.
mkdirSync(join(WEB, "src", "generated"), { recursive: true });
writeFileSync(join(WEB, "src", "generated", "agents.json"), JSON.stringify({
  generatedAt: new Date().toISOString(),
  experts,
  agents: agents.map(({ systemPrompt, ...pub }) => pub),
}, null, 2));

const sizes = agents.map((a) => `${a.persona} ${Math.round(a.systemPrompt.length / 1000)}k`).join(", ");
console.log(`build-data: ${agents.length} agents (${experts.length} experts). Prompt sizes: ${sizes}`);
