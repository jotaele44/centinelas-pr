"""Negative and compatibility tests for the internal legal-intelligence projection."""

import copy
import json
from pathlib import Path

import pytest
from jsonschema import ValidationError

from centinelas.legal_intelligence import validate_candidate

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = json.loads((ROOT / "schemas/legal_intelligence_candidate.v0.1.schema.json").read_text())
BASE = json.loads((ROOT / "tests/fixtures/legal_intelligence_candidate_v0_1.json").read_text())


def test_unverified_fixture_is_accepted_without_legal_promotion():
    validate_candidate(BASE, SCHEMA)


def test_legacy_tier_does_not_prove_legal_applicability():
    row = copy.deepcopy(BASE)
    row["source"]["legacy_evidence_tier"] = "T1"
    row["qualification"]["applicability"] = "applicable"
    row["qualification"]["enforcement_route"] = "qualified"
    with pytest.raises(ValueError, match="enforcement qualification"):
        validate_candidate(row, SCHEMA)


@pytest.mark.parametrize("dimension,state", [
    ("implementation_authority", "verified"),
    ("duty_type", "mandatory"),
    ("enforcement_route", "qualified"),
])
def test_unsupported_legal_promotions_fail_closed(dimension, state):
    row = copy.deepcopy(BASE)
    row["qualification"][dimension] = state
    with pytest.raises(ValueError):
        validate_candidate(row, SCHEMA)


def test_no_authoritative_citation_rejected():
    row = copy.deepcopy(BASE)
    row["citation"]["quoted_text"] = ""
    with pytest.raises(ValidationError):
        validate_candidate(row, SCHEMA)


def test_citation_from_other_document_rejected():
    row = copy.deepcopy(BASE)
    row["citation"]["document_identity"] = "another-document"
    with pytest.raises(ValueError, match="citation identity"):
        validate_candidate(row, SCHEMA)


def test_unverified_effective_date_or_jurisdiction_cannot_be_reviewed():
    row = copy.deepcopy(BASE)
    row["review_state"] = "independently_reviewed"
    with pytest.raises(ValueError, match="independent review"):
        validate_candidate(row, SCHEMA)


def test_unknown_actor_or_implicit_execution_authority_rejected():
    row = copy.deepcopy(BASE)
    row["pathways"] = [{
        "actor_level": "invented_government",
        "initiator": "actor",
        "decision_maker": "actor",
        "executor": "actor",
        "duty_character": "mandatory",
        "standing": "unknown",
        "forum": "unknown",
        "authority_provision": "synthetic",
        "claim_state": "research_candidate",
    }]
    with pytest.raises(ValidationError):
        validate_candidate(row, SCHEMA)


def test_optional_signal_id_can_be_null_without_creating_new_signal():
    row = copy.deepcopy(BASE)
    row["signal_id"] = None
    validate_candidate(row, SCHEMA)


def test_schema_does_not_change_existing_signal_or_federation_streams():
    signal = json.loads((ROOT / "schemas/signal.schema.json").read_text())
    exported = json.loads((ROOT / "schemas/federation_export_manifest.schema.json").read_text())
    assert "signal_id" in signal["required"] and "matter_id" in signal["required"]
    assert "legal_intelligence" not in exported["properties"]["files"]["items"]["properties"]["stream"]["enum"]


def test_invalid_retrieval_datetime_fails_format_validation():
    row = copy.deepcopy(BASE)
    row["source"]["retrieved_at"] = "2026-99-99"
    with pytest.raises(ValueError, match="not a valid datetime"):
        validate_candidate(row, SCHEMA)


@pytest.mark.parametrize("validity", ["unknown", "proposed", "repealed"])
def test_ineffective_statute_cannot_acquire_independent_review(validity):
    row = copy.deepcopy(BASE)
    row["review_state"] = "independently_reviewed"
    row["source"]["original_bytes_verified"] = True
    row["legal_reference"].update({
        "effective_date_checked_at": "2026-12-28T12:00:00Z",
        "amendment_reviewed": True,
        "controlling_authority_reviewed": True,
    })
    row["qualification"].update({
        "source_authenticity": "verified",
        "statutory_validity": validity,
        "applicability": "applicable",
        "interpretation": "independently_reviewed",
    })
    row["review_receipt"] = {
        "reviewer_id": "synthetic-independent-reviewer",
        "reviewed_at": "2026-12-28T12:00:00Z",
        "source_authenticity_verified": True,
        "effective_text_verified": True,
        "amendments_checked": True,
        "jurisdiction_checked": True,
        "material_case_law_checked": True,
        "standing_checked": True,
        "enforcement_approved": False,
    }
    with pytest.raises(ValueError, match="independent review"):
        validate_candidate(row, SCHEMA)


def test_verified_actor_authority_without_pathway_rejected():
    row = copy.deepcopy(BASE)
    row["qualification"]["implementation_authority"] = "verified"
    with pytest.raises(ValueError, match="actor pathways"):
        validate_candidate(row, SCHEMA)


def test_mandatory_actor_duty_with_only_unreviewed_path_rejected():
    row = copy.deepcopy(BASE)
    row["qualification"]["duty_type"] = "mandatory"
    row["pathways"] = [{
        "actor_level": "agency",
        "initiator": "synthetic initiator",
        "decision_maker": "synthetic decision maker",
        "executor": "synthetic executor",
        "duty_character": "mandatory",
        "standing": "unknown",
        "forum": "synthetic forum",
        "authority_provision": "synthetic-1",
        "claim_state": "research_candidate",
    }]
    with pytest.raises(ValueError, match="mandatory duty"):
        validate_candidate(row, SCHEMA)


def test_unzoned_retrieval_timestamp_rejected():
    row = copy.deepcopy(BASE)
    row["source"]["retrieved_at"] = "2026-12-28T12:00:00"
    with pytest.raises(ValueError, match="requires a timezone"):
        validate_candidate(row, SCHEMA)
