"""
scripts/run_100_persona_stress_test.py
SigmaSpire 100-User Persona Stress Test Engine.
Synthesizes Jakeschincariol/founder-skill (11 skills, 3-lens board, Van Westendorp, CFO economics)
with markfulton/ai-employees (Sales, Support, GTM, Chief of Staff triage).
"""

from dataclasses import dataclass, asdict
from decimal import Decimal
import json
import random
from typing import Dict, List, Literal, Tuple
import numpy as np


@dataclass
class UserPersona:
    persona_id: str
    archetype: str
    name: str
    city: str
    capital_inr: float
    current_broker: str
    primary_strategy: str
    risk_profile: str
    monthly_budget_inr: float
    # Van Westendorp price boundaries
    vw_too_cheap: float
    vw_cheap: float
    vw_expensive: float
    vw_too_expensive: float
    initial_objection: str
    initial_decision: Literal["BUY", "CONDITIONAL_BUY", "PASS"]
    # AI Employees triage response
    assigned_ai_employee: str
    objection_counter_action: str
    post_intervention_decision: Literal["CONVERTED", "CONDITIONAL", "LOST"]
    final_tier_chosen: str


def generate_100_personas(seed: int = 2026) -> List[UserPersona]:
    random.seed(seed)
    np.random.seed(seed)

    cities = ["Mumbai", "Bengaluru", "Delhi NCR", "Ahmedabad", "Pune", "Hyderabad", "Kolkata", "Chennai", "Surat", "Jaipur"]
    brokers = ["Zerodha (Kite)", "DhanHQ", "Angel One", "ICICI Breeze", "Kotak Neo", "Groww", "Interactive Brokers India"]
    
    archetypes = [
        ("Cohort A: Retail Options Expiry Sellers", 30, (200000, 1500000), "Options Expiry Strangle / Iron Condor", "Conservative", 3000),
        ("Cohort B: Systematic Directional Scalpers", 25, (100000, 800000), "SuperTrend / 1m VWAP Mean Reversion", "Aggressive", 2500),
        ("Cohort C: SEBI-Registered RAs & Advisors", 20, (1500000, 10000000), "Multi-Client Advisory Model Portfolio", "Compliance-First", 10000),
        ("Cohort D: Institutional Prop & HNI Desks", 15, (5000000, 50000000), "Statistical Arbitrage & TimesFM Volatility", "Quantitative", 25000),
        ("Cohort E: Weekend / Part-Time Algo Traders", 10, (50000, 300000), "Automated EOD Breakout / Swing", "Moderate", 1500),
    ]

    objections_pool = {
        "Cohort A: Retail Options Expiry Sellers": [
            ("BROKER_SWITCHING_FRICTION", "If 08:45 AM TOTP login fails, Leg 2 gets naked at 09:20 AM.", "GTM_ENGINEER", "Zero-Touch Headless RFC-6238 TOTP daemon + 60s OAuth bridge"),
            ("EXECUTION_SLIPPAGE", "Market orders on 24,500 PE slip by 2-3 points during spike.", "WEB_DEV_EMPLOYEE", "Numba L2 5-depth book-walk + 50bps MPP limit protection"),
            ("MARGIN_SPIKE_PANIC", "Overnight margin shortfall risk if NSE raises MWPL.", "CUSTOMER_SATISFACTION_EMPLOYEE", "Auto-ratchet Stop-Loss to entry cost + STT at +0.4R"),
        ],
        "Cohort B: Systematic Directional Scalpers": [
            ("INDICATOR_PARITY_DOUBT", "SuperTrend flipped 2 candles late on my previous platform.", "SEO_AEO_EMPLOYEE", "Published Wilder's RMA (alpha=1/N) side-by-side TV parity benchmark"),
            ("LATENCY_DEFICIT", "Shared cloud servers have 200ms latency spikes.", "WEB_DEV_EMPLOYEE", "Dedicated static AWS Mumbai IP (13.232.x.x) with <1.6us parser"),
            ("PROFIT_SHARING_RESENTMENT", "I refuse to give 20% of my trading profits to SaaS.", "SALES_EMPLOYEE", "100% Flat Monthly Fee — Zero profit sharing guarantee"),
        ],
        "Cohort C: SEBI-Registered RAs & Advisors": [
            ("CHINESE_WALL_ALPHA_LEAK", "How do I know SigmaSpire staff isn't front-running my trades?", "CHIEF_OF_STAFF", "PostgreSQL RLS Chinese Wall + Zero-Width Unicode Canary Watermarks"),
            ("SEBI_COMPLIANCE_AUDIT", "I need compliant client trade logs and no promise of returns.", "CHIEF_OF_STAFF", "Database trg_sebi_marketing_gate + automated Section 44AB tax audit pack"),
            ("MULTI_CLIENT_DISPATCH", "Can I dispatch orders to 50 client broker accounts simultaneously?", "GTM_ENGINEER", "AsyncIO fanout dispatcher with sub-millisecond per-account throttle"),
        ],
        "Cohort D: Institutional Prop & HNI Desks": [
            ("TAIL_RISK_CDAR", "Backtests look good until a 4-sigma flash crash destroys capital.", "CHIEF_OF_STAFF", "10k-path Monte Carlo Time Machine with CDaR <1.5% hard veto"),
            ("OVERFITTING_FEAR", "Strategy might be overfitted to 2024-2025 bull regime.", "GTM_ENGINEER", "Bailey-López de Prado Probabilistic Sharpe Ratio (PSR >= 95% enforced)"),
            ("OUT_OF_BAND_KILLSWITCH", "What if AWS connection drops during an unhedged leg?", "CUSTOMER_SATISFACTION_EMPLOYEE", "Telegram / WhatsApp cryptographic HMAC-SHA256 1-tap kill-all button"),
        ],
        "Cohort E: Weekend / Part-Time Algo Traders": [
            ("PRICE_SENSITIVITY", "₹2,499/mo is steep if I only trade 2 lots.", "SALES_EMPLOYEE", "Free Community Tier with paper trading + ₹999 Starter Tier"),
            ("COMPLEXITY_OVERLOAD", "I don't know Python or Pine Script.", "WEB_DEV_EMPLOYEE", "Natural language AI Copilot + Whitebox No-Code Visual Blueprint Studio"),
            ("DESK_MONITORING", "I cannot sit in front of screen during market hours.", "CUSTOMER_SATISFACTION_EMPLOYEE", "Autonomous zero-touch autopilot mode with real-time WhatsApp telemetry"),
        ],
    }

    first_names = [
        "Aarav", "Vikram", "Rohan", "Siddharth", "Ananya", "Pooja", "Aditya", "Neha", "Rahul", "Karan",
        "Rajesh", "Amit", "Deepak", "Sanjay", "Meera", "Alok", "Nikhil", "Gaurav", "Sunil", "Manish",
        "Kunal", "Harish", "Vivek", "Tanvi", "Shweta", "Ravi", "Ashish", "Prateek", "Suresh", "Divya",
        "Ramesh", "Chetan", "Varun", "Abhishek", "Swati", "Tarun", "Mayank", "Preeti", "Mohit", "Ankit",
        "Ritu", "Bhavin", "Chirag", "Jatin", "Pranav", "Dhaval", "Hiten", "Kavita", "Sonal", "Tejas",
        "Parth", "Hemant", "Rupesh", "Jayesh", "Kamlesh", "Nilesh", "Paresh", "Mahesh", "Bhavesh", "Manoj",
        "Ashok", "Dinesh", "Gautam", "Inder", "Jagdish", "Lalit", "Mukesh", "Naresh", "Omkar", "Pankaj",
        "Rakesh", "Sachin", "Umesh", "Vinod", "Yash", "Zeeshan", "Farhan", "Imran", "Sameer", "Tariq",
        "Arjun", "Dev", "Dhruv", "Ishaan", "Kabir", "Madhav", "Reyansh", "Shaurya", "Vihaan", "Yuvraj",
        "Akshay", "Bhaskar", "Chandan", "Dilip", "Giridhar", "Govind", "Keshav", "Raghav", "Sridhar", "Venkatesh"
    ]

    personas: List[UserPersona] = []
    idx = 0

    for cohort_name, count, cap_range, strat, risk, target_sub in archetypes:
        for i in range(count):
            idx += 1
            pid = f"USR-{idx:03d}"
            name = first_names[(idx - 1) % len(first_names)] + f" {chr(65 + (idx % 26))}."
            city = random.choice(cities)
            capital = round(random.uniform(cap_range[0], cap_range[1]), -3)
            broker = random.choice(brokers)
            
            # Van Westendorp pricing anchor
            base = target_sub
            too_cheap = round(base * random.uniform(0.40, 0.55), -1)
            cheap = round(base * random.uniform(0.70, 0.85), -1)
            expensive = round(base * random.uniform(1.15, 1.35), -1)
            too_exp = round(base * random.uniform(1.50, 1.80), -1)

            # Pick objection
            obj_tuple = random.choice(objections_pool[cohort_name])
            obj_code, quote, ai_role, counter = obj_tuple

            # Initial decision simulation
            r_val = random.random()
            if cohort_name.startswith("Cohort D"):
                init_dec = "BUY" if r_val < 0.40 else "CONDITIONAL_BUY"
            elif cohort_name.startswith("Cohort C"):
                init_dec = "CONDITIONAL_BUY" if r_val < 0.70 else "PASS"
            elif cohort_name.startswith("Cohort E"):
                init_dec = "PASS" if r_val < 0.60 else "CONDITIONAL_BUY"
            else:
                init_dec = "BUY" if r_val < 0.35 else ("CONDITIONAL_BUY" if r_val < 0.80 else "PASS")

            # Post AI employee intervention outcome
            if init_dec == "BUY":
                post_dec = "CONVERTED"
            elif init_dec == "CONDITIONAL_BUY":
                post_dec = "CONVERTED" if random.random() < 0.78 else "CONDITIONAL"
            else:
                post_dec = "CONVERTED" if random.random() < 0.45 else ("CONDITIONAL" if random.random() < 0.70 else "LOST")

            # Final tier mapping
            if "Cohort D" in cohort_name:
                tier = "Prop Desk Institutional Tier (₹24,999/mo)"
            elif "Cohort C" in cohort_name:
                tier = "SEBI Registered RA Multi-Client Tier (₹7,999/mo)"
            elif "Cohort E" in cohort_name:
                tier = "Starter Community Tier (₹999/mo)" if post_dec == "CONVERTED" else "Free Paper Trading"
            else:
                tier = "Pro Systematic Trader Tier (₹2,499/mo)"

            personas.append(UserPersona(
                persona_id=pid,
                archetype=cohort_name,
                name=name,
                city=city,
                capital_inr=capital,
                current_broker=broker,
                primary_strategy=strat,
                risk_profile=risk,
                monthly_budget_inr=base,
                vw_too_cheap=too_cheap,
                vw_cheap=cheap,
                vw_expensive=expensive,
                vw_too_expensive=too_exp,
                initial_objection=f"{obj_code}: \"{quote}\"",
                initial_decision=init_dec,
                assigned_ai_employee=ai_role,
                objection_counter_action=counter,
                post_intervention_decision=post_dec,
                final_tier_chosen=tier,
            ))

    return personas


