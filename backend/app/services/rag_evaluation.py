"""
Retrieval Quality Evaluation framework for RADIX / APEX RAG.
Evaluates semantic retrieval quality against ground truth queries
derived strictly from the six sample JDs in data/jd_samples.
Computes Recall@K, Precision@K, and Mean Reciprocal Rank (MRR).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Dict, List, Optional
from .rag_service import RAGService, get_rag_service


@dataclass
class EvalSample:
    query: str
    expected_files: List[str]
    description: str


# Ground truth evaluation set grounded in data/jd_samples
JD_EVALUATION_DATASET: List[EvalSample] = [
    EvalSample(
        query="Develop deep learning models with PyTorch, TensorFlow, Hugging Face Transformers, and A/B experimentation",
        expected_files=["google_data_scientist.txt"],
        description="Data Scientist ML & experimentation requirements (Google)",
    ),
    EvalSample(
        query="Design distributed backend systems in Go, gRPC APIs, microservices, Kubernetes, Docker, and Terraform",
        expected_files=["google_swe.txt"],
        description="Software Engineer cloud infrastructure (Google)",
    ),
    EvalSample(
        query="Enterprise Power BI dashboards, Synapse Analytics, Azure SQL, Databricks clusters, and complex SQL",
        expected_files=["microsoft_data_analyst.txt"],
        description="Data Analyst telemetry and BI visualizations (Microsoft)",
    ),
    EvalSample(
        query="High-performance backend systems in C#, C++, Rust, RESTful APIs on Azure Service Fabric and AKS",
        expected_files=["microsoft_swe.txt"],
        description="Software Engineer compute and storage platform (Microsoft)",
    ),
    EvalSample(
        query="Migrate enterprise workloads to Oracle Cloud Infrastructure OCI VPCs and Autonomous Database",
        expected_files=["oracle_asa.txt"],
        description="Associate Solutions Architect enterprise migrations (Oracle)",
    ),
    EvalSample(
        query="Java and Python services for database automation, fleet management, JUnit, PyTest, Selenium, and Oracle Database",
        expected_files=["oracle_ase.txt"],
        description="Associate Software Engineer database automation (Oracle)",
    ),
    EvalSample(
        query="Process petabyte-scale data using Apache Spark, BigQuery, and SQL for machine learning pipelines",
        expected_files=["google_data_scientist.txt"],
        description="Petabyte-scale distributed data processing (Google DS)",
    ),
    EvalSample(
        query="Cohort analysis, funnel metrics, and customer churn forecasting models for executive leadership",
        expected_files=["microsoft_data_analyst.txt"],
        description="Cohort analysis and churn forecasting (Microsoft DA)",
    ),
    EvalSample(
        query="Monitor system reliability using Prometheus, Grafana, OpenTelemetry, and Linux internals",
        expected_files=["google_swe.txt"],
        description="Cloud observability and reliability monitoring (Google SWE)",
    ),
    EvalSample(
        query="Low-latency network I/O, memory management, TLS 1.3 standards, and SOC2 compliance",
        expected_files=["microsoft_swe.txt"],
        description="Low latency systems and enterprise compliance (Microsoft SWE)",
    ),
    EvalSample(
        query="Cloud networking DNS, CIDR, subnets, load balancing, and technical RFPs",
        expected_files=["oracle_asa.txt"],
        description="Cloud networking architecture (Oracle ASA)",
    ),
    EvalSample(
        query="Maintain Oracle Database 19c/23ai instances and PL/SQL scripts",
        expected_files=["oracle_ase.txt"],
        description="PL/SQL and Oracle DB maintenance (Oracle ASE)",
    ),
    EvalSample(
        query="Kubernetes and Docker container orchestration for cloud microservices",
        expected_files=["google_swe.txt", "microsoft_swe.txt"],
        description="Overlapping container orchestration across SWE roles",
    ),
    EvalSample(
        query="Statistical hypothesis testing, quantitative modeling, and SQL",
        expected_files=["google_data_scientist.txt", "microsoft_data_analyst.txt"],
        description="Overlapping statistical analysis across data roles",
    ),
]


def evaluate_retrieval(
    rag_service: Optional[RAGService] = None,
    eval_dataset: Optional[List[EvalSample]] = None,
    top_k: int = 3,
) -> Dict[str, Any]:
    """
    Run evaluation across all evaluation queries.
    Computes:
    - Recall@K: fraction of expected relevant documents retrieved.
    - Precision@K: fraction of retrieved documents that are relevant.
    - MRR (Mean Reciprocal Rank): 1 / rank of first relevant match.
    - Hit Rate@K: whether at least one relevant document was retrieved.
    """
    rag = rag_service or get_rag_service()
    dataset = eval_dataset or JD_EVALUATION_DATASET

    query_results: List[Dict[str, Any]] = []
    recalls: List[float] = []
    precisions: List[float] = []
    reciprocal_ranks: List[float] = []
    hits: List[float] = []

    for item in dataset:
        matches = rag.search(item.query, top_k=top_k)
        retrieved_files = [m.source_file for m in matches]

        expected_set = set(item.expected_files)
        retrieved_set = set(retrieved_files)

        # Hits & Recall
        matching_files = expected_set.intersection(retrieved_set)
        recall = len(matching_files) / len(expected_set) if expected_set else 1.0
        precision = len(matching_files) / top_k if top_k > 0 else 0.0

        # Reciprocal Rank (1-indexed)
        rr = 0.0
        for rank, f in enumerate(retrieved_files, 1):
            if f in expected_set:
                rr = 1.0 / rank
                break

        hit = 1.0 if matching_files else 0.0

        recalls.append(recall)
        precisions.append(precision)
        reciprocal_ranks.append(rr)
        hits.append(hit)

        query_results.append({
            "query": item.query,
            "expected_files": item.expected_files,
            "retrieved_files": retrieved_files,
            "matching_files": list(matching_files),
            "recall": round(recall, 4),
            "precision": round(precision, 4),
            "reciprocal_rank": round(rr, 4),
            "hit": bool(hit),
        })

    num_queries = len(dataset)
    mean_recall = sum(recalls) / num_queries if num_queries else 0.0
    mean_precision = sum(precisions) / num_queries if num_queries else 0.0
    mrr = sum(reciprocal_ranks) / num_queries if num_queries else 0.0
    hit_rate = sum(hits) / num_queries if num_queries else 0.0

    return {
        "top_k": top_k,
        "num_queries": num_queries,
        "metrics": {
            f"Mean_Recall@{top_k}": round(mean_recall, 4),
            f"Mean_Precision@{top_k}": round(mean_precision, 4),
            f"MRR@{top_k}": round(mrr, 4),
            f"Hit_Rate@{top_k}": round(hit_rate, 4),
        },
        "query_details": query_results,
    }

