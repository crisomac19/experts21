// Netlify Function: the only place the Claude API is called. The API key comes from the
// ANTHROPIC_API_KEY environment variable set in Netlify and never reaches the browser.
//
// POST /api/chat  (always answers with a Server-Sent Events stream)
//   { mode: "expert",     agent, messages: [{role, content}], webSearch, team }
//   { mode: "plan",       question, context }                 -> orchestrator picks experts
//   { mode: "synthesize", question, context, reports: [{agent, text}] } -> combined answer
//
// Streaming Netlify Functions may run up to 60 s, so each call is one model response and
// the "whole team" flow is driven by the browser: plan -> experts in parallel -> synthesize.

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { timingSafeEqual } from "node:crypto";
import { AGENTS, EXPERTS } from "../lib/agents-data.mjs";

export const config = { path: "/api/chat" };

// Each agent's `model:` alias -> current Claude model ID.
const MODEL_IDS = { opus: "claude-opus-5-5", sonnet: "claude-sonnet-5-5", haiku: "claude-haiku-5-5" };
// Models that get server-side refusal fallbacks (beta).
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-sonnet-5-5"]);
const EFFORT = { expert: { opus: "medium", sonnet: "medium", haiku: "low" }, team: { opus: "low", sonnet: "low", haiku: "low" } };
const TIME_LIMIT_MS = 52_000;     // stop cleanly before Netlify's 60 s streaming limit
const PAUSE_RESUME_BEFORE_MS = 35_000;
const MAX_MESSAGES = 30;
const MAX_CHARS = 60_000;

const PLAN_INSTRUCTIONS = `## Your task in the web app: plan
You are planning in the team's web chat app. Read the user's question and choose the smallest set of experts (1 to 6) that fully covers it, using the routing table in your expert-routing skill. For each expert, write the narrow sub-question it should answer, including the facts it needs (it will not see the user's message).
Set needsVerdict to true for any buy / don't-buy / wait, offer, or which-market decision. In that case do NOT list investment-strategist among the experts: Eleanor (investment-strategist) runs afterwards and weighs all the experts' reports into a verdict. Respond only with the JSON plan.`;

const today = () => new Date().toISOString().slice(0, 10);

// Added to the last user message (not the cached system prompt) so experts know the date
// and whether to refresh figures live.
function freshnessNote(webSearch) {
  return webSearch
    ? `[Today's date: ${today()}. Web search is ON. Before answering, use web search to refresh the time-sensitive figures this answer depends on (interest rates, insurance premiums, home prices, market metrics such as ADR/occupancy/revenue, taxes and fees, laws and ordinances). Label each figure "live (source, date)" or "Nov 2026 snapshot". If a search finds nothing usable, say so and use the snapshot.]`
    : `[Today's date: ${today()}. Web search is OFF. Use your knowledge folder and the Nov 2026 research snapshot, and label figures "Nov 2026 snapshot".]`;
}

// Web pages the model actually found (search results and cited pages), de-duplicated by URL.
function extractSources(blocks) {
  const byUrl = new Map();
  const add = (url, title, extra = {}) => {
    if (!url || typeof url !== "string") return;
    const prev = byUrl.get(url) || { url, title: title || url, cited: false };
    byUrl.set(url, { ...prev, ...extra, title: prev.title === url && title ? title : prev.title });
  };
  for (const b of blocks) {
    if (b.type === "web_search_tool_result" && Array.isArray(b.content)) {
      for (const r of b.content) if (r.type === "web_search_result") add(r.url, r.title, r.page_age ? { pageAge: r.page_age } : {});
    }
    if (b.type === "text" && Array.isArray(b.citations)) {
      for (const c of b.citations) if (c.url) add(c.url, c.title, { cited: true });
    }
  }
  return [...byUrl.values()].sort((a, b) => Number(b.cited) - Number(a.cited)).slice(0, 25);
}

const SYNTH_INSTRUCTIONS = `## Your task in the web app: combine
You are in the team's web chat app. The experts you chose have answered. Combine their reports into one answer for the user, following your Synthesize and Deliver steps: lead with the answer, keep numbers consistent, show where experts disagreed and how you resolved it, prefer conservative figures, and cite sources. If the reports include a verdict from Eleanor (investment-strategist), make it the team's recommendation, unless the other reports clearly contradict it (then say so). Keep the experts' "live (source, date)" and "Nov 2026 snapshot" labels so the user can see which figures were refreshed. End with an "Experts consulted" list using persona names, e.g. "Daniel (underwriting-analyst)". You cannot spawn agents or read files here. Write in Markdown.`;

const Plan = z.object({
  reasoning: z.string().describe("One or two sentences on why these experts"),
  needsVerdict: z.boolean().describe("True for buy / don't-buy / wait, offer or which-market decisions"),
  experts: z.array(z.object({
    agent: z.enum(EXPERTS),
    question: z.string().describe("Self-contained sub-question for this expert"),
  })).min(1).max(6),
});

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

