import pytest
from pydantic import ValidationError

from backend.schemas import UnderstandSchema, PlanSchema

# Minimal valid data for testing
VALID_UNDERSTAND_DATA = {
    "summary_bullets": ["a"] * 6,
    "key_entities": ["e1"],
    "relationships": ["r1"],
    "main_flows": ["f1"],
    "ai_feedback": {
        "what_works": ["ww1"],
        "risks": ["r1"],
        "tradeoffs": ["t1"],
        "suggestions": ["s1"]
    },
    "open_questions": ["q1"],
    "provenance": {"idea_id": "test-id", "pipeline_version": "0.1.0"}
}

VALID_PLAN_DATA = {
    "tasks": [
        {
            "id": "t1", "title": "T1", "what": "w", "why": "w", "tips": [], "acceptance_criteria": [],
            "subtasks": [
                {"id": "s1", "title": "S1", "what": "w", "why": "w", "tips": [], "acceptance_criteria": []},
                {"id": "s2", "title": "S2", "what": "w", "why": "w", "tips": [], "acceptance_criteria": []}
            ]
        }
    ] * 4,
    "provenance": {"idea_id": "test-id", "pipeline_version": "0.1.0"}
}

def test_understand_schema_valid():
    try:
        UnderstandSchema.model_validate(VALID_UNDERSTAND_DATA)
    except ValidationError as e:
        pytest.fail(f"Valid UnderstandSchema data failed validation: {e}")

def test_understand_schema_invalid():
    invalid_data = VALID_UNDERSTAND_DATA.copy()
    invalid_data["summary_bullets"] = [] # Too few
    with pytest.raises(ValidationError):
        UnderstandSchema.model_validate(invalid_data)

def test_plan_schema_valid():
    try:
        PlanSchema.model_validate(VALID_PLAN_DATA)
    except ValidationError as e:
        pytest.fail(f"Valid PlanSchema data failed validation: {e}")

def test_plan_schema_invalid():
    invalid_data = VALID_PLAN_DATA.copy()
    invalid_data["tasks"] = [] # Too few
    with pytest.raises(ValidationError):
        PlanSchema.model_validate(invalid_data)
