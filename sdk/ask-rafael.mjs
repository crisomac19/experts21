#!/usr/bin/env node
// Ask Rafael (the market-research-analyst agent) a question with the Claude Agent SDK.
//
// Rafael is loaded from the project itself, not copied into this script:
//   - his definition (persona, instructions, model, tools, preloaded skills) comes from
//     .claude/agents/market-research-analyst.md, run as the main agent via the SDK's
//     `agent` option (the SDK equivalent of `claude --agent market-research-analyst`);
//   - his knowledge folder knowledge/market-research-analyst/ is read here and passed
//     with the question, and he can also read it himself with his Read/Glob tools.
//
// Usage:
//   node ask-rafael.mjs "Which is the stronger STR market right now, Destin or Kissimmee?"
//   node ask-rafael.mjs --check        # verify Rafael loads; makes no model call, needs no API key
//
// Docs: https://code.claude.com/docs/en/agent-sdk/overview
//       https://code.claude.com/docs/en/agent-sdk/subagents

import { query } from "@anthropic-ai/claude-agent-sdk";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const AGENT = "market-research-analyst";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const AGENT_FILE = join(ROOT, ".claude", "agents", `${AGENT}.md`);
const KNOWLEDGE_DIR = join(ROOT, "knowledge", AGENT);
const TEXT_EXTENSIONS = new Set([".md", ".txt", ".csv", ".json"]);
const MAX_KNOWLEDGE_CHARS = 200_000;

// Tools Rafael may use without asking. Everything else is denied (permissionMode "dontAsk"),
// so the script never edits files or runs shell commands on your machine.
const ALLOWED_TOOLS = ["Read", "Grep", "Glob", "WebSearch", "WebFetch"];
const MAX_BUDGET_USD = Number(process.env.RAFAEL_MAX_BUDGET_USD ?? "2");
const MAX_TURNS = Number(process.env.RAFAEL_MAX_TURNS ?? "30");

// --- Load Rafael's definition from .claude/agents --------------------------------------
function loadAgentFile() {
  if (!existsSync(AGENT_FILE)) throw new Error(`Agent file not found: ${AGENT_FILE}`);
  // Normalize Windows line endings (Git on Windows checks files out with \r\n).
  const text = readFileSync(AGENT_FILE, "utf8").replace(/\r\n/g, "\n");
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${AGENT_FILE} has no YAML frontmatter`);
  // Minimal frontmatter reader for this project's flat format (scalars and "- item" lists).
  const fm = {};
  let listKey = null;
  for (const line of m[1].split("\n")) {
    const item = line.match(/^- (.+)$/);
    if (item && listKey) { fm[listKey].push(item[1].trim()); continue; }
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const value = kv[2].trim().replace(/^'(.*)'$/, "$1").replace(/^"(.*)"$/, "$1");
    if (value === "") { fm[kv[1]] = []; listKey = kv[1]; } else { fm[kv[1]] = value; listKey = null; }
  }
  const persona = (m[2].match(/Your name is \*\*([^*]+)\*\*/) || [])[1];
  return { frontmatter: fm, body: m[2], persona };
}

// --- Load Rafael's knowledge folder ------------------------------------------------------
function loadKnowledge(dir = KNOWLEDGE_DIR) {
  if (!existsSync(dir)) throw new Error(`Knowledge folder not found: ${dir}`);
  const files = [];
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else files.push(p);
    }
  };
  walk(dir);
  let total = 0;
  return files.map((p) => {
    const rel = relative(ROOT, p);
    if (!TEXT_EXTENSIONS.has(extname(p).toLowerCase())) {
      return { path: rel, content: null, note: "not inlined (binary or unsupported type); Rafael can open it with Read" };
    }
    let content = readFileSync(p, "utf8").replace(/\r\n/g, "\n");
    if (total + content.length > MAX_KNOWLEDGE_CHARS) {
      return { path: rel, content: null, note: "not inlined (size limit reached); Rafael can open it with Read" };
    }
    total += content.length;
    return { path: rel, content };
  });
}

function knowledgeBlock(files) {
  const parts = files.map((f) =>
    f.content === null
      ? `### ${f.path}\n(${f.note})`
      : `### ${f.path}\n\`\`\`\n${f.content.trim()}\n\`\`\``);
  return `## Your knowledge folder (knowledge/${AGENT}/), loaded for you\n\n${parts.join("\n\n")}`;
}

