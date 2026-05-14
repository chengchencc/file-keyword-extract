"""Multi-model field-level resolution with similarity comparison and consensus."""

from __future__ import annotations

import re
from datetime import date, datetime
from typing import Any

from app.models.schemas import FieldConsensus, FieldDef, FieldType, ModelFieldResult, ResolvedResult


def resolve(
    model_results: dict[str, dict[str, Any]],
    fields: list[FieldDef],
) -> ResolvedResult:
    """
    Resolve field values from multiple models into consensus results.
    For each field, computes pairwise similarity, selects the best value,
    and determines if human review is needed.
    """
    model_names = list(model_results.keys())
    field_consensuses: list[FieldConsensus] = []

    for field in fields:
        values = []
        for model_name in model_names:
            raw = model_results[model_name]
            value = raw.get(field.key) if isinstance(raw, dict) else None
            values.append(value)

        consensus = _resolve_field(field, model_names, values)
        field_consensuses.append(consensus)

    return ResolvedResult(fields=field_consensuses)


def _resolve_field(
    field: FieldDef,
    model_names: list[str],
    values: list[Any],
) -> FieldConsensus:
    """Resolve a single field across multiple model outputs."""
    n = len(values)
    if n == 0:
        return FieldConsensus(key=field.key, label=field.label)

    if n == 1:
        return FieldConsensus(
            key=field.key,
            label=field.label,
            resolved_value=values[0],
            confidence=1.0,
            per_model=[ModelFieldResult(model=model_names[0], value=values[0], similarity=1.0)],
        )

    # Compute similarity matrix
    similarity_matrix: list[list[float]] = []
    for i in range(n):
        row: list[float] = []
        for j in range(n):
            if i == j:
                row.append(1.0)
            else:
                row.append(_compute_similarity(values[i], values[j], field.type))
        similarity_matrix.append(row)

    # Average similarity for each model to all others
    avg_sims: list[float] = []
    for i in range(n):
        others = [similarity_matrix[i][j] for j in range(n) if j != i]
        avg_sims.append(sum(others) / len(others) if others else 1.0)

    # Best index: highest average similarity
    best_idx = max(range(n), key=lambda i: avg_sims[i])
    confidence = avg_sims[best_idx]

    # Build per-model results
    per_model = [
        ModelFieldResult(
            model=model_names[i],
            value=values[i],
            similarity=round(avg_sims[i], 4),
        )
        for i in range(n)
    ]

    return FieldConsensus(
        key=field.key,
        label=field.label,
        resolved_value=values[best_idx],
        confidence=round(confidence, 4),
        need_review=confidence < 0.6,
        per_model=per_model,
    )


def _compute_similarity(a: Any, b: Any, field_type: FieldType) -> float:
    """Compute similarity between two field values based on field type."""
    if a is None and b is None:
        return 1.0
    if a is None or b is None:
        return 0.0

    if field_type == FieldType.NUMBER:
        return _number_similarity(a, b)
    elif field_type == FieldType.DATE:
        return _date_similarity(a, b)
    else:
        return _string_similarity(str(a), str(b))


def _string_similarity(a: str, b: str) -> float:
    """Compute string similarity using normalized Levenshtein + character overlap."""
    a, b = a.strip(), b.strip()
    if a == b:
        return 1.0
    if not a or not b:
        return 0.0

    # Normalize: lowercase, remove whitespace differences
    a_norm = re.sub(r"\s+", "", a.lower())
    b_norm = re.sub(r"\s+", "", b.lower())

    if a_norm == b_norm:
        return 0.95  # same content, different format

    # Levenshtein similarity
    lev_sim = _levenshtein_similarity(a_norm, b_norm)

    # Jaccard character bigram similarity (language-agnostic)
    def bigrams(s):
        return {s[i:i+2] for i in range(len(s) - 1)} if len(s) >= 2 else {s}

    a_grams = bigrams(a_norm)
    b_grams = bigrams(b_norm)
    union = len(a_grams | b_grams)
    jaccard = len(a_grams & b_grams) / union if union > 0 else 0.0

    # Weighted combination: Levenshtein captures edit distance, Jaccard captures token overlap
    return 0.6 * lev_sim + 0.4 * jaccard


def _levenshtein_similarity(a: str, b: str) -> float:
    """Normalized Levenshtein similarity in [0, 1]."""
    if not a and not b:
        return 1.0
    la, lb = len(a), len(b)
    if la == 0 or lb == 0:
        return 0.0

    # Standard DP
    dp = [[0] * (lb + 1) for _ in range(la + 1)]
    for i in range(la + 1):
        dp[i][0] = i
    for j in range(lb + 1):
        dp[0][j] = j

    for i in range(1, la + 1):
        for j in range(1, lb + 1):
            cost = 0 if a[i-1] == b[j-1] else 1
            dp[i][j] = min(dp[i-1][j] + 1, dp[i][j-1] + 1, dp[i-1][j-1] + cost)

    return 1.0 - dp[la][lb] / max(la, lb)


def _number_similarity(a: Any, b: Any) -> float:
    """Normalize both to float and compute relative error similarity."""
    try:
        na = float(str(a).replace(",", "").replace("，", "").replace(" ", ""))
        nb = float(str(b).replace(",", "").replace("，", "").replace(" ", ""))
        if na == 0 and nb == 0:
            return 1.0
        max_val = max(abs(na), abs(nb))
        diff = abs(na - nb)
        return max(0.0, 1.0 - diff / max_val) if max_val > 0 else 1.0
    except (ValueError, TypeError):
        return _string_similarity(str(a), str(b))


def _date_similarity(a: Any, b: Any) -> float:
    """Parse dates and normalize, then compare."""
    parsed_a = _parse_date(str(a))
    parsed_b = _parse_date(str(b))
    if parsed_a is None or parsed_b is None:
        return _string_similarity(str(a), str(b))
    diff = abs((parsed_a - parsed_b).days)
    if diff == 0:
        return 1.0
    if diff <= 1:
        return 0.95  # off by one day
    if diff <= 7:
        return 0.8
    if diff <= 30:
        return 0.6
    return max(0.0, 1.0 - diff / 365.0)


def _parse_date(s: str) -> date | None:
    """Try to parse a date string in common Chinese/Western formats."""
    s = s.strip()
    patterns = [
        (r"(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})日?", "%Y-%m-%d"),
        (r"(\d{4})\.(\d{1,2})\.(\d{1,2})", "%Y.%m.%d"),
        (r"(\d{4})(\d{2})(\d{2})", "%Y%m%d"),
    ]
    for pattern, fmt in patterns:
        m = re.search(pattern, s)
        if m:
            try:
                return datetime.strptime(f"{m.group(1)}-{m.group(2)}-{m.group(3)}", "%Y-%m-%d").date()
            except ValueError:
                pass

    # Try ISO format
    for fmt in ("%Y-%m-%d", "%Y/%m/%d"):
        try:
            return datetime.strptime(s, fmt).date()
        except ValueError:
            pass

    return None
