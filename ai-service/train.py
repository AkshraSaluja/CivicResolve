import os
import json
import sys
from pathlib import Path
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
import torchvision.models as models

def main():
    # Setup paths relative to script location
    script_dir = Path(__file__).resolve().parent
    base_dir = script_dir / 'dataset'
    
    train_dir = base_dir / 'train'
    val_dir = base_dir / 'val'
    
    # Target directory for saved models inside the FastAPI app
    models_dir = script_dir / 'app' / 'models'
    models_dir.mkdir(parents=True, exist_ok=True)
    
    print(f"Loading dataset from: {base_dir.resolve()}")
    if not train_dir.exists() or not val_dir.exists():
        print(f"Error: Train and/or validation directories not found inside '{base_dir}'.")
        print("Please ensure your dataset is organized under dataset/train/ and dataset/val/.")
        sys.exit(1)
        
    # MobileNetV2 expects 224x224 inputs, and normalized with ImageNet statistics
    train_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.RandomHorizontalFlip(),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.485, 0.456, 0.406],
            std=[0.229, 0.224, 0.225]
        )
    ])
    
    val_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.485, 0.456, 0.406],
            std=[0.229, 0.224, 0.225]
        )
    ])
    
    # Load dataset
    try:
        train_dataset = datasets.ImageFolder(root=str(train_dir), transform=train_transform)
        val_dataset = datasets.ImageFolder(root=str(val_dir), transform=val_transform)
    except Exception as e:
        print(f"Error loading ImageFolder datasets: {e}")
        sys.exit(1)
        
    class_names = train_dataset.classes
    num_classes = len(class_names)
    
    print(f"Detected {num_classes} classes: {class_names}")
    if num_classes == 0:
        print("Error: No classes detected. Make sure there are category subfolders.")
        sys.exit(1)
        
    # Create DataLoaders (using batch size 16 as it works well on resource-constrained setups)
    train_loader = DataLoader(train_dataset, batch_size=16, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=16, shuffle=False, num_workers=0)
    
    # Load Pretrained MobileNetV2
    print("Loading pretrained MobileNetV2 backbone...")
    try:
        # Modern torchvision version support
        model = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.IMAGENET1K_V1)
    except AttributeError:
        # Fallback for older torchvision versions
        model = models.mobilenet_v2(pretrained=True)
        
    # Freeze all feature extraction backbone layers
    for param in model.parameters():
        param.requires_grad = False
        
    # Replace the final classifier layer
    num_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.2),
        nn.Linear(num_features, num_classes)
    )
    
    # Use GPU if available (optimally fallback to CPU)
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    model = model.to(device)
    print(f"Training will run on device: {device}")
    
    # Loss function and optimizer (only optimize the new classifier parameters)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.classifier.parameters(), lr=0.001)
    
    epochs = 8
    
    print(f"Starting training classifier head for {epochs} epochs...")
    
    for epoch in range(1, epochs + 1):
        # --- Training Phase ---
        model.train()
        running_train_loss = 0.0
        correct_train = 0
        total_train = 0
        
        for inputs, labels in train_loader:
            inputs, labels = inputs.to(device), labels.to(device)
            
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            
            running_train_loss += loss.item() * inputs.size(0)
            _, predicted = outputs.max(1)
            total_train += labels.size(0)
            correct_train += predicted.eq(labels).sum().item()
            
        epoch_train_loss = running_train_loss / total_train
        epoch_train_acc = (correct_train / total_train) * 100
        
        # --- Validation Phase ---
        model.eval()
        running_val_loss = 0.0
        correct_val = 0
        total_val = 0
        
        with torch.no_grad():
            for inputs, labels in val_loader:
                inputs, labels = inputs.to(device), labels.to(device)
                outputs = model(inputs)
                loss = criterion(outputs, labels)
                
                running_val_loss += loss.item() * inputs.size(0)
                _, predicted = outputs.max(1)
                total_val += labels.size(0)
                correct_val += predicted.eq(labels).sum().item()
                
        epoch_val_loss = running_val_loss / total_val
        epoch_val_acc = (correct_val / total_val) * 100
        
        print(f"Epoch {epoch}/{epochs} | "
              f"Train Loss: {epoch_train_loss:.4f} - Train Acc: {epoch_train_acc:.2f}% | "
              f"Val Loss: {epoch_val_loss:.4f} - Val Acc: {epoch_val_acc:.2f}%")
              
    # --- Save Assets ---
    classifier_path = models_dir / 'classifier.pt'
    class_names_path = models_dir / 'class_names.json'
    
    print(f"Saving model state_dict to: {classifier_path}")
    torch.save(model.state_dict(), classifier_path)
    
    print(f"Saving class names to: {class_names_path}")
    with open(class_names_path, 'w') as f:
        json.dump(class_names, f, indent=2)
        
    print("Training process completed successfully!")

if __name__ == '__main__':
    main()
