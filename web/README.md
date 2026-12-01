# Expert Team Web App

A web app for talking to the Florida STR expert team:

- **Sidebar:** every agent with its name, role, model (opus / sonnet / haiku) and voice.
- **Chat window:** chat with one expert. Each keeps its own conversation in your browser.
- **Ask the whole team:** Morgan (the orchestrator) picks the experts your question needs. They answer in parallel, and Morgan combines their reports into one answer. You can expand each expert's report.
- **Live refresh (web search on):** experts get today's date. Before answering, they must refresh time-sensitive figures with web search: rates, insurance, prices, market metrics, taxes and fees, laws. Each figure is labelled **live (source, date)** or **Nov 2026 snapshot**. Turn the toggle off for faster, cheaper answers from the snapshot only.
- **Live sources:** each answer and expert report lists the web pages the expert actually found, with cited pages first.
- **Verdict step:** for buy / don't-buy / wait, offer and which-market questions, Eleanor (investment-strategist) weighs the experts' reports into a verdict before Morgan writes the combined answer.
- **Save findings as knowledge:** under every answer and report:
  - **Download .md** saves a knowledge document (question, findings, source links, date) to your computer.
  - **Save to <name>'s knowledge** commits it straight into that expert's `knowledge/` folder on GitHub. This is optional; see "Save to knowledge" below.

## How it works

```
Browser (React)  ──POST /api/chat──▶  Netlify Function (web/netlify/functions/chat.mjs)  ──▶  Claude API
   no API key                          reads ANTHROPIC_API_KEY from Netlify's environment
```

- **At build time,** `scripts/build-data.mjs` reads the team straight from this repository:
  - `.claude/agents/` (each agent's instructions, persona and model)
  - `.claude/skills/` (the skills each agent uses)
  - `knowledge/<agent>/` (your documents)
  - `docs/` (the research each agent cites)

  Agent prompts and knowledge files go only into the server-side function. The browser gets names, personas and models only.
- **The API key never reaches the browser.** Only the function calls Claude.
- **Models:** opus agents use `claude-opus-5-5`, sonnet agents `claude-sonnet-5-5`, and haiku agents `claude-haiku-5-5`. Opus and Sonnet calls have Anthropic's server-side refusal fallback turned on (a declined request is retried on a fallback model).
- **Time limits:** Netlify streaming functions can run up to 60 seconds, so each model call is its own function request. A team question makes 2 + N calls: plan, N experts in parallel, combine. Decision questions add one more call, for Eleanor's verdict. A call that reaches the limit stops cleanly and says so.

## Deploy to Netlify (step by step)

You need a GitHub account with access to `crisomac19/experts21`, and an Anthropic API key (see "Get an API key" below).

1. **Create a Netlify account.** Go to https://app.netlify.com/signup and choose **Sign up with GitHub**. The free plan is enough to start.
2. **Import the repository.**
   - In Netlify, click **Add new project** (on some accounts, **Add new site**), then **Import an existing project**, then **GitHub**.
   - Authorize Netlify. If `experts21` isn't listed, click **Configure the Netlify app on GitHub** and give it access to `crisomac19/experts21` (it's a private repository).
   - Select `experts21`.
3. **Leave the build settings as they are.** Netlify reads them from `netlify.toml` at the repository root:
   - base directory `web`
   - build command `npm run build`
   - publish directory `dist`
   - functions directory `netlify/functions`

   Choose the `main` branch and click **Deploy**.
4. **Add your API key.**
   - Go to **Project configuration** (or **Site configuration**) > **Environment variables** > **Add a variable**.
   - Key: `ANTHROPIC_API_KEY`. Value: your `sk-ant-...` key.
   - Tick **Contains secret values** if offered, and keep the scope including **Functions**.
   - Save.
5. **Add an app password (strongly recommended).** Anyone who finds your site's URL could otherwise use it and spend your API credits.
   - Add another variable: Key `APP_PASSWORD`, Value a password of your choice.
   - The app asks for it the first time you send a message, and remembers it in that browser.
6. **Redeploy** so the function picks up the variables: **Deploys** > **Trigger deploy** > **Deploy project** (or **Deploy site**).
7. **Open your site** at the URL Netlify shows (e.g. `https://your-project.netlify.app`).
   - Pick **Ask the whole team** or any expert, and send a question.
   - Your first answer is the end-to-end test.

### Save to knowledge (optional)

This lets the app commit findings into an expert's `knowledge/` folder. Netlify then redeploys (about 2 minutes), and the expert uses the document from then on.

