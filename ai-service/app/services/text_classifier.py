"""
Text-Based NLP Classifier for CivicResolve Municipal Issues

Uses keyword pattern matching and semantic rules to infer the complaint
category from user descriptions when an image is absent, low quality,
or ambiguous.
"""

import re

CATEGORY_PATTERNS = {
    'sewage': [
        r'\bsewage\b', r'\bsewer\b', r'\bdrainage\b', r'\bgutter\b', r'\bwaste\s*water\b',
        r'\bblackwater\b', r'\bmanhole\b', r'\bseptic\b', r'\boverflowing\b', r'\bblockage\b',
        r'\bsanitation\b', r'\bstinking\s*water\b', r'\bfoul\s*water\b'
    ],
    'pothole': [
        r'\bpothole\b', r'\bcrater\b', r'\broad\s*hole\b', r'\broad\s*damage\b', r'\basphalt\b',
        r'\btarmac\b', r'\bpavement\s*break\b', r'\bbroken\s*road\b', r'\bcaved\s*in\b'
    ],
    'water_leak': [
        r'\bwater\s*leak\b', r'\bpipe\s*burst\b', r'\bleaking\s*pipe\b', r'\bwater\s*main\b',
        r'\bpipeline\b', r'\bgushing\s*water\b', r'\bclean\s*water\s*waste\b', r'\bwater\s*overflow\b'
    ],
    'streetlight': [
        r'\bstreetlight\b', r'\bstreet\s*light\b', r'\blamp\s*post\b', r'\blight\b',
        r'\blight\s*pole\b', r'\bdark\s*street\b', r'\bbroken\s*light\b', r'\bno\s*light\b'
    ],
    'garbage': [
        r'\bgarbage\b', r'\btrash\b', r'\blitter\b', r'\brubbish\b', r'\bdustbin\b',
        r'\bdumpster\b', r'\bwaste\b', r'\buncollected\b', r'\brefuse\b'
    ],
    'illegal_dumping': [
        r'\billegal\s*dumping\b', r'\bdumped\s*debris\b', r'\bunauthorized\s*dumping\b',
        r'\bconstruction\s*waste\b', r'\bdebris\b', r'\bbuilding\s*waste\b'
    ]
}

def classify_text(description: str, user_category: str = "") -> dict:
    """
    Analyzes complaint description text and user-provided category hint to determine
    the most likely municipal issue category and confidence score.
    """
    text = (description + " " + user_category).lower()
    
    # Calculate keyword matches per category
    scores = {}
    for cat, patterns in CATEGORY_PATTERNS.items():
        count = sum(1 for pattern in patterns if re.search(pattern, text))
        if count > 0:
            scores[cat] = count

    if scores:
        best_cat = max(scores, key=scores.get)
        match_count = scores[best_cat]
        # Calculate confidence based on match count (capped at 0.95)
        confidence = min(0.65 + (match_count * 0.1), 0.95)
        return {
            "category": best_cat,
            "confidence": confidence
        }

    # Fallback to user category if valid, else 'other'
    normalized_user_cat = user_category.lower().strip().replace(' ', '_')
    if normalized_user_cat in CATEGORY_PATTERNS or normalized_user_cat in ['other']:
        return {
            "category": normalized_user_cat,
            "confidence": 0.60
        }

    return {
        "category": "other",
        "confidence": 0.40
    }
