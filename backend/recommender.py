from typing import Dict, List

# Modular division catalog & weighted rule definitions.
# Designed so an ML classifier / ranking model can be plugged into `recommend_divisions`
# without changing the API contract.
DIVISION_PROFILES: List[Dict] = [
    {
        "id": "construction-mining-woodwork",
        "name": "Construction, Mining & Woodwork",
        "category": "Infrastructure & Civil",
        "contact_email": "builders@kgfipl.com",
        "industries": ["infrastructure", "real estate", "construction", "mining", "warehousing"],
        "expectations": ["turnkey execution", "civil works", "structural fabrication", "woodwork"],
        "keywords": [
            "construction", "civil", "building", "warehouse", "road", "mining",
            "woodwork", "interior", "structural", "fabrication", "site", "cement", "rebar",
        ],
        "preferred_budgets": ["₹50 Lakhs – ₹2 Cr", "₹2 Cr+"],
    },
    {
        "id": "renewable-energy",
        "name": "Renewable Energy",
        "category": "Clean Energy",
        "contact_email": "energy@kgfipl.com",
        "industries": ["energy", "utilities", "manufacturing", "industrial", "sustainability"],
        "expectations": ["clean power", "sustainability", "installation & maintenance", "cost savings"],
        "keywords": [
            "solar", "wind", "renewable", "clean energy", "green", "power", "turbine",
            "hydro", "waste-to-energy", "rooftop", "mw", "kwp", "battery", "storage",
        ],
        "preferred_budgets": ["₹50 Lakhs – ₹2 Cr", "₹2 Cr+"],
    },
    {
        "id": "manufacturing",
        "name": "Manufacturing",
        "category": "Manufacturing",
        "contact_email": "kenchain@kgfipl.com",
        "industries": ["manufacturing", "food processing", "fmcg", "industrial"],
        "expectations": ["equipment & machinery", "production setup", "make in india"],
        "keywords": [
            "manufacturing", "factory", "plant", "machinery", "food processing",
            "flour mill", "grain", "distillery", "mechanical", "production", "line", "make in india",
        ],
        "preferred_budgets": ["₹50 Lakhs – ₹2 Cr", "₹2 Cr+"],
    },
    {
        "id": "agriculture-farming",
        "name": "Agriculture & Farming",
        "category": "Trade & Services",
        "contact_email": "kenchain@kgfipl.com",
        "industries": ["agriculture", "agribusiness", "food processing", "rural development"],
        "expectations": ["supply chain", "consulting", "sustainability", "equipment & machinery"],
        "keywords": [
            "agriculture", "farming", "crop", "dairy", "poultry", "fisheries",
            "horticulture", "organic", "plantation", "cold-chain", "storage", "agri", "rural",
        ],
        "preferred_budgets": ["Under ₹10 Lakhs", "₹10 Lakhs – ₹50 Lakhs", "₹50 Lakhs – ₹2 Cr"],
    },
    {
        "id": "ev-vehicle-equipment",
        "name": "EV Vehicle & Equipment",
        "category": "Manufacturing & EV",
        "contact_email": "kenchain@kgfipl.com",
        "industries": ["automotive", "ev", "mobility", "logistics", "transport"],
        "expectations": ["ev fleet & charging", "equipment & machinery", "sustainability"],
        "keywords": [
            "ev", "electric vehicle", "charging", "charger", "battery", "motor",
            "controller", "fleet", "mobility", "e-mobility", "hub",
        ],
        "preferred_budgets": ["₹10 Lakhs – ₹50 Lakhs", "₹50 Lakhs – ₹2 Cr", "₹2 Cr+"],
    },
    {
        "id": "electrical-electronics",
        "name": "Electrical & Electronics",
        "category": "Manufacturing & EV",
        "contact_email": "kenchain@kgfipl.com",
        "industries": ["electronics", "electrical", "industrial", "technology", "manufacturing"],
        "expectations": ["equipment & machinery", "installation & maintenance", "control panels"],
        "keywords": [
            "electrical", "electronics", "wiring", "control panel", "pcb", "switchgear",
            "automation", "consumer electronics", "assembly", "power distribution",
        ],
        "preferred_budgets": ["₹10 Lakhs – ₹50 Lakhs", "₹50 Lakhs – ₹2 Cr"],
    },
    {
        "id": "import-export",
        "name": "Import & Export",
        "category": "Trade & Services",
        "contact_email": "kenchain@kgfipl.com",
        "industries": ["trade", "logistics", "export", "import", "retail", "agriculture"],
        "expectations": ["export / import logistics", "global sourcing", "compliance"],
        "keywords": [
            "export", "import", "customs", "shipping", "freight", "port", "container",
            "global trade", "sourcing", "international", "logistics", "commodity",
        ],
        "preferred_budgets": ["Under ₹10 Lakhs", "₹10 Lakhs – ₹50 Lakhs", "₹50 Lakhs – ₹2 Cr"],
    },
    {
        "id": "finance-education",
        "name": "Finance & Education",
        "category": "Trade & Services",
        "contact_email": "kenchain@kgfipl.com",
        "industries": ["finance", "education", "training", "corporate", "services"],
        "expectations": ["consulting & skill training", "institutional support", "advisory"],
        "keywords": [
            "finance", "investment", "lending", "education", "training", "skill",
            "vocational", "institute", "consulting", "curriculum", "career",
        ],
        "preferred_budgets": ["Under ₹10 Lakhs", "₹10 Lakhs – ₹50 Lakhs"],
    },
    {
        "id": "security-manpower-supply",
        "name": "Security & Manpower Supply",
        "category": "Trade & Services",
        "contact_email": "hr@kgfipl.com",
        "industries": ["staffing", "manpower", "security", "industrial", "government", "infrastructure"],
        "expectations": ["skilled workforce & security", "contract staffing", "compliance"],
        "keywords": [
            "manpower", "staffing", "security", "guard", "workforce", "operator",
            "supervisor", "housekeeping", "technician", "contract", "labour", "hr",
        ],
        "preferred_budgets": ["Under ₹10 Lakhs", "₹10 Lakhs – ₹50 Lakhs", "₹50 Lakhs – ₹2 Cr"],
    },
    {
        "id": "hospitality-adventures",
        "name": "Hospitality & Adventures",
        "category": "Trade & Services",
        "contact_email": "kenchain@kgfipl.com",
        "industries": ["hospitality", "tourism", "events", "corporate", "lifestyle"],
        "expectations": ["hospitality & retreat", "events & catering", "tourism"],
        "keywords": [
            "hospitality", "hotel", "resort", "retreat", "tourism", "adventure",
            "catering", "restaurant", "cafe", "corporate event", "eco-resort",
        ],
        "preferred_budgets": ["₹10 Lakhs – ₹50 Lakhs", "₹50 Lakhs – ₹2 Cr"],
    },
]


