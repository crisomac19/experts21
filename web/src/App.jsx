import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import data from "./generated/agents.json";
import { streamChat, PasswordError, getSaveConfig, saveKnowledge } from "./api.js";
import { buildKnowledgeDoc, knowledgeFileName } from "./knowledge-doc.js";

const TEAM = "team";
const AGENTS = Object.fromEntries(data.agents.map((a) => [a.name, a]));
const ORCHESTRATOR = AGENTS.orchestrator;
const DOMAIN_ORDER = ["Coordination", "Business", "Finance", "Legal", "Risk", "Operations", "Marketing", "Technical"];
const STORAGE_KEY = "experts21-chats-v1";
const PASSWORD_KEY = "experts21-password";

// Per-browser conveniences only; the app works without storage.
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } };

const SUGGESTIONS = {
  [TEAM]: [
    "Compare Kissimmee/Davenport, Destin and Daytona Beach for my first short-term rental with $150,000 cash.",
    "Evaluate a 5-bedroom pool home in a Davenport vacation resort listed at $465,000, 25% down with a DSCR loan.",
  ],
  default: ["What should I know from your area before buying my first Florida short-term rental?"],
};

function ModelBadge({ model }) {
  return <span className={`badge badge-${model}`}>{model}</span>;
}

function Markdown({ text }) {
  return <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown></div>;
}

const SaveContext = createContext({ saveEnabled: false, password: "", askPassword: () => {} });

function Sources({ sources = [], searches = 0, webSearch }) {
  if (!sources.length) {
    return <div className="sources-none">{webSearch ? "No live sources found: figures are from the knowledge folder and the Nov 2026 snapshot." : "Web search was off: figures are from the knowledge folder and the Nov 2026 snapshot."}</div>;
  }
  return (
    <details className="sources">
      <summary>Live sources ({sources.length}){searches ? ` · ${searches} web search${searches > 1 ? "es" : ""}` : ""}</summary>
      <ul>
        {sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a>
            {s.cited && <span className="tag">cited</span>}
            {s.pageAge && <span className="muted"> · {s.pageAge}</span>}
          </li>
        ))}
      </ul>
    </details>
  );
}

