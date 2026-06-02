import os
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
SECRET_KEY = os.getenv("SECRET_KEY", "change-this-secret-key-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

RECEPTIONIST_USERNAME = os.getenv("RECEPTIONIST_USERNAME", "receptionist")
RECEPTIONIST_PASSWORD = os.getenv("RECEPTIONIST_PASSWORD", "Admin@123")
