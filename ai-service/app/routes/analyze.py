from fastapi import APIRouter, File, UploadFile, Form
from app.services.classifier import classify_image
from app.services.priority import score_priority
from app.services.duplicate_detector import check_duplicate

router = APIRouter()

@router.post("/analyze")
async def analyze(
    image: UploadFile = File(...),
    description: str = Form(...),
    category: str = Form(...),
    lat: float = Form(...),
    lng: float = Form(...)
):
    # 1. Read the uploaded image bytes
    image_bytes = await image.read()
    
    # 2. Run image classification
    classification = await classify_image(image_bytes)
    ai_category = classification["category"]
    ai_confidence = classification["confidence"]
    
    # 3. Score priority using AI-predicted category/confidence and description
    priority = score_priority(
        category=ai_category,
        description=description,
        confidence=ai_confidence
    )
    
    # 4. Check for duplicates using client-provided details
    duplicate_result = await check_duplicate(
        description=description,
        category=category,
        lat=lat,
        lng=lng
    )
    
    # 5. Return combined response
    return {
        "ai_category": ai_category,
        "ai_confidence": ai_confidence,
        "priority": priority,
        "is_duplicate": duplicate_result["is_duplicate"],
        "duplicate_of": duplicate_result["duplicate_of"]
    }