1. **Create a GitHub token.** On GitHub, go to **Settings** > **Developer settings** > **Personal access tokens** > **Fine-grained tokens** > **Generate new token**, then set:
   - **Repository access:** Only select repositories > `crisomac19/experts21`.
   - **Permissions:** Repository permissions > **Contents: Read and write**. Nothing else.
   - **Expiration:** choose one (e.g. 90 days) and set a reminder to renew it.

   Copy the token.
2. **Add three Netlify environment variables:**
   - `GITHUB_TOKEN`: the token (mark as secret).
   - `GITHUB_REPO`: `crisomac19/experts21`.
   - `GITHUB_BRANCH`: optional, defaults to `main`.
3. **Make sure `APP_PASSWORD` is set.** Saving is refused without it, so strangers can't write to your repository.
4. **Redeploy.** The **Save to …'s knowledge** buttons appear next to **Download .md**.

**What a saved document contains:** a dated file such as `knowledge/insurance-advisor/2026-12-01-wind-insurance-cost-osceola-county.md`. It holds:
- the question;
- the expert's findings;
- links to the pages found;
- a note that it is an AI-generated research note to verify.

It does not copy whole web pages: it keeps the facts and the links.

**Costs and cleanup:**
- Each save triggers one Netlify build. That uses build minutes (the free plan includes a monthly allowance), so save the answers worth keeping rather than every one.
- To remove a note, delete its file on GitHub.

Without the GitHub setup, use **Download .md**. You can then send me the file (or upload it on GitHub) to add it to the right knowledge folder.

### Updating

- Every push to `main` redeploys the site automatically.
- If you change an agent, a skill, the research in `docs/`, or a knowledge folder, the next deploy rebuilds the team data. Nothing else needs to change.

### Get an API key

1. Sign in at https://platform.claude.com.
2. Add prepaid credits under billing. API usage is billed separately from a Claude subscription.
3. Go to **API Keys** > **Create Key** and copy it. It is shown once.
4. Optional: set a monthly spend limit in the Console to cap costs.

## Run it on your computer (optional)

This needs Node.js 20 or newer. The Netlify CLI runs the site and the function together.

From the repository root:

```bash
cd web
```

```bash
npm install
```

macOS / Linux:

```bash
export ANTHROPIC_API_KEY="sk-ant-your-key-here"
```

Windows PowerShell:

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-your-key-here"
```

Then start it:

```bash
npx netlify-cli dev
```

Open the address it prints (usually http://localhost:8888). `npm run build` only builds the files; it does not start the function.

## Costs and limits

- **What a question costs:** each expert answer is one Claude call, and a team question is 2 + N calls. Opus experts cost the most and Haiku the least (see `docs/agent-brains.md`). Agent prompts are cached, so repeat questions to the same expert within a few minutes cost less. Turning web search off makes answers faster and cheaper.
- **Answer length:** each answer is capped (12,000 output tokens for a single expert, 6,000 per expert in team mode). Each call must finish within about 52 seconds, before Netlify's 60-second streaming limit.

## Things to know

- **Experts can't do Claude Code actions here.** In the web app, agents can't read or write files or spawn other agents. Their knowledge folders, research and skills are included in their instructions instead. Quinn (agent-architect) can discuss team changes but can't make them here; use Claude Code for that.
- **Knowledge folders aren't secret from app users.** Knowledge files are compiled into the server function, not sent to the browser. But anyone who can use the app can ask an expert what they say. Use `APP_PASSWORD`, and keep secrets out of knowledge folders as the repository rules require.
- **Chat history stays in your browser.** It's saved in the browser's local storage only (not on Netlify). Click **New chat** to clear a conversation.
- **Not professional advice.** This is research and decision support, not legal, tax, insurance, lending or investment advice.

## Files

| Path | What it is |
|---|---|
| `../netlify.toml` | Netlify build settings (repository root) |
| `scripts/build-data.mjs` | Build step: reads agents, skills, knowledge and research from the repo |
| `netlify/functions/chat.mjs` | The only code that calls the Claude API (`/api/chat`) |
| `netlify/functions/save-knowledge.mjs` | Optional: commits a findings document to an expert's knowledge folder (`/api/save-knowledge`) |
| `src/knowledge-doc.js` | Builds the knowledge document (shared by Download and Save) |
| `netlify/lib/agents-data.mjs` | Generated server-side team data (git-ignored) |
| `src/generated/agents.json` | Generated public team data for the browser (git-ignored) |
| `src/App.jsx`, `src/api.js`, `src/styles.css` | The React app |
