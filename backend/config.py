import os
from dotenv import load_dotenv

# Load environment variables from a .env file (if present)
load_dotenv()

# Read required API key
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    raise RuntimeError("GOOGLE_API_KEY is missing in environment variables")


# Optional Flask config helper (kept minimal). This file's primary
# responsibility is environment variable loading/validation.
class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret")
    FLASK_ENV = os.getenv("FLASK_ENV", "development")
    DEBUG = os.getenv("DEBUG", "false").lower() in ("1", "true", "yes")
    PORT = int(os.getenv("PORT", 5000))
    