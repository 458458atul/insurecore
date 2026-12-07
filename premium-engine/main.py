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




from typing import List

class ClaimData(BaseModel):
    claim_id: str
    status: str
    claim_amount: float
    processing_days: int
    risk_score: int

class AnalyticsResponse(BaseModel):
    total_claims: int
    approved_claims: int
    rejected_claims: int
    average_processing_time: float
    high_risk_claims: int

@app.post("/api/analytics/claims", response_model=AnalyticsResponse)
def claims_analytics(claims: List[ClaimData]):
    total = len(claims)
    if total == 0:
        return AnalyticsResponse(total_claims=0, approved_claims=0, rejected_claims=0, average_processing_time=0.0, high_risk_claims=0)
    
    approved = sum(1 for c in claims if c.status == 'approved')
    rejected = sum(1 for c in claims if c.status == 'rejected')
    avg_time = sum(c.processing_days for c in claims) / total
    high_risk = sum(1 for c in claims if c.risk_score > 50)

    return AnalyticsResponse(
        total_claims=total,
        approved_claims=approved,
        rejected_claims=rejected,
        average_processing_time=round(avg_time, 2),
        high_risk_claims=high_risk
    )