// --- --check: confirm the SDK loads Rafael, with no model call -------------------------
async function check() {
  const { frontmatter, persona } = loadAgentFile();
  const files = loadKnowledge();
  console.log(`Agent file:      ${relative(ROOT, AGENT_FILE)}`);
  console.log(`  name:          ${frontmatter.name}`);
  console.log(`  persona:       ${persona}`);
  console.log(`  model:         ${frontmatter.model}`);
  console.log(`  tools:         ${frontmatter.tools}`);
  const missingSkills = (frontmatter.skills || []).filter(
    (s) => !existsSync(join(ROOT, ".claude", "skills", s, "SKILL.md")));
  console.log(`  skills:        ${(frontmatter.skills || []).join(", ")}`);
  console.log(`  skills found:  ${missingSkills.length === 0 ? "all" : "MISSING " + missingSkills.join(", ")}`);
  console.log(`Knowledge files: ${files.map((f) => f.path).join(", ")}`);

  // Start the SDK session in streaming-input mode without sending a prompt, then ask
  // Claude Code which agents it loaded from the project. Initialization makes no model call.
  let release;
  const idle = new Promise((r) => (release = r));
  async function* noPrompt() { await idle; }
  const q = query({
    prompt: noPrompt(),
    options: { cwd: ROOT, settingSources: ["project"], agent: AGENT, permissionMode: "dontAsk" },
  });
  try {
    const agents = await Promise.race([
      q.supportedAgents(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timed out waiting for the SDK to start")), 90_000)),
    ]);
    const found = agents.find((a) => a.name === AGENT);
    console.log(`SDK loaded:      ${agents.length} agents from the project and built-ins`);
    if (!found) throw new Error(`the SDK did not load '${AGENT}' from .claude/agents`);
    console.log(`  ${AGENT}: model=${found.model ?? "(default)"}`);
    console.log(`  description:   ${found.description}`);
    if (missingSkills.length) throw new Error(`missing skills: ${missingSkills.join(", ")}`);
    console.log(`\nOK: ${persona} loads correctly. Set ANTHROPIC_API_KEY and run: node ask-rafael.mjs "your question"`);
  } finally {
    release();
    q.close();
  }
}

// --- Ask a question ----------------------------------------------------------------------
async function ask(question) {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY is not set. See sdk/README.md (or run with --check to test loading without a key).");
    process.exit(2);
  }
  const { persona } = loadAgentFile();
  const files = loadKnowledge();
  const prompt = `${question}\n\n---\n${knowledgeBlock(files)}`;

  console.error(`Asking ${persona} (${AGENT})... budget cap $${MAX_BUDGET_USD.toFixed(2)}, max ${MAX_TURNS} turns\n`);
  let exitCode = 0;
  try {
    for await (const message of query({
      prompt,
      options: {
        cwd: ROOT,                    // project root, so .claude/agents, skills and docs/ resolve
        settingSources: ["project"],  // load project config: .claude/agents, skills, CLAUDE.md
        agent: AGENT,                 // run Rafael as the main agent (= claude --agent ...)
        allowedTools: ALLOWED_TOOLS,
        permissionMode: "dontAsk",    // deny any tool not in ALLOWED_TOOLS instead of prompting
        maxTurns: MAX_TURNS,
        maxBudgetUsd: MAX_BUDGET_USD,
      },
    })) {
      if (message.type === "assistant") {
        for (const block of message.message?.content ?? []) {
          if (block.type === "tool_use") {
            const detail = block.input?.query ?? block.input?.url ?? block.input?.file_path ?? block.input?.pattern ?? "";
            console.error(`  [${persona}] ${block.name} ${detail}`.trimEnd());
          }
        }
      } else if (message.type === "result") {
        if (message.subtype === "success") {
          console.log(`\n${message.result}`);
        } else {
          console.error(`\nRun ended without an answer: ${message.subtype}`);
          exitCode = 1;
        }
        console.error(`\n(cost: $${(message.total_cost_usd ?? 0).toFixed(4)}, turns: ${message.num_turns})`);
      }
    }
  } catch (err) {
    console.error(`Error: ${err.message ?? err}`);
    exitCode = 1;
  }
  process.exit(exitCode);
}

const args = process.argv.slice(2);
if (args[0] === "--check") {
  check().catch((err) => { console.error(`CHECK FAILED: ${err.message ?? err}`); process.exit(1); });
} else if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
  console.log('Usage: node ask-rafael.mjs "your question"\n       node ask-rafael.mjs --check');
  process.exit(args.length === 0 ? 2 : 0);
} else {
  ask(args.join(" "));
}
