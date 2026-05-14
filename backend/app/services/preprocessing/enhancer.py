from __future__ import annotations

from pathlib import Path


def enhance_contrast(image_path: str, target_path: str) -> dict:
    """
    Enhance image contrast using CLAHE (Contrast Limited Adaptive Histogram Equalization)
    and apply mild denoising. Works well for scanned documents and photos.
    """
    import cv2
    import numpy as np

    img = cv2.imread(image_path)
    if img is None:
        return {"enhanced": False, "reason": "Failed to load image"}

    # Convert to LAB color space for better contrast enhancement
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    l_channel, a_channel, b_channel = cv2.split(lab)

    # CLAHE on the L channel
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    l_enhanced = clahe.apply(l_channel)

    # Merge back
    lab_enhanced = cv2.merge([l_enhanced, a_channel, b_channel])
    enhanced = cv2.cvtColor(lab_enhanced, cv2.COLOR_LAB2BGR)

    # Light denoising
    enhanced = cv2.fastNlMeansDenoisingColored(enhanced, None, 5, 5, 7, 21)

    # Sharpen
    kernel = np.array([[-0.5, -1, -0.5], [-1, 7, -1], [-0.5, -1, -0.5]])
    enhanced = cv2.filter2D(enhanced, -1, kernel)

    # Compute metrics
    orig_std = float(np.std(l_channel))
    enh_std = float(np.std(l_enhanced))

    Path(target_path).parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(target_path, enhanced)

    return {
        "enhanced": True,
        "original_contrast_std": round(orig_std, 2),
        "enhanced_contrast_std": round(enh_std, 2),
    }
