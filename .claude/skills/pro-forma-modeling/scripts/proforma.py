#!/usr/bin/env python3
"""Short-term rental pro forma for the Florida STR expert team.

Defaults come from docs/05-operating-costs.md and docs/10-investment-verdict.md
(Nov 2026 research). Override any assumption with flags; use real quotes when known.

Examples:
  python3 .claude/skills/pro-forma-modeling/scripts/proforma.py --price 425000 --revenue 60000
  python3 .claude/skills/pro-forma-modeling/scripts/proforma.py --price 425000 --revenue 60000 --stress
  python3 .claude/skills/pro-forma-modeling/scripts/proforma.py --price 425000 --revenue 60000 --json
"""
import argparse
import json


def parse():
    p = argparse.ArgumentParser(description="Florida STR pro forma")
    p.add_argument("--price", type=float, required=True, help="purchase price ($)")
    p.add_argument("--revenue", type=float, required=True, help="gross annual rental revenue ($), conservative estimate")
    p.add_argument("--down", type=float, default=0.25, help="down payment share (0-1); 1 = all cash")
    p.add_argument("--rate", type=float, default=0.07, help="annual interest rate (e.g. 0.07)")
    p.add_argument("--term", type=int, default=30, help="loan term in years")
    p.add_argument("--closing", type=float, default=0.03, help="closing costs as share of price")
    p.add_argument("--furnish", type=float, default=35000, help="furnishing and setup ($)")
    p.add_argument("--tax-rate", type=float, default=0.018, help="property tax as share of price")
    p.add_argument("--insurance", type=float, default=3500, help="annual insurance ($)")
    p.add_argument("--hoa", type=float, default=3000, help="annual HOA / resort fees ($)")
    p.add_argument("--utilities", type=float, default=6000, help="annual utilities ($)")
    p.add_argument("--pool-lawn", type=float, default=2400, help="annual pool, lawn, pest ($)")
    p.add_argument("--supplies-software", type=float, default=2400, help="annual supplies + software ($)")
    p.add_argument("--platform", type=float, default=0.14, help="blended platform fee share of revenue")
    p.add_argument("--mgmt", type=float, default=0.20, help="full-service management fee share of revenue")
    p.add_argument("--self-ops", type=float, default=0.03, help="self-management misc cost share of revenue")
    p.add_argument("--repairs", type=float, default=0.05, help="repairs share of revenue")
    p.add_argument("--capex", type=float, default=0.05, help="CapEx reserve share of revenue")
    p.add_argument("--insured-value", type=float, default=None, help="insured dwelling value for storm scenario (default = price)")
    p.add_argument("--hurricane-deductible", type=float, default=0.02, help="hurricane deductible share of insured value")
    p.add_argument("--stress", action="store_true", help="run the standard stress-test scenario set")
    p.add_argument("--json", action="store_true", help="print JSON instead of markdown")
    return p.parse_args()


def model(a, revenue=None, rate=None, insurance=None, extra_cost=0.0, managed=True):
    revenue = a.revenue if revenue is None else revenue
    rate = a.rate if rate is None else rate
    insurance = a.insurance if insurance is None else insurance
    loan = a.price * (1 - a.down)
    if loan > 0 and rate > 0:
        r, n = rate / 12, a.term * 12
        debt = loan * r / (1 - (1 + r) ** -n) * 12
    else:
        debt = loan / a.term if loan > 0 else 0.0
    fixed = a.utilities + a.pool_lawn + a.hoa + insurance + a.tax_rate * a.price + a.supplies_software
    var = (a.platform + a.repairs + a.capex + (a.mgmt if managed else a.self_ops)) * revenue
    opex = fixed + var + extra_cost
    noi = revenue - opex
    cf = noi - debt
    cash_in = a.price * a.down + a.closing * a.price + a.furnish
    all_cash = a.price * (1 + a.closing) + a.furnish
    return {
        "revenue": round(revenue), "opex": round(opex), "opex_ratio": round(opex / revenue, 3) if revenue else None,
        "noi": round(noi), "debt_service": round(debt), "cash_flow": round(cf),
        "cash_on_cash": round(cf / cash_in, 4) if cash_in else None,
        "all_cash_yield": round(noi / all_cash, 4), "dscr": round(noi / debt, 2) if debt else None,
        "cash_invested": round(cash_in),
    }