function passwordOk(req) {
  const expected = process.env.APP_PASSWORD;
  if (!expected) return true;
  const given = Buffer.from(req.headers.get("x-app-password") || "");
  const want = Buffer.from(expected);
  return given.length === want.length && timingSafeEqual(given, want);
}

function webSearchTool(model, maxUses) {
  // Dynamic-filtering web search on Opus/Sonnet 5.5; the basic variant elsewhere.
  return model === "claude-haiku-5-5"
    ? { type: "web_search_20250305", name: "web_search", max_uses: maxUses }
    : { type: "web_search_20260209", name: "web_search", max_uses: maxUses };
}

function cleanMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) throw new Error("messages must be a non-empty array");
  const out = messages.slice(-MAX_MESSAGES).map((m) => {
    if (!["user", "assistant"].includes(m?.role) || typeof m?.content !== "string" || !m.content.trim()) {
      throw new Error("each message needs role user|assistant and text content");
    }
    return { role: m.role, content: m.content };
  });
  while (out.length && out[0].role !== "user") out.shift();
  if (!out.length || out[out.length - 1].role !== "user") throw new Error("the last message must be from the user");
  if (out.reduce((n, m) => n + m.content.length, 0) > MAX_CHARS) throw new Error("conversation too long; start a new chat");
  return out;
}

const cachedSystem = (text) => [{ type: "text", text, cache_control: { type: "ephemeral" } }];

