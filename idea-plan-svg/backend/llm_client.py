import httpx
from openai import OpenAI
from pydantic import BaseModel
import json
import logging

from .settings import settings
from .schemas import UnderstandSchema, PlanSchema

logger = logging.getLogger(__name__)

class LLMClient:
    def __init__(self):
        if not settings.OPENAI_API_KEY:
            raise ValueError("OPENAI_API_KEY environment variable not set.")
        
        # Using httpx.Client for synchronous requests in this example
        # For a production FastAPI app, you'd want openai.AsyncOpenAI
        self.client = OpenAI(
            api_key=settings.OPENAI_API_KEY,
            base_url=settings.OPENAI_API_BASE,
        )

    def _call_openai_structured(
        self, system_prompt: str, user_prompt: str, response_model: BaseModel, call_type: str
    ):
        logger.info(f"🔄 {call_type}: Making OpenAI API call to {settings.LLM_MODEL}")
        logger.info(f"📤 Request: System prompt ({len(system_prompt)} chars), User prompt ({len(user_prompt)} chars)")
        
        for attempt in range(2): # Retry once
            try:
                logger.info(f"🌐 API Call attempt {attempt + 1}/2...")
                response = self.client.chat.completions.create(
                    model=settings.LLM_MODEL,
                    response_format={"type": "json_object"},
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=0.1,
                )
                
                logger.info(f"📥 OpenAI Response: {response.usage.total_tokens} tokens used")
                response_dict = json.loads(response.choices[0].message.content)
                logger.info(f"📊 JSON Response: {len(str(response_dict))} chars")
                
                # Validate the response against the Pydantic schema
                validated_response = response_model.model_validate(response_dict)
                logger.info(f"✅ {call_type}: Schema validation successful")
                return validated_response
                
            except Exception as e:
                logger.warning(f"⚠️ {call_type} attempt {attempt + 1} failed: {e}")
                if attempt == 1:  # Last attempt
                    logger.error(f"❌ {call_type}: All attempts failed")
        
        raise ValueError(f"Failed to get a valid response from OpenAI after retries for {call_type}")

    def get_understanding(self, idea_text: str, idea_id: str, pipeline_version: str) -> UnderstandSchema:
        system_prompt = f"""You are an IdeaAnalyst. Your task is to analyze a user's idea and respond ONLY with a valid JSON object that conforms to the provided schema. Do not add any commentary. The current pipeline version is {pipeline_version}. The idea ID is {idea_id}.

SCHEMA:
{json.dumps(UnderstandSchema.model_json_schema(), indent=2)}"""
        
        user_prompt = f"Here is the user's idea: \n\n---\n{idea_text}\n---"
        
        return self._call_openai_structured(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            response_model=UnderstandSchema,
            call_type="IDEA_UNDERSTANDING"
        )

    def get_plan(self, understand_json: UnderstandSchema, idea_id: str, pipeline_version: str) -> PlanSchema:
        system_prompt = f"""You are a Planner. Your task is to take an analyzed idea and create a detailed project plan. Respond ONLY with a valid JSON object that conforms to the provided schema. Do not add any commentary. The current pipeline version is {pipeline_version}. The idea ID is {idea_id}.

SCHEMA:
{json.dumps(PlanSchema.model_json_schema(), indent=2)}"""
        
        user_prompt = f"Here is the analyzed idea:\n\n---\n{understand_json.model_dump_json(indent=2)}\n---"

        return self._call_openai_structured(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            response_model=PlanSchema,
            call_type="TASK_PLANNING"
        )

    def fix_svg(self, svg_text: str, qa_report: str) -> str:
        logger.info(f"🔧 SVG_FIX: Attempting LLM-based SVG repair")
        logger.info(f"📋 QA Report: {qa_report}")
        
        system_prompt = f"""You are an SVGQA agent. Your task is to minimally fix an SVG file based on a QA report. You must only modify attributes or very small parts of the SVG. Do not change the structure. Respond ONLY with the raw, fixed SVG code.

Here are the validation errors:
{qa_report}
"""
        user_prompt = f"Here is the SVG to fix:\n\n---\n{svg_text}\n---"

        try:
            logger.info(f"🌐 SVG_FIX: Making OpenAI API call...")
            response = self.client.chat.completions.create(
                model=settings.LLM_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.0,
            )
            
            fixed_svg = response.choices[0].message.content
            logger.info(f"✅ SVG_FIX: LLM returned fixed SVG ({len(fixed_svg)} chars)")
            return fixed_svg
            
        except Exception as e:
            logger.error(f"❌ SVG_FIX: LLM fix failed: {e}")
            return svg_text  # Return original if fix fails

llm_client = LLMClient()