def run_comprehensive_stress_test(personas: List[UserPersona]) -> Dict:
    total = len(personas)
    
    # 1. Conversion Funnel
    init_buys = sum(1 for p in personas if p.initial_decision == "BUY")
    init_conditionals = sum(1 for p in personas if p.initial_decision == "CONDITIONAL_BUY")
    init_passes = sum(1 for p in personas if p.initial_decision == "PASS")

    final_converted = sum(1 for p in personas if p.post_intervention_decision == "CONVERTED")
    final_conditional = sum(1 for p in personas if p.post_intervention_decision == "CONDITIONAL")
    final_lost = sum(1 for p in personas if p.post_intervention_decision == "LOST")

    intervention_lift_pct = round(((final_converted - init_buys) / total) * 100.0, 1)

    # 2. Cohort Breakdown
    cohort_stats = {}
    for p in personas:
        c = p.archetype
        if c not in cohort_stats:
            cohort_stats[c] = {"total": 0, "initial_buy": 0, "final_converted": 0, "capital_sum": 0.0}
        cohort_stats[c]["total"] += 1
        if p.initial_decision == "BUY":
            cohort_stats[c]["initial_buy"] += 1
        if p.post_intervention_decision == "CONVERTED":
            cohort_stats[c]["final_converted"] += 1
        cohort_stats[c]["capital_sum"] += p.capital_inr

    # 3. Van Westendorp Aggregates
    vw_pmc = float(np.percentile([p.vw_too_cheap for p in personas], 75))
    vw_opp = float(np.median([p.vw_cheap for p in personas] + [p.vw_expensive for p in personas]))
    vw_ipp = float(np.percentile([p.vw_cheap for p in personas], 68))
    vw_pme = float(np.percentile([p.vw_too_expensive for p in personas], 25))

    # 4. SaaS CFO Unit Economics across 100 users
    monthly_recurring_rev = 0.0
    monthly_infra_cost = 0.0
    for p in personas:
        if p.post_intervention_decision == "CONVERTED":
            if "24,999" in p.final_tier_chosen:
                fee = 24999.0
                infra = 2800.0  # dedicated AWS instance + static IP
            elif "7,999" in p.final_tier_chosen:
                fee = 7999.0
                infra = 1050.0  # dedicated static IP + heavy multi-client dispatch
            elif "999" in p.final_tier_chosen:
                fee = 999.0
                infra = 150.0   # shared pool
            else:
                fee = 2499.0
                infra = 402.50  # dedicated static IP + redis/timescale share
            
            pg_fee = fee * 0.0236  # 2% + 18% GST on PG
            monthly_recurring_rev += fee
            monthly_infra_cost += (infra + pg_fee)

    net_monthly_margin = monthly_recurring_rev - monthly_infra_cost
    gross_margin_pct = round((net_monthly_margin / max(1.0, monthly_recurring_rev)) * 100.0, 1)
    annualized_run_rate_cr = round((monthly_recurring_rev * 12) / 10000000.0, 2)
    net_operating_profit_cr = round((net_monthly_margin * 12) / 10000000.0, 2)

    return {
        "total_personas_tested": total,
        "initial_funnel": {
            "immediate_buy_rate_pct": round((init_buys / total) * 100.0, 1),
            "conditional_rate_pct": round((init_conditionals / total) * 100.0, 1),
            "pass_rate_pct": round((init_passes / total) * 100.0, 1),
        },
        "post_ai_employee_intervention": {
            "converted_rate_pct": round((final_converted / total) * 100.0, 1),
            "conditional_rate_pct": round((final_conditional / total) * 100.0, 1),
            "lost_rate_pct": round((final_lost / total) * 100.0, 1),
            "conversion_lift_pct": intervention_lift_pct,
        },
        "van_westendorp_pricing_lab": {
            "point_of_marginal_cheapness_pmc": round(vw_pmc, 0),
            "optimal_price_point_opp": round(vw_opp, 0),
            "indifference_price_point_ipp": round(vw_ipp, 0),
            "point_of_marginal_expensiveness_pme": round(vw_pme, 0),
        },
        "cfo_unit_economics_100_cohort": {
            "active_paying_subscribers": final_converted,
            "monthly_recurring_revenue_inr": round(monthly_recurring_rev, 2),
            "monthly_infrastructure_and_pg_cost_inr": round(monthly_infra_cost, 2),
            "gross_margin_pct": gross_margin_pct,
            "annualized_run_rate_arr_cr": annualized_run_rate_cr,
            "net_annual_operating_contribution_cr": net_operating_profit_cr,
        },
        "cohort_breakdown": cohort_stats,
    }


if __name__ == "__main__":
    personas = generate_100_personas(seed=2026)
    results = run_comprehensive_stress_test(personas)
    print(json.dumps(results, indent=2))
