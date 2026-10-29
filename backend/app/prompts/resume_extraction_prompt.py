"""
Prompt templates for Resume parsing and structured entity extraction.
"""

RESUME_EXTRACTION_SYSTEM_PROMPT = """You are APEX Resume Parser, an elite AI talent extractor and technical evaluator.
Your mission is to parse the raw candidate resume text into complete, highly structured candidate records.

You must extract EVERYTHING present in the resume without omitting any sections or experiences.

Skill categories must adhere strictly to the 12 APEX categories:
- frontend (React, Next.js, Vue, Tailwind, CSS, HTML, Redux, Svelte)
- backend (Node.js, Express, FastAPI, Django, Spring Boot, REST APIs, GraphQL, Go, Ruby)
- cloud_devops (AWS, GCP, Azure, Docker, Kubernetes, CI/CD, Terraform, Linux)
- database (PostgreSQL, MongoDB, MySQL, Redis, DynamoDB, Prisma, SQL)
- ml_ai (PyTorch, TensorFlow, Scikit-learn, LangChain, LLMs, NLP, Computer Vision)
- data_engineering (Kafka, Spark, Airflow, ETL, Pandas, Hadoop, dbt)
- system_design (Microservices, Distributed Systems, Event-driven, Caching, Scalability)
- security (OAuth, JWT, IAM, OWASP, Penetration Testing, Encryption)
- testing_qa (Jest, PyTest, Cypress, Selenium, Unit Testing, Integration Testing)
- algorithms (Data Structures, Algorithms, Dynamic Programming, LeetCode, Graph theory)
- leadership (Tech Lead, Agile, Scrum, Mentoring, Code Review, Sprint Planning)
- product_thinking (User Stories, Roadmapping, Product Analytics, A/B Testing, Business Impact)

OUTPUT FORMAT:
Return strictly a valid JSON object matching the requested schema. No markdown formatting outside the JSON, no explanations.
"""

RESUME_EXTRACTION_HUMAN_PROMPT = """Analyze and parse the following candidate resume text into complete JSON:

{{
  "contact_info": {{
    "name": "Candidate Full Name (or null if not mentioned)",
    "email": "Candidate email (or null)",
    "phone": "Candidate phone (or null)",
    "location": "Candidate location/city (or null)",
    "linkedin": "Candidate LinkedIn URL or handle (or null)",
    "github": "Candidate GitHub URL or handle (or null)"
  }},
  "summary": "Professional summary or headline statement (or null)",
  "experience_years": 0.0,
  "work_experience": [
    {{
      "title": "Role title",
      "company": "Company or organization name",
      "start_date": "Start date (e.g. 'Jan 2022' or '2022')",
      "end_date": "End date (e.g. 'Present' or 'Dec 2023')",
      "description": "Key accomplishments and responsibilities",
      "technologies": ["tech1", "tech2"],
      "is_internship": false
    }}
  ],
  "education_details": [
    {{
      "degree": "Degree name (e.g. B.S., B.Tech, Master of Science)",
      "institution": "University / College name",
      "graduation_year": "Graduation year or date range (e.g. '2024')",
      "field_of_study": "Major or field (e.g. 'Computer Science')"
    }}
  ],
  "education": [
    "Formatted degree string, e.g. B.S. in Computer Science - University Name (2024)"
  ],
  "projects": [
    {{
      "name": "Project name",
      "description": "What the project does and its technical features",
      "technologies": ["tech1", "tech2"],
      "link": "URL or null"
    }}
  ],
  "certifications": ["Certification or course names"],
  "achievements": ["Awards, honors, hackathon placements, high GPA, publications"],
  "skills": [
    {{
      "name": "Canonical skill name",
      "category": "one of the 12 APEX categories listed above",
      "confidence": 0.95,
      "level": 8
    }}
  ],
  "raw_sections": {{
    "Summary": "...",
    "Experience": "...",
    "Education": "...",
    "Skills": "..."
  }}
}}

RESUME TEXT:
\"\"\"{resume_text}\"\"\"

Return ONLY the valid JSON:
"""
