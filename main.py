"""
Root proxy entrypoint for deployment platforms (Render, Heroku, Railway)
that execute `uvicorn main:app` from the repository root instead of `/backend`.
"""

import importlib.util
import os
import sys

print("[Render Startup] Loading root proxy main.py...")

root_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.join(root_dir, "backend")

# Ensure backend directory is first in sys.path
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

# Switch working directory to backend so all relative data & prompt paths resolve
os.chdir(backend_dir)

# Load backend/main.py under a distinct namespace to avoid circular collision with root "main"
backend_main_path = os.path.join(backend_dir, "main.py")
spec = importlib.util.spec_from_file_location("backend_app_main", backend_main_path)
if spec is None or spec.loader is None:
    raise ImportError(f"Could not load backend entrypoint from {backend_main_path}")

backend_module = importlib.util.module_from_spec(spec)
sys.modules["backend_app_main"] = backend_module
spec.loader.exec_module(backend_module)

# Expose the FastAPI app instance for uvicorn
app = backend_module.app

print(f"[Render Startup] Successfully loaded FastAPI app: '{app.title}' (version {app.version}). Ready to accept traffic.")

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    print(f"[Render Startup] Launching uvicorn on 0.0.0.0:{port}...")
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
