# Knowledge folder: Iris (Data & Analytics Engineer)

Agent: `data-analytics-engineer` (`.claude/agents/data-analytics-engineer.md`). This agent reads this folder **before every answer**.

## What belongs here
- Raw data exports (bookings, revenue, market data) in CSV or JSON
- Data dictionaries describing each file's columns
- Notes on data sources, refresh schedules and known data problems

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
