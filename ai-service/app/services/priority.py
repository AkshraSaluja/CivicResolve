"""
Priority Scoring Logic Rules for CivicResolve

This service determines the priority of a reported municipal complaint using a three-step process:

1. Base Severity Level:
   - Category defaults to one of four levels based on intrinsic public health and safety impact:
     * 'sewage', 'water_leak' -> 'high' (Immediate safety/health concern, biohazard, or resource loss)
     * 'pothole', 'streetlight' -> 'medium' (Traffic hazard, visibility issue, or pedestrian inconvenience)
     * 'garbage', 'illegal_dumping' -> 'low' (Aesthetic, minor litter, or non-hazardous waste)
     * 'other' / fallback -> 'low'

2. Keyword Escalation Bumping:
   - Bumps the priority level up by one tier if specific critical words or phrases are found 
     case-insensitively in the description (e.g. 'low' -> 'medium', 'medium' -> 'high', 'high' -> 'critical').
   - Escalation triggers:
     * Institutional locations: 'school', 'hospital', 'children'
     * Hazard outcomes: 'accident', 'injury', 'flooding', 'fire'
     * Severe hazards: 'electric shock', 'exposed wire'
   - Priority can never escalate past 'critical'.

3. Classifier Confidence Safeguard Cap:
   - If the ML classifier's confidence score is low (< 0.5), the priority is capped at 'medium' 
     regardless of base severity or keywords. This prevents misclassifications or false positive
     scans from clogging emergency dispatch lines with spurious 'critical' or 'high' tasks.
"""

# Base severity configuration by complaint category
BASE_SEVERITY = {
    'sewage': 'high',
    'water_leak': 'high',
    'pothole': 'medium',
    'streetlight': 'medium',
    'garbage': 'low',
    'illegal_dumping': 'low',
    'other': 'low'
}

# Keywords that escalate priority level by 1 tier
ESCALATION_KEYWORDS = [
    'school',
    'hospital',
    'children',
    'accident',
    'injury',
    'flooding',
    'fire',
    'electric shock',
    'exposed wire'
]

def score_priority(category: str, description: str, confidence: float) -> str:
    """
    Scores and returns the priority ('low', 'medium', 'high', 'critical')
    based on category baseline, description context, and ML model confidence.
    """
    # 1. Resolve category to lower-case key and fetch baseline severity
    cat_key = category.lower().strip().replace(' ', '_')
    base_level = BASE_SEVERITY.get(cat_key, 'low')
    
    # 2. Check description case-insensitively for escalation keywords
    desc_lower = description.lower()
    has_keyword = any(kw in desc_lower for kw in ESCALATION_KEYWORDS)
    
    current_level = base_level
    if has_keyword:
        if current_level == 'low':
            current_level = 'medium'
        elif current_level == 'medium':
            current_level = 'high'
        elif current_level == 'high':
            current_level = 'critical'
            
    # 3. Apply confidence threshold safeguard
    if confidence < 0.5:
        # Prevent low confidence classifications from triggering critical or high workflows
        if current_level in ('high', 'critical'):
            current_level = 'medium'
            
    return current_level