def recommend_divisions(
    requirement: str,
    industry: str,
    expectations: List[str],
    budget: str,
    timeline: str,
) -> Dict:
    """
    Transparent weighted rule-based scoring engine.
    Weights:
      - Requirement keyword match: up to 42 points
      - Industry alignment: up to 26 points
      - Service expectations overlap: up to 20 points
      - Budget & timeline fit: up to 12 points
    """
    req_lower = (requirement or "").lower()
    ind_lower = (industry or "").lower()
    exp_lower = [e.lower() for e in (expectations or [])]

    scored = []
    for div in DIVISION_PROFILES:
        score = 8  # base baseline
        reasons = []

        # 1. Keyword matching (max 42 pts)
        matched_kw = [kw for kw in div["keywords"] if kw in req_lower]
        if matched_kw:
            kw_pts = min(42, len(matched_kw) * 12)
            score += kw_pts
            reasons.append(
                f"Requirement text matches {len(matched_kw)} division capability keywords ({', '.join(matched_kw[:4])}) [+{kw_pts} pts]"
            )

        # 2. Industry alignment (max 26 pts)
        ind_match = any(ind in ind_lower or ind_lower in ind for ind in div["industries"])
        if ind_match:
            score += 26
            reasons.append(f"Direct alignment with your selected industry ({industry}) [+26 pts]")

        # 3. Service expectations (max 20 pts)
        matched_exp = [
            e for e in div["expectations"] if any(e in ue or ue in e for ue in exp_lower)
        ]
        if matched_exp:
            exp_pts = min(20, len(matched_exp) * 10)
            score += exp_pts
            reasons.append(
                f"Matches your service expectation(s): {', '.join(matched_exp)} [+{exp_pts} pts]"
            )

        # 4. Budget & timeline suitability (max 12 pts)
        norm_budget = (budget or "").replace("-", "–")
        if norm_budget and (norm_budget in div["preferred_budgets"] or "Flexible" in norm_budget):
            score += 7
            reasons.append(f"Project budget tier ({budget}) aligns with typical division engagements [+7 pts]")
        if timeline:
            score += 5
            reasons.append(f"Division onboarding supports your target timeline ({timeline}) [+5 pts]")

        capped_score = min(98, score)
        if not reasons:
            reasons.append("General multi-sector group capability alignment.")

        match_label = (
            "Strong Match" if capped_score >= 68 else "Good Fit" if capped_score >= 42 else "Supporting Option"
        )

        scored.append(
            {
                "division_id": div["id"],
                "division_name": div["name"],
                "category": div["category"],
                "contact_email": div["contact_email"],
                "score": capped_score,
                "match_label": match_label,
                "reasons": reasons,
            }
        )

    scored.sort(key=lambda x: x["score"], reverse=True)

    return {
        "engine_type": "transparent_rule_based_v1",
        "ml_note": (
            "Recommendations are generated by a transparent, deterministic rule-based weighted "
            "scoring engine. The scoring module is isolated so a trained ML model can replace "
            "the scorer in future iterations without API changes."
        ),
        "recommendations": scored[:3],
    }
