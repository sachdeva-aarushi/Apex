"use client";

import React from "react";
import { FileText, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ResumeSampleItem {
  id: string;
  role: string;
  subtitle: string;
  fileName: string;
  content: string;
}

export const RESUME_SAMPLES: ResumeSampleItem[] = [
  {
    id: "sample-swe",
    role: "Software Engineer",
    subtitle: "Modern tech stack, 5+ years experience",
    fileName: "software-engineer-resume.txt",
    content: `Anny Rao
Email: anny.rao@example.com | Phone: +1 (555) 234-5678 | San Francisco, CA
GitHub: github.com/annyrao | LinkedIn: linkedin.com/in/annyrao

PROFESSIONAL SUMMARY
Senior Frontend and Full Stack Engineer with 5+ years of experience designing high-performance web applications using React, Next.js, TypeScript, and modern CSS frameworks. Proven track record of improving web performance metrics by 40% and mentoring junior developers.

EXPERIENCE
Senior Frontend Developer | Nova Tech Solutions (2021 - Present)
- Architected enterprise dashboard using Next.js 14, React, and TanStack Query serving 200k monthly active users.
- Built reusable UI library based on Tailwind CSS and Radix UI primitives with 95% unit test coverage using Jest and React Testing Library.
- Optimized core web vitals, reducing LCP from 3.2s to 1.1s.

Frontend Software Engineer | Streamline Inc. (2019 - 2021)
- Developed responsive web interfaces using React, Redux, and TypeScript.
- Integrated GraphQL and RESTful APIs, reducing client-side payload sizes by 35%.
- Collaborated in an agile scrum team with bi-weekly sprints.

TECHNICAL SKILLS
- Languages: TypeScript, JavaScript (ES6+), Python, SQL, HTML5, CSS3
- Frameworks & Libraries: React, Next.js, TanStack Query, Redux Toolkit, Tailwind CSS, Jest
- Tools & Cloud: Git, Docker, Supabase, Vercel, AWS S3, CI/CD Pipelines

EDUCATION
B.S. in Computer Science | University of California, Berkeley (2015 - 2019)`,
  },
  {
    id: "sample-ds",
    role: "Data Scientist",
    subtitle: "ML/AI-focused resume example",
    fileName: "data-scientist-resume.txt",
    content: `Priya Menon
Email: priya.menon@example.com | Phone: +1 (555) 456-7890 | Boston, MA
LinkedIn: linkedin.com/in/priyamenon | Portfolio: priyamenon.dev

SUMMARY
Machine Learning Engineer & Data Scientist specializing in Natural Language Processing, Large Language Models (LLMs), and retrieval-augmented generation (RAG) systems with 4 years of industrial and research experience.

EXPERIENCE
Machine Learning Engineer | Cognition AI Works (2022 - Present)
- Developed RAG workflows using LangChain, sentence-transformers, and pgvector embeddings.
- Fine-tuned open-source LLMs (Llama 3, Mistral) with LoRA/QLoRA on custom domain datasets.
- Deployed scalable model inference APIs using FastAPI and Triton Inference Server.

Data Science Associate | Alpha Analytics (2020 - 2022)
- Implemented tabular predictive models with XGBoost and Scikit-Learn for credit risk scoring.
- Built automated data processing pipelines with Apache Spark and Pandas.

TECHNICAL SKILLS
- Machine Learning & AI: PyTorch, Hugging Face, LangChain, Transformers, Scikit-Learn, XGBoost
- NLP / LLMs: Embeddings, Vector Databases, Prompt Engineering, Semantic Search, RAG
- Languages & Tools: Python, SQL, Docker, MLflow, FastAPI, Git

EDUCATION
M.S. in Artificial Intelligence | Northeastern University (2018 - 2020)
B.S. in Computer Science | Anna University (2014 - 2018)`,
  },
  {
    id: "sample-pm",
    role: "Product Manager",
    subtitle: "Leadership and strategy-focused resume",
    fileName: "product-manager-resume.txt",
    content: `Rohan Verma
Email: rohan.verma@example.com | Phone: +1 (555) 567-8901 | Seattle, WA
LinkedIn: linkedin.com/in/rohanverma | Tableau Public: tableau.com/u/rohanverma

SUMMARY
Technical Product Manager and Data Strategist with 4+ years of expertise in product roadmap leadership, SQL analytics, A/B experimentation, and stakeholder alignment across high-scale cloud platforms.

EXPERIENCE
Technical Product Manager | FinMetrics Global (2022 - Present)
- Defined product vision, PRDs, and delivery telemetry for automated customer dashboards handling $50M+ ARR.
- Partnered with engineering leads on event-driven system architecture and latency KPIs.
- Spearheaded user onboarding A/B tests lifting overall funnel conversion by 18%.

Product Analyst | Horizon Digital (2020 - 2022)
- Led user cohort tracking, churn forecasting, and customer interview research.
- Translated customer pain points into prioritized engineering sprint backlogs.

TECHNICAL SKILLS
- Product Strategy: PRD Authoring, Agile/Scrum, User Research, Journey Mapping, Roadmapping
- Analytics & Tools: SQL, Tableau, Power BI, Google Analytics, Jira, Confluence, Figma
- Methodologies: A/B Testing, KPI Metrics, Working Backwards

EDUCATION
B.S. in Statistics & Economics | University of Washington (2016 - 2020)`,
  },
];

interface ResumeSampleListProps {
  onSelectSampleFile: (file: File) => void;
  isLoading?: boolean;
}

export function ResumeSampleList({
  onSelectSampleFile,
  isLoading = false,
}: ResumeSampleListProps) {
  const handleSelect = (sample: ResumeSampleItem) => {
    const file = new File([sample.content], sample.fileName, { type: "text/plain" });
    onSelectSampleFile(file);
  };

  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7]">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
              Try a Sample Resume
            </h3>
            <p className="text-xs text-neutral-500 font-normal">
              Explore how the parser works with these examples.
            </p>
          </div>
        </div>

        <div className="space-y-2.5 pt-3">
          {RESUME_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isLoading}
              onClick={() => handleSelect(sample)}
              className={cn(
                "w-full text-left p-3 rounded-xl border border-neutral-200/90 bg-white hover:border-neutral-900 hover:bg-neutral-50/70 active:bg-neutral-100 transition-all duration-150 flex items-center justify-between group cursor-pointer disabled:opacity-60 shadow-2xs",
                "focus:outline-none focus:ring-2 focus:ring-neutral-400"
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700 group-hover:text-black group-hover:bg-neutral-200 transition-colors shrink-0">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-[#141414] truncate group-hover:text-black transition-colors">
                    {sample.role}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-neutral-500 truncate mt-0.5">
                    {sample.subtitle}
                  </p>
                </div>
              </div>

              <div className="text-neutral-400 group-hover:text-black group-hover:translate-x-0.5 transition-all shrink-0 ml-2">
                <ChevronRight className="h-4 w-4" />
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-neutral-100 mt-3 text-right">
        <span className="text-[11px] text-neutral-400">
          Submits sample directly to parser engine
        </span>
      </div>
    </div>
  );
}