// Stream one model response as SSE "text" events. Resumes a paused server-tool turn while
// there is time left. Returns the final message; every round's content blocks are
// collected into `blocks` (for sources).
async function streamModel(client, send, signal, started, { model, system, messages, maxTokens, effort, tools, blocks = [] }) {
  let conversation = messages;
  for (let round = 0; round < 3; round++) {
    const params = {
      model, max_tokens: maxTokens, system: cachedSystem(system), messages: conversation,
      output_config: { effort }, ...(tools?.length ? { tools } : {}),
    };
    const stream = FALLBACK_MODELS.has(model)
      ? client.beta.messages.stream({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }, { signal })
      : client.messages.stream(params, { signal });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        send({ type: "text", text: event.delta.text });
      } else if (event.type === "content_block_start" && event.content_block.type === "server_tool_use") {
        send({ type: "status", text: "Searching the web…" });
      } else if (event.type === "content_block_start" && event.content_block.type === "fallback") {
        send({ type: "status", text: "Switched to a fallback model for this answer." });
      }
    }
    const final = await stream.finalMessage();
    blocks.push(...final.content);
    if (final.stop_reason === "pause_turn" && Date.now() - started < PAUSE_RESUME_BEFORE_MS) {
      conversation = [...conversation, { role: "assistant", content: final.content }];
      continue;
    }
    return final;
  }
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Use POST" });
  if (!passwordOk(req)) return json(401, { error: "Wrong or missing app password" });
  if (!process.env.ANTHROPIC_API_KEY) {
    return json(500, { error: "ANTHROPIC_API_KEY is not set. Add it in Netlify: Site configuration > Environment variables, then redeploy." });
  }

  let body;
  try { body = await req.json(); } catch { return json(400, { error: "Body must be JSON" }); }
  const mode = body?.mode;
  if (!["expert", "plan", "synthesize"].includes(mode)) return json(400, { error: "mode must be expert, plan or synthesize" });

  // Validate before opening the stream so bad requests get a plain 400.
  let messages;
  try {
    if (mode === "expert") {
      if (!AGENTS[body.agent] || body.agent === "agent-architect" && body.team) throw new Error(`unknown agent '${body.agent}'`);
      messages = cleanMessages(body.messages);
    } else {
      if (typeof body.question !== "string" || !body.question.trim()) throw new Error("question is required");
      if (body.question.length + String(body.context || "").length > MAX_CHARS) throw new Error("question too long");
      if (mode === "synthesize" && (!Array.isArray(body.reports) || body.reports.length === 0)) throw new Error("reports are required");
    }
  } catch (err) {
    return json(400, { error: err.message });
  }

  const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  const encoder = new TextEncoder();
  const controller = new AbortController();
  const started = Date.now();

  const stream = new ReadableStream({
    async start(out) {
      let closed = false;
      const send = (obj) => { if (!closed) out.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`)); };
      const ping = setInterval(() => { if (!closed) out.enqueue(encoder.encode(": ping\n\n")); }, 10_000);
      const timer = setTimeout(() => controller.abort(), TIME_LIMIT_MS);

      try {
        const orchestrator = AGENTS.orchestrator;

        if (mode === "plan") {
          send({ type: "status", text: "Morgan is choosing the experts…" });
          const context = body.context ? `\n\nEarlier in this conversation:\n${body.context}` : "";
          const resp = await client.messages.parse({
            model: MODEL_IDS[orchestrator.model] || MODEL_IDS.opus,
            max_tokens: 8000,
            system: cachedSystem(`${orchestrator.systemPrompt}\n\n---\n\n${PLAN_INSTRUCTIONS}`),
            messages: [{ role: "user", content: `[Today's date: ${today()}]\n\n${body.question}${context}` }],
            output_config: { effort: "low", format: zodOutputFormat(Plan) },
          }, { signal: controller.signal });
          if (resp.stop_reason === "refusal" || !resp.parsed_output) throw new Error("The orchestrator could not produce a plan for this question.");
          const plan = resp.parsed_output;
          plan.experts = plan.experts.filter((e, i, all) => all.findIndex((x) => x.agent === e.agent) === i);
          // The strategist gives the verdict after the experts, so drop her from the parallel round.
          const withoutStrategist = plan.experts.filter((e) => e.agent !== "investment-strategist");
          if (plan.needsVerdict && withoutStrategist.length) plan.experts = withoutStrategist;
          else if (plan.experts.some((e) => e.agent === "investment-strategist")) plan.needsVerdict = false;
          send({ type: "plan", plan });
          send({ type: "done", usage: resp.usage });

        } else if (mode === "expert") {
          const agent = AGENTS[body.agent];
          const model = MODEL_IDS[agent.model] || MODEL_IDS.sonnet;
          const team = Boolean(body.team);
          const webSearch = Boolean(body.webSearch);
          const last = messages[messages.length - 1];
          const withNote = [...messages.slice(0, -1), { role: "user", content: `${freshnessNote(webSearch)}\n\n${last.content}` }];
          const blocks = [];
          const final = await streamModel(client, send, controller.signal, started, {
            model,
            system: agent.systemPrompt,
            messages: withNote,
            maxTokens: team ? 6000 : 12000,
            effort: EFFORT[team ? "team" : "expert"][agent.model] || "medium",
            tools: webSearch ? [webSearchTool(model, team ? 3 : 5)] : [],
            blocks,
          });
          const sources = extractSources(blocks);
          const searches = blocks.filter((b) => b.type === "server_tool_use").length;
          send({ type: "sources", sources, searches, webSearch });
          if (final?.stop_reason === "refusal") send({ type: "status", text: "The model declined to answer this request." });
          if (final?.stop_reason === "max_tokens") send({ type: "status", text: "The answer hit its length limit." });
          send({ type: "done", stopReason: final?.stop_reason, usage: final?.usage });

        } else {
          const reports = body.reports.slice(0, 8).map((r) => {
            const a = AGENTS[r.agent];
            const label = a ? `${a.persona} (${a.name}), ${a.title}` : String(r.agent);
            return `### Report from ${label}\n\n${String(r.text || "(no answer)").slice(0, 20_000)}`;
          }).join("\n\n");
          const context = body.context ? `\n\nEarlier in this conversation:\n${body.context}` : "";
          const final = await streamModel(client, send, controller.signal, started, {
            model: MODEL_IDS[orchestrator.model] || MODEL_IDS.opus,
            system: `${orchestrator.systemPrompt}\n\n---\n\n${SYNTH_INSTRUCTIONS}`,
            messages: [{ role: "user", content: `[Today's date: ${today()}. Web search was ${body.webSearch ? "ON" : "OFF"} for the experts.]\n\nUser's question: ${body.question}${context}\n\n## Expert reports\n\n${reports}` }],
            maxTokens: 12000,
            effort: "medium",
            tools: [],
          });
          send({ type: "done", stopReason: final?.stop_reason, usage: final?.usage });
        }
      } catch (err) {
        if (controller.signal.aborted) {
          send({ type: "timeout", text: "Stopped at the 60-second hosting limit; the answer above may be incomplete. Try a narrower question or turn off web search." });
        } else if (err instanceof Anthropic.AuthenticationError) {
          send({ type: "error", message: "The Anthropic API key was rejected. Check ANTHROPIC_API_KEY in Netlify." });
        } else if (err instanceof Anthropic.RateLimitError) {
          send({ type: "error", message: "Rate limited by the Anthropic API. Wait a minute and try again." });
        } else if (err instanceof Anthropic.APIError) {
          send({ type: "error", message: `Anthropic API error ${err.status ?? ""}: ${err.message}` });
        } else {
          send({ type: "error", message: err?.message || "Unexpected error" });
        }
      } finally {
        clearTimeout(timer);
        clearInterval(ping);
        closed = true;
        out.close();
      }
    },
    cancel() { controller.abort(); },
  });

  return new Response(stream, {
    headers: { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", "x-accel-buffering": "no" },
  });
};
