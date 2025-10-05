import aiosqlite
import json
from datetime import datetime

from .settings import settings

DATABASE_URL = settings.DATABASE_URL.replace("sqlite+aiosqlite://", "")

async def init_db():
    async with aiosqlite.connect(DATABASE_URL) as db:
        await db.execute("""
        CREATE TABLE IF NOT EXISTS ideas (
            id TEXT PRIMARY KEY,
            text TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        """)
        await db.execute("""
        CREATE TABLE IF NOT EXISTS artifacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            idea_id TEXT NOT NULL,
            type TEXT NOT NULL, -- 'understand_json', 'plan_json', 'svg_a', 'svg_b'
            content TEXT NOT NULL,
            pipeline_version TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (idea_id) REFERENCES ideas (id)
        );
        """)
        await db.commit()

async def save_idea(idea_id: str, text: str):
    async with aiosqlite.connect(DATABASE_URL) as db:
        await db.execute(
            "INSERT OR REPLACE INTO ideas (id, text, created_at) VALUES (?, ?, ?)",
            (idea_id, text, datetime.utcnow().isoformat())
        )
        await db.commit()

async def save_artifact(idea_id: str, type: str, content: dict | str, pipeline_version: str):
    content_str = json.dumps(content) if isinstance(content, dict) else content
    async with aiosqlite.connect(DATABASE_URL) as db:
        await db.execute(
            "INSERT INTO artifacts (idea_id, type, content, pipeline_version, created_at) VALUES (?, ?, ?, ?, ?)",
            (idea_id, type, content_str, pipeline_version, datetime.utcnow().isoformat())
        )
        await db.commit()

async def get_artifact(idea_id: str, type: str):
    async with aiosqlite.connect(DATABASE_URL) as db:
        cursor = await db.execute(
            "SELECT content FROM artifacts WHERE idea_id = ? AND type = ? ORDER BY created_at DESC LIMIT 1",
            (idea_id, type)
        )
        row = await cursor.fetchone()
        if row:
            content = row[0]
            try:
                return json.loads(content)
            except json.JSONDecodeError:
                return content
        return None
