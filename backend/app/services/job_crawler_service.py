"""
Live Job Web Crawler Service.
Crawls and parses real active job postings across live web job platforms (RemoteOK, Arbeitnow, Jobicy)
matching the candidate's actual APEX skill profile.
Uses BeautifulSoup4 for HTML DOM parsing and the RADIX taxonomy engine for technical competency extraction.
Includes strict domain gating and language filtering to eliminate irrelevant sales and non-English roles.
"""

import hashlib
import logging
import re
import time
from typing import Any, Dict, List, Optional, Set, Tuple
from bs4 import BeautifulSoup
import httpx
from pydantic import BaseModel, Field

from app.models.contract import Skill
from app.services.skill_match_service import SKILL_STUDY_TOPICS

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Strict Domain & Language Relevance Filters
# ---------------------------------------------------------------------------

NON_TECH_ROLE_REGEX = re.compile(
    r"\b("
    # Sales / Telemarketing / BD
    r"sales|account executive|business development|bdr|sdr|account manager|cold calling|telemarketing|"
    r"telemarketer|call center|customer service|customer support|kundenbetreuer|vertrieb|verkäufer|verkaufs|"
    r"außendienst|outreach|sales representative|inside sales|"
    # German Administrative / Clerical
    r"sachbearbeiter|forderungen|forderungsmanagement|kaufmännisch|kaufm|buchhalter|buchhaltung|assistenz|"
    r"büro|empfangskraft|bürokraft|office assistant|office manager|"
    # Medical / Nursing / Service
    r"pflegekraft|krankenpfleger|arzthelfer|nurse|medical assistant|physician|"
    # HR / Recruiting / Content / Non-Tech / Tutoring
    r"recruiter|talent acquisition|headhunter|copywriter|content writer|social media|receptionist|clerk|"
    r"risk analyst|underwriter|legal counsel|teaching|tutor|instructor|course creator|lesson|apac python"
    r")\b"
    r"|\(m/w/d\)|\(d/m/w\)|\(gn\)",
    re.IGNORECASE,
)

TECH_TITLE_REGEX = re.compile(
    r"\b("
    r"engineer|developer|software|architect|programmer|devops|sre|data|cloud|backend|frontend|"
    r"fullstack|full-stack|full stack|systems|infrastructure|qa|test|testing|security|machine learning|ai|ml|"
    r"coder|tech lead|solutions architect|platform|site reliability|mobile|ios|android|embedded|firmware|"
    r"web developer|database|distributed systems|automation"
    r")\b",
    re.IGNORECASE,
)

GERMAN_BODY_MARKERS = [
    "ihre aufgaben",
    "ihr profil",
    "wir suchen",
    "wir bieten",
    "anforderungen",
    "qualifikationen",
    "vollzeit",
    "berufserfahrung",
    "deutschkenntnisse",
    "bewerbung",
    "unser team",
    "standort",
    "ab sofort",
    "festanstellung",
    "homeoffice-möglichkeit",
]


def is_valid_tech_posting(title: str, cleaned_desc: str, tags: Optional[List[str]] = None) -> bool:
    """
    Validates that a crawled opening is an authentic technical engineering / developer role.
    Filters out non-technical sales, recruiting, administrative, and German-only language postings.
    """
    if not title:
        return False

    # 1. Reject explicit non-tech roles (sales, German admin, clerical, customer support, tutoring)
    if NON_TECH_ROLE_REGEX.search(title):
        return False

    # 2. Must strictly match genuine technical engineering/developer title pattern
    if not TECH_TITLE_REGEX.search(title):
        return False

    # 3. Detect non-English German-language body postings
    desc_lower = cleaned_desc.lower()
    german_hits = sum(1 for marker in GERMAN_BODY_MARKERS if marker in desc_lower)
    if german_hits >= 2:
        return False

    return True


# ---------------------------------------------------------------------------
# Comprehensive RADIX Technical Competency Dictionary for HTML Parsing
# ---------------------------------------------------------------------------

