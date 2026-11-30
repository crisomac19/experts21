# Knowledge folder: Henry (Tax & Accounting Advisor)

Agent: `tax-accounting-advisor` (`.claude/agents/tax-accounting-advisor.md`). This agent reads this folder **before every answer**.

## What belongs here
- Tax registration confirmations (DOR, county) with sensitive numbers removed
- Monthly transient-tax filings and platform tax reports
- Your CPA's guidance, entity structure and depreciation schedules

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
