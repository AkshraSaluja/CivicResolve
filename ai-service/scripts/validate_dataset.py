import os
import sys
from pathlib import Path

# Target categories to validate
CATEGORIES = [
    'pothole',
    'garbage',
    'streetlight',
    'water_leak',
    'sewage',
    'illegal_dumping'
]

# Set of standard image extensions
IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.bmp'}

def main():
    # Determine directory paths relative to script location
    script_dir = Path(__file__).resolve().parent
    base_dir = script_dir.parent / 'dataset'
    
    train_dir = base_dir / 'train'
    val_dir = base_dir / 'val'
    
    print(f"Validating dataset structure at: {base_dir.resolve()}")
    
    if not base_dir.exists():
        print(f"Error: Base dataset directory '{base_dir}' does not exist.")
        sys.exit(1)
        
    if not train_dir.exists():
        print(f"Error: Train directory '{train_dir}' does not exist.")
        sys.exit(1)
        
    if not val_dir.exists():
        print(f"Error: Validation directory '{val_dir}' does not exist.")
        sys.exit(1)

    # Initialize count tracking structure
    counts = {
        cat: {'train': 0, 'val': 0}
        for cat in CATEGORIES
    }
    
    warnings = []
    
    def scan_split(split_name, split_dir):
        # Scan contents of the split directory
        for item in split_dir.iterdir():
            if item.is_file():
                warnings.append(f"Unexpected file in '{split_name}' root: {item.name}")
                continue
                
            if item.is_dir():
                cat = item.name
                if cat not in CATEGORIES:
                    warnings.append(f"Unexpected category folder inside '{split_name}/': {cat}")
                    continue
                
                # Scan category directory contents
                for file_path in item.iterdir():
                    if file_path.is_dir():
                        warnings.append(f"Unexpected subdirectory inside '{split_name}/{cat}/': {file_path.name}")
                        continue
                    
                    ext = file_path.suffix.lower()
                    if ext in IMAGE_EXTENSIONS:
                        counts[cat][split_name] += 1
                    else:
                        warnings.append(f"Non-image file found in '{split_name}/{cat}/': {file_path.name}")
                        
        # Check for missing category folders
        for cat in CATEGORIES:
            cat_dir = split_dir / cat
            if not cat_dir.exists():
                warnings.append(f"Missing category folder: '{split_name}/{cat}'")

    # Run checks on both directories
    scan_split('train', train_dir)
    scan_split('val', val_dir)
    
    # Assess dataset size warnings
    for cat in CATEGORIES:
        train_count = counts[cat]['train']
        val_count = counts[cat]['val']
        
        if train_count < 20:
            warnings.append(f"Warning: Category '{cat}' has fewer than 20 images in train/ (found {train_count})")
        if val_count < 5:
            warnings.append(f"Warning: Category '{cat}' has fewer than 5 images in val/ (found {val_count})")
            
    # Print list of gathered warnings
    if warnings:
        print("\n⚠️  Warnings & Issues Found:")
        for w in warnings:
            print(f" - {w}")
    else:
        print("\n✅ No warnings found. Structure looks perfect!")
        
    # Render final count statistics
    print("\n📊 Dataset Summary Table:")
    print("-" * 55)
    print(f"{'Category':<20} | {'Train Count':<12} | {'Val Count':<12}")
    print("-" * 55)
    for cat in CATEGORIES:
        print(f"{cat:<20} | {counts[cat]['train']:<12} | {counts[cat]['val']:<12}")
    print("-" * 55)
    
    total_train = sum(counts[c]['train'] for c in CATEGORIES)
    total_val = sum(counts[c]['val'] for c in CATEGORIES)
    print(f"{'TOTAL':<20} | {total_train:<12} | {total_val:<12}")
    print("-" * 55)

if __name__ == '__main__':
    main()
