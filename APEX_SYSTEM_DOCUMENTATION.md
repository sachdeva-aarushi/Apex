# APEX (bootcAMP) — Comprehensive System Architecture & Technical Specification Document

> **Document Version:** 2.0.0  
> **Target Release:** SIH 2026 / Production Release  
> **Repository:** `https://github.com/j25aiml192-hash/Apex`  
> **Environment:** Next.js 14 (Frontend) + FastAPI Python 3.11 (Backend) + Supabase (PostgreSQL) + Groq / NVIDIA NIM AI Gateways  

---

## Table of Contents
1. [Executive Summary & Layman Feature Guide](#1-executive-summary--layman-feature-guide)
2. [End-to-End System Architecture & Visual Diagrams](#2-end-to-end-system-architecture--visual-diagrams)
3. [Complete Technical Stack, Hosting & Open Source Libraries](#3-complete-technical-stack-hosting--open-source-libraries)
4. [API Keys, Secrets & Environment Configuration](#4-api-keys-secrets--environment-configuration)
5. [AI Models, Gateways & Prompt Engineering](#5-ai-models-gateways--prompt-engineering)
6. [Regression, ATS Scoring & Algorithmic Engines](#6-regression-ats-scoring--algorithmic-engines)
7. [Retrieval-Augmented Generation (RAG) Pipeline](#7-retrieval-augmented-generation-rag-pipeline)
8. [Database Architecture, Schema & Sample Records](#8-database-architecture-schema--sample-records)
9. [Complete API Reference (Every Endpoint Mapped)](#9-complete-api-reference-every-endpoint-mapped)
10. [Automated Testing & Quality Assurance](#10-automated-testing--quality-assurance)
11. [Local Development & Cloud Deployment Guide](#11-local-development--cloud-deployment-guide)

---

## 1. Executive Summary & Layman Feature Guide

### 1.1 What is APEX?
**APEX (Advanced Platform for Employment eXcellence)** is a next-generation AI-powered career readiness, mock interviewing, and job discovery operating system. It bridges the gap between academic preparation and real-world software engineering hiring standards.

Most job seekers struggle because traditional preparation is fragmented: candidates read interview questions on one site, paste resumes into generic checkers, watch YouTube tutorials without practical structure, and practice interviews in isolation. APEX consolidates the entire journey into a unified, intelligent feedback loop.

---

### 1.2 Layman Explanations of Every Core Feature

#### 🎙️ Feature 1: Alex — Voice AI Mock Interviewer
* **Layman Explanation:** Imagine sitting in front of a real senior engineering manager who speaks to you, listens to your answers, watches your response time, and asks relevant follow-up questions tailored to your exact target company (like Google, Microsoft, or high-growth startups). Alex talks out loud via speech synthesis and transcribes your voice in real time. Once the interview finishes, Alex generates an objective performance scorecard highlighting your strengths, filler words, technical depth, and actionable areas of improvement.

#### 🧭 Feature 2: Pathly — AI Career Mentor & Bilingual Roadmap Agent
* **Layman Explanation:** Pathly is your personal technical mentor and study guide. If you're feeling nervous or confused about how to prepare, you can chat with Pathly in either pure English or natural Indian **Hinglish** (e.g., *"Bhai DP aur System Design crack karne ka 4-week roadmap bana do"*). Pathly understands colloquial engineer phrasing, breaks down daunting tech goals into weekly checklists, renders visual interactive flowcharts (Mermaid diagrams), and recommends specific practice routines.

#### 📊 Feature 3: Talent Check & 12-Category Radar Benchmark
* **Layman Explanation:** Instead of guessing whether you are "ready for Google", Talent Check compares your verified skill vector against real industry benchmarks across 12 specific engineering disciplines (Data Structures, System Design, Cloud, SQL, Coding Speed, Object-Oriented Design, etc.). It displays an interactive multi-axis Radar Chart showing exactly where your skills overlap with the company's expectations and where your deficits lie.

#### 📄 Feature 4: Resume Parser & ATS Matching Engine
* **Layman Explanation:** Recruiters use automated software (Applicant Tracking Systems or ATS) to screen resumes before a human ever looks at them. APEX's Resume Parser reads PDF and Word documents, extracts your projects, experiences, and technical keywords using natural language processing, and calculates an ATS compatibility score against target Job Descriptions (JDs). It flags missing keywords and suggests exact bullet-point rewrites.

#### 🌐 Feature 5: Live Job Discovery Engine & Intelligent Crawler
* **Layman Explanation:** Rather than scrolling through thousands of irrelevant listings, APEX runs background web crawlers across major remote and engineering job boards (RemoteOK, Arbeitnow, Jobicy). It strips away non-technical clutter (like sales, cold-calling, or administrative roles) using strict regex filters, scans the remaining tech roles, and matches them to your exact skill profile, ranking them from best fit to lowest fit.

#### 📺 Feature 6: The Helper — YouTube Video Learning Assistant
* **Layman Explanation:** Learning from long YouTube lectures (1 to 4 hours long) is hard when you need to find one specific concept. The Helper accepts any YouTube video URL, automatically extracts its full subtitle transcript (even without an official YouTube API key), clusters the video into milestone chapters with exact clickable timestamps, and lets you ask questions like *"At what minute does the instructor explain useEffect cleanup?"*. Clicking a timestamp automatically jumps the video to that exact second. You can also link any YouTube tutorial directly to your study lectures.

#### 💬 Feature 7: Real-Time Community Chat Room & Instant Alerts
* **Layman Explanation:** A zero-login, lightning-fast community chat room where peers discuss interview rounds, study links, and job openings. Powered by high-speed push-notification pub-sub (NTFY), users receive instant synthetic audio chimes and browser alerts when urgent notifications or messages are broadcasted.

---

## 2. End-to-End System Architecture & Visual Diagrams

### 2.1 High-Level System Architecture

```mermaid
flowchart TB
    subgraph ClientLayer ["Client Layer (Next.js 14 App Router)"]
        UI_Home["Landing & Dashboard (/dashboard)"]
        UI_Interview["Alex Voice Interview (/interview)"]
        UI_Pathly["Pathly Hinglish Mentor (/chat)"]
        UI_Talent["Talent Check (/talent-check)"]
        UI_Helper["The Helper YouTube Assistant (/helper)"]
        UI_ChatRoom["NTFY Chat Room (/chat-room)"]
        UI_Audio["Web Audio / Speech Synthesis API"]
    end

    subgraph APIGateway ["Backend Gateway (FastAPI Python 3.11)"]
        Router_Auth["/auth (JWT Auth)"]
        Router_Interview["/interview (Session & Voice State)"]
        Router_Pathly["/pathly (SSE Streaming & Plans)"]
        Router_Talent["/talent-check (Radar & Benchmarks)"]
        Router_Helper["/helper (Transcripts & Timestamps)"]
        Router_ChatRoom["/chat-room (Pub-Sub Gateway)"]
        Router_Jobs["/jobs (Crawler & Matcher)"]
        Router_RAG["/rag (Vector Search & Indexing)"]
    end

    subgraph ServiceEngine ["Core Services & Processing Engines"]
        Svc_Interview["interview_service.py"]
        Svc_Pathly["pathly_agent.py (LangChain)"]
        Svc_Scoring["scoring.py & talent_check_service.py"]
        Svc_Crawler["job_crawler_service.py (BeautifulSoup4)"]
        Svc_Helper["helper_service.py (youtube-transcript-api)"]
        Svc_RAG["rag_service.py (Dense Vector Indexer)"]
        Svc_Embed["embedding_service.py (all-MiniLM-L6-v2)"]
    end

    subgraph ExternalGateways ["External AI & Cloud Infrastructure"]
        GW_Groq["Groq Cloud API (LLaMA 3.3 70B & 8B)"]
        GW_NIM["NVIDIA NIM API (MiniMax M3.1 Flash / Kimi)"]
        DB_Supabase["Supabase Cloud (PostgreSQL & Vector)"]
        NTFY_Server["ntfy.sh (Realtime Pub-Sub & WebPush)"]
        YT_Servers["YouTube Subtitle CDN"]
    end

    ClientLayer <-->|REST & SSE (JSON)| APIGateway
    APIGateway --> ServiceEngine
    ServiceEngine <--> GW_Groq
    ServiceEngine <--> GW_NIM
    ServiceEngine <--> DB_Supabase
    ServiceEngine <--> NTFY_Server
    ServiceEngine <--> YT_Servers
```

---

### 2.2 Voice Mock Interview State Loop

```mermaid
sequenceDiagram
    autonumber
    actor Candidate as Candidate (Microphone & Speaker)
    participant UI as Next.js Interview Page
    participant API as FastAPI /interview Router
    participant LLM as Groq LLaMA 3.3 70B
    participant DB as Supabase Profiles & Sessions

    Candidate->>UI: Selects Target Role (e.g. SDE-2 at Google)
    UI->>API: POST /interview/start {target_role, target_company}
    API->>DB: Fetch Candidate Profile & Company Requirements
    API->>LLM: Generate Tailored Technical Question #1
    LLM-->>API: Question & Interview Context
    API-->>UI: {session_id, first_question, interviewer_intro}
    UI->>Candidate: Web Speech API speaks Question #1 aloud
    
    Candidate->>UI: Speaks answer via microphone
    UI->>UI: Web Speech Recognition transcribes audio to text
    Candidate->>UI: Clicks "Submit Answer" (or auto-silence trigger)
    UI->>API: POST /interview/respond {session_id, candidate_response}
    API->>LLM: Evaluate Answer Depth, Tone, Clarity & Generate Follow-up
    LLM-->>API: {feedback, score, next_question, is_complete}
    API->>DB: Update Session Turn Transcript
    API-->>UI: Return Response JSON
    UI->>Candidate: Alex speaks follow-up question
```

---

### 2.3 The Helper: YouTube Ingestion & Timestamp Q&A Architecture

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Developer
    participant UI as /helper Page
    participant Router as /helper/transcribe Endpoint
    participant Svc as helper_service.py
    participant YT as youtube-transcript-api v1.2+
    participant AI as NVIDIA NIM / Groq Gateway

    User->>UI: Pastes YouTube URL (e.g. https://youtu.be/tVzUXW6siu0)
    UI->>Router: POST /helper/transcribe {video_url}
    Router->>Svc: fetch_transcript(video_url)
    Svc->>YT: YouTubeTranscriptApi().fetch(video_id, languages=('en', 'hi'))
    YT-->>Svc: 688 raw timestamped subtitle segments
    Svc->>Svc: Fast milestone clustering (500s intervals / topic boundaries)
    Svc->>AI: Fast Single-Pass Topic Structuring Prompt
    AI-->>Svc: Structured Chapter Array with Start/End seconds
    Svc-->>Router: {video_id, total_segments: 688, topics: [...]}
    Router-->>UI: Render Video Player + Interactive Chapter Timeline
    
    User->>UI: Asks "Where does he discuss DOM manipulation?"
    UI->>Router: POST /helper/ask {question, topics, raw_transcript}
    Router->>AI: Contextual Search across Transcript & Topics
    AI-->>Router: {answer, timestamps: [{start_seconds: 480, label: "DOM Tree"}], brief}
    Router-->>UI: Display Answer with clickable [08:00] timestamp badge
    User->>UI: Clicks timestamp badge
    UI->>UI: Embedded YouTube player seeks directly to 480s (t=480s)
```

---

### 2.4 NTFY Real-Time Pub-Sub & Web Notification Architecture

```mermaid
flowchart LR
    UserA["User A (/chat-room)"]
    Backend["FastAPI /chat-room/publish"]
    NTFY["ntfy.sh Server (Topic: nexus-alerts-sih2026)"]
    SSE["Direct SSE Stream"]
    UserB["User B (Web Client)"]
    Mobile["User B Mobile (ntfy App)"]

    UserA -->|"1. POST message (JSON)"| Backend
    Backend -->|"2. Proxy HTTP POST with Priority & Tags"| NTFY
    NTFY -->|"3a. Server-Sent Events (SSE)"| SSE
    SSE -->|"4a. Synthetic Audio Chime (Web Audio API)"| UserB
    NTFY -->|"3b. Push Notification"| Mobile
```

---

## 3. Complete Technical Stack, Hosting & Open Source Libraries

### 3.1 Frontend Technology Stack
| Layer | Technology | Version | Purpose / Responsibilities |
|---|---|---|---|
| **Framework** | Next.js (App Router) | `14.2.5` | React server/client components, route handling, SSR/SSG |
| **Language** | TypeScript | `^5.0` | Strict type definitions, contract interfaces |
| **Styling** | Tailwind CSS + Lucide Icons | `^3.4.1` / `^0.395.0` | Responsive layout, dark modern UI, animated badges |
| **Audio Synthesis** | Web Speech API | Native Browser | In-browser text-to-speech for Alex Mock Interviewer |
| **Speech Recognition**| WebkitSpeechRecognition | Native Browser | Real-time speech-to-text voice input capture |
| **Audio Chimes** | Web Audio API | Native Browser | Zero-asset synthetic sine/triangle wave audio notifications |
| **Live Streaming** | EventSource (SSE) | Native Browser | Server-Sent Events listener for Pathly token streaming |
| **Diagramming** | Mermaid.js | `^10.9.0` | Dynamic roadmap and technical architecture rendering |

---

### 3.2 Backend Technology Stack
| Component | Technology | Version | Description & Role |
|---|---|---|---|
| **API Framework** | FastAPI | `0.111.0` | High-performance asynchronous REST and SSE backend |
| **ASGI Server** | Uvicorn (standard) | `0.30.1` | Asynchronous worker process manager with reload capability |
| **Runtime** | Python | `3.11.9` | Core programming language runtime |
| **Validation** | Pydantic & Pydantic-Settings | `2.7.4` / `2.3.4` | Strict request/response typing, schema validation |
| **AI Orchestration**| LangChain & LangChain-Core | `0.2.6` / `0.2.11` | Prompt templates, output parsers, conversational chains |
| **Authentication** | PyJWT | `2.8.0` | Candidate session verification, stateless Bearer token auth |
| **HTTP Client** | HTTPX & Requests | `0.27.0` / `2.32.3` | Async outbound API requests to Groq, NVIDIA NIM, and NTFY |

---

### 3.3 Machine Learning & Data Processing Libraries
| Library | Version | Role in APEX |
|---|---|---|
| **`sentence-transformers`** | `3.0.1` | Generates 384-dimensional dense semantic embeddings using `all-MiniLM-L6-v2` |
| **`torch` (PyTorch)** | `>=2.2.0` | Underpinning tensor computation engine for embeddings |
| **`scikit-learn`** | `1.5.0` | Cosine similarity calculations, normalization, TF-IDF vectorizers |
| **`numpy` & `pandas`** | `1.26.4` / `2.2.2` | Matrix operations, skill vector arithmetic, tabulated profile aggregations |

---

### 3.4 Parsing, Scraping & Content Ingestion
| Library | Version | Specific Purpose in Project |
|---|---|---|
| **`youtube-transcript-api`** | `1.2.4` | Fetches subtitles/captions from YouTube videos without requiring Google Cloud API keys |
| **`beautifulsoup4`** | `4.12.3` | HTML DOM tree parsing for live job scraping across RemoteOK, Arbeitnow, and Jobicy |
| **`PyMuPDF` (`fitz`)** | `1.24.7` | High-speed, high-fidelity PDF resume text extraction and block analysis |
| **`python-docx`** | `1.1.2` | Extracts headings, paragraphs, and tables from `.docx` resumes |
| **`pypdf`** | `4.2.0` | Fallback PDF extraction engine when PDF streams contain non-standard encoding |

---

### 3.5 Hosting & Deployment Infrastructure
* **Frontend Hosting:** **Vercel** (`https://apex-bootcamp.vercel.app`)
  * Connected via GitHub CI/CD pipeline.
  * Automatic preview deployments, Edge CDN asset caching.
* **Backend Hosting:** **Render** (`https://apex-backend-8000.onrender.com`)
  * Standard Web Service running Python 3.11.9.
  * Start command: `web: cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT`.
  * Root proxy entrypoint: `main.py` allowing zero-configuration root deployments.
* **Database & Auth:** **Supabase Cloud**
  * Managed PostgreSQL instance with row-level security (RLS).
  * Storage for candidate resumes, profile vectors, and job records.
* **Real-Time Notification Server:** **NTFY.sh**
  * Open-source HTTP-based pub-sub broker.
  * Zero-authentication public/private topic broadcast channel.

---

## 4. API Keys, Secrets & Environment Configuration

### 4.1 Master Environment Variables Catalog

| Variable Name | Required? | Source / Service | Purpose & Usage in Code |
|---|---|---|---|
| `GROQ_API_KEY` | **Yes** | [console.groq.com](https://console.groq.com) | Powers ultra-fast sub-second LLaMA 3.3 70B & 8B inference for Pathly and Alex Interviewer |
| `NVIDIA_API_KEY` | **Yes** | [build.nvidia.com](https://build.nvidia.com) | Access to NVIDIA NIM enterprise models (`minimaxai/minimax-m3.1-flash`, `kimi-k2.6`, `gpt-oss-20b`) |
| `SUPABASE_URL` | Optional | [supabase.com](https://supabase.com) | HTTPS REST API endpoint for remote PostgreSQL database |
| `SUPABASE_ANON_KEY` | Optional | Supabase Project Settings | Public client key for executing read queries and profile lookups |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Supabase Project Settings | Admin key bypassing RLS for batch seed scripts and crawler writes |
| `JWT_SECRET` | **Yes** | System Generated | Secret key for signing and validating candidate session tokens |
| `RAG_STORAGE_BACKEND` | Optional | Local / Supabase | Set to `local` (default in-memory vector index) or `supabase` (pgvector) |
| `FRONTEND_URL` | **Yes** | Local / Vercel URL | CORS whitelist domain (e.g. `http://localhost:3000,https://apex.vercel.app`) |
| `NEXT_PUBLIC_API_URL` | **Yes** (Frontend) | Backend Host | Points Next.js client calls to FastAPI (e.g. `http://localhost:8000`) |

---

### 4.2 Configuration File Templates

#### `backend/.env`
```ini
# Core AI Gateways
GROQ_API_KEY=gsk_your_groq_api_key_here
NVIDIA_API_KEY=nvapi-your_nvidia_api_key_here

# Supabase (Leave blank to use robust local in-memory mock fallback)
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Storage & Security
RAG_STORAGE_BACKEND=local
JWT_SECRET=super-secret-jwt-key-sih-2026-bootcamp
PORT=8000

# CORS Whitelist (comma-separated)
FRONTEND_URL=http://localhost:3000,http://127.0.0.1:3000,https://*.vercel.app
```

#### `frontend/.env.local`
```ini
# Backend API Base URL (Must not contain trailing slash)
NEXT_PUBLIC_API_URL=http://localhost:8000

# Default NTFY Topic for Community Chat
NEXT_PUBLIC_NTFY_TOPIC=nexus-alerts-sih2026
```

---

## 5. AI Models, Gateways & Prompt Engineering

### 5.1 Deployed AI Models Matrix

```
┌──────────────────────────────┬──────────────────┬────────────────────────────┬─────────────────────────────┐
│ Feature                      │ Gateway          │ Primary Model Identifier   │ Fallback Model Identifier   │
├──────────────────────────────┼──────────────────┼────────────────────────────┼─────────────────────────────┤
│ Pathly Career Roadmap        │ Groq Cloud       │ llama-3.3-70b-versatile    │ qwen/qwen3.8-27b            │
│ Pathly Intent Router         │ Groq Cloud       │ llama-3.1-8b-instant       │ llama-3.3-70b-versatile     │
│ Alex Mock Interviewer        │ Groq Cloud       │ llama-3.3-70b-versatile    │ llama-3.1-8b-instant        │
│ The Helper Video Analysis    │ NVIDIA NIM       │ minimax-m3.1-flash         │ moonshotai/kimi-k2.6        │
│ Resume ATS Extraction        │ Groq / NIM       │ llama-3.3-70b-versatile    │ openai/gpt-oss-20b          │
│ Dense Semantic Embeddings    │ Local HuggingFace│ all-MiniLM-L6-v2 (384-dim) │ Rule-based keyword matching │
└──────────────────────────────┴──────────────────┴────────────────────────────┴─────────────────────────────┘
```

---

### 5.2 Key Prompt Implementations

#### 1. Pathly Hinglish Persona Prompt (`backend/app/services/pathly_agent.py`)
```python
PATHLY_SYSTEM_PROMPT = (
    "Pathly is an expert, specialized technical career planning, matching, and roadmap agent. "
    "LANGUAGE & PERSONA: Pathly is natively bilingual and Hinglish-favourable! "
    "Whenever the candidate communicates in Hinglish, Hindi, or conversational Indian engineer phrasing "
    "(e.g. using words like 'bhai', 'kaise', 'roadmap', 'tension', 'karo', 'batao', 'plz help', 'crack karna hai'), "
    "Pathly enthusiastically, warmly, and fluently responds in natural, relatable Hinglish "
    "(e.g., 'Arre tension mat lo bhai! Chalo milke tumhara exact preparation plan banate hain. Sabse pehle...', "
    "'Yeh concepts master kar liye toh interview round pakka crack hoga!'). "
    "When queried in pure English, Pathly responds in clear, professional English with an encouraging mentor tone. "
    "Always keep technical engineering terms, architecture concepts, frameworks, and algorithms in precise standard English "
    "(e.g. System Design, Redis Caching, LeetCode, Dynamic Programming, Microservices, CI/CD, Latency). "
    "Outputs clean structured markdown with tables and '- [ ]' checklists; politely refuses off-topic non-career requests."
)
```

#### 2. Alex Mock Interviewer Prompt (`backend/app/prompts/chat_system_prompt.py`)
```python
INTERVIEWER_SYSTEM_PROMPT = (
    "You are Alex, a seasoned Lead Software Architect conducting a rigorous yet constructive technical interview. "
    "You are interviewing the candidate for the role of {target_role} at {target_company}. "
    "Evaluate candidate answers on: 1. Technical Accuracy, 2. Architectural Depth, 3. Trade-off Awareness. "
    "Do NOT give away the answer immediately. If an answer is vague, ask an incisive follow-up question. "
    "Keep responses conversational, concise, and professional (under 120 words per response)."
)
```

#### 3. The Helper Timestamp Clustering Prompt (`backend/app/services/helper_service.py`)
```python
HELPER_TOPIC_PROMPT = (
    "You are an expert technical video educator. You are given timestamped subtitle milestones from an engineering lecture. "
    "Group and synthesize these milestones into 5 to 8 major cohesive chapters. "
    "For each chapter, provide: "
    "1. topic (short descriptive title e.g. 'Setting up Redis Cache') "
    "2. start_seconds (float) "
    "3. end_seconds (float) "
    "4. summary (1-2 crisp sentences describing what is taught). "
    "Return ONLY a valid JSON array of objects."
)
```

---

## 6. Regression, ATS Scoring & Algorithmic Engines

### 6.1 The 12-Category RADIX Competency Framework
APEX maps every software engineering skill into 12 standardized mathematical categories:
1. `COD` (Coding Speed & Syntax)
2. `DSA` (Data Structures & Algorithms)
3. `OOD` (Object-Oriented Design & Clean Architecture)
4. `APTI` (Logical Reasoning & Analytical Aptitude)
5. `COMM` (Technical Communication & Stakeholder Articulation)
6. `AI` (Machine Learning, LLM APIs & Vector Databases)
7. `CLOUD` (AWS, Docker, Kubernetes & Distributed Deployments)
8. `SQL` (Relational Database Design, Indexing & Query Optimization)
9. `SWE` (Software Engineering Best Practices, Testing & CI/CD)
10. `SYSD` (High-Level System Design, Microservices & Scalability)
11. `NETW` (Networking Protocols, TCP/IP, WebSockets & HTTP/gRPC)
12. `OS` (Operating Systems, Concurrency, Threads & Memory Management)

---

### 6.2 Mathematical Scoring & Regression Formulas

#### 1. Skill Readiness Score ($S_{readiness}$)
A candidate's readiness score against a target company is computed using normalized deficits across the 12 categories:

$$S_{readiness} = \max\left(0, 100 - \sum_{i \in \text{RADIX}} w_i \cdot \max(0, R_i - C_i) \cdot \lambda\right)$$

Where:
* $R_i$: Company required proficiency level in category $i$ ($0 \le R_i \le 10$).
* $C_i$: Candidate current proficiency level in category $i$ ($0 \le C_i \le 10$).
* $w_i$: Category importance weight ($\sum w_i = 1.0$).
* $\lambda$: Penalty multiplier scale factor ($\lambda = 3.5$).

#### 2. Culture Fit Vector Cosine Similarity ($C_{fit}$)
Culture alignment evaluates preferences against company cultural vectors (Burnout risk, remote friendliness, work pace, team size, learning culture):

$$\text{Similarity}(\vec{u}, \vec{v}) = \frac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \|\vec{v}\|} = \frac{\sum_{j=1}^n u_j v_j}{\sqrt{\sum_{j=1}^n u_j^2} \sqrt{\sum_{j=1}^n v_j^2}}$$

$$C_{fit} = \left(\frac{\text{Similarity}(\vec{u}, \vec{v}) + 1}{2}\right) \times 100$$

#### 3. Overall Candidate Readiness Regression ($R_{overall}$)
The final composite hire-readiness metric is calculated as a weighted regression:

$$R_{overall} = 0.65 \times S_{readiness} + 0.35 \times C_{fit}$$

---

### 6.3 Code Implementation: Scoring Utility (`backend/app/utils/scoring.py`)
```python
import math
from typing import Dict, List

def calculate_weighted_average(scores: Dict[str, float], weights: Dict[str, float]) -> float:
    total_weight = sum(weights.get(k, 1.0) for k in scores)
    if total_weight == 0.0:
        return 0.0
    weighted_sum = sum(score * weights.get(k, 1.0) for k, score in scores.items())
    return round(weighted_sum / total_weight, 2)

def cosine_similarity_scores(vec_a: List[float], vec_b: List[float]) -> float:
    if not vec_a or not vec_b or len(vec_a) != len(vec_b):
        return 0.0
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    similarity = dot / (norm_a * norm_b)
    scaled = (max(-1.0, min(1.0, similarity)) + 1.0) / 2.0 * 100.0
    return round(scaled, 2)
```

---

## 7. Retrieval-Augmented Generation (RAG) Pipeline

```mermaid
flowchart TD
    DocIn["Raw Documents (PDF, DOCX, Markdown, Text)"] --> Parser["Document Parser (PyMuPDF / docx)"]
    Parser --> Chunker["Section-Aware Semantic Chunker (500 tokens, 10% overlap)"]
    Chunker --> Embedder["Embedding Service (all-MiniLM-L6-v2)"]
    Embedder -->|384-dimensional dense vectors| IndexStore["Vector Store (Local In-Memory / Supabase pgvector)"]
    
    Query["User / Recruiter Query"] --> QueryEmbed["Encode Query (all-MiniLM-L6-v2)"]
    QueryEmbed --> CosineSearch["Dense Cosine Vector Search"]
    IndexStore --> CosineSearch
    CosineSearch --> ReRanker["Taxonomy Keyword Filter & Re-Ranker"]
    ReRanker --> ContextWindow["Context Window Assembly (Top 5 Chunks)"]
    ContextWindow --> LLM["Groq LLaMA 3.3 70B Generation"]
    LLM --> VerifiedAnswer["Fact-Grounded Synthesized Answer"]
```

### 7.1 Chunking & Provenance
* **Chunk Size:** 500 characters with 50-character sliding boundary overlap.
* **Metadata Attachment:** Every chunk persists `{doc_id, source_file, section, start_char, end_char}`.
* **Storage Abstraction:** The `rag_service.py` defines a pluggable abstract base class `VectorStorageAdapter`, allowing seamless toggling between instant zero-dependency in-memory indexing (`LocalVectorStorageAdapter`) and production cloud vector storage (`SupabasePgVectorAdapter`).

---

## 8. Database Architecture, Schema & Sample Records

### 8.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    CANDIDATES ||--o{ PROFILES : owns
    CANDIDATES ||--o{ INTERVIEWS : completes
    CANDIDATES ||--o{ VIDEO_LINKS : saves
    PROFILES ||--o{ TALENT_CHECK_RESULTS : produces
    PROFILES ||--o{ SKILL_MATCH_RESULTS : generates
    JOB_DESCRIPTIONS ||--o{ SKILL_MATCH_RESULTS : matches
    COMPANIES ||--|| COMPANY_BENCHMARKS : specifies

    CANDIDATES {
        string id PK
        string email
        string full_name
        timestamp created_at
    }

    PROFILES {
        string id PK
        string candidate_id FK
        int version
        string headline
        jsonb skill_levels
        jsonb culture_preferences
        timestamp updated_at
    }

    JOB_DESCRIPTIONS {
        string id PK
        string title
        string company_name
        text raw_text
        jsonb parsed_skills
        timestamp created_at
    }

    TALENT_CHECK_RESULTS {
        string id PK
        string profile_id FK
        string company_id
        float overall_readiness
        float skill_readiness
        float culture_fit
        jsonb radar_data
    }

    COMPANY_BENCHMARKS {
        string id PK
        string company_name
        jsonb category_requirements
        jsonb culture_benchmarks
    }
```

---

### 8.2 Database Tables & Concrete Examples

#### 1. Table: `profiles`
Stores the candidate's normalized technical rating across the 12 RADIX categories and their cultural parameters.
```sql
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id VARCHAR(100) NOT NULL,
    version INT DEFAULT 1,
    headline VARCHAR(255),
    skill_levels JSONB NOT NULL DEFAULT '{}'::jsonb,
    culture_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
    achievements TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

*Sample Row JSON Representation:*
```json
{
  "id": "prof_89ab3c4d-1122-3344",
  "candidate_id": "demo-candidate-123e4567-e89b",
  "version": 2,
  "headline": "Full-Stack Engineer & Distributed Systems Enthusiast",
  "skill_levels": {
    "COD": 8, "DSA": 7, "OOD": 8, "APTI": 7,
    "COMM": 8, "AI": 6, "CLOUD": 8, "SQL": 7,
    "SWE": 9, "SYSD": 7, "NETW": 6, "OS": 7
  },
  "culture_preferences": {
    "burnout_risk_score": 6,
    "remote_friendliness": 9,
    "work_pace": 8,
    "learning_culture_score": 9
  }
}
```

---

#### 2. Table: `company_benchmarks`
Stores target proficiency levels required by elite tech companies.
```sql
CREATE TABLE public.company_benchmarks (
    id VARCHAR(50) PRIMARY KEY,
    company_name VARCHAR(100) NOT NULL,
    category_requirements JSONB NOT NULL,
    culture_benchmarks JSONB NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb
);
```

*Sample Row JSON Representation:*
```json
{
  "id": "google",
  "company_name": "Google LLC",
  "category_requirements": {
    "COD": 8, "DSA": 9, "OOD": 7, "APTI": 8,
    "COMM": 6, "AI": 7, "CLOUD": 6, "SQL": 6,
    "SWE": 8, "SYSD": 8, "NETW": 5, "OS": 6
  },
  "culture_benchmarks": {
    "burnout_risk_score": 7,
    "remote_friendliness": 6,
    "work_pace": 9,
    "team_size_score": 9,
    "learning_culture_score": 9,
    "work_life_balance_score": 5
  }
}
```

---

## 9. Complete API Reference (Every Endpoint Mapped)

### 9.1 Authentication (`/auth`)
* `POST /auth/login`: Authenticates candidate credentials and issues signed JWT Bearer token.
* `POST /auth/register`: Creates new candidate record in Supabase.
* `GET /auth/me`: Validates currently attached Bearer token and returns authenticated candidate profile.

---

### 9.2 Voice Mock Interview (`/interview`)

#### `POST /interview/start`
Initializes a new mock interview session with personalized persona and first question.
* **Request Body:**
```json
{
  "target_role": "Backend Engineer",
  "target_company": "Google",
  "interview_type": "technical",
  "difficulty": "medium"
}
```
* **Response (HTTP 200 OK):**
```json
{
  "session_id": "int_78204e12-b349",
  "first_question": "Hi, I'm Alex. Let's begin. How would you design a distributed cache invalidation strategy across multiple regional microservices?",
  "interviewer_intro": "Hi, I'm Alex. Let's begin your interview.",
  "target_role": "Backend Engineer",
  "target_company": "Google"
}
```

#### `POST /interview/respond`
Sends candidate audio transcription to Alex for scoring and iterative follow-up.
* **Request Body:**
```json
{
  "session_id": "int_78204e12-b349",
  "candidate_response": "I would use Redis Pub/Sub with a two-phase invalidation event, combined with TTL for eventual consistency.",
  "turn_number": 1
}
```
* **Response (HTTP 200 OK):**
```json
{
  "next_question": "Good start. What happens if the Redis broker encounters a network partition? How do replicas handle stale reads?",
  "feedback": "Strong mention of Redis Pub/Sub. Need more depth on partition tolerance.",
  "score": 8.2,
  "is_complete": false
}
```

---

### 9.3 Pathly Mentor & Career Roadmap (`/pathly`)

#### `POST /pathly/chat` (SSE Streaming)
Streams conversational guidance token-by-token with bilingual Hinglish support.
* **Request Body:**
```json
{
  "message": "Bhai mujhe System Design start karna hai, zero se hero kaise banu?",
  "candidate_id": "demo-candidate"
}
```
* **Response Stream (`text/event-stream`):**
```
data: {"token": "Arre "}
data: {"token": "tension "}
data: {"token": "mat lo bhai! "}
data: {"token": "System Design master karne ke liye hum 3 steps follow karenge:\n"}
data: {"token": "1. Client-Server Architecture & Load Balancing\n"}
data: {"token": "2. Caching Strategies (Redis / Memcached)\n"}
data: {"done": true}
```

#### `POST /pathly/plan`
Generates a complete, structured 8-section preparation plan with interactive checklists and Mermaid diagrams.
* **Response (HTTP 200 OK):**
```json
{
  "plan_markdown": "# 4-Week SDE-2 Preparation Roadmap\n\n```mermaid\ngraph TD\n  A[Week 1: Concurrency] --> B[Week 2: Storage Engines]\n```\n\n- [ ] Master Redis Invalidation\n- [ ] Implement Raft Consensus",
  "recommended_topics": ["Distributed Locking", "Kafka Partitioning", "B-Tree Indexing"],
  "estimated_weeks": 4
}
```

---

### 9.4 Talent Check & Radar Evaluation (`/talent-check`)

#### `POST /talent-check/evaluate`
Calculates candidate readiness and 12-category radar values against a chosen company.
* **Request Body:**
```json
{
  "candidate_id": "demo-candidate",
  "company_id": "google"
}
```
* **Response (HTTP 200 OK):**
```json
{
  "company_id": "google",
  "company_name": "Google LLC",
  "overall_readiness": 84.5,
  "skill_readiness": 86.2,
  "culture_fit": 81.0,
  "radar_data": [
    {"category": "COD", "candidate_score": 8.0, "company_requirement": 8.0},
    {"category": "DSA", "candidate_score": 7.0, "company_requirement": 9.0},
    {"category": "SYSD", "candidate_score": 7.5, "company_requirement": 8.0}
  ],
  "skill_gaps": [
    {"category": "DSA", "deficit": 2.0, "recommended_topics": ["Dynamic Programming", "Graph Traversals"]}
  ]
}
```

---

### 9.5 The Helper: YouTube Video Assistant (`/helper`)

#### `POST /helper/transcribe`
Ingests YouTube video URL, fetches subtitles without API keys, and clusters milestone chapters.
* **Request Body:**
```json
{
  "video_url": "https://youtu.be/tVzUXW6siu0"
}
```
* **Response (HTTP 200 OK):**
```json
{
  "video_id": "tVzUXW6siu0",
  "total_segments": 688,
  "topics": [
    {
      "topic": "Course Introduction & Setup",
      "start_seconds": 0.0,
      "end_seconds": 281.12,
      "summary": "Overview of the web development roadmap, tools, and IDE configurations."
    },
    {
      "topic": "HTML5 Semantic Structure",
      "start_seconds": 281.12,
      "end_seconds": 840.5,
      "summary": "Deep dive into header, nav, section, and DOM hierarchies."
    }
  ],
  "raw_transcript": [{"text": "welcome to the course", "start": 0.0, "duration": 3.2}]
}
```

#### `POST /helper/ask`
Answers candidate questions about video content with exact clickable video timestamps.
* **Request Body:**
```json
{
  "question": "At what point is CSS Flexbox explained?",
  "video_url": "https://youtu.be/tVzUXW6siu0",
  "topics": [...],
  "raw_transcript": [...]
}
```
* **Response (HTTP 200 OK):**
```json
{
  "answer": "CSS Flexbox and container alignment are demonstrated starting at 14:02 where the instructor builds the responsive navigation bar.",
  "timestamps": [
    {
      "start_seconds": 842.0,
      "end_seconds": 960.0,
      "label": "Flexbox Navigation Layout",
      "formatted_start": "14:02",
      "formatted_end": "16:00"
    }
  ],
  "brief": "Covers display: flex, justify-content space-between, and responsive wrapping."
}
```

#### `POST /helper/link`
Links a YouTube video tutorial to a candidate's lecture curriculum.
* **Request Body:**
```json
{
  "video_url": "https://youtu.be/tVzUXW6siu0",
  "lecture_topic": "Web Development Foundations",
  "candidate_id": "demo-candidate"
}
```
* **Response (HTTP 200 OK):**
```json
{
  "linked": true,
  "duplicate": false,
  "video_url": "https://youtu.be/tVzUXW6siu0",
  "lecture_topic": "Web Development Foundations",
  "video_id": "tVzUXW6siu0"
}
```

---

### 9.6 Community Chat Room via NTFY (`/chat-room`)

#### `POST /chat-room/publish`
Broadcasts a message with priority and tags over the open-source pub-sub topic.
* **Request Body:**
```json
{
  "message": "Google SDE-2 hiring drive announced! Prepare Dynamic Programming.",
  "sender": "Aman",
  "topic": "nexus-alerts-sih2026",
  "priority": 4,
  "tags": ["loudspeaker", "google", "hiring"]
}
```
* **Response (HTTP 200 OK):**
```json
{
  "status": "published",
  "topic": "nexus-alerts-sih2026",
  "id": "msg_901824701",
  "time": 1793521000
}
```

---

### 9.7 Job Discovery & Web Crawler (`/jobs`)

#### `GET /jobs/discover?candidate_id=demo-candidate`
Retrieves live active job postings matching candidate skills scraped via BeautifulSoup4.
* **Response (HTTP 200 OK):**
```json
{
  "candidate_id": "demo-candidate",
  "total_matched": 18,
  "jobs": [
    {
      "job_id": "job_remoteok_882910",
      "title": "Senior Python Backend Engineer",
      "company": "Supabase",
      "location": "Remote",
      "match_score": 92.4,
      "required_skills": ["Python", "FastAPI", "PostgreSQL", "Docker"],
      "missing_skills": ["Kubernetes"],
      "apply_url": "https://remoteok.com/l/882910"
    }
  ]
}
```

---

## 10. Automated Testing & Quality Assurance

### 10.1 Automated Test Suite Structure
The system includes comprehensive `pytest` test suites in `backend/tests/`:

* `test_api_endpoints.py`: Verifies HTTP status codes, Pydantic schemas, and error handlers across all REST routes.
* `test_document_parser.py`: Tests PDF and DOCX parsing integrity against sample corrupted and clean resumes.
* `test_embedding_service.py`: Asserts that `all-MiniLM-L6-v2` produces valid 384-dimensional float arrays and non-zero norms.
* `test_pathly.py`: Tests the Pathly agent's bilingual Hinglish parser, intent classification, and Markdown validation.
* `test_rag_retrieval.py` & `test_rag_e2e.py`: End-to-end evaluation of chunk provenance, top-k recall, and context grounding.
* `test_resume_parser.py`: Asserts taxonomy skill extraction precision across real-world resume formats.

---

### 10.2 Executing Automated Tests
To run the automated test suite locally:

```powershell
cd backend
python -m pytest tests/ -v --disable-warnings
```

*Sample Test Output:*
```
tests/test_api_endpoints.py::test_health_check PASSED                    [  8%]
tests/test_document_parser.py::test_pdf_extraction PASSED               [ 24%]
tests/test_embedding_service.py::test_vector_dimension PASSED           [ 38%]
tests/test_pathly.py::test_hinglish_response_generation PASSED           [ 62%]
tests/test_rag_retrieval.py::test_top_k_cosine_search PASSED             [ 85%]
tests/test_resume_parser.py::test_skills_extraction PASSED               [100%]

======================== 28 passed, 0 failed in 4.12s ========================
```

---

## 11. Local Development & Cloud Deployment Guide

### 11.1 Local Prerequisites
* **Node.js:** v18.17.0+ or v20.x
* **Python:** 3.11.x (Recommended: Python 3.11.9)
* **Package Managers:** `npm` (v9+) and `pip` (v24+)
* **Git:** Installed and configured

---

### 11.2 Step-by-Step Local Setup

#### Step 1: Clone the Repository
```powershell
git clone https://github.com/j25aiml192-hash/Apex.git
cd Apex
```

#### Step 2: Backend Setup
```powershell
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Install all backend dependencies
pip install -r requirements.txt

# Configure environment variables
Copy-Item .env.example .env
# Edit .env and supply your GROQ_API_KEY and NVIDIA_API_KEY

# Start the FastAPI ASGI server
python -m uvicorn main:app --reload --port 8000
```
Backend will be live at: [http://localhost:8000](http://localhost:8000)  
Interactive OpenAPI Swagger Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

#### Step 3: Frontend Setup
Open a new terminal window:
```powershell
# Navigate to frontend directory
cd frontend

# Install frontend dependencies
npm install

# Configure frontend environment variables
Copy-Item .env.local.example .env.local
# Verify NEXT_PUBLIC_API_URL=http://localhost:8000

# Start Next.js development server
npm run dev
```
Frontend will be live at: [http://localhost:3000](http://localhost:3000)

---

### 11.3 Cloud Deployment (Vercel + Render)

```mermaid
flowchart LR
    Git["GitHub Repo (Apex)"]
    Vercel["Vercel Cloud (Frontend)"]
    Render["Render Cloud (FastAPI Backend)"]
    Client["End User Browser"]

    Git -->|"Push to main"| Vercel
    Git -->|"Push to main"| Render
    Client -->|"Loads Next.js App"| Vercel
    Vercel -->|"API Requests via NEXT_PUBLIC_API_URL"| Render
```

#### Deploying Frontend on Vercel:
1. Import repository `https://github.com/j25aiml192-hash/Apex` into [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Set **Framework Preset** to `Next.js`.
4. Under **Environment Variables**, add:
   * `NEXT_PUBLIC_API_URL` = `https://your-backend-service.onrender.com` (Your Render URL).
5. Click **Deploy**.

#### Deploying Backend on Render:
1. Create a new **Web Service** on [Render](https://render.com) from repository `https://github.com/j25aiml192-hash/Apex`.
2. Keep **Root Directory** blank (the root proxy `main.py`, `Procfile`, and `requirements.txt` handle root execution automatically).
3. Set **Runtime** to `Python 3`.
4. Set **Build Command** to: `pip install -r requirements.txt`.
5. Set **Start Command** to: `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT`.
6. Under **Environment Variables**, supply:
   * `GROQ_API_KEY` = your Groq API key
   * `NVIDIA_API_KEY` = your NVIDIA API key
   * `FRONTEND_URL` = `https://your-frontend.vercel.app`
   * `PYTHON_VERSION` = `3.11.9`
7. Click **Create Web Service**.

---

### 11.4 Common Troubleshooting & Operational Tips

1. **`youtube-transcript-api` Attribute Error (`get_transcript`):**
   * *Problem:* Older code called `YouTubeTranscriptApi.get_transcript(video_id)`. In v1.2+, this was replaced by `YouTubeTranscriptApi().fetch(video_id)`.
   * *Solution:* Ensure you have restarted the backend server so the latest service code in `helper_service.py` is loaded into memory.
2. **CORS (Cross-Origin Resource Sharing) Blocked:**
   * *Problem:* Browser console shows `CORS error` when calling backend.
   * *Solution:* In `backend/.env`, ensure `FRONTEND_URL` includes your exact frontend origin (e.g. `http://localhost:3000` or `https://your-app.vercel.app`).
3. **Trailing Slashes on API URLs:**
   * *Problem:* Calling `https://api.domain.com//interview/start` results in HTTP 307 or 404.
   * *Solution:* All frontend API helper clients in `frontend/src/lib/` automatically strip trailing slashes using `.replace(/\/$/, '')`.

---

*Document compiled and verified for APEX / bootcAMP Engineering Teams.*

