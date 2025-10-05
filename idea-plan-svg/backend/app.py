import uuid
import logging
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware

from .settings import settings

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
from .schemas import (
    IdeaRequest, PlanRequest, UnderstandSchema, PlanSchema, 
    SvgA_Request, SvgB_Request, SvgQaRequest, PatchArray
)
from .llm_client import llm_client
from . import storage
from .svg_gen import render_svg_a, render_svg_b
from .svg_qa import run_qa_and_fix

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PIPELINE_VERSION = "0.1.0"

@app.on_event("startup")
async def startup_event():
    await storage.init_db()

@app.post("/api/asr", response_model=dict)
async def asr_stub(request: IdeaRequest):
    # Stub: just normalizes and returns the text
    return {"text": request.text.strip()}

@app.post("/api/understand", response_model=UnderstandSchema)
async def understand_idea(request: IdeaRequest):
    idea_id = request.idea_id or str(uuid.uuid4())
    logger.info(f"🚀 PIPELINE START - Processing idea: {idea_id}")
    logger.info(f"📝 INPUT: User idea text (length: {len(request.text)} chars)")
    
    try:
        logger.info("🤖 LLM LAYER 1: Sending idea to GPT-4.1-mini for understanding & feedback...")
        response_json = llm_client.get_understanding(request.text, idea_id, PIPELINE_VERSION)
        logger.info(f"✅ LLM LAYER 1 SUCCESS: Generated understanding with {len(response_json.key_entities)} entities, {len(response_json.relationships)} relationships")
        logger.info(f"📊 AI Feedback generated: {len(response_json.ai_feedback.what_works)} strengths, {len(response_json.ai_feedback.risks)} risks")
        
        await storage.save_idea(idea_id, request.text)
        await storage.save_artifact(idea_id, 'understand_json', response_json.model_dump(), PIPELINE_VERSION)
        logger.info(f"💾 OUTPUT 1 SAVED: Understanding data stored for idea {idea_id}")
        
        return response_json
    except Exception as e:
        logger.error(f"❌ LLM LAYER 1 FAILED: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/plan", response_model=PlanSchema)
async def create_plan(request: PlanRequest):
    logger.info(f"🎯 LLM LAYER 2: Converting understanding to actionable plan for idea {request.idea_id}")
    logger.info(f"📥 INPUT: Understanding JSON with {len(request.understand_json.key_entities)} entities")
    
    try:
        logger.info("🤖 LLM LAYER 2: Sending understanding data to GPT-4.1-mini for task planning...")
        response_json = llm_client.get_plan(request.understand_json, request.idea_id, PIPELINE_VERSION)
        logger.info(f"✅ LLM LAYER 2 SUCCESS: Generated {len(response_json.tasks)} main tasks")
        
        total_subtasks = sum(len(task.subtasks) for task in response_json.tasks)
        logger.info(f"📋 Plan details: {total_subtasks} total subtasks across {len(response_json.tasks)} main tasks")
        
        await storage.save_artifact(request.idea_id, 'plan_json', response_json.model_dump(), PIPELINE_VERSION)
        logger.info(f"💾 OUTPUT 3 SAVED: Plan data stored for idea {request.idea_id}")
        
        return response_json
    except Exception as e:
        logger.error(f"❌ LLM LAYER 2 FAILED: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/svgA")
async def generate_svg_a(request: SvgA_Request):
    idea_id = request.understand_json.provenance.idea_id
    logger.info(f"🎨 SVG GENERATION A: Creating idea visualization for {idea_id}")
    logger.info(f"📐 Layout input: {len(request.layout.nodes)} nodes, {len(request.layout.edges)} edges")
    
    try:
        logger.info("🔧 SVG LAYER 1: Generating SVG from understanding data...")
        meta = {"pipeline_version": PIPELINE_VERSION}
        svg_content = render_svg_a(request.understand_json, request.layout.model_dump(), meta)
        logger.info(f"✅ SVG LAYER 1 SUCCESS: Generated SVG ({len(svg_content)} chars)")
        
        logger.info("🔍 SVG QA LAYER: Running quality assurance checks...")
        final_svg, qa_report, is_clean = run_qa_and_fix(svg_content)
        
        if is_clean:
            logger.info("✅ SVG QA SUCCESS: SVG passed all quality checks")
        else:
            logger.info(f"🔧 SVG QA FIXED: {qa_report}")
        
        await storage.save_artifact(idea_id, 'svg_a', final_svg, PIPELINE_VERSION)
        logger.info(f"💾 OUTPUT 2 SAVED: Idea SVG stored for {idea_id}")
        
        return Response(content=final_svg, media_type="image/svg+xml")
    except Exception as e:
        logger.error(f"❌ SVG GENERATION A FAILED: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/svgB")
