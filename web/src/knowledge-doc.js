// Builds a knowledge-folder document from an answer and the web sources found for it.
// Shared by the browser ("Download .md") and the save-knowledge function (GitHub commit),
// so both produce the same file.

export function slugify(text, maxWords = 7) {
  const words = String(text || "note")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !["the", "a", "an", "of", "for", "to", "and", "in", "on", "is", "i", "my", "what", "should"].includes(w))
    .slice(0, maxWords);
  return (words.join("-") || "note").slice(0, 60).replace(/-+$/, "");
}

export function knowledgeFileName(question, date = new Date()) {
  return `${date.toISOString().slice(0, 10)}-${slugify(question)}.md`;
}

export function buildKnowledgeDoc({ persona, agent, title, question, content, sources = [], webSearch, kind = "answer", date = new Date() }) {
  const day = date.toISOString().slice(0, 10);
  const what = kind === "team-answer" ? "combined team answer" : kind === "report" ? "expert report" : "answer";
  const docTitle = title || String(question || "Research note").split("\n")[0].slice(0, 100);
  const sourceLines = sources.length
    ? sources.map((s) => `- [${String(s.title || s.url).replace(/[[\]]/g, "")}](${s.url})${s.cited ? " (cited)" : ""}${s.pageAge ? ` - page date: ${s.pageAge}` : ""} - found ${day}`).join("\n")
    : "- None. This answer used the knowledge folder and the Nov 2026 research snapshot only.";
  return `# ${docTitle}

> Saved from the expert-team web app on ${day}: ${what} by ${persona} (\`${agent}\`). Web search was ${webSearch ? "on" : "off"}.
> AI-generated research note: verify figures, laws and quotes against the sources before relying on them. Time-sensitive figures go stale; refresh after 90 days (30 days for insurance and loan quotes).

**Question:** ${String(question || "").trim()}

## Findings

${String(content || "").trim()}

## Sources found

${sourceLines}
`;
}
