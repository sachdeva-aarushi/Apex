"""
Supabase client singleton provider using service role key for administrative operations.
"""

import os
from functools import lru_cache
from supabase import Client, create_client
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "http://localhost:54321")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "default-dev-service-key")


@lru_cache(maxsize=1)
def get_supabase_client() -> Client:
    """
    Return a cached Supabase client instance initialized with service credentials.
    """
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
