import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from .env file
env_path = Path('.') / '.env'
load_dotenv(dotenv_path=env_path)

class Settings:
    PROJECT_NAME: str = "Idea to Plan SVG"
    PROJECT_VERSION: str = "0.1.0"

    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY")
    OPENAI_API_BASE: str = os.getenv("OPENAI_API_BASE", "https://api.openai.com/v1")
    LLM_MODEL: str = "gpt-4.1-mini"

    DATABASE_URL = "sqlite+aiosqlite:///./db.sqlite3"

settings = Settings()
