from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from decimal import Decimal, ROUND_HALF_UP

app = FastAPI(title="Premium Engine API")

# Input Model
class PremiumRequest(BaseModel):
    base_premium: Decimal = Field(..., gt=0)
    age: int = Field(..., ge=18, le=100)
    coverage_amount: Decimal = Field(..., gt=0)
    has_existing_conditions: bool = False

# Output Model
class PremiumResponse(BaseModel):
    final_premium: Decimal
    deductible: Decimal
    risk_score: int

def calculate_premium(req: PremiumRequest) -> PremiumResponse:
    # 1. Base Premium
    premium = req.base_premium

    # 2. Age Factor
    if req.age > 50:
        premium = premium * Decimal('1.20')
    elif req.age > 30:
        premium = premium * Decimal('1.10')

    # 3. Existing Conditions Factor
    if req.has_existing_conditions:
        premium = premium * Decimal('1.30')

    # 4. Coverage Factor
    coverage_factor = req.coverage_amount / Decimal('10000')
    premium = premium * coverage_factor

    # 5. Deductible (10% of coverage)
    deductible = req.coverage_amount * Decimal('0.10')

    # 6. Risk Score (Simple rule-based)
    risk_score = 0
    if req.age > 50: risk_score += 30
    if req.has_existing_conditions: risk_score += 40
    if req.coverage_amount > Decimal('50000'): risk_score += 20

    # Round to 2 decimal places
    premium = premium.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
    deductible = deductible.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

    return PremiumResponse(
        final_premium=premium,
        deductible=deductible,
        risk_score=risk_score
    )

@app.get("/health")
def health_check():
    return {"status": "OK", "service": "premium-engine"}

@app.post("/api/premium/calculate", response_model=PremiumResponse)
def calculate(req: PremiumRequest):
    try:
        return calculate_premium(req)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))