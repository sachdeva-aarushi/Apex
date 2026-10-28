"""
Standalone CLI script to execute RAG retrieval quality evaluation on data/jd_samples.
Usage:
    python evaluate_rag.py [--top-k 3] [--samples-dir ../data/jd_samples]
"""

import argparse
import os
import sys
from pathlib import Path

# Ensure backend directory is in sys.path
BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

# Ensure offline huggingface loading
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"
os.environ["RAG_STORAGE_BACKEND"] = "local"

from app.services.rag_service import RAGService
from app.services.rag_evaluation import evaluate_retrieval, JD_EVALUATION_DATASET


def main():
    parser = argparse.ArgumentParser(description="Evaluate RAG Retrieval on Sample JDs")
    parser.add_argument("--top-k", type=int, default=3, help="Top-K retrieval depth (default: 3)")
    parser.add_argument(
        "--samples-dir",
        type=str,
        default=str(BASE_DIR.parent / "data" / "jd_samples"),
        help="Path to sample JDs directory",
    )
    args = parser.parse_args()

    samples_path = Path(args.samples_dir)
    if not samples_path.exists():
        # Fallback to local data dir if run from root
        samples_path = Path("data/jd_samples")
        if not samples_path.exists():
            print(f"[ERROR] Samples directory not found at: {args.samples_dir}")
            sys.exit(1)

    print(f"\n=======================================================")
    print(f"  RADIX / APEX RAG Retrieval Quality Evaluation")
    print(f"=======================================================")
    print(f"Sample JDs Directory: {samples_path.resolve()}")
    print(f"Top-K Depth:          {args.top_k}")
    print(f"Embedding Model:      sentence-transformers/all-MiniLM-L6-v2 (384-d)")
    print(f"Storage Backend:      Local In-Memory Vector Store\n")

    rag = RAGService(storage_backend="local")
    ingest_report = rag.ingest_directory(str(samples_path))
    print(f"Ingested {len(ingest_report)} files ({rag.total_chunks} total chunks):")
    for f, count in ingest_report.items():
        print(f"  - {f}: {count} chunks")

    print(f"\nRunning evaluation on {len(JD_EVALUATION_DATASET)} ground-truth queries...\n")
    results = evaluate_retrieval(rag_service=rag, top_k=args.top_k)

    print("Query Evaluation Breakdown:")
    print("-" * 110)
    print(f"{'#':<3} | {'Query (Truncated)':<45} | {'Expected':<26} | {'Hit?':<5} | {'RR':<5} | {'Recall':<6}")
    print("-" * 110)

    for idx, q in enumerate(results["query_details"], 1):
        q_text = q["query"][:42] + "..." if len(q["query"]) > 45 else q["query"]
        expected = ", ".join(q["expected_files"])[:24]
        hit_str = "YES" if q["hit"] else "NO"
        print(f"{idx:<3} | {q_text:<45} | {expected:<26} | {hit_str:<5} | {q['reciprocal_rank']:<5.2f} | {q['recall']:<6.2f}")

    print("-" * 110)
    print("\nAggregate Retrieval Quality Metrics:")
    for k, v in results["metrics"].items():
        print(f"  • {k:<20}: {v:.4f} ({v * 100:.1f}%)")

    print("\n=======================================================\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())