// "Download .md" always works; "Save to knowledge" commits to the agent's knowledge folder
// when the deployment has GitHub saving set up.
function SaveBar({ agent, question, content, sources, webSearch, kind }) {
  const { saveEnabled, password, askPassword } = useContext(SaveContext);
  const [state, setState] = useState({ busy: false, message: null, error: null });
  const a = AGENTS[agent];
  if (!a || !content) return null;
  const doc = () => buildKnowledgeDoc({ persona: a.persona, agent, question, content, sources, webSearch, kind });

  const download = () => {
    const url = URL.createObjectURL(new Blob([doc()], { type: "text/markdown" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: knowledgeFileName(question) });
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };
  const save = async () => {
    setState({ busy: true, message: null, error: null });
    try {
      const res = await saveKnowledge({ agent, question, content, sources, webSearch, kind }, password);
      setState({ busy: false, message: res.message, error: null });
    } catch (err) {
      if (err instanceof PasswordError) askPassword();
      setState({ busy: false, message: null, error: err.message });
    }
  };
  return (
    <div className="savebar">
      <button className="ghost small" onClick={download} title={`Download as a document for knowledge/${agent}/`}>Download .md</button>
      {saveEnabled && (
        <button className="ghost small" onClick={save} disabled={state.busy || Boolean(state.message)} title={`Commit to knowledge/${agent}/ on GitHub`}>
          {state.busy ? "Saving…" : state.message ? "Saved" : `Save to ${a.persona}'s knowledge`}
        </button>
      )}
      {state.message && <span className="saved">{state.message}</span>}
      {state.error && <span className="note">{state.error}</span>}
    </div>
  );
}

function Sidebar({ selected, onSelect, open, onClose }) {
  const groups = useMemo(() => {
    const g = {};
    for (const a of data.agents) {
      if (a.name === "orchestrator") continue;
      (g[a.domain] ||= []).push(a);
    }
    return DOMAIN_ORDER.filter((d) => g[d]).map((d) => [d, g[d]]);
  }, []);

  const pick = (key) => { onSelect(key); onClose(); };
  return (
    <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Experts">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">⌂</div>
        <div>
          <div className="brand-title">STR Expert Team</div>
          <div className="brand-sub">Florida short-term rentals</div>
        </div>
      </div>

      <button className={`agent team ${selected === TEAM ? "active" : ""}`} onClick={() => pick(TEAM)}>
        <div className="agent-top">
          <span className="agent-name">Ask the whole team</span>
          <ModelBadge model={ORCHESTRATOR.model} />
        </div>
        <div className="agent-title">{ORCHESTRATOR.persona} routes your question to the right experts and combines their answers</div>
      </button>

      {groups.map(([domain, agents]) => (
        <div key={domain} className="group">
          <div className="group-label">{domain}</div>
          {agents.map((a) => (
            <button key={a.name} className={`agent ${selected === a.name ? "active" : ""}`} onClick={() => pick(a.name)} title={a.style}>
              <div className="agent-top">
                <span className="agent-name">{a.persona}</span>
                <ModelBadge model={a.model} />
              </div>
              <div className="agent-title">{a.title}</div>
              <div className="agent-voice">{a.voice}</div>
            </button>
          ))}
        </div>
      ))}
      <div className="sidebar-foot">Team data built {new Date(data.generatedAt).toLocaleDateString()}</div>
    </aside>
  );
}

function ChatHeader({ selected, onMenu, webSearch, setWebSearch, onClear, hasMessages }) {
  const a = selected === TEAM ? ORCHESTRATOR : AGENTS[selected];
  return (
    <header className="chat-header">
      <button className="menu" onClick={onMenu} aria-label="Show experts">☰</button>
      <div className="who">
        <div className="who-name">
          {selected === TEAM ? "Whole team" : a.persona}
          <span className="who-title">{selected === TEAM ? `via ${a.persona}, ${a.title}` : a.title}</span>
          <ModelBadge model={a.model} />
        </div>
        <div className="who-meta">
          {selected === TEAM
            ? `${data.experts.length} experts available; ${a.persona} picks the ones your question needs.`
            : <><b>Voice:</b> {a.voice} <b>Style:</b> {a.style}</>}
        </div>
        {selected !== TEAM && (
          <div className="who-files">
            Knowledge: {a.knowledgeFiles.map((f) => f.split("/").pop()).join(", ") || "none"} · Research: {a.researchFiles.length} files · Skills: {a.skills.length}
          </div>
        )}
      </div>
      <div className="header-actions">
        <label className="toggle" title="Let experts search the web for current figures (slower, costs a little more)">
          <input type="checkbox" checked={webSearch} onChange={(e) => setWebSearch(e.target.checked)} /> Web search
        </label>
        {hasMessages && <button className="ghost" onClick={onClear}>New chat</button>}
      </div>
    </header>
  );
}

function TeamTurn({ turn }) {
  return (
    <div className="team-turn">
      {turn.status && <div className="status">{turn.status}</div>}
      {turn.plan && (
        <div className="plan">
          <div className="plan-title">{ORCHESTRATOR.persona} brought in {turn.plan.experts.length} expert{turn.plan.experts.length > 1 ? "s" : ""}</div>
          <div className="plan-why">{turn.plan.reasoning}</div>
          {[...turn.plan.experts, ...(turn.plan.needsVerdict ? [{ agent: "investment-strategist", question: "Verdict: weigh the experts' reports and recommend buy / don't buy / wait.", verdict: true }] : [])].map((e) => {
            const a = AGENTS[e.agent];
            const r = turn.reports?.[e.agent] || {};
            return (
              <details key={e.agent} className="report">
                <summary>
                  <span className={`dot dot-${r.state || "pending"}`} aria-hidden="true" />
                  <b>{a.persona}</b> <span className="muted">{e.verdict ? "Verdict" : a.title}</span> <ModelBadge model={a.model} />
                  <span className="report-state">{r.state === "done" ? "done" : r.state === "error" ? "failed" : r.state === "streaming" ? "working…" : "waiting…"}</span>
                </summary>
                <div className="report-q"><b>Asked:</b> {e.question}</div>
                {r.text ? <Markdown text={r.text} /> : null}
                {r.note && <div className="note">{r.note}</div>}
                {r.state === "done" && !e.verdict && <Sources sources={r.sources} searches={r.searches} webSearch={turn.webSearch} />}
                {r.state === "done" && <SaveBar agent={e.agent} question={`${turn.question}\n\nSub-question: ${e.question}`} content={r.text} sources={r.sources} webSearch={turn.webSearch} kind="report" />}
              </details>
            );
          })}
        </div>
      )}
      {turn.content && <Markdown text={turn.content} />}
      {turn.note && <div className="note">{turn.note}</div>}
      {turn.done && turn.content && (
        <>
          <Sources sources={turn.sources} searches={turn.searches} webSearch={turn.webSearch} />
          <SaveBar agent="orchestrator" question={turn.question} content={turn.content} sources={turn.sources} webSearch={turn.webSearch} kind="team-answer" />
        </>
      )}
    </div>
  );
}

function Message({ m }) {
  if (m.role === "user") return <div className="msg user"><div className="bubble">{m.content}</div></div>;
  return (
    <div className="msg assistant">
      <div className="bubble">
        {m.team ? <TeamTurn turn={m} /> : (
          <>
            {m.status && !m.content && <div className="status">{m.status}</div>}
            {m.content && <Markdown text={m.content} />}
            {m.note && <div className="note">{m.note}</div>}
            {!m.pending && m.content && m.agent && (
              <>
                <Sources sources={m.sources} searches={m.searches} webSearch={m.webSearch} />
                <SaveBar agent={m.agent} question={m.question} content={m.content} sources={m.sources} webSearch={m.webSearch} kind="answer" />
              </>
            )}
          </>
        )}
        {m.pending && <div className="typing" aria-label="Working"><span /><span /><span /></div>}
      </div>
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState(TEAM);
  const [chats, setChats] = useState(() => load(STORAGE_KEY, {}));
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [webSearch, setWebSearch] = useState(() => load("experts21-websearch", true));
  const [password, setPassword] = useState(() => load(PASSWORD_KEY, ""));
  const [needPassword, setNeedPassword] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saveConfig, setSaveConfig] = useState({ saveEnabled: false });
  useEffect(() => { getSaveConfig().then(setSaveConfig); }, []);
  const abortRef = useRef(null);
  const endRef = useRef(null);

  const messages = chats[selected] || [];
  useEffect(() => { save(STORAGE_KEY, chats); }, [chats]);
  useEffect(() => { save("experts21-websearch", webSearch); }, [webSearch]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [messages]);

  // Update the last assistant message of a chat.
  const patchLast = (key, patch) => setChats((prev) => {
    const list = [...(prev[key] || [])];
    const i = list.length - 1;
    list[i] = { ...list[i], ...(typeof patch === "function" ? patch(list[i]) : patch) };
    return { ...prev, [key]: list };
  });

  async function askExpert(key, history) {
    const res = await streamChat(
      { mode: "expert", agent: key, webSearch, messages: history.map(({ role, content }) => ({ role, content })) },
      {
        password, signal: abortRef.current.signal,
        onEvent: (ev, acc) => {
          if (ev.type === "text") patchLast(key, { content: acc.text, status: null });
          if (ev.type === "status") patchLast(key, { status: ev.text });
        },
      },
    );
    patchLast(key, {
      pending: false, content: res.text, sources: res.sources, searches: res.searches,
      note: res.error ? `Error: ${res.error}` : res.timedOut ? "Stopped at the 60-second hosting limit; the answer may be incomplete." : null,
    });
  }

  async function askTeam(question, priorTurns) {
    const signal = abortRef.current.signal;
    const context = priorTurns.slice(-4)
      .map((m) => `${m.role === "user" ? "User" : "Team answer"}: ${(m.content || "").slice(0, 2500)}`).join("\n\n");

    // Step 1: the orchestrator picks experts and writes their sub-questions.
    patchLast(TEAM, { status: `${ORCHESTRATOR.persona} is choosing the experts…` });
    const planned = await streamChat({ mode: "plan", question, context }, { password, signal });
    if (!planned.plan) throw new Error(planned.error || (planned.timedOut ? "Planning hit the time limit." : "No plan returned."));
    const plan = planned.plan;
    patchLast(TEAM, { plan, reports: {}, status: "The experts are working in parallel…" });

    // Step 2: experts answer in parallel, each in its own function call.
    const setReport = (agent, patch) => patchLast(TEAM, (m) => ({ reports: { ...m.reports, [agent]: { ...(m.reports?.[agent] || {}), ...patch } } }));
    const reports = await Promise.all(plan.experts.map(async (e) => {
      const a = AGENTS[e.agent];
      const briefing = `Briefing from ${ORCHESTRATOR.persona} (orchestrator).\n\nThe user's question: ${question}\n\nYour sub-question: ${e.question}\n\nAnswer as ${a.persona}, in your report format, about 400 words. Other experts cover the rest.`;
      setReport(e.agent, { state: "streaming" });
      try {
        const r = await streamChat(
          { mode: "expert", agent: e.agent, team: true, webSearch, messages: [{ role: "user", content: briefing }] },
          { password, signal, onEvent: (ev, acc) => { if (ev.type === "text") setReport(e.agent, { text: acc.text }); } },
        );
        const note = r.error ? `Error: ${r.error}` : r.timedOut ? "Hit the time limit; report may be incomplete." : null;
        setReport(e.agent, { state: r.error && !r.text ? "error" : "done", text: r.text, note, sources: r.sources, searches: r.searches });
        return { agent: e.agent, text: r.text || `(no answer: ${r.error || "time limit"})`, sources: r.sources || [], searches: r.searches || 0 };
      } catch (err) {
        if (err instanceof PasswordError) throw err;
        setReport(e.agent, { state: "error", note: err.message });
        return { agent: e.agent, text: `(no answer: ${err.message})`, sources: [], searches: 0 };
      }
    }));

    // Step 2b: for decisions, Eleanor (investment-strategist) weighs the reports into a verdict.
    if (plan.needsVerdict) {
      const s = AGENTS["investment-strategist"];
      patchLast(TEAM, { status: `${s.persona} is weighing the reports into a verdict…` });
      const digest = reports.map((r) => `### ${AGENTS[r.agent].persona} (${r.agent})\n\n${r.text.slice(0, 6000)}`).join("\n\n");
      const briefing = `Briefing from ${ORCHESTRATOR.persona} (orchestrator).\n\nThe user's question: ${question}\n\nThe experts' reports are below. Weigh them against your buy conditions and give the team's verdict (Buy / Don't buy / Wait / Conditional yes) with the deciding factors and conditions, about 300 words. Do not redo their research.\n\n${digest}`;
      setReport("investment-strategist", { state: "streaming" });
      try {
        const v = await streamChat(
          { mode: "expert", agent: "investment-strategist", team: true, webSearch: false, messages: [{ role: "user", content: briefing }] },
          { password, signal, onEvent: (ev, acc) => { if (ev.type === "text") setReport("investment-strategist", { text: acc.text }); } },
        );
        setReport("investment-strategist", { state: v.error && !v.text ? "error" : "done", text: v.text, note: v.error ? `Error: ${v.error}` : v.timedOut ? "Hit the time limit." : null });
        reports.push({ agent: "investment-strategist", text: `VERDICT\n\n${v.text || "(no verdict)"}`, sources: [] });
      } catch (err) {
        if (err instanceof PasswordError) throw err;
        setReport("investment-strategist", { state: "error", note: err.message });
      }
    }

    // Step 3: the orchestrator combines the reports into one answer.
    patchLast(TEAM, { status: `${ORCHESTRATOR.persona} is combining the answers…` });
    const final = await streamChat(
      { mode: "synthesize", question, context, webSearch, reports: reports.map(({ agent, text }) => ({ agent, text })) },
      { password, signal, onEvent: (ev, acc) => { if (ev.type === "text") patchLast(TEAM, { content: acc.text }); } },
    );
    const merged = [...new Map(reports.flatMap((r) => r.sources || []).map((s) => [s.url, s])).values()];
    patchLast(TEAM, {
      pending: false, status: null, content: final.text, done: true,
      sources: merged, searches: reports.reduce((n, r) => n + (r.searches || 0), 0),
      note: final.error ? `Error: ${final.error}` : final.timedOut ? "Stopped at the 60-second hosting limit; the combined answer may be incomplete." : null,
    });
  }

  async function send(text) {
    const question = (text ?? input).trim();
    if (!question || busy) return;
    const key = selected;
    const prior = chats[key] || [];
    const history = [...prior, { role: "user", content: question }];
    setChats((prev) => ({ ...prev, [key]: [...history, { role: "assistant", content: "", pending: true, team: key === TEAM, question, webSearch, agent: key === TEAM ? null : key }] }));
    setInput("");
    setBusy(true);
    abortRef.current = new AbortController();
    try {
      if (key === TEAM) await askTeam(question, prior);
      else await askExpert(key, history.filter((m) => m.content));
    } catch (err) {
      if (err instanceof PasswordError) {
        setNeedPassword(true);
        setChats((prev) => ({ ...prev, [key]: prior }));
        setInput(question);
      } else if (err.name === "AbortError") {
        patchLast(key, { pending: false, status: null, note: "Stopped." });
      } else {
        patchLast(key, { pending: false, status: null, note: `Error: ${err.message}` });
      }
    } finally {
      setBusy(false);
    }
  }

  const a = selected === TEAM ? null : AGENTS[selected];
  const suggestions = SUGGESTIONS[selected] || SUGGESTIONS.default;

  return (
    <SaveContext.Provider value={{ saveEnabled: saveConfig.saveEnabled, password, askPassword: () => setNeedPassword(true) }}>
    <div className="app">
      <Sidebar selected={selected} onSelect={setSelected} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)} />}
      <main className="chat">
        <ChatHeader
          selected={selected} onMenu={() => setSidebarOpen(true)}
          webSearch={webSearch} setWebSearch={setWebSearch}
          hasMessages={messages.length > 0 && !busy}
          onClear={() => setChats((prev) => ({ ...prev, [selected]: [] }))}
        />
        <div className="messages">
          {messages.length === 0 && (
            <div className="empty">
              <h1>{selected === TEAM ? "Ask the whole team" : `Ask ${a.persona}`}</h1>
              <p>{selected === TEAM ? `${ORCHESTRATOR.persona} picks the experts your question needs, they answer in parallel, and you get one combined answer.` : a.job}</p>
              <div className="suggestions">
                {suggestions.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}
              </div>
              <p className="disclaimer">Research and decision support only, not legal, tax, insurance, lending or investment advice.</p>
            </div>
          )}
          {messages.map((m, i) => <Message key={i} m={m} />)}
          <div ref={endRef} />
        </div>
        <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder={selected === TEAM ? "Ask the whole team…" : `Message ${a.persona}…`}
            rows={2}
            aria-label="Your question"
          />
          {busy
            ? <button type="button" className="stop" onClick={() => abortRef.current?.abort()}>Stop</button>
            : <button type="submit" disabled={!input.trim()}>Send</button>}
        </form>
      </main>

      {needPassword && (
        <div className="modal-back">
          <form className="modal" onSubmit={(e) => { e.preventDefault(); save(PASSWORD_KEY, password); setNeedPassword(false); }}>
            <h2>App password</h2>
            <p>This deployment is protected. Enter the password set in Netlify (APP_PASSWORD).</p>
            <input type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
            <div className="modal-actions">
              <button type="button" className="ghost" onClick={() => setNeedPassword(false)}>Cancel</button>
              <button type="submit" disabled={!password}>Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
    </SaveContext.Provider>
  );
}