async def generate_svg_b(request: SvgB_Request):
    idea_id = request.plan_json.provenance.idea_id
    logger.info(f"📋 SVG GENERATION B: Creating task plan visualization for {idea_id}")
    logger.info(f"📐 Layout input: {len(request.layout.lanes)} lanes")
    
    # DEBUG: Log the actual lanes data
    for i, lane in enumerate(request.layout.lanes):
        logger.info(f"🔍 Lane {i}: {lane.get('task_id', 'NO_ID')} - {lane.get('title', 'NO_TITLE')} - subtasks: {len(lane.get('subtasks', []))}")
    logger.info(f"🎨 Canvas size: {request.layout.canvas}")
    
    # Add fallback for empty lanes
    if len(request.layout.lanes) == 0:
        logger.warning("⚠️ Missing layout.lanes - generating fallback layout")
        # Create simple fallback layout
        fallback_lanes = []
        for i, task in enumerate(request.plan_json.tasks):
            fallback_lanes.append({
                "task_id": task.id,
                "x": 50 + (i % 3) * 300,
                "y": 50 + (i // 3) * 200,
                "w": 280,
                "h": 150,
                "title": task.title,
                "subtasks": [
                    {
                        "id": subtask.id,
                        "title": subtask.title,
                        "x": 10,
                        "y": 40 + (j * 25),
                        "w": 260,
                        "h": 20
                    }
                    for j, subtask in enumerate(task.subtasks)
                ]
            })
        
        # Update the layout with fallback
        request.layout.lanes = fallback_lanes
        logger.info(f"🔧 Fallback layout created: {len(fallback_lanes)} lanes")
    
    try:
        logger.info("🔧 SVG LAYER 2: Generating SVG from plan data...")
        meta = {"pipeline_version": PIPELINE_VERSION}
        svg_content = render_svg_b(request.plan_json, request.layout.model_dump(), meta)
        logger.info(f"✅ SVG LAYER 2 SUCCESS: Generated plan SVG ({len(svg_content)} chars)")
        
        logger.info("🔍 SVG QA LAYER: Running quality assurance checks...")
        final_svg, qa_report, is_clean = run_qa_and_fix(svg_content)
        
        if is_clean:
            logger.info("✅ SVG QA SUCCESS: Plan SVG passed all quality checks")
        else:
            logger.info(f"🔧 SVG QA FIXED: {qa_report}")
        
        await storage.save_artifact(idea_id, 'svg_b', final_svg, PIPELINE_VERSION)
        logger.info(f"💾 OUTPUT 4 SAVED: Plan SVG stored for {idea_id}")
        
        return Response(content=final_svg, media_type="image/svg+xml")
    except Exception as e:
        logger.error(f"❌ SVG GENERATION B FAILED: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/svg/qa")
async def qa_svg(request: SvgQaRequest):
    final_svg, report, is_clean = run_qa_and_fix(request.svg_text)
    return {"svg": final_svg, "report": report, "is_clean": is_clean}

@app.post("/api/patches")
async def apply_patches(patches: PatchArray):
    # This is a stub. A real implementation would be much more complex.
    # It would involve loading the specific JSON/SVG artifact, applying
    # each patch sequentially, and saving the new version.
    print(f"Received {len(patches.patches)} patches. Applying them is not yet implemented.")
    # For now, just acknowledge the request
    return {"status": "received", "message": "Patch application is a stub and not yet implemented."}
