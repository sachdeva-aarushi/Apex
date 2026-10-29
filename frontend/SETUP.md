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

Before starting either service, copy the `environment configuration templates:

### 1. Backend (`backend/.`env`)

Copy `backend/.`env.example` to `backend/.`env`:
```bash
cp backend/.`env.example backend/.`env
```

| Variable | Description | Default / Example |
|---|---|---|
| `SUPABASE_URL` | Supabase project URL | `https://your-project.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role API key | `eyJhbGciOiJIUzI1Ni...` |
| `SUPABASE_JWT_SECRET` | Supabase JWT Secret for token verification | `super-secret-jwt-token...` |
| `GROQ_API_KEY` | Groq LLM API Key (for Llama 3.1) | `gsk_...` |
| `FRONTEND_URL` | Frontend address for CORS | `http://localhost:3000` |
| `EMBEDDING_MODEL` | Sentence-Transformers model identifier | `sentence-transformers/all-MiniLM-L6-v2` |
| `RAG_STORAGE_BACKEND` | Local vector index vs Supabase pgvector (`local` or `supabase`) | `local` |
| `EMBEDDING_DIMENSION` | Embedding vector dimension | `384` |
| `ENABLE_LIVE_LLM_TESTS` | Run optional live Groq tests during pytest (`1` or `0`) | `0` |
| `PORT` | FastAPI server listening port | `8000` |

### 2. Frontend (`frontend/.`env.local`)

Copy `frontend/.`env.local.example` to `frontend/.`env.local`:
```bash
cp frontend/.`env.local.example frontend/.`env.local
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

# 2. Create and activate virtual `environment
# Windows (PowerShell):
python -m v`env v`env
.\v`env\Scripts\Activate.ps1

# macOS / Linux:
# python3 -m v`env v`env
# source v`env/bin/activate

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
````

---

## RADIX Backend Components & Local RAG

APEX / RADIX features modular backend intelligence components:

### 1. Resume Parsing & Structured Information Extraction
- **Endpoint**: `POST /api/v1/resume/parse` (Legacy alias: `/resume/upload`)
- **Capabilities**: Parses PDF and DOCX resumes with zero-hallucination guarantees. Extracts contact information, education history, work experience, internships, technical projects, programming languages, frameworks, developer tools, certifications, and achievements.
- **Robustness**: Scanned PDF image detection with warning headers, file size limits (10 MB), and Pydantic v2 contract validation.

### 2. Job Description Analytics
- **Endpoint**: `POST /api/v1/jd/analyze` (Legacy alias: `/jd/upload`)
- **Capabilities**: Accepts raw text or uploaded documents. Extracts job title, company name, role summary, mandatory vs. preferred skills, education & experience requirements, key responsibilities, qualifications, and automatically infers seniority levels (Intern, Entry-Level, Mid-Level, Senior, Lead/Staff, Director/Executive).

### 3. RAG-Based Contextual Skill Extraction & Normalization
- **Endpoints**:
  - `POST /api/v1/rag/search`: Semantic vector retrieval across indexed documents.
  - `POST /api/v1/rag/extract-skills`: Grounded contextual skill extraction with source file and chunk citations.
  - `POST /api/v1/rag/ingest/text`: Ingest raw document chunks into local vector store.
  - `POST /api/v1/rag/ingest/directory`: Ingest all files from a directory.
  - `GET /api/v1/rag/stats`: Vector store status, index count, and embedding dimensions.
- **Local Storage Engine**: NumPy-based cosine similarity vector store requiring **zero external database dependencies** (`RAG_STORAGE_BACKEND=local`).
- **Embedding Model**: `sentence-transformers/all-MiniLM-L6-v2` (384-dimensional dense vectors).

---

## Testing & Evaluation

### Running Automated Pytest Suite
Run the test suite inside the backend virtual `environment:

```powershell
cd backend
$`env:PYTHONPATH='backend'
$`env:HF_HUB_OFFLINE='1'
$`env:USE_MOCK_LLM='1'
.\v`env\Scripts\python.exe -m pytest tests/ -v
``

### Testing Modes
- **Mode 1: Local / Mocked Tests (Default)**: Runs without requiring external LLM API keys. Validates document extraction, embeddings, local vector retrieval, taxonomy normalization, and API routes deterministically.
- **Mode 2: Real LLM Tests (Optional)**: To exercise live Groq LLM inference, configure your `GROQ_API_KEY` in `backend/.`env` and execute:
  ```powershell
  $`env:ENABLE_LIVE_LLM_TESTS='1'
  pytest tests/test_llm_provider.py -v
  ``

---

## RAG Retrieval Evaluation CLI

To run the retrieval evaluation benchmark against all 6 actual sample JDs in `data/jd_samples`:

```powershell
cd backend
python evaluate_rag.py --top-k 3
``

This ingests:
- `google_data_scientist.txt`
- `google_swe.txt`
- `microsoft_data_analyst.txt`
- `microsoft_swe.txt`
- `oracle_asa.txt`
- `oracle_ase.txt`

And computes:
- **Hit Rate@K**
- **Precision@K**
- **Recall@K**
- **Mean Reciprocal Rank (MRR)**

---

## Switching Storage Backends: Local to Supabase

The retrieval and storage layer is fully decoupled via the abstract vector store interface.
- To run locally without Supabase:
  ``env
  RAG_STORAGE_BACKEND=local
  ``
- When Supabase credentials with pgvector become available:
  ``env
  RAG_STORAGE_BACKEND=supabase
  SUPABASE_URL=https://your-project.supabase.co
  SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
  ``
The system will route queries through the Supabase pgvector adapter (`match_documents` RPC) without altering service or API contracts.

