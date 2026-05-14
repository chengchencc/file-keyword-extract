from __future__ import annotations

from pathlib import Path


def correct_skew(image_path: str, target_path: str) -> dict:
    """
    Detect and correct image skew/rotation using line detection.
    Handles small rotations (within ±45°) common in scanned documents.
    """
    import cv2
    import numpy as np

    img = cv2.imread(image_path)
    if img is None:
        return {"corrected": False, "reason": "Failed to load image"}

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    _, binary = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY_INV)

    # Use Hough transform to detect lines
    edges = cv2.Canny(binary, 50, 150, apertureSize=3)
    lines = cv2.HoughLines(edges, 1, np.pi / 180, threshold=100)

    angle = 0.0
    if lines is not None:
        angles = []
        for rho, theta in lines[:, 0]:
            deg = np.rad2deg(theta)
            # Normalize: lines are perpendicular to text direction
            if deg < 45:
                deg = 90 - deg
            elif deg > 135:
                deg = 270 - deg
            else:
                deg = 90 - deg
            if abs(deg) < 30:
                angles.append(deg)

        if angles:
            angle = np.median(angles)

    if abs(angle) < 0.5:
        # No significant skew, just copy
        Path(target_path).parent.mkdir(parents=True, exist_ok=True)
        cv2.imwrite(target_path, img)
        return {"corrected": True, "angle": 0.0}

    # Rotate to correct
    h, w = img.shape[:2]
    center = (w // 2, h // 2)
    matrix = cv2.getRotationMatrix2D(center, angle, 1.0)

    # Expand output bounds to avoid cropping
    cos = abs(matrix[0, 0])
    sin = abs(matrix[0, 1])
    new_w = int(h * sin + w * cos)
    new_h = int(h * cos + w * sin)
    matrix[0, 2] += new_w / 2 - center[0]
    matrix[1, 2] += new_h / 2 - center[1]

    rotated = cv2.warpAffine(img, matrix, (new_w, new_h),
                             borderMode=cv2.BORDER_REPLICATE)

    Path(target_path).parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(target_path, rotated)

    return {"corrected": True, "angle": round(angle, 2)}
