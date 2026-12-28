"""Internal, fail-closed legal-intelligence qualification; no public or execution API.

Candidate records link to existing Matter/Signal identities; do not change evidence
tiers, source registries, FOIA routing, federation streams, or government permissions.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

from jsonschema import Draft202012Validator, FormatChecker

SCHEMA_VERSION = "0.1.0"


def validate_candidate(record: dict[str, Any], schema: dict[str, Any]) -> None:
    """Validate structure and reject unsupported legal authority promotions.

    This does not adjudicate the truth of documents or grant any legal power.
    """
    Draft202012Validator.check_schema(schema)
    Draft202012Validator(schema, format_checker=FormatChecker()).validate(record)

    # JSON Schema format checks can silently become no-ops when optional
    # rfc3339-validator extras are absent. Enforce actual aware timestamps.
    timestamp_paths = (
        ("source.retrieved_at", record["source"]["retrieved_at"]),
        ("legal_reference.effective_date_checked_at",
         record["legal_reference"].get("effective_date_checked_at")),
        ("review_receipt.reviewed_at",
         record.get("review_receipt", {}).get("reviewed_at")
         if record.get("review_receipt") is not None else None),
    )
    for label, value in timestamp_paths:
        if value is None:
            continue
        try:
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError as exc:
            raise ValueError(f"{label} is not a valid datetime") from exc
        if parsed.tzinfo is None or parsed.utcoffset() is None:
            raise ValueError(f"{label} requires a timezone offset")

    source = record["source"]
    citation = record["citation"]
    reference = record["legal_reference"]
    qualification = record["qualification"]
    receipt = record.get("review_receipt")

    if source["document_identity"] != citation["document_identity"]:
        raise ValueError("citation identity must match the source document")

    review_complete = (
        record["review_state"] == "independently_reviewed"
        and receipt is not None
        and source.get("original_bytes_verified") is True
        and qualification["source_authenticity"] == "verified"
        and qualification["statutory_validity"] in {"effective", "amended"}
        and reference.get("effective_date_checked_at") is not None
        and reference.get("amendment_reviewed") is True
        and reference.get("controlling_authority_reviewed") is True
        and qualification["applicability"] == "applicable"
        and qualification["interpretation"] == "independently_reviewed"
    )
    if record["review_state"] == "independently_reviewed" and not review_complete:
        raise ValueError("independent review requires authoritative source qualification")

    if qualification["implementation_authority"] == "verified":
        if not review_complete or not record["pathways"]:
            raise ValueError("verified implementation authority requires reviewed actor pathways")
        if not any(p["claim_state"] == "independently_reviewed" for p in record["pathways"]):
            raise ValueError("verified implementation authority needs a reviewed actor pathway")

    if qualification["duty_type"] == "mandatory" and (
        not review_complete
        or not any(
            p["claim_state"] == "independently_reviewed"
            and p["duty_character"] == "mandatory"
            for p in record["pathways"]
        )
    ):
        raise ValueError("mandatory duty requires reviewed statutory and actor basis")

    if qualification["enforcement_route"] == "qualified":
        if not (review_complete and receipt is not None and receipt["enforcement_approved"]):
            raise ValueError("enforcement qualification requires approved review receipt")
        if not record["pathways"]:
            raise ValueError("qualified enforcement requires an identified actor pathway")
        if not any(
            p["claim_state"] == "independently_reviewed"
            and p["standing"] in {"verified", "not_required"}
            and p.get("exhaustion_status") in {"not_required", "satisfied", "exception_reviewed"}
            for p in record["pathways"]
        ):
            raise ValueError("qualified enforcement requires reviewed standing and exhaustion")

    for pathway in record["pathways"]:
        if pathway["claim_state"] == "independently_reviewed" and not review_complete:
            raise ValueError("reviewed pathway requires independent record qualification")
        if pathway["duty_character"] == "mandatory" and not review_complete:
            raise ValueError("mandatory actor obligation requires independent review")
        if pathway["claim_state"] == "independently_reviewed" and pathway["standing"] == "unknown":
            raise ValueError("reviewed pathway cannot have unknown standing")
