# Knowledge folder: Morgan (Orchestrator)

Agent: `orchestrator` (`.claude/agents/orchestrator.md`). This agent reads this folder **before every answer**.

## What belongs here
- Your standing goals, budget, risk tolerance and timeline (an investor profile)
- Decisions already made (markets ruled in or out, properties bought or rejected)
- Preferences for answer format, length and level of detail
- Past combined answers worth reusing as templates

## How to add documents
- Prefer text formats Claude can read: Markdown, plain text, CSV, JSON or PDF.
- Name files with a date and topic, for example `2026-12-05-osceola-insurance-quote.md`.
- Put a one-line summary at the top of each file (what it is, source, date).
- Newer files override older ones and override the general research in `docs/`.

## What does NOT belong here
- Passwords, API keys, smart-lock codes or any other secrets.
- Guest personal data (names, phone numbers, emails, IDs) and full bank, card or Social Security numbers.
- General research for the whole team (put that in `docs/`).

This repository is shared through GitHub, so anything placed here is visible to everyone with access.
