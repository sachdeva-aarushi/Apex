"""Database package with Supabase client and typed query helpers."""
from .supabase_client import get_supabase_client
from . import queries

__all__ = ["get_supabase_client", "queries"]