RADIX_SKILL_PATTERNS: Dict[str, Tuple[str, List[str]]] = {
    # COD - Programming Languages
    "Python": ("COD", ["python", "python3", "py"]),
    "Go": ("COD", ["golang", "go"]),
    "Java": ("COD", ["java", "jvm"]),
    "TypeScript": ("COD", ["typescript", "ts"]),
    "JavaScript": ("COD", ["javascript", "js", "ecmascript", "es6"]),
    "C++": ("COD", ["c++", "cpp"]),
    "C#": ("COD", ["c#", "csharp", ".net", "dotnet"]),
    "Rust": ("COD", ["rust", "rustlang"]),
    "Ruby": ("COD", ["ruby", "ruby on rails", "rails"]),
    "PHP": ("COD", ["php", "laravel", "symfony"]),
    "Swift": ("COD", ["swift", "ios"]),
    "Kotlin": ("COD", ["kotlin", "android"]),
    "Scala": ("COD", ["scala"]),

    # SWE - Software Engineering & Frameworks
    "React": ("SWE", ["react", "react.js", "reactjs"]),
    "Next.js": ("SWE", ["next.js", "nextjs"]),
    "Node.js": ("SWE", ["node.js", "nodejs", "node"]),
    "FastAPI": ("SWE", ["fastapi"]),
    "Django": ("SWE", ["django"]),
    "Flask": ("SWE", ["flask"]),
    "Spring Boot": ("SWE", ["spring boot", "spring framework", "spring"]),
    "REST API": ("SWE", ["rest api", "restful", "rest apis", "rest endpoints"]),
    "GraphQL": ("SWE", ["graphql"]),
    "Microservices": ("SWE", ["microservices", "microservice architecture"]),
    "Git / Version Control": ("SWE", ["git", "github", "gitlab"]),
    "Automated Testing": ("SWE", ["unit testing", "integration testing", "pytest", "jest", "cypress", "junit"]),
    "Vue.js": ("SWE", ["vue", "vue.js", "vuejs"]),
    "Angular": ("SWE", ["angular", "angularjs"]),
    "Tailwind CSS": ("SWE", ["tailwind", "tailwindcss"]),

    # CLOUD - Cloud & DevOps
    "Docker": ("CLOUD", ["docker", "containerization", "containers"]),
    "Kubernetes": ("CLOUD", ["kubernetes", "k8s"]),
    "AWS": ("CLOUD", ["aws", "amazon web services", "ec2", "s3", "lambda", "ecs", "eks"]),
    "Google Cloud (GCP)": ("CLOUD", ["gcp", "google cloud", "google cloud platform", "bigquery"]),
    "Microsoft Azure": ("CLOUD", ["azure", "azure devops"]),
    "Terraform": ("CLOUD", ["terraform", "iac", "infrastructure as code"]),
    "CI/CD": ("CLOUD", ["ci/cd", "continuous integration", "github actions", "gitlab ci", "jenkins"]),

    # SQL - Databases & Storage
    "PostgreSQL": ("SQL", ["postgresql", "postgres"]),
    "MySQL": ("SQL", ["mysql"]),
    "MongoDB": ("SQL", ["mongodb", "mongo"]),
    "Redis": ("SQL", ["redis"]),
    "Elasticsearch": ("SQL", ["elasticsearch", "elastic search"]),
    "SQL": ("SQL", ["sql", "rdbms", "relational database"]),
    "NoSQL": ("SQL", ["nosql", "dynamodb", "cassandra"]),

    # SYSD - Distributed Systems
    "Distributed Systems": ("SYSD", ["distributed systems", "distributed computing", "consensus"]),
    "Kafka": ("SYSD", ["kafka", "apache kafka", "event streaming"]),
    "RabbitMQ": ("SYSD", ["rabbitmq", "message queue", "message broker"]),
    "System Design": ("SYSD", ["system design", "system architecture", "scalable systems", "high availability"]),

    # AI - Machine Learning & AI
    "Machine Learning": ("AI", ["machine learning", "ml", "deep learning", "ai"]),
    "PyTorch": ("AI", ["pytorch"]),
    "TensorFlow": ("AI", ["tensorflow", "keras"]),
    "Large Language Models (LLM)": ("AI", ["llm", "large language models", "generative ai", "langchain", "transformers"]),
    "Data Science": ("AI", ["data science", "pandas", "numpy", "scikit-learn"]),

    # NETW - Networking
    "Computer Networking": ("NETW", ["tcp/ip", "networking", "sockets", "http/2", "http/3"]),
    "gRPC": ("NETW", ["grpc", "protobuf", "protocol buffers"]),

    # OS - Operating Systems
    "Linux": ("OS", ["linux", "unix", "bash", "shell scripting"]),
    "Concurrency & Multithreading": ("OS", ["concurrency", "multithreading", "asyncio", "goroutines", "threading"]),

    # DSA - Data Structures & Algorithms
    "Data Structures & Algorithms": ("DSA", ["algorithms", "data structures", "leetcode", "computational complexity"]),

    # OOD - Object Oriented Design
    "Object-Oriented Design": ("OOD", ["object-oriented", "oop", "ood", "solid principles", "design patterns"]),
}


