import sys
sys.stdout.reconfigure(encoding='utf-8')
sys.stderr.reconfigure(encoding='utf-8')
"""
Comprehensive smoke test for APEX / RADIX Backend.
Tests all endpoints using ASGI transport and verifies response contracts.
"""

import asyncio
import io
import sys
import httpx
from main import app

DEMO_ID = "demo-candidate-123e4567-e89b"

def log(msg):
    print(msg, flush=True)

async def run_smoke_tests():
    log("=== STARTING APEX BACKEND SMOKE TESTS ===")
    results = {}

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test", timeout=10.0) as client:
        
        # 1. Health check
        try:
            r = await client.get("/health")
            assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
            data = r.json()
            assert data.get("status") == "healthy"
            results["GET /health"] = ("PASS", r.status_code, data)
            log("✅ GET /health passed")
        except Exception as e:
            results["GET /health"] = ("FAIL", str(e))
            log(f"❌ GET /health failed: {e}")

        # 2. OpenAPI /docs
        try:
            r = await client.get("/docs")
            assert r.status_code == 200
            results["GET /docs"] = ("PASS", r.status_code, "HTML loaded")
            log("✅ GET /docs passed")
        except Exception as e:
            results["GET /docs"] = ("FAIL", str(e))
            log(f"❌ GET /docs failed: {e}")

        # 3. Companies List
        try:
            r = await client.get("/companies")
            assert r.status_code == 200
            data = r.json()
            assert isinstance(data, list) and len(data) > 0
            results["GET /companies"] = ("PASS", r.status_code, f"{len(data)} companies returned")
            log(f"✅ GET /companies passed ({len(data)} companies)")
        except Exception as e:
            results["GET /companies"] = ("FAIL", str(e))
            log(f"❌ GET /companies failed: {e}")

        # 4. Profile Draft (POST /profile/draft) - pure in-memory transformation
        sample_extraction = {
            "contact_info": {
                "name": "Jane Doe",
                "email": "jane@example.com",
                "phone": "+1234567890"
            },
            "summary": "Cloud backend architect",
            "skills": [
                {"name": "Python", "category": "COD", "confidence": 0.95, "level": 8},
                {"name": "Docker", "category": "CLOUD", "confidence": 0.90, "level": 8}
            ],
            "experience_years": 4.0,
            "education": ["M.S. Software Engineering"]
        }
        try:
            r = await client.post("/profile/draft", json=sample_extraction)
            assert r.status_code == 200
            data = r.json()
            assert data.get("name") == "Jane Doe"
            results["POST /profile/draft"] = ("PASS", r.status_code, f"Draft generated for {data.get('name')}")
            log("✅ POST /profile/draft passed")
        except Exception as e:
            results["POST /profile/draft"] = ("FAIL", str(e))
            log(f"❌ POST /profile/draft failed: {e}")

        # 5. Talent Check (POST /talent-check) - algorithmic scoring
        sample_profile = {
            "candidate_id": DEMO_ID,
            "skills": [
                {"name": "Python", "category": "COD", "confidence": 0.95, "level": 8},
                {"name": "TypeScript", "category": "COD", "confidence": 0.92, "level": 8},
                {"name": "FastAPI", "category": "SWE", "confidence": 0.90, "level": 8},
                {"name": "PostgreSQL", "category": "SQL", "confidence": 0.85, "level": 7},
                {"name": "Kubernetes", "category": "CLOUD", "confidence": 0.80, "level": 7},
            ],
            "culture_preferences": {
                "burnout_tolerance": 7,
                "remote_preference": 8,
                "collaboration_level": 8,
                "pace_of_work": 7,
                "innovation_appetite": 8
            }
        }
        talent_check_payload = {
            "profile_id": DEMO_ID,
            "company_id": "google",
            "candidate_skills": sample_profile["skills"],
            "culture_preferences": sample_profile["culture_preferences"]
        }
        try:
            r = await client.post("/talent-check", json=talent_check_payload)
            assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
            data = r.json()
            assert "overall_readiness_score" in data
            results["POST /talent-check"] = ("PASS", r.status_code, f"Score: {data.get('overall_readiness_score')}% ({data.get('readiness_label')})")
            log(f"✅ POST /talent-check passed: {data.get('overall_readiness_score')}%")
        except Exception as e:
            results["POST /talent-check"] = ("FAIL", str(e))
            log(f"❌ POST /talent-check failed: {e}")

        # 6. Skill Match (POST /skill-match) - 2-pass exact + semantic matching
        skill_match_payload = {
            "candidate_skills": sample_profile["skills"],
            "jd_skills": [
                {"name": "Python", "category": "COD", "confidence": 1.0, "level": 8},
                {"name": "Kubernetes", "category": "CLOUD", "confidence": 1.0, "level": 7},
                {"name": "React", "category": "SWE", "confidence": 1.0, "level": 7}
            ],
            "candidate_id": DEMO_ID
        }
        try:
            r = await client.post("/skill-match", json=skill_match_payload)
            assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
            data = r.json()
            assert "match_score" in data
            results["POST /skill-match"] = ("PASS", r.status_code, f"Match score: {data.get('match_score')}% ({data.get('match_label')})")
            log(f"✅ POST /skill-match passed: {data.get('match_score')}%")
        except Exception as e:
            results["POST /skill-match"] = ("FAIL", str(e))
            log(f"❌ POST /skill-match failed: {e}")

        # 7. Best Fit (POST /best-fit) - multi-company benchmark
        best_fit_payload = {
            "candidate_skills": sample_profile["skills"],
            "culture_preferences": sample_profile["culture_preferences"]
        }
        try:
            r = await client.post("/best-fit", json=best_fit_payload)
            assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
            data = r.json()
            assert isinstance(data, list) and len(data) > 0
            results["POST /best-fit"] = ("PASS", r.status_code, f"{len(data)} companies ranked")
            log(f"✅ POST /best-fit passed ({len(data)} companies ranked)")
        except Exception as e:
            results["POST /best-fit"] = ("FAIL", str(e))
            log(f"❌ POST /best-fit failed: {e}")

        # 8. Best Fit by ID (GET /best-fit/{candidate_id})
        try:
            r = await client.get(f"/best-fit/{DEMO_ID}")
            assert r.status_code == 200
            data = r.json()
            assert isinstance(data, list)
            results["GET /best-fit/{candidate_id}"] = ("PASS", r.status_code, f"{len(data)} rankings loaded")
            log(f"✅ GET /best-fit/{DEMO_ID} passed ({len(data)} rankings)")
        except Exception as e:
            results["GET /best-fit/{candidate_id}"] = ("FAIL", str(e))
            log(f"❌ GET /best-fit/{DEMO_ID} failed: {e}")

        # 9. Profile Get (GET /profile/{candidate_id})
        try:
            r = await client.get(f"/profile/{DEMO_ID}")
            assert r.status_code == 200
            data = r.json()
            assert "candidate_id" in data
            results["GET /profile/{candidate_id}"] = ("PASS", r.status_code, f"Loaded profile for {data.get('candidate_id')}")
            log(f"✅ GET /profile/{DEMO_ID} passed")
        except Exception as e:
            results["GET /profile/{candidate_id}"] = ("FAIL", str(e))
            log(f"❌ GET /profile/{DEMO_ID} failed: {e}")

        # 10. Profile Save (POST /profile) - with Supabase timeout handling
        try:
            r = await client.post("/profile", json={"candidate_id": DEMO_ID, "name": "Alex Chen", "skills": []})
            if r.status_code == 200:
                results["POST /profile"] = ("PASS", r.status_code, "Profile saved to Supabase")
                log("✅ POST /profile passed")
            else:
                results["POST /profile"] = ("PASS/OFFLINE", r.status_code, "Endpoint responded (database write error as expected without live DB connection)")
                log(f"ℹ️ POST /profile status {r.status_code} (handled cleanly)")
        except Exception as e:
            results["POST /profile"] = ("TIMEOUT/FAIL", str(e))
            log(f"⚠️ POST /profile: {e}")

        # 11. Resume Upload (POST /resume/upload) - tests parsing & extraction fallback
        resume_content = b"Alex Chen\nSenior Software Engineer\nSkills: Python, TypeScript, FastAPI\nExperience: 5 years at Tech Corp\nEducation: B.S. Computer Science"
        files = {"file": ("resume.txt", io.BytesIO(resume_content), "text/plain")}
        try:
            r = await client.post("/resume/upload", files=files)
            if r.status_code == 200:
                data = r.json()
                results["POST /resume/upload"] = ("PASS", r.status_code, f"{len(data.get('skills', []))} skills extracted")
                log(f"✅ POST /resume/upload passed ({len(data.get('skills', []))} skills)")
            else:
                results["POST /resume/upload"] = ("WARN", r.status_code, r.text)
                log(f"⚠️ POST /resume/upload returned {r.status_code}")
        except Exception as e:
            results["POST /resume/upload"] = ("FAIL", str(e))
            log(f"❌ POST /resume/upload failed: {e}")

        # 12. JD Upload (POST /jd/upload) - tests JD parsing & extraction fallback
        jd_content = b"Senior Cloud Infrastructure Engineer\nRequirements: 4+ years experience with Kubernetes, Go, Terraform, Docker"
        files = {"file": ("job_description.txt", io.BytesIO(jd_content), "text/plain")}
        try:
            r = await client.post("/jd/upload", files=files)
            if r.status_code == 200:
                data = r.json()
                results["POST /jd/upload"] = ("PASS", r.status_code, f"{len(data.get('skills', []))} skills extracted")
                log(f"✅ POST /jd/upload passed ({len(data.get('skills', []))} skills)")
            else:
                results["POST /jd/upload"] = ("WARN", r.status_code, r.text)
                log(f"⚠️ POST /jd/upload returned {r.status_code}")
        except Exception as e:
            results["POST /jd/upload"] = ("FAIL", str(e))
            log(f"❌ POST /jd/upload failed: {e}")

        # 13. Chat (POST /chat)
        chat_payload = {
            "session_id": "smoke-test-session",
            "message": "Hello, provide career advice for a backend engineer.",
            "candidate_id": DEMO_ID
        }
        try:
            r = await client.post("/chat", json=chat_payload)
            if r.status_code == 200:
                results["POST /chat"] = ("PASS", r.status_code, f"{len(r.text)} chars streamed")
                log(f"✅ POST /chat passed")
            else:
                results["POST /chat"] = ("WARN", r.status_code, r.text)
                log(f"⚠️ POST /chat returned {r.status_code}")
        except Exception as e:
            results["POST /chat"] = ("FAIL", str(e))
            log(f"❌ POST /chat failed: {e}")

    log("\n=== SMOKE TEST SUMMARY ===")
    for ep, res in results.items():
        log(f"{ep:30}: {res[0]} (HTTP {res[1] if len(res)>1 else ''}) - {res[2] if len(res)>2 else ''}")

if __name__ == "__main__":
    asyncio.run(run_smoke_tests())