def breakeven(a, managed):
    lo, hi = 0.0, 5_000_000.0
    for _ in range(80):
        mid = (lo + hi) / 2
        if model(a, revenue=mid, managed=managed)["cash_flow"] < 0:
            lo = mid
        else:
            hi = mid
    return round(hi)


def scenarios(a):
    insured = a.insured_value or a.price
    storm_cost = a.hurricane_deductible * insured
    # Storm year: deductible + ~3 weeks of lost/refunded revenue
    storm_rev = a.revenue * (1 - 3 / 52)
    return [
        ("Base", {}),
        ("Revenue -20%", {"revenue": a.revenue * 0.8}),
        ("Rate +1 pt", {"rate": a.rate + 0.01}),
        ("Insurance +30%", {"insurance": a.insurance * 1.3}),
        ("Storm year", {"revenue": storm_rev, "extra_cost": storm_cost}),
        ("Combined bear", {"revenue": a.revenue * 0.8 * (1 - 3 / 52), "insurance": a.insurance * 1.3, "extra_cost": storm_cost}),
        ("Bull +15%", {"revenue": a.revenue * 1.15}),
    ]


def money(x):
    return f"-${-x:,}" if x < 0 else f"${x:,}"


def pct(x):
    return "n/a" if x is None else f"{x * 100:.1f}%"


def main():
    a = parse()
    result = {
        "assumptions": vars(a),
        "managed": model(a, managed=True),
        "self_managed": model(a, managed=False),
        "breakeven_revenue": {"managed": breakeven(a, True), "self_managed": breakeven(a, False)},
    }
    if a.stress:
        result["stress"] = [
            {"scenario": name, "managed": model(a, managed=True, **kw), "self_managed": model(a, managed=False, **kw)}
            for name, kw in scenarios(a)
        ]
    if a.json:
        print(json.dumps(result, indent=2))
        return
    print(f"## Pro forma: price ${a.price:,.0f}, revenue ${a.revenue:,.0f}, {a.down:.0%} down at {a.rate:.2%}\n")
    print("| Metric | Self-managed | Managed |")
    print("|---|---|---|")
    s, m = result["self_managed"], result["managed"]
    for key, label in [("revenue", "Gross revenue"), ("opex", "Operating expenses"), ("noi", "NOI"),
                       ("debt_service", "Debt service"), ("cash_flow", "Annual cash flow")]:
        print(f"| {label} | {money(s[key])} | {money(m[key])} |")
    print(f"| Opex ratio | {pct(s['opex_ratio'])} | {pct(m['opex_ratio'])} |")
    print(f"| Cash-on-cash | {pct(s['cash_on_cash'])} | {pct(m['cash_on_cash'])} |")
    print(f"| All-cash yield | {pct(s['all_cash_yield'])} | {pct(m['all_cash_yield'])} |")
    print(f"| DSCR (NOI / debt) | {s['dscr']} | {m['dscr']} |")
    be = result["breakeven_revenue"]
    print(f"| Break-even revenue | {money(be['self_managed'])} | {money(be['managed'])} |")
    print(f"\nCash invested: ${s['cash_invested']:,}. Excludes principal paydown, depreciation, appreciation; "
          "cleaning fees treated as guest-paid pass-through.")
    if a.stress:
        print("\n## Stress tests (annual cash flow / cash-on-cash)\n")
        print("| Scenario | Self-managed | Managed |")
        print("|---|---|---|")
        for row in result["stress"]:
            sm, mm = row["self_managed"], row["managed"]
            print(f"| {row['scenario']} | {money(sm['cash_flow'])} / {pct(sm['cash_on_cash'])} | {money(mm['cash_flow'])} / {pct(mm['cash_on_cash'])} |")


if __name__ == "__main__":
    main()
