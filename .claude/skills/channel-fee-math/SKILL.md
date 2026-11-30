---
name: channel-fee-math
description: Calculate the net payout by booking channel (Airbnb 15.5%, Vrbo 12%, Booking.com about 15% plus processing, direct about 3%) and the price needed to net a target. Use for pricing, channel mix and pro forma fee assumptions.
---

# Channel fee & distribution math

**Used by:** `revenue-manager`, `underwriting-analyst`, `marketing-manager`, `proptech-specialist`

Fees as of Nov 2026 (`docs/08-marketing.md`):

| Channel | Host cost | Price to net $1,000 |
|---|---|---|
| Airbnb | 15.5% host-only fee (incl. cleaning fee) | ~$1,183 |
| Vrbo | 12% commission (from Oct 29, 2026) + guest service fee | ~$1,136 |
| Booking.com | ~15% + 1.1-3.1% processing; 25%+ with Genius/Preferred | ~$1,205 at 17% |
| Direct | ~2.9% + $0.30 card fees + website/PMS cost | ~$1,030 |

## Formulas
- Net = gross x (1 - fee).
- Price needed to net X = X / (1 - fee).
- Blended fee = sum(channel share x channel fee). Default blended assumption 14%.
- Fees apply to the cleaning fee too. Guest taxes (11.5-13.5%) are added on top and are not host revenue.

## Output
Per-channel net table, blended fee for the expected mix, price adjustment recommendation.
