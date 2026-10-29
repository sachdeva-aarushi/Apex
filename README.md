<div align="center">

# APEX — Adaptive Profile & Experience eXaminer

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python Version](https://img.shields.io/badge/python-3.11%2B-blue.svg)](https://www.python.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20pgvector-3ECF8E?logo=supabase)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38BDF8?logo=tailwind-css)](https://tailwindcss.com/)
[![LangChain](https://img.shields.io/badge/LangChain-0.2-1C3C3C?logo=chainlink)](https://www.langchain.com/)

> *"Know where you stand. Know where you’re going."*

</div>

---

## What is APEX?

APEX (**A**daptive **P**rofile & **E**xperience e**X**aminer) is an enterprise-grade, candidate-facing career intelligence and hiring alignment platform. Traditional job portals tell candidates *what* jobs are open; APEX tells job seekers not just whether they are technically qualified for a role, but whether the hiring company is genuinely right for them—synthesizing real hiring data, multi-dimensional skill benchmarks, culture fit scoring, and LLM-powered gap analysis into a unified dashboard.

Most candidate tools operate as black boxes, rejecting applicants with binary pass/fail triggers. APEX shifts the paradigm by introducing **two-dimensional readiness scoring**, transparent LLM resume and job description (JD) extraction, semantic skill matching with targeted study recommendations, and continuous AI career coaching.

### Four Core Pillars

1. **Intelligent Extraction & Parsing**: Automated LLM-driven parsing of unstructured JDs and candidate resumes into structured, versioned candidate profiles and job requirements across 12 standardized engineering domains.
2. **Two-Dimensional Readiness Scoring**: Dynamic evaluation combining absolute technical skill readiness (weighted 65%) with organizational culture fit (weighted 35%) using vector embeddings.
3. **Actionable Gap Analysis & Matching**: Fuzzy and semantic skill alignment against specific JDs, producing prioritized remediation roadmaps with exact study topics for missing capabilities.
4. **Interactive Career Guidance**: Grounded, real-time AI advisory chat powered by Groq (llama3-70b-8192) and Supabase pgvector, providing context-aware career and interview preparation.

---

## Personas

| Persona | Role in APEX | Primary Use Case |
| :--- | :--- | :--- |
| **Job Seeker / Candidate** | End-User | Uploads resume, parses target JDs, reviews readiness spider charts, and tracks skill growth. |
| **Career Coach / Mentor** | Advisor | Inspects talent check reports and skill match gaps to guide candidate upskilling. |
| **Platform Administrator** | System Operator | Manages database migrations, vector embedding indexes, and system-wide LLM prompts. |

---

## System Architecture

### High-Level System Overview

```mermaid
graph TD
    subgraph Client [Next.js 14 Frontend]
        UI[Tailwind / shadcn/ui Dashboard]
        RQ[TanStack Query State]
        RC[Recharts Visualizations]
    end

    subgraph API [FastAPI Backend Core]
        R1[JD Analytics Router]
        R2[Resume Parser Router]
        R3[Profile Builder Router]
        R4[Talent Check Router]
        R5[Skill Matching Router]
        R6[Bonus Chatbot / Ranker]
        
        SVC[Services Layer & LangChain 0.2 Chains]
        EMB[Sentence-Transformers Embeddings]
    end

    subgraph Storage [Supabase Infrastructure]
        DB[(PostgreSQL 15 + pgvector)]
        AUTH[Supabase Auth]
    end

    subgraph External [External AI Services]
        GROQ[Groq API llama3-70b-8192]
    end

    UI --> RQ
    RQ -->|HTTP / REST JSON| R1 & R2 & R3 & R4 & R5 & R6
    R1 & R2 & R3 & R4 & R5 & R6 --> SVC
    SVC --> EMB
    SVC --> GROQ
    SVC --> DB
    UI --> AUTH
```

### Data Flow Sequence (Talent Check & Readiness Evaluation)

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    participant FE as Next.js Frontend
    participant API as FastAPI Backend
    participant LLM as Groq LLM (Llama3-70b)
    participant EMB as sentence-transformers
    participant DB as Supabase pgvector

    Candidate->>FE: Upload Resume & Select Target Company/JD
    FE->>API: POST /api/talent-check (candidate_id, jd_id)
    API->>DB: Fetch Candidate Profile & JD Requirement
    DB-->>API: Raw Profile & JD Data
    
    rect rgb(240, 248, 255)
        note right of API: Two-Dimensional Scoring Engine
        API->>API: Compute Skill Readiness Score (weighted 65%)
        API->>EMB: Generate Candidate & Culture Embeddings
        EMB-->>API: 384-dim Vectors
        API->>DB: Query Company Culture Vector
        DB-->>API: Company Vector
        API->>API: Compute Cosine Similarity (Culture Fit Score, 35%)
    end

    API->>LLM: Prompt LLM for Gap Remediation Topics & Missing Skills
    LLM-->>API: Structured JSON Remediation Plan
    API->>DB: Save Talent Check Result
    DB-->>API: Transaction Confirmed
    API-->>FE: Return Complete Readiness JSON
    FE-->>Candidate: Render Readiness Radar & Gap Breakdown
```

---

## Monorepo Structure

```text
APEX/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── jd_analytics.py
│   │   │   ├── resume_parser.py
│   │   │   ├── profile_builder.py
│   │   │   ├── talent_check.py
│   │   │   ├── skill_matching.py
│   │   │   └── chatbot.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── llm_service.py
│   │   │   ├── embedding_service.py
│   │   │   ├── scoring_service.py
│   │   │   └── match_service.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── schemas.py
│   │   │   └── db_models.py
│   │   └── utils/
│   │       ├── __init__.py
│   │       └── supabase_client.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── dashboard/
│   │   │   ├── talent-check/
│   │   │   ├── matcher/
│   │   │   └── chat/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── ReadinessRadar.tsx
│   │   │   └── BestFitTable.tsx
│   │   ├── hooks/
│   │   │   └── useTalentData.ts
│   │   ├── lib/
│   │   │   └── api.ts
│   │   └── types/
│   │       └── index.ts
│   ├── package.json
│   ├── tailwind.config.js
│   └── tsconfig.json
├── data/
│   ├── seed_companies.py
│   └── company_benchmarks.xlsx
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## Key Design Principles

1. **Strict Data Contract Uniformity**: End-to-end Pydantic v2 schemas and TypeScript interfaces guarantee zero schema drift between FastAPI and Next.js.
2. **Hybrid Deterministic + LLM Scoring**: Math-driven weighted averages for quantifiable metrics combined with semantic LLM extraction for nuanced qualitative requirements.
3. **Local-First Embeddings**: Utilizing `sentence-transformers/all-MiniLM-L6-v2` locally for zero-latency vector generation before querying Supabase pgvector.
4. **Modular Micro-Routers**: Clean separation of concerns across the 5 core modules and 3 bonus features within the FastAPI router architecture.
5. **Fail-Safe Graceful Degradation**: Robust exception handling and fallback responses when external LLM rate limits or timeouts occur.

---

## MVP Roadmap

| Milestone | Phase | Key Deliverables | Status |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Foundation | Monorepo setup, Supabase DDL schema, Pydantic data contracts, FastAPI skeleton. | Completed |
| **Phase 2** | Extraction Engines | JD Analytics and Resume Parser integration with Groq SDK & PyMuPDF/python-docx. | Completed |
| **Phase 3** | Core Scoring | Two-dimensional readiness calculation, RADIX 12-category framework, Supabase pgvector setup. | Completed |
| **Phase 4** | Matching & Dashboard | Next.js 14 App Router UI, Readiness Radar (Recharts), Skill Matcher, TanStack Query integration. | Completed |
| **Phase 5** | Polish & Bonus | Best Fit Ranker, Groq-powered AI Career Advisor Chatbot, Railway & Vercel deployment. | Completed |

---

## Prerequisites

Ensure your development environment has the following installed:
- **Python** 3.11 or higher (`python --version`)
- **Node.js** 18.x or higher (`node -v`)
- **npm** 9.x+ or **yarn** / **pnpm**
- **Supabase** account (or local Supabase CLI instance)
- **Groq API Key** (for Llama-3 70B inference)

---

## Local Development Setup

### 1. Clone Repository & Environment Configuration

```bash
git clone https://github.com/apex-career/apex.git
cd APEX
cp .env.example .env
```
*Configure your `.env` file with your Supabase credentials and Groq API key.*

### 2. Backend Setup (FastAPI)

```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install --upgrade pip
pip install -r requirements.txt
```

Run database seed scripts to populate company benchmarks:
```bash
python ../data/seed_companies.py
```

Start the FastAPI development server:
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup (Next.js 14)

Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
*Navigate to `http://localhost:3000` to access the APEX dashboard.*

---

## API Reference

| Method | Path | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/jd/extract` | Bearer Token | Candidate | Extract skills and culture hints from raw JD text or file. |
| `POST` | `/api/v1/resume/parse` | Bearer Token | Candidate | Parse candidate CV (PDF/DOCX) into structured profile data. |
| `POST` | `/api/v1/profile/build` | Bearer Token | Candidate | Create or update candidate profile and skill levels. |
| `POST` | `/api/v1/talent-check` | Bearer Token | Candidate | Compute two-dimensional readiness score and skill gap analysis. |
| `POST` | `/api/v1/skill-match` | Bearer Token | Candidate | Perform fuzzy + semantic matching against a specific JD with study topics. |
| `GET` | `/api/v1/rankings/best-fit` | Bearer Token | Candidate | Auto-rank all database companies by overall match score. |
| `POST` | `/api/v1/chat/message` | Bearer Token | Candidate | Send a query to the Groq-powered AI Career Advisor. |

---

## Data Model & RADIX Framework

### The 12 Skill Categories (RADIX Framework)

1. **COD** - Coding (General Programming & Scripting)
2. **DSA** - Data Structures and Algorithms
3. **OOD** - Object-Oriented Design & Principles
4. **APTI** - Aptitude, Problem Solving & Logical Reasoning
5. **COMM** - Communication & Stakeholder Collaboration
6. **AI** - Artificial Intelligence & Machine Learning
7. **CLOUD** - Cloud Computing & DevOps
8. **SQL** - SQL and Database Design
9. **SWE** - Software Engineering Practices & Testing
10. **SYSD** - System Design and Architecture
11. **NETW** - Computer Networking & Protocols
12. **OS** - Operating Systems & Concurrency

### Shared Data Contract Schemas

#### Skill Object
```json
{
  "skill_name": "PostgreSQL",
  "category_code": "SQL",
  "evidence": "3+ years building high-throughput indexing queries",
  "confidence": 0.95
}
```

#### Talent Check Result
```json
{
  "company": "Acme Corp",
  "skillset_gap": [
    {
      "category_code": "SYSD",
      "required_level": 4,
      "candidate_level": 2,
      "gap": 2,
      "gap_topics": ["Distributed Consensus", "CQRS Pattern"]
    }
  ],
  "skill_readiness_score": 0.78,
  "culture_fit_score": 0.85,
  "overall_readiness_score": 0.8045
}
```

### SQL DDL (Key Tables)

```sql
-- Enable pgvector extension
create extension if not exists vector;

-- Candidate Profiles Table
create table candidate_profiles (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete cascade,
    name text not null,
    email text unique not null,
    education jsonb,
    skills jsonb not null,
    culture_preferences jsonb not null,
    cv_file text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Company Embeddings Table
create table company_embeddings (
    id uuid primary key default gen_random_uuid(),
    company_name text not null,
    culture_vector vector(384),
    metadata jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Talent Check Results Table
create table talent_check_results (
    id uuid primary key default gen_random_uuid(),
    candidate_id uuid references candidate_profiles(id) on delete cascade,
    company_name text not null,
    skill_readiness_score float not null,
    culture_fit_score float not null,
    overall_readiness_score float not null,
    skillset_gap jsonb not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

---

## Sample Dataset

APEX includes a pre-seeded benchmark dataset (`data/company_benchmarks.xlsx`) covering 50+ tier-1 technology companies and startups. Each entry contains:
- Company name and industry vertical
- Standardized skill requirements across the 12 RADIX categories
- Culture vector embeddings representing core values (autonomy, agility, rigorous engineering, mentorship)

---

## Testing

### Test Suite Structure

| Test File | Target Module | Test Type |
| :--- | :--- | :--- |
| `backend/tests/test_parser.py` | Resume Parser & JD Analytics | Unit & Mock LLM |
| `backend/tests/test_scoring.py` | Talent Check Scoring Engine | Unit (Math validation) |
| `backend/tests/test_matcher.py` | Skill Matching Service | Integration |
| `frontend/cypress/e2e/dashboard.cy.ts` | Next.js Dashboard & Radar | E2E (Cypress) |

### Running Tests

#### Backend Tests (pytest)
```bash
cd backend
pytest -v --cov=app
```

#### Frontend Tests (Jest / Cypress)
```bash
cd frontend
npm run test
npm run cypress:run
```

---

## Deployment

### Cloud Architecture & CI/CD Pipeline

```mermaid
graph LR
    subgraph GitHub
        GH[Git Push / PR] --> GHA[GitHub Actions CI/CD]
    end

    subgraph CI Pipeline
        GHA --> PyTest[Run Pytest & Lint]
        GHA --> NextTest[Run Jest & Build]
    end

    subgraph Cloud Deployment
        PyTest -->|Success| Railway[Railway FastAPI Backend]
        NextTest -->|Success| Vercel[Vercel Next.js 14 Frontend]
        Railway --> Supabase[(Supabase Cloud Postgres)]
    end
```

- **Backend**: Deployed automatically to **Railway** via Dockerfile containerization.
- **Frontend**: Deployed continuously via **Vercel** connected to the `main` branch.
- **Database**: Managed **Supabase** instance with automatic SSL and pgvector extension enabled.

---

## Environment Variables Reference

| Variable Name | Service | Description | Example |
| :--- | :--- | :--- | :--- |
| `SUPABASE_URL` | Supabase | Supabase project REST endpoint URL | `https://xyzproject.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase | Supabase secret service role API key | `eyJhbGciOi...` |
| `GROQ_API_KEY` | Groq | Groq Cloud API key for Llama-3 70B | `gsk_...` |
| `NEXT_PUBLIC_API_URL` | Frontend | FastAPI backend base URL | `https://api.apex-career.com` |
| `EMBEDDING_MODEL_NAME` | Backend | Sentence-transformers model identifier | `all-MiniLM-L6-v2` |

---

## Contributing Guidelines

1. Fork the repository and create your feature branch: `git checkout -b feature/amazing-feature`
2. Ensure all Pydantic v2 schemas and TypeScript interfaces remain fully synchronized.
3. Run test suites locally (`pytest` and `npm run test`) to ensure zero regression.
4. Submit a Pull Request with a clear description of the problem solved and architecture impacted.

---

## License

Distributed under the **MIT License**. See `LICENSE` for more information.


















