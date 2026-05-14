from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np


def detect_document(image_path: str, target_path: str, min_area_ratio: float = 0.1) -> dict:
    """Detect document region using Canny edge detection + contour finding."""

    img = cv2.imread(image_path)
    if img is None:
        return {"detected": False, "reason": "Failed to load image"}

    orig = img.copy()
    h, w = img.shape[:2]
    ratio = max(h, w) / 1500.0
    small = cv2.resize(img, (int(w / ratio), int(h / ratio))) if ratio > 1 else img.copy()

    gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    edges = cv2.Canny(blurred, 50, 150)

    # Dilate to close gaps
    kernel = np.ones((3, 3), np.uint8)
    edges = cv2.dilate(edges, kernel, iterations=1)

    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return {"detected": False, "reason": "No contours found"}

    # Sort by area descending
    contours = sorted(contours, key=cv2.contourArea, reverse=True)
    min_area = (small.shape[0] * small.shape[1]) * min_area_ratio

    doc_contour = None
    for cnt in contours:
        if cv2.contourArea(cnt) < min_area:
            break
        peri = cv2.arcLength(cnt, True)
        approx = cv2.approxPolyDP(cnt, 0.02 * peri, True)
        if len(approx) == 4:
            doc_contour = approx
            break

    if doc_contour is None:
        # Use bounding rect of largest contour as fallback
        x, y, cw, ch = cv2.boundingRect(contours[0])
        bbox = [[x, y], [x + cw, y], [x + cw, y + ch], [x, y + ch]]
    else:
        bbox = doc_contour.reshape(4, 2)
        if ratio > 1:
            bbox = (bbox * ratio).astype(np.int32)

    # Order points: top-left, top-right, bottom-right, bottom-left
    bbox = _order_points(np.array(bbox, dtype=np.float32))

    Path(target_path).parent.mkdir(parents=True, exist_ok=True)
    warped = _four_point_transform(orig, bbox)
    cv2.imwrite(target_path, warped)

    return {
        "detected": True,
        "document_bbox": bbox.tolist(),
        "output_size": list(warped.shape[:2]),
    }


def _order_points(pts: np.ndarray) -> np.ndarray:
    """Order 4 points: [top-left, top-right, bottom-right, bottom-left]."""
    rect = np.zeros((4, 2), dtype=np.float32)
    s = pts.sum(axis=1)
    rect[0] = pts[np.argmin(s)]
    rect[2] = pts[np.argmax(s)]
    diff = np.diff(pts, axis=1)
    rect[1] = pts[np.argmin(diff)]
    rect[3] = pts[np.argmax(diff)]
    return rect


def _four_point_transform(image: np.ndarray, pts: np.ndarray) -> np.ndarray:
    """Apply perspective transform given 4 corner points."""
    (tl, tr, br, bl) = pts

    width_a = np.linalg.norm(br - bl)
    width_b = np.linalg.norm(tr - tl)
    max_width = max(int(width_a), int(width_b))

    height_a = np.linalg.norm(tr - br)
    height_b = np.linalg.norm(tl - bl)
    max_height = max(int(height_a), int(height_b))

    dst = np.array([
        [0, 0],
        [max_width - 1, 0],
        [max_width - 1, max_height - 1],
        [0, max_height - 1],
    ], dtype=np.float32)

    M = cv2.getPerspectiveTransform(pts, dst)
    return cv2.warpPerspective(image, M, (max_width, max_height))
