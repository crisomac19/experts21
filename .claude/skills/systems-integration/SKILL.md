---
name: systems-integration
description: Select and connect the property-management system, channel manager, pricing tool, smart locks, noise monitors and turnover apps, and automate messages and tasks. Use when setting up or fixing the STR tech stack.
---

# Systems integration & automation

**Used by:** `operations-manager`, `guest-experience-manager`, `data-analytics-engineer`, `proptech-specialist`

Run the property with as little manual work as possible.

## Reference stack
- PMS / channel manager: Hostaway, Guesty, OwnerRez, Hospitable (sync Airbnb, Vrbo, Booking.com, direct).
- Dynamic pricing: PriceLabs, Wheelhouse, Beyond.
- Smart lock with a unique code per stay; keypad backup.
- Noise / occupancy monitors (no audio recording); no indoor cameras (Airbnb bans them); disclose exterior devices.
- Turnover apps: Turno, Breezeway. Accounting: QuickBooks. Guest screening tools.

## Automations
Codes generated at booking; message sequences (see `guest-communication-reviews`); cleaning tasks on checkout; low-stock alerts; review requests; KPI export to dashboards; tax reports by channel.

## Principles
One source of truth for the calendar (avoid double bookings); least-privilege access for vendors; document every integration and credential owner (never store secrets in this repository).

## Output
Recommended stack with monthly cost, integration diagram (text), automation list, setup checklist.
