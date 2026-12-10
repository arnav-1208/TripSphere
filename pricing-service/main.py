from decimal import Decimal, ROUND_HALF_UP
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="TripSphere Pricing & Discovery Service", version="1.0.0")

class PriceRequest(BaseModel):
    nightly_rate: Decimal = Field(gt=0, le=Decimal("10000000"))
    nights: int = Field(ge=1, le=365)
    guests: int = Field(ge=1, le=20)
    seasonal_multiplier: Decimal = Field(default=Decimal("1"), ge=Decimal("0.5"), le=Decimal("3"))
    discount_percent: Decimal = Field(default=Decimal("0"), ge=0, le=80)
    tax_percent: Decimal = Field(default=Decimal("12"), ge=0, le=30)

def money(value: Decimal) -> Decimal:
    return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

@app.get("/health")
def health():
    return {"status": "ok", "service": "tripsphere-pricing"}

@app.post("/price/quote")
def quote(data: PriceRequest):
    base = data.nightly_rate * data.nights * data.seasonal_multiplier
    discount = base * data.discount_percent / Decimal("100")
    subtotal = money(base - discount)
    tax = money(subtotal * data.tax_percent / Decimal("100"))
    return {"currency": "INR", "nights": data.nights, "base": money(base), "discount": money(discount), "subtotal": subtotal, "tax": tax, "total": money(subtotal + tax)}

@app.post("/search/rank")
def rank(payload: dict):
    items = payload.get("properties", [])
    if not isinstance(items, list):
        raise HTTPException(400, "properties must be a list")
    budget = payload.get("budget")
    ranked = []
    for item in items:
        rating = float(item.get("rating", 0))
        price = float(item.get("price", 0))
        if not 0 <= rating <= 5 or price < 0:
            continue
        score = rating * 20 + (15 if budget and price <= float(budget) else 0) - min(price / 1000, 10)
        ranked.append({**item, "recommendation_score": round(score, 2)})
    return {"results": sorted(ranked, key=lambda x: x["recommendation_score"], reverse=True)}
