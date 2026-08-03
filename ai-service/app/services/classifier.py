import io
import json
import torch
import torch.nn as nn
from PIL import Image
from torchvision import transforms
import torchvision.models as models
from pathlib import Path

# Resolve base directories
current_dir = Path(__file__).resolve().parent
models_dir = current_dir.parent / 'models'

class_names_path = models_dir / 'class_names.json'
model_path = models_dir / 'classifier.pt'

# Set target processor device (prefers CUDA if GPU present)
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

# Ensure model assets exist
if not class_names_path.exists() or not model_path.exists():
    raise FileNotFoundError(
        f"Model artifacts not found. Please verify that 'train.py' has run successfully "
        f"and generated '{model_path}' and '{class_names_path}'."
    )

# Load class labels
with open(class_names_path, 'r') as f:
    class_names = json.load(f)

# Rebuild MobileNetV2 structure
try:
    model = models.mobilenet_v2(weights=None)
except AttributeError:
    model = models.mobilenet_v2()

# Freeze the feature extraction layers
for param in model.parameters():
    param.requires_grad = False

# Replace head with identical classifier shape as training
num_features = model.classifier[1].in_features
model.classifier = nn.Sequential(
    nn.Dropout(p=0.2),
    nn.Linear(num_features, len(class_names))
)

# Load saved weights (map_location handles safe device mappings)
model.load_state_dict(torch.load(model_path, map_location=device))
model.to(device)
model.eval()

# Normalization pipeline matching ImageNet inputs
preprocess = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

async def classify_image(image_bytes: bytes) -> dict:
    """
    Decodes image bytes, preprocesses it, runs model inference,
    and returns predicted category and confidence.
    If the confidence is below 0.4, it falls back to 'other'.
    """
    # Open image and normalize to standard 3-channel RGB
    image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
    
    # Apply standard transforms and batch shape addition
    tensor = preprocess(image).unsqueeze(0).to(device)
    
    # Inference under torch.no_grad context
    with torch.no_grad():
        outputs = model(tensor)
        probabilities = torch.softmax(outputs, dim=1)[0]
        
    # Get highest probability category
    confidence_tensor, class_idx_tensor = torch.max(probabilities, dim=0)
    confidence = confidence_tensor.item()
    predicted_category = class_names[class_idx_tensor.item()]
    
    # Threshold fallback check
    if confidence < 0.4:
        return {
            'category': 'other',
            'confidence': confidence
        }
        
    return {
        'category': predicted_category,
        'confidence': confidence
    }
