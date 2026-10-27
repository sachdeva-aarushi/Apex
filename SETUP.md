# APEX Local Development Setup Guide

This guide walks you through setting up and running the APEX full-stack career intelligence platform locally.

---

## 📋 Prerequisites

- **Node.js**: v18+ or v20+ LTS
- **Python**: 3.11+
- **Docker** (Optional, for running local pgvector database)
- **Git**

---

## 🔐 Environment Variables Checklist

Before starting either service, copy the environment configuration templates:

### 1. Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:
```bash
cp backend/.env.example backend/.env
```

| Variable | Description | Default / Example |
|---|---|---|
| `SUPABASE_URL` | Supabase project URL | `https://your-project.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role API key | `eyJhbGciOiJIUzI1Ni...` |
| `SUPABASE_JWT_SECRET` | Supabase JWT Secret for token verification | `super-secret-jwt-token...` |
| `GROQ_API_KEY` | Groq LLM API Key (for Llama 3.1) | `gsk_...` |
| `FRONTEND_URL` | Frontend address for CORS | `http://localhost:3000` |
| `EMBEDDING_MODEL` | Sentence-Transformers model name | `all-MiniLM-L6-v2` |
| `PORT` | FastAPI server listening port | `8000` |

### 2. Frontend (`frontend/.env.local`)

Copy `frontend/.env.local.example` to `frontend/.env.local`:
```bash
cp frontend/.env.local.example frontend/.env.local
```

| Variable | Description | Default / Example |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase project URL | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase Anon API key | `eyJhbGciOiJIUzI1Ni...` |
| `NEXT_PUBLIC_API_URL` | APEX FastAPI Backend URL | `http://localhost:8000` |

---

## 🚀 Running the Services

Open two separate terminal windows for frontend and backend.

### Terminal 1: Backend Service (Port 8000)

```bash
# 1. Navigate to backend directory
cd backend

# 2. Create and activate virtual environment
# Windows (PowerShell):
python -m venv venv
.\venv\Scripts\Activate.ps1

# macOS / Linux:
# python3 -m venv venv
# source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Start the FastAPI development server with auto-reload
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

- **Healthcheck Endpoint:** [http://localhost:8000/health](http://localhost:8000/health)
- **Interactive OpenAPI Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Terminal 2: Frontend Service (Port 3000)

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install Node dependencies
npm install

# 3. Launch Next.js 14 App Router development server
npm run dev
```

- **Candidate Web Application:** [http://localhost:3000](http://localhost:3000)
- **Command Dashboard:** [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

---

## 🗄️ Database & Seeding (Optional)

If running a local PostgreSQL container with pgvector instead of Supabase Cloud:

```bash
# Start local pgvector instance via Docker Compose
docker-compose up -d

# Seed skill master categories and benchmarks
python data/seed/seed_skill_levels.py

# Seed company evaluation profiles and embeddings
python data/seed/seed_companies.py
```
