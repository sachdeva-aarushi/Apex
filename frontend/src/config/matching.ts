/**
 * Configuration for the Two-Pass Skill Match Engine.
 * Aligns with backend threshold and pipeline specification.
 */
export const MATCHING_CONFIG = {
  SEMANTIC_SIMILARITY_THRESHOLD: 0.72,
  PIPELINE_STAGES: [
    {
      id: "exact",
      number: "1",
      title: "Exact Match",
      detail: "Canonical Token Normalization",
      description: "Direct lexical overlap against target requirements.",
    },
    {
      id: "semantic",
      number: "2",
      title: "Semantic Match",
      detail: "Dense Vector Proximity",
      description: "Sentence-Transformers embedding similarity \u2265 0.72.",
    },
    {
      id: "remediation",
      number: "3",
      title: "Remediation Roadmap",
      detail: "Targeted Topic Curation",
      description: "Actionable study modules for identified competency gaps.",
    },
  ],
} as const;

