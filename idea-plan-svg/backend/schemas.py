from pydantic import BaseModel, Field
from typing import List, Dict, Any, Literal

# --- SCHEMA_UNDERSTAND --- #

class AIFeedback(BaseModel):
    what_works: List[str]
    risks: List[str]
    tradeoffs: List[str]
    suggestions: List[str]

class Provenance(BaseModel):
    idea_id: str
    pipeline_version: str

class UnderstandSchema(BaseModel):
    summary_bullets: List[str] = Field(..., min_length=6, max_length=10)
    key_entities: List[str]
    relationships: List[str]
    main_flows: List[str]
    ai_feedback: AIFeedback
    open_questions: List[str]
    provenance: Provenance

# --- SCHEMA_PLAN --- #

class Subtask(BaseModel):
    id: str
    title: str
    what: str
    why: str
    tips: List[str]
    acceptance_criteria: List[str]

class Task(BaseModel):
    id: str
    title: str
    what: str
    why: str
    tips: List[str]
    acceptance_criteria: List[str]
    subtasks: List[Subtask] = Field(..., min_length=2, max_length=6)

class PlanSchema(BaseModel):
    tasks: List[Task] = Field(..., min_length=4, max_length=8)
    provenance: Provenance

# --- PATCH_ARRAY --- #

PatchOperation = Literal[
    "update_node_text", "rename_task", "rename_subtask", "move_node",
    "add_task", "remove_task", "add_subtask", "remove_subtask",
    "set_lane_width", "set_box_xywh"
]

class Patch(BaseModel):
    op: PatchOperation
    path: str
    value: Any

class PatchArray(BaseModel):
    patches: List[Patch]

# --- API Request/Response Models --- #

class IdeaRequest(BaseModel):
    text: str
    idea_id: str | None = None

class PlanRequest(BaseModel):
    understand_json: UnderstandSchema
    idea_id: str

class Layout(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    canvas: Dict[str, Any]

class SvgA_Request(BaseModel):
    understand_json: UnderstandSchema
    layout: Layout

class LaneLayout(BaseModel):
    lanes: List[Dict[str, Any]]
    canvas: Dict[str, Any]

class SvgB_Request(BaseModel):
    plan_json: PlanSchema
    layout: LaneLayout

class SvgQaRequest(BaseModel):
    svg_text: str
