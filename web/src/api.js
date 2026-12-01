// Client for the Netlify Function. The browser never sees the API key: it only talks to
// /api/chat, which streams Server-Sent Events back.

export class PasswordError extends Error {}

export async function streamChat(body, { onEvent, signal, password } = {}) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", ...(password ? { "x-app-password": password } : {}) },
    body: JSON.stringify(body),
    signal,
  });
  if (res.status === 401) throw new PasswordError("This app is password-protected.");
  if (!res.ok || !res.body) {
    let message = `Request failed (${res.status})`;
    try { message = (await res.json()).error || message; } catch { /* not JSON */ }
    throw new Error(message);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let result = { text: "", plan: null, error: null, timedOut: false, usage: null, sources: [], searches: 0 };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buffer.indexOf("\n\n")) !== -1) {
      const chunk = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      for (const line of chunk.split("\n")) {
        if (!line.startsWith("data: ")) continue; // ": ping" keep-alives and blanks
        let event;
        try { event = JSON.parse(line.slice(6)); } catch { continue; }
        if (event.type === "text") result.text += event.text;
        if (event.type === "plan") result.plan = event.plan;
        if (event.type === "error") result.error = event.message;
        if (event.type === "timeout") result.timedOut = true;
        if (event.type === "done") result.usage = event.usage;
        if (event.type === "sources") { result.sources = event.sources || []; result.searches = event.searches || 0; }
        onEvent?.(event, result);
      }
    }
  }
  return result;
}

// Is "Save to knowledge" set up on this deployment? (GITHUB_TOKEN, GITHUB_REPO, APP_PASSWORD)
export async function getSaveConfig() {
  try {
    const res = await fetch("/api/save-knowledge");
    if (!res.ok) return { saveEnabled: false };
    return await res.json();
  } catch {
    return { saveEnabled: false };
  }
}

export async function saveKnowledge(body, password) {
  const res = await fetch("/api/save-knowledge", {
    method: "POST",
    headers: { "content-type": "application/json", ...(password ? { "x-app-password": password } : {}) },
    body: JSON.stringify(body),
  });
  if (res.status === 401) throw new PasswordError("This app is password-protected.");
  let data = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  if (!res.ok) throw new Error(data.error || `Save failed (${res.status})`);
  return data;
}
