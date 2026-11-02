"""
Root proxy entrypoint for deployment platforms (Render, Heroku, Railway)
that execute `uvicorn main:app` from the repository root instead of `/backend`.
"""

import os
import sys

root_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.join(root_dir, "backend")

# Ensure backend directory takes precedence and change working directory
sys.path = [p for p in sys.path if os.path.abspath(p) != root_dir]
sys.path.insert(0, backend_dir)
os.chdir(backend_dir)

import main as backend_main
app = backend_main.app

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port, reload=False)
