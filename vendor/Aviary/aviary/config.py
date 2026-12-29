import os
from pathlib import Path
from dotenv import load_dotenv

# Base paths
PROJECT_ROOT = Path(__file__).resolve().parent.parent
PERSONAS_DIR = PROJECT_ROOT / "personas"
CRAWLER_DIR = PROJECT_ROOT / "crawler"
OUTREACH_DIR = PROJECT_ROOT / "outreach"
AVIARY_DB_PATH = OUTREACH_DIR / "data" / "aviary.db"

# Load .env
load_dotenv(PROJECT_ROOT / ".env")
load_dotenv(OUTREACH_DIR / ".env")

# Settings
CRAWLER_API_KEY = os.getenv("CRAWLER_API_KEY", os.getenv("FIRECRAWL_API_KEY", ""))
CRAWLER_API_URL = os.getenv("CRAWLER_API_URL", os.getenv("FIRECRAWL_API_URL", "https://api.firecrawl.dev"))

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

DEFAULT_PERSONA = "sales-outbound-strategist"
