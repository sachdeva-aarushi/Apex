# Data Preparation & Ingestion Guide

**Target Audience:** Arshita & Monika (Data Team)  
**Project:** APEX (Adaptive Profile & Experience eXaminer)

---

## 1. Company Evaluation Spreadsheets (`data/companies/`)

Each company profile must be represented by an Excel file (`.xlsx`) placed inside `data/companies/`.
Example: `data/companies/google.xlsx`, `data/companies/microsoft.xlsx`.

### Parameter Requirements:
- Each spreadsheet must define **163 parameters** across company engineering standards, work culture, and operational metrics.
- Required columns in each Excel sheet:
  - `parameter_id`: String (e.g., `TECH_001`, `CUL_014`)
  - `category`: String (e.g., `Frontend`, `Backend`, `Culture`, `BurnoutRisk`)
  - `parameter_name`: Human-readable name
  - `target_level`: Numeric score (1 to 10 scale)
  - `weight`: Weight factor (0.1 to 1.0)
  - `notes`: Specific context or requirements

> **Note:** Raw `.xlsx` spreadsheets are ignored by git via `.gitignore`. Do not commit company proprietary data.

---

## 2. Seed Configuration (`data/seed/talent_check_company_skillsets.json`)

The `talent_check_company_skillsets.json` file contains:
1. **12 Core Technical & Cultural Categories** used in the Readiness Radar chart.
2. **Company baseline scores** for seeded tech giants (Google, Microsoft, Oracle, Amazon, Meta).
3. **Study topics** recommended to candidates when gaps are identified in any of the 12 categories.

If you add a new company, add an entry to the `"companies"` array following the existing schema.

---

## 3. How to Run the Seed Scripts

Ensure backend dependencies are installed and `.env` has active Supabase credentials:

```bash
# 1. Activate backend environment
cd backend
source venv/bin/activate  # On Windows: .\venv\Scripts\Activate.ps1

# 2. Seed skill categories and study topics
python ../data/seed/seed_skill_levels.py

# 3. Seed company profiles and vector embeddings
python ../data/seed/seed_companies.py
```
