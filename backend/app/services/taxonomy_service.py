"""Comprehensive skill taxonomy and normalization service for RADIX / APEX."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any, Dict, Iterable, List, Optional, Set


# Core 12 APEX Categories
CATEGORY_BACKEND = "backend"
CATEGORY_FRONTEND = "frontend"
CATEGORY_CLOUD_DEVOPS = "cloud_devops"
CATEGORY_DATABASE = "database"
CATEGORY_ML_AI = "ml_ai"
CATEGORY_DATA_ENG = "data_engineering"
CATEGORY_SYSTEM_DESIGN = "system_design"
CATEGORY_SECURITY = "security"
CATEGORY_TESTING_QA = "testing_qa"
CATEGORY_ALGORITHMS = "algorithms"
CATEGORY_LEADERSHIP = "leadership"
CATEGORY_PRODUCT = "product_thinking"

# Skill Types
TYPE_LANGUAGE = "programming_language"
TYPE_FRAMEWORK = "framework_library"
TYPE_TOOL = "tool_platform"
TYPE_DATABASE = "database"
TYPE_CLOUD = "cloud_devops"
TYPE_AI_ML = "ai_ml"
TYPE_METHODOLOGY = "methodology"
TYPE_SOFT_SKILL = "soft_skill"


@dataclass
class TaxonomyEntry:
    canonical_name: str
    category_code: str
    skill_type: str = TYPE_TOOL
    aliases: List[str] = field(default_factory=list)
    description: Optional[str] = None
    source_name: Optional[str] = "seed_taxonomy"
    verification_status: str = "reviewed"


class SkillTaxonomy:
    """Versioned skill taxonomy for canonical resolution, normalization, and categorization."""

    def __init__(self) -> None:
        self._by_canonical: Dict[str, TaxonomyEntry] = {}
        self._by_alias: Dict[str, TaxonomyEntry] = {}
        self._seed_default_entries()

    def _seed_default_entries(self) -> None:
        entries: List[TaxonomyEntry] = [
            # Programming Languages
            TaxonomyEntry("Python", CATEGORY_BACKEND, TYPE_LANGUAGE, ["py", "python", "python3", "python 3"], "High-level programming language."),
            TaxonomyEntry("Java", CATEGORY_BACKEND, TYPE_LANGUAGE, ["java", "jdk", "jvm"], "Object-oriented, class-based programming language."),
            TaxonomyEntry("Go", CATEGORY_BACKEND, TYPE_LANGUAGE, ["go", "golang"], "Statically typed, compiled language developed by Google."),
            TaxonomyEntry("C++", CATEGORY_BACKEND, TYPE_LANGUAGE, ["cpp", "c++", "c plus plus"], "High-performance systems programming language."),
            TaxonomyEntry("C#", CATEGORY_BACKEND, TYPE_LANGUAGE, ["c#", "csharp", "c sharp", ".net c#"], "Modern object-oriented language developed by Microsoft."),
            TaxonomyEntry("Rust", CATEGORY_BACKEND, TYPE_LANGUAGE, ["rust", "rustlang"], "Systems programming language focused on safety and concurrency."),
            TaxonomyEntry("JavaScript", CATEGORY_FRONTEND, TYPE_LANGUAGE, ["js", "javascript", "ecmascript"], "Dynamic web scripting language."),
            TaxonomyEntry("TypeScript", CATEGORY_FRONTEND, TYPE_LANGUAGE, ["ts", "typescript"], "Typed superset of JavaScript."),
            TaxonomyEntry("SQL", CATEGORY_DATABASE, TYPE_LANGUAGE, ["sql", "structured query language"], "Standard language for relational database management."),
            TaxonomyEntry("PL/SQL", CATEGORY_DATABASE, TYPE_LANGUAGE, ["plsql", "pl/sql", "oracle pl/sql"], "Oracle Procedural Language extension for SQL."),
            TaxonomyEntry("R", CATEGORY_DATA_ENG, TYPE_LANGUAGE, ["r language", "r programming", "r stats"], "Statistical computing language."),
            TaxonomyEntry("Scala", CATEGORY_DATA_ENG, TYPE_LANGUAGE, ["scala"], "JVM-based functional programming language."),
            TaxonomyEntry("Bash", CATEGORY_CLOUD_DEVOPS, TYPE_LANGUAGE, ["bash", "shell", "shell script", "zsh"], "Unix shell scripting."),

            # Frameworks & Libraries
            TaxonomyEntry("PyTorch", CATEGORY_ML_AI, TYPE_FRAMEWORK, ["pytorch", "torch"], "Open source deep learning framework."),
            TaxonomyEntry("TensorFlow", CATEGORY_ML_AI, TYPE_FRAMEWORK, ["tf", "tensorflow"], "End-to-end open source platform for machine learning."),
            TaxonomyEntry("Hugging Face Transformers", CATEGORY_ML_AI, TYPE_FRAMEWORK, ["transformers", "hugging face", "huggingface", "hugging face transformers"], "State-of-the-art NLP and ML models."),
            TaxonomyEntry("FastAPI", CATEGORY_BACKEND, TYPE_FRAMEWORK, ["fastapi"], "Modern, fast web framework for building APIs with Python."),
            TaxonomyEntry("React", CATEGORY_FRONTEND, TYPE_FRAMEWORK, ["react", "reactjs", "react.js"], "Declarative UI component library."),
            TaxonomyEntry("Node.js", CATEGORY_BACKEND, TYPE_FRAMEWORK, ["node", "nodejs", "node.js"], "JavaScript runtime built on Chrome's V8 engine."),
            TaxonomyEntry("Spring Boot", CATEGORY_BACKEND, TYPE_FRAMEWORK, ["spring", "springboot", "spring boot"], "Java application framework."),
            TaxonomyEntry("gRPC", CATEGORY_BACKEND, TYPE_FRAMEWORK, ["grpc"], "High performance RPC framework."),
            TaxonomyEntry("Apache Spark", CATEGORY_DATA_ENG, TYPE_FRAMEWORK, ["spark", "pyspark", "apache spark"], "Unified analytics engine for large-scale data processing."),
            TaxonomyEntry("Apache Kafka", CATEGORY_DATA_ENG, TYPE_FRAMEWORK, ["kafka", "apache kafka"], "Distributed event streaming platform."),
            TaxonomyEntry("Kubeflow", CATEGORY_ML_AI, TYPE_FRAMEWORK, ["kubeflow"], "Machine learning toolkit for Kubernetes."),
            TaxonomyEntry("JUnit", CATEGORY_TESTING_QA, TYPE_FRAMEWORK, ["junit", "junit5", "junit4"], "Java unit testing framework."),
            TaxonomyEntry("PyTest", CATEGORY_TESTING_QA, TYPE_FRAMEWORK, ["pytest", "py.test"], "Python testing framework."),
            TaxonomyEntry("Selenium", CATEGORY_TESTING_QA, TYPE_FRAMEWORK, ["selenium"], "Web application automated testing suite."),

            # Databases & Data Stores
            TaxonomyEntry("PostgreSQL", CATEGORY_DATABASE, TYPE_DATABASE, ["postgres", "postgresql", "psql"], "Open source relational database."),
            TaxonomyEntry("Azure SQL", CATEGORY_DATABASE, TYPE_DATABASE, ["azure sql", "azure sql database"], "Managed cloud relational database by Microsoft."),
            TaxonomyEntry("Oracle Database", CATEGORY_DATABASE, TYPE_DATABASE, ["oracle db", "oracle database", "oracle 19c", "oracle 23ai", "autonomous database"], "Enterprise multi-model database management system."),
            TaxonomyEntry("Redis", CATEGORY_DATABASE, TYPE_DATABASE, ["redis"], "In-memory key-value data structure store."),
            TaxonomyEntry("MongoDB", CATEGORY_DATABASE, TYPE_DATABASE, ["mongo", "mongodb"], "Document-oriented NoSQL database."),
            TaxonomyEntry("Google BigQuery", CATEGORY_DATA_ENG, TYPE_DATABASE, ["bigquery", "google bigquery", "bq"], "Serverless multi-cloud data warehouse."),
            TaxonomyEntry("Azure Synapse Analytics", CATEGORY_DATA_ENG, TYPE_DATABASE, ["synapse", "azure synapse", "synapse analytics"], "Enterprise analytics service."),
            TaxonomyEntry("Databricks", CATEGORY_DATA_ENG, TYPE_DATABASE, ["databricks"], "Unified data analytics and lakehouse platform."),

            # Cloud, Infrastructure & DevOps
            TaxonomyEntry("Kubernetes", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["k8s", "kubernetes"], "Container orchestration platform."),
            TaxonomyEntry("Docker", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["docker", "containerization", "containers"], "Container runtime and packaging platform."),
            TaxonomyEntry("Terraform", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["terraform", "iac", "infrastructure as code"], "Infrastructure as code software tool."),
            TaxonomyEntry("Prometheus", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["prometheus"], "Open source monitoring and alerting system."),
            TaxonomyEntry("Grafana", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["grafana"], "Observability and data visualization dashboards."),
            TaxonomyEntry("OpenTelemetry", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["opentelemetry", "otel"], "Vendor-neutral observability framework."),
            TaxonomyEntry("Linux", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["linux", "linux internals", "unix"], "Open source Unix-like operating system."),
            TaxonomyEntry("Git", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["git", "github", "gitlab"], "Distributed version control system."),
            TaxonomyEntry("CI/CD", CATEGORY_CLOUD_DEVOPS, TYPE_METHODOLOGY, ["ci/cd", "continuous integration", "continuous deployment"], "Automated software delivery practice."),
            TaxonomyEntry("Google Cloud Platform", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["gcp", "google cloud", "google cloud platform"], "Cloud computing services suite by Google."),
            TaxonomyEntry("Microsoft Azure", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["azure", "microsoft azure"], "Cloud computing platform by Microsoft."),
            TaxonomyEntry("Oracle Cloud Infrastructure", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["oci", "oracle cloud", "oracle cloud infrastructure"], "Cloud computing platform by Oracle."),
            TaxonomyEntry("Amazon Web Services", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["aws", "amazon web services"], "Comprehensive cloud computing platform by Amazon."),
            TaxonomyEntry("Azure Kubernetes Service", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["aks", "azure kubernetes service"], "Managed Kubernetes service on Azure."),
            TaxonomyEntry("Azure Service Fabric", CATEGORY_CLOUD_DEVOPS, TYPE_TOOL, ["service fabric", "azure service fabric"], "Distributed systems platform for microservices."),
            TaxonomyEntry("Vertex AI", CATEGORY_ML_AI, TYPE_TOOL, ["vertex ai", "vertex"], "Google Cloud managed ML platform."),
            TaxonomyEntry("Power BI", CATEGORY_DATA_ENG, TYPE_TOOL, ["power bi", "powerbi"], "Interactive data visualization and business intelligence tool."),
            TaxonomyEntry("Tableau", CATEGORY_DATA_ENG, TYPE_TOOL, ["tableau"], "Visual analytics platform."),

            # Concepts, Architecture & Algorithms
            TaxonomyEntry("Distributed Systems", CATEGORY_SYSTEM_DESIGN, TYPE_METHODOLOGY, ["distributed systems", "distributed backend systems", "concurrency"], "Computing systems spread across multiple networked computers."),
            TaxonomyEntry("Microservices", CATEGORY_SYSTEM_DESIGN, TYPE_METHODOLOGY, ["microservices", "microservice architecture", "restful apis", "rest apis"], "Architectural style structuring an app as loosely coupled services."),
            TaxonomyEntry("Data Structures and Algorithms", CATEGORY_ALGORITHMS, TYPE_METHODOLOGY, ["dsa", "data structures", "algorithms"], "Core foundations of efficient computing."),
            TaxonomyEntry("Object-Oriented Programming", CATEGORY_BACKEND, TYPE_METHODOLOGY, ["oop", "object oriented", "object-oriented programming"], "Programming paradigm based on objects and classes."),
            TaxonomyEntry("Machine Learning", CATEGORY_ML_AI, TYPE_METHODOLOGY, ["ml", "machine learning", "ml modeling"], "Algorithms improving through experience."),
            TaxonomyEntry("Deep Learning", CATEGORY_ML_AI, TYPE_METHODOLOGY, ["deep learning", "neural networks"], "Machine learning based on artificial neural networks."),
            TaxonomyEntry("Natural Language Processing", CATEGORY_ML_AI, TYPE_METHODOLOGY, ["nlp", "natural language processing"], "Computational linguistics and language models."),
            TaxonomyEntry("A/B Testing", CATEGORY_DATA_ENG, TYPE_METHODOLOGY, ["a/b testing", "a/b experimentation", "experimentation frameworks", "hypothesis testing"], "Randomized statistical experimentation method."),
            TaxonomyEntry("Causal Inference", CATEGORY_DATA_ENG, TYPE_METHODOLOGY, ["causal inference", "statistical inference"], "Determining the independent effect of a phenomenon."),
            TaxonomyEntry("Cloud Networking", CATEGORY_CLOUD_DEVOPS, TYPE_METHODOLOGY, ["cloud networking", "vpc", "vpcs", "subnets", "cidr", "dns", "load balancing"], "Cloud virtual networks and traffic routing."),
            TaxonomyEntry("Information Security", CATEGORY_SECURITY, TYPE_METHODOLOGY, ["soc2", "tls 1.3", "tls", "security", "data security", "cloud security"], "Securing systems, encryption, and compliance."),
            TaxonomyEntry("High Availability & Disaster Recovery", CATEGORY_SYSTEM_DESIGN, TYPE_METHODOLOGY, ["high availability", "disaster recovery", "ha/dr"], "System resilience and recovery planning."),

            # Soft Skills & Leadership
            TaxonomyEntry("Communication", CATEGORY_LEADERSHIP, TYPE_SOFT_SKILL, ["communication", "verbal communication", "written communication", "presentation skills"], "Effective transmission of ideas and technical concepts."),
            TaxonomyEntry("Cross-Functional Collaboration", CATEGORY_LEADERSHIP, TYPE_SOFT_SKILL, ["collaboration", "cross-functional collaboration", "collaborative mindset", "teamwork"], "Partnering across disciplines."),
            TaxonomyEntry("Problem Solving", CATEGORY_PRODUCT, TYPE_SOFT_SKILL, ["problem solving", "analytical thinking"], "Structured resolution of complex technical problems."),
            TaxonomyEntry("Resilience", CATEGORY_LEADERSHIP, TYPE_SOFT_SKILL, ["burnout resilience", "adaptability", "resilience"], "Ability to adapt and thrive in fast-paced cadences."),
        ]

        for entry in entries:
            self.add_entry(entry)

    def add_entry(self, entry: TaxonomyEntry) -> None:
        key = entry.canonical_name.strip().lower()
        self._by_canonical[key] = entry
        for alias in entry.aliases:
            norm_alias = self._clean_string(alias)
            if norm_alias:
                self._by_alias[norm_alias] = entry

    @staticmethod
    def _clean_string(value: str) -> str:
        if not value:
            return ""
        return re.sub(r"\s+", " ", str(value)).strip().lower()

    def normalize(self, raw_name: str) -> str:
        """Resolve a raw skill name or alias into its canonical form."""
        if not raw_name or not str(raw_name).strip():
            return ""
        key = self._clean_string(raw_name)
        if key in self._by_alias:
            return self._by_alias[key].canonical_name
        if key in self._by_canonical:
            return self._by_canonical[key].canonical_name
        # Fallback to Title Cased string if not found
        return str(raw_name).strip()

    def lookup(self, raw_name: str) -> Optional[TaxonomyEntry]:
        """Lookup entry by canonical name or alias."""
        if not raw_name:
            return None
        key = self._clean_string(raw_name)
        return self._by_alias.get(key) or self._by_canonical.get(key)

    def category_for(self, raw_name: str) -> Optional[str]:
        """Return the APEX 12-category code for a skill."""
        entry = self.lookup(raw_name)
        return entry.category_code if entry else None

    def skill_type_for(self, raw_name: str) -> Optional[str]:
        """Return skill type (programming_language, framework_library, tool_platform, etc.)."""
        entry = self.lookup(raw_name)
        return entry.skill_type if entry else None

    def canonicalize(self, names: Iterable[str]) -> List[str]:
        """Normalize and deduplicate an iterable of skill names."""
        seen: Set[str] = set()
        result: List[str] = []
        for name in names:
            normalized = self.normalize(name)
            if normalized and normalized.lower() not in seen:
                seen.add(normalized.lower())
                result.append(normalized)
        return result

    def classify_skills(self, names: Iterable[str]) -> Dict[str, List[str]]:
        """
        Partition a list of skill names into structured categories:
        - programming_languages
        - frameworks_and_libraries
        - tools_and_platforms
        - soft_skills
        - other
        """
        canonical_list = self.canonicalize(names)
        classified: Dict[str, List[str]] = {
            "programming_languages": [],
            "frameworks_and_libraries": [],
            "tools_and_platforms": [],
            "soft_skills": [],
            "other": [],
        }

        for skill in canonical_list:
            entry = self.lookup(skill)
            if not entry:
                classified["other"].append(skill)
                continue

            if entry.skill_type == TYPE_LANGUAGE:
                classified["programming_languages"].append(skill)
            elif entry.skill_type == TYPE_FRAMEWORK:
                classified["frameworks_and_libraries"].append(skill)
            elif entry.skill_type in {TYPE_TOOL, TYPE_DATABASE, TYPE_CLOUD}:
                classified["tools_and_platforms"].append(skill)
            elif entry.skill_type == TYPE_SOFT_SKILL:
                classified["soft_skills"].append(skill)
            else:
                classified["other"].append(skill)

        return classified

    def all_entries(self) -> List[TaxonomyEntry]:
        """Return all distinct registered taxonomy entries."""
        return list(self._by_canonical.values())

    def load_from_dict(self, records: List[Dict[str, Any]]) -> None:
        """Extend taxonomy from dictionary records (e.g. loaded from database or seed file)."""
        for rec in records:
            entry = TaxonomyEntry(
                canonical_name=rec["canonical_name"],
                category_code=rec.get("category_code", CATEGORY_BACKEND),
                skill_type=rec.get("skill_type", TYPE_TOOL),
                aliases=rec.get("aliases", []),
                description=rec.get("description"),
                source_name=rec.get("source_name", "custom"),
            )
            self.add_entry(entry)

    def to_dict(self) -> List[Dict[str, Any]]:
        """Export taxonomy as dictionary list."""
        return [
            {
                "canonical_name": entry.canonical_name,
                "category_code": entry.category_code,
                "skill_type": entry.skill_type,
                "aliases": entry.aliases,
                "description": entry.description,
            }
            for entry in self.all_entries()
        ]


_taxonomy_instance: Optional[SkillTaxonomy] = None


def get_taxonomy_service() -> SkillTaxonomy:
    """Singleton getter for SkillTaxonomy."""
    global _taxonomy_instance
    if _taxonomy_instance is None:
        _taxonomy_instance = SkillTaxonomy()
    return _taxonomy_instance
