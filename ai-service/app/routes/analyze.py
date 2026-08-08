from typing import Optional
from fastapi import APIRouter, File, UploadFile, Form
from app.services.classifier import classify_image
from app.services.text_classifier import classify_text
from app.services.priority import score_priority
from app.services.duplicate_detector import check_duplicate

router = APIRouter()

@router.post("/analyze")
async def analyze(
    image: Optional[UploadFile] = File(None),
    description: str = Form(""),
    category: str = Form(""),
    lat: float = Form(0.0),
    lng: float = Form(0.0)
):
    ai_category = None
    ai_confidence = None

    # 1. Read and classify the uploaded image if present
    if image is not None and image.filename:
        image_bytes = await image.read()
        if image_bytes:
            classification = await classify_image(image_bytes)
            ai_category = classification["category"]
            ai_confidence = classification["confidence"]

    # 2. Fallback to NLP text classification if image is absent or low-confidence
    if not ai_category or ai_category == "other" or (ai_confidence is not None and ai_confidence < 0.5):
        text_classification = classify_text(description, category)
        if text_classification["category"] != "other" or not ai_category:
            ai_category = text_classification["category"]
            ai_confidence = text_classification["confidence"]

    # 3. Score priority using AI-predicted category and description
    priority = score_priority(
        category=ai_category if ai_category else category,
        description=description,
        confidence=ai_confidence if ai_confidence is not None else 0.85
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


