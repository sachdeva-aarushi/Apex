# 🚀 APEX Deployment Guide: Vercel (Frontend) + Render (Backend)

This repository is pre-configured for a zero-friction dual deployment:
- **Backend**: FastAPI on [Render](https://render.com) (or Railway)
- **Frontend**: Next.js 14 on [Vercel](https://vercel.com)

---

## Part 1: Deploy Backend to Render (First)

Because the frontend requires the backend URL, deploy the backend first:

### Option A: Using Render Blueprints (Recommended - 1 Click)
1. Go to your [Render Dashboard](https://dashboard.render.com).
2. Click **New +** → **Blueprint**.
3. Connect your GitHub repository (`B-D-J.UMBO_SQUAD`).
4. Render will automatically read [`render.yaml`](./render.yaml).
5. Fill in the prompted secret environment variables:
   - `GROQ_API_KEY`
   - `NVIDIA_API_KEY`
   - `DEEPGRAM_API_KEY`
   - `ELEVENLABS_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_JWT_SECRET`
6. Click **Apply**.
7. Once deployed, copy your Render web service URL (e.g. `https://apex-backend.onrender.com`).

### Option B: Manual Web Service
1. Click **New +** → **Web Service**.
2. Connect the repository.
3. Configure settings:
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install --upgrade pip && pip install torch --index-url https://download.pytorch.org/whl/cpu && pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/health`
4. Add your environment variables under **Environment**.
5. Click **Create Web Service**.

---

## Part 2: Deploy Frontend to Vercel

### Step-by-Step Vercel Setup:
1. Go to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **Add New...** → **Project**.
3. Import your GitHub repository (`B-D-J.UMBO_SQUAD`).
4. In the project configuration:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: Click `Edit` and select `frontend` (or leave as root; [`vercel.json`](./vercel.json) handles both automatically!).
5. Open **Environment Variables** and add:
   | Variable | Value | Notes |
   |---|---|---|
   | `NEXT_PUBLIC_API_URL` | `https://your-backend.onrender.com` | Your live Render backend URL from Part 1 |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` | Your Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` | Supabase public anon key |
   | `NEXT_PUBLIC_DEEPGRAM_API_KEY` | `b643a2...` | Deepgram API key for speech-to-text |
   | `NEXT_PUBLIC_ELEVENLABS_API_KEY` | `sk_...` | ElevenLabs API key for AI interviewer voice |
   | `NEXT_PUBLIC_ELEVENLABS_VOICE_ID` | `pNInz6obpgDQGcFmaJgB` | Default Adam voice |
   | `GROQ_API_KEY` | `gsk_...` | Used by `/api/chat/groq` edge route |
6. Click **Deploy**.

---

## Part 3: Link Backend CORS to Frontend URL

Once your Vercel project finishes deploying, copy its production domain (e.g., `https://apex-app.vercel.app`):
1. In your **Render Dashboard** → go to `apex-backend` → **Environment**.
2. Set `FRONTEND_URL` to `https://apex-app.vercel.app`.
3. *Note:* All `https://*.vercel.app` domains are also automatically permitted by backend regex CORS out of the box!

---

## Verification & Health Check

1. **Backend Health**: Visit `https://your-backend.onrender.com/health` → should return:
   ```json
   {
     "status": "healthy",
     "service": "RADIX Career Intelligence Platform",
     "version": "1.0.0"
   }
   ```
2. **Frontend App**: Visit `https://your-app.vercel.app` → test navigation, The Helper (`/helper`), Chat Room (`/chat-room`), and Alex Mock Interview (`/interview`).

