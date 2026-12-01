// Netlify Function: save an answer (and the web sources it found) as a document in an
// agent's knowledge folder, by committing it to the GitHub repository. Netlify then
// redeploys, and the next build includes the document in that agent's knowledge.
//
// GET  /api/save-knowledge  -> { saveEnabled, passwordRequired }
// POST /api/save-knowledge  { agent, question, content, sources, webSearch, kind }
//
// Opt-in. Needs these Netlify environment variables:
//   GITHUB_TOKEN   fine-grained token with "Contents: Read and write" on this repository only
//   GITHUB_REPO    owner/name, e.g. crisomac19/experts21
//   GITHUB_BRANCH  optional, default "main"
//   APP_PASSWORD   required for saving, so strangers cannot write to the repository

import { timingSafeEqual } from "node:crypto";
import { AGENTS } from "../lib/agents-data.mjs";
import { buildKnowledgeDoc, knowledgeFileName } from "../../src/knowledge-doc.js";

export const config = { path: "/api/save-knowledge" };

const MAX_CONTENT = 120_000;
const GITHUB_API = "https://api.github.com";

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

function enabled() {
  return Boolean(process.env.GITHUB_TOKEN && process.env.GITHUB_REPO && process.env.APP_PASSWORD);
}

function passwordOk(req) {
  const expected = process.env.APP_PASSWORD;
  if (!expected) return false;
  const given = Buffer.from(req.headers.get("x-app-password") || "");
  const want = Buffer.from(expected);
  return given.length === want.length && timingSafeEqual(given, want);
}

async function github(path, init = {}) {
  return fetch(`${GITHUB_API}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "experts21-web",
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
  });
}

export default async (req) => {
  if (req.method === "GET") {
    return json(200, { saveEnabled: enabled(), passwordRequired: Boolean(process.env.APP_PASSWORD) });
  }
  if (req.method !== "POST") return json(405, { error: "Use GET or POST" });
  if (!enabled()) {
    return json(501, { error: "Saving to the knowledge folder is not set up. Add GITHUB_TOKEN, GITHUB_REPO and APP_PASSWORD in Netlify (see web/README.md), or use Download .md." });
  }
  if (!passwordOk(req)) return json(401, { error: "Wrong or missing app password" });

  let body;
  try { body = await req.json(); } catch { return json(400, { error: "Body must be JSON" }); }
  const agent = AGENTS[body?.agent];
  if (!agent) return json(400, { error: `unknown agent '${body?.agent}'` });
  if (typeof body.content !== "string" || !body.content.trim()) return json(400, { error: "content is required" });
  if (body.content.length > MAX_CONTENT) return json(400, { error: "content too long" });
  const sources = (Array.isArray(body.sources) ? body.sources : [])
    .filter((s) => typeof s?.url === "string" && /^https?:\/\//.test(s.url))
    .slice(0, 40)
    .map((s) => ({ url: s.url, title: String(s.title || "").slice(0, 200), pageAge: s.pageAge ? String(s.pageAge).slice(0, 40) : undefined, cited: Boolean(s.cited) }));

  const doc = buildKnowledgeDoc({
    persona: agent.persona, agent: agent.name,
    question: String(body.question || "").slice(0, 4000),
    content: body.content, sources, webSearch: Boolean(body.webSearch),
    kind: ["answer", "report", "team-answer"].includes(body.kind) ? body.kind : "answer",
  });

  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || "main";
  const base = knowledgeFileName(body.question || body.content).replace(/\.md$/, "");

  // Find a free file name: base.md, base-2.md, ...
  let path = null;
  for (let n = 1; n <= 20; n++) {
    const candidate = `knowledge/${agent.name}/${base}${n === 1 ? "" : `-${n}`}.md`;
    const res = await github(`/repos/${repo}/contents/${encodeURIComponent(candidate).replace(/%2F/g, "/")}?ref=${encodeURIComponent(branch)}`);
    if (res.status === 404) { path = candidate; break; }
    if (!res.ok) return json(502, { error: `GitHub check failed (${res.status}). Check GITHUB_TOKEN permissions and GITHUB_REPO.` });
  }
  if (!path) return json(409, { error: "Too many notes with this name today." });

  const res = await github(`/repos/${repo}/contents/${encodeURIComponent(path).replace(/%2F/g, "/")}`, {
    method: "PUT",
    body: JSON.stringify({
      message: `Save research note for ${agent.persona} (${agent.name}) from web app\n\n${path}`,
      content: Buffer.from(doc, "utf8").toString("base64"),
      branch,
    }),
  });
  if (!res.ok) {
    let detail = "";
    try { detail = (await res.json()).message || ""; } catch { /* ignore */ }
    return json(502, { error: `GitHub save failed (${res.status}) ${detail}`.trim() });
  }
  const saved = await res.json();
  return json(200, {
    path,
    url: saved?.content?.html_url,
    message: `Saved to ${path}. Netlify redeploys automatically; ${agent.persona} will use it in about two minutes.`,
  });
};