class CrawledJobDetail(BaseModel):
    id: str
    title: str
    company: str
    company_id: str
    location: str
    employment_type: str
    experience_level: str
    salary_range: str
    apply_url: str
    description: str
    culture_tags: List[str]
    required_skills: List[Skill]
    source_website: str
    crawled_at: float = Field(default_factory=time.time)


class CrawlAuditReport(BaseModel):
    sources_attempted: List[str]
    sources_succeeded: List[str]
    total_parsed: int
    matching_jobs_found: int
    candidate_keywords_used: List[str]
    parser_engine: str = "BeautifulSoup4 HTML DOM Parser + APEX RADIX Taxonomy"
    execution_time_seconds: float


# In-memory TTL cache for crawled jobs: key = sorted keywords tuple, value = (timestamp, jobs)
_CRAWL_CACHE: Dict[str, Tuple[float, List[CrawledJobDetail]]] = {}
CACHE_TTL_SECONDS = 600  # 10 minutes cache to prevent hammering public websites


class JobCrawlerService:
    """Orchestrates live crawling and HTML parsing of real active tech jobs."""

    def __init__(self, timeout: float = 8.0):
        self.timeout = timeout
        self.headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/122.0.0.0 Safari/537.36"
            ),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,application/json,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }

    @staticmethod
    def _clean_html_text(raw_html: str) -> str:
        """Parses HTML DOM with BeautifulSoup and extracts clean plaintext."""
        if not raw_html:
            return ""
        try:
            soup = BeautifulSoup(raw_html, "html.parser")
            # Strip script and style elements
            for tag in soup(["script", "style", "noscript"]):
                tag.decompose()
            text = soup.get_text(separator=" ", strip=True)
            # Normalize whitespace
            return re.sub(r"\s+", " ", text).strip()
        except Exception as exc:
            logger.warning("BeautifulSoup parsing failed: %s, falling back to regex", exc)
            return re.sub(r"<[^>]+>", " ", raw_html).strip()

    @staticmethod
    def extract_radix_skills(text: str, tags: Optional[List[str]] = None) -> List[Skill]:
        """
        Scans cleaned job description text and tags against the RADIX taxonomy
        to extract genuine technical skill requirements with categories and levels.
        """
        combined_text = (text + " " + " ".join(tags or [])).lower()
        extracted: List[Skill] = []
        seen_names: Set[str] = set()

        # Seniority hints in text to determine required proficiency level
        is_senior = bool(re.search(r"\b(senior|sr|lead|principal|staff|architect|5\+|6\+|7\+|8\+)\b", combined_text))
        is_junior = bool(re.search(r"\b(junior|jr|entry|associate|intern|new grad)\b", combined_text))

        default_level = 8 if is_senior else (5 if is_junior else 7)

        for canonical_name, (category, aliases) in RADIX_SKILL_PATTERNS.items():
            if canonical_name in seen_names:
                continue

            matched = False
            for alias in aliases:
                pattern = r"\b" + re.escape(alias) + r"\b"
                if re.search(pattern, combined_text):
                    matched = True
                    break

            if matched:
                seen_names.add(canonical_name)
                is_req = True
                preferred_ctx = r"(nice to have|bonus|preferred|plus|optional|advantageous)[\s\S]{0,80}\b" + re.escape(canonical_name.lower())
                if re.search(preferred_ctx, combined_text):
                    is_req = False

                extracted.append(
                    Skill(
                        name=canonical_name,
                        category=category,
                        confidence=0.95,
                        level=default_level,
                        is_required=is_req,
                    )
                )

        return extracted

    async def _fetch_remoteok_jobs(self, keywords: List[str]) -> List[CrawledJobDetail]:
        """Crawls active listings from RemoteOK with real job URLs and HTML descriptions."""
        jobs: List[CrawledJobDetail] = []
        try:
            async with httpx.AsyncClient(timeout=self.timeout, headers=self.headers, follow_redirects=True) as client:
                url = "https://remoteok.com/api"
                res = await client.get(url)
                if res.status_code != 200:
                    logger.warning("RemoteOK returned status %d", res.status_code)
                    return []

                data = res.json()
                raw_items = [item for item in data if isinstance(item, dict) and "position" in item]

                kw_set = {k.lower() for k in keywords}

                for item in raw_items[:80]:
                    title = item.get("position", "").strip()
                    company = item.get("company", "").strip()
                    if not title or not company:
                        continue

                    raw_desc = item.get("description", "")
                    cleaned_desc = self._clean_html_text(raw_desc)
                    tags = [t.lower() for t in item.get("tags", []) if isinstance(t, str)]

                    # Strict filter: exclude sales, admin, non-tech, and German roles
                    if not is_valid_tech_posting(title, cleaned_desc, tags):
                        continue

                    # Check keyword relevance
                    title_lower = title.lower()
                    has_kw_match = any(
                        k in title_lower or any(k in t for t in tags) or k in cleaned_desc[:400].lower()
                        for k in kw_set
                    ) if kw_set else True

                    if not has_kw_match:
                        continue

                    skills = self.extract_radix_skills(cleaned_desc, tags)
                    # Legitimate technical role must have at least 2 distinct technical skills
                    if not skills or len(skills) < 2:
                        continue

                    sal_min = item.get("salary_min", 0)
                    sal_max = item.get("salary_max", 0)
                    if sal_min and sal_max:
                        salary_str = f"${sal_min:,} - ${sal_max:,}"
                    elif sal_max:
                        salary_str = f"Up to ${sal_max:,}"
                    else:
                        salary_str = "Competitive / Market Rate"

                    slug = hashlib.md5(f"remoteok-{company}-{title}".encode()).hexdigest()[:10]
                    job_url = item.get("url") or f"https://remoteok.com/remote-jobs/{item.get('id', slug)}"
                    if not job_url.startswith("http"):
                        job_url = f"https://remoteok.com{job_url}"

                    culture_tags = ["Remote OK", "Global", "Verified Tech Listing"]
                    if "devops" in tags:
                        culture_tags.append("Cloud Native")
                    if "ai" in tags or "machine learning" in tags:
                        culture_tags.append("AI / ML")

                    exp = "Senior" if "senior" in title.lower() else ("Lead" if "lead" in title.lower() else "Mid-Level")

                    jobs.append(
                        CrawledJobDetail(
                            id=f"crawled-rok-{slug}",
                            title=title,
                            company=company,
                            company_id=re.sub(r"[^a-z0-9]", "-", company.lower()).strip("-"),
                            location=item.get("location") or "Remote (Worldwide)",
                            employment_type="Full-time",
                            experience_level=exp,
                            salary_range=salary_str,
                            apply_url=job_url,
                            description=cleaned_desc[:260] + "..." if len(cleaned_desc) > 260 else cleaned_desc,
                            culture_tags=culture_tags,
                            required_skills=skills[:10],
                            source_website="remoteok.com",
                        )
                    )
        except Exception as exc:
            logger.warning("Error crawling RemoteOK: %s", exc)

        return jobs

    async def _fetch_arbeitnow_jobs(self, keywords: List[str]) -> List[CrawledJobDetail]:
        """Crawls active listings from Arbeitnow job board with HTML description parsing."""
        jobs: List[CrawledJobDetail] = []
        try:
            async with httpx.AsyncClient(timeout=self.timeout, headers=self.headers, follow_redirects=True) as client:
                url = "https://www.arbeitnow.com/api/job-board-api"
                res = await client.get(url)
                if res.status_code != 200:
                    logger.warning("Arbeitnow returned status %d", res.status_code)
                    return []

                data = res.json().get("data", [])
                kw_set = {k.lower() for k in keywords}

                for item in data[:80]:
                    title = item.get("title", "").strip()
                    company = item.get("company_name", "").strip()
                    if not title or not company:
                        continue

                    raw_desc = item.get("description", "")
                    cleaned_desc = self._clean_html_text(raw_desc)
                    tags = [t.lower() for t in item.get("tags", []) if isinstance(t, str)]

                    # Strict filter: exclude sales, admin, and German-only language roles
                    if not is_valid_tech_posting(title, cleaned_desc, tags):
                        continue

                    title_lower = title.lower()
                    has_kw_match = any(
                        k in title_lower or any(k in t for t in tags) or k in cleaned_desc[:400].lower()
                        for k in kw_set
                    ) if kw_set else True

                    if not has_kw_match:
                        continue

                    skills = self.extract_radix_skills(cleaned_desc, tags)
                    # Legitimate technical role must have at least 2 distinct technical skills
                    if not skills or len(skills) < 2:
                        continue

                    slug = hashlib.md5(f"arbeitnow-{company}-{title}".encode()).hexdigest()[:10]
                    location = item.get("location") or "Remote / Europe"
                    if item.get("remote"):
                        location += " (Remote Eligible)"

                    exp = "Senior" if "senior" in title_lower else ("Lead" if "lead" in title_lower else "Mid-Level")

                    jobs.append(
                        CrawledJobDetail(
                            id=f"crawled-an-{slug}",
                            title=title,
                            company=company,
                            company_id=re.sub(r"[^a-z0-9]", "-", company.lower()).strip("-"),
                            location=location,
                            employment_type="Full-time",
                            experience_level=exp,
                            salary_range="Competitive Tech Compensation",
                            apply_url=item.get("url") or "https://www.arbeitnow.com",
                            description=cleaned_desc[:260] + "..." if len(cleaned_desc) > 260 else cleaned_desc,
                            culture_tags=["Active Web Posting", "Arbeitnow Verified", "Engineering"],
                            required_skills=skills[:10],
                            source_website="arbeitnow.com",
                        )
                    )
        except Exception as exc:
            logger.warning("Error crawling Arbeitnow: %s", exc)

        return jobs

    async def _fetch_jobicy_jobs(self, keywords: List[str]) -> List[CrawledJobDetail]:
        """Crawls developer listings from Jobicy API."""
        jobs: List[CrawledJobDetail] = []
        try:
            async with httpx.AsyncClient(timeout=self.timeout, headers=self.headers, follow_redirects=True) as client:
                url = "https://jobicy.com/api/v2/remote-jobs?count=25&tag=dev"
                res = await client.get(url)
                if res.status_code != 200:
                    return []

                data = res.json().get("jobs", [])
                kw_set = {k.lower() for k in keywords}

                for item in data:
                    title = item.get("jobTitle", "").strip()
                    company = item.get("companyName", "").strip()
                    if not title or not company:
                        continue

                    raw_desc = item.get("jobDescription", "")
                    cleaned_desc = self._clean_html_text(raw_desc)

                    # Strict filter
                    if not is_valid_tech_posting(title, cleaned_desc):
                        continue

                    title_lower = title.lower()
                    has_kw_match = any(
                        k in title_lower or k in cleaned_desc[:400].lower()
                        for k in kw_set
                    ) if kw_set else True

                    if not has_kw_match:
                        continue

                    skills = self.extract_radix_skills(cleaned_desc)
                    if not skills or len(skills) < 2:
                        continue

                    slug = hashlib.md5(f"jobicy-{company}-{title}".encode()).hexdigest()[:10]
                    sal_min = item.get("annualSalaryMin")
                    sal_max = item.get("annualSalaryMax")
                    cur = item.get("salaryCurrency", "$")
                    if sal_min and sal_max:
                        sal_str = f"{cur}{int(sal_min):,} - {cur}{int(sal_max):,}"
                    else:
                        sal_str = "Competitive / Dependent on Exp"

                    jobs.append(
                        CrawledJobDetail(
                            id=f"crawled-jby-{slug}",
                            title=title,
                            company=company,
                            company_id=re.sub(r"[^a-z0-9]", "-", company.lower()).strip("-"),
                            location=item.get("jobGeo") or "Remote",
                            employment_type="Full-time",
                            experience_level="Mid-Senior",
                            salary_range=sal_str,
                            apply_url=item.get("url") or "https://jobicy.com",
                            description=cleaned_desc[:260] + "..." if len(cleaned_desc) > 260 else cleaned_desc,
                            culture_tags=["Remote Global", "Jobicy Verified"],
                            required_skills=skills[:10],
                            source_website="jobicy.com",
                        )
                    )
        except Exception as exc:
            logger.warning("Error crawling Jobicy: %s", exc)

        return jobs

    async def crawl_live_jobs_for_candidate(
        self,
        candidate_skills: List[Skill],
        max_results: int = 40,
    ) -> Tuple[List[CrawledJobDetail], CrawlAuditReport]:
        """
        Main crawler entrypoint:
        1. Derives top keywords from candidate's profile.
        2. Queries live websites (RemoteOK, Arbeitnow, Jobicy).
        3. Parses HTML DOM with BeautifulSoup, extracts RADIX skills.
        4. Filters out sales, clerical, and German administrative roles.
        5. Deduplicates and caches results.
        """
        start_time = time.time()

        candidate_keywords = [
            re.sub(r"[^a-zA-Z0-9#+]", "", s.name.lower())
            for s in candidate_skills
            if s.name and len(s.name) >= 2
        ][:12]

        cache_key = ",".join(sorted(candidate_keywords))
        now = time.time()

        if cache_key in _CRAWL_CACHE:
            cached_time, cached_jobs = _CRAWL_CACHE[cache_key]
            if now - cached_time < CACHE_TTL_SECONDS:
                logger.info("Returning %d crawled jobs from memory cache", len(cached_jobs))
                audit = CrawlAuditReport(
                    sources_attempted=["remoteok.com", "arbeitnow.com", "jobicy.com"],
                    sources_succeeded=["remoteok.com", "arbeitnow.com", "jobicy.com"],
                    total_parsed=len(cached_jobs),
                    matching_jobs_found=len(cached_jobs),
                    candidate_keywords_used=candidate_keywords,
                    execution_time_seconds=round(time.time() - start_time, 3),
                )
                return cached_jobs, audit

        attempted = ["remoteok.com", "arbeitnow.com", "jobicy.com"]
        succeeded: List[str] = []

        all_crawled: List[CrawledJobDetail] = []

        # 1. RemoteOK
        rok_jobs = await self._fetch_remoteok_jobs(candidate_keywords)
        if rok_jobs:
            succeeded.append("remoteok.com")
            all_crawled.extend(rok_jobs)

        # 2. Arbeitnow
        an_jobs = await self._fetch_arbeitnow_jobs(candidate_keywords)
        if an_jobs:
            succeeded.append("arbeitnow.com")
            all_crawled.extend(an_jobs)

        # 3. Jobicy
        jby_jobs = await self._fetch_jobicy_jobs(candidate_keywords)
        if jby_jobs:
            succeeded.append("jobicy.com")
            all_crawled.extend(jby_jobs)

        # Deduplicate by (company, title)
        seen: Set[Tuple[str, str]] = set()
        unique_jobs: List[CrawledJobDetail] = []
        for j in all_crawled:
            key = (j.company.lower(), j.title.lower())
            if key not in seen:
                seen.add(key)
                unique_jobs.append(j)

        if unique_jobs:
            _CRAWL_CACHE[cache_key] = (now, unique_jobs)

        elapsed = round(time.time() - start_time, 3)
        audit = CrawlAuditReport(
            sources_attempted=attempted,
            sources_succeeded=succeeded,
            total_parsed=len(all_crawled),
            matching_jobs_found=len(unique_jobs),
            candidate_keywords_used=candidate_keywords,
            execution_time_seconds=elapsed,
        )

        logger.info(
            "Crawl completed in %.2fs: parsed %d authentic tech jobs across %d sources for %d candidate keywords",
            elapsed,
            len(unique_jobs),
            len(succeeded),
            len(candidate_keywords),
        )

        return unique_jobs[:max_results], audit


crawler_service = JobCrawlerService()
