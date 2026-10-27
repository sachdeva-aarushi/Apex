"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { MatchScoreBar } from "@/components/skill-match/MatchScoreBar";
import { MatchedSkillsList } from "@/components/skill-match/MatchedSkillsList";
import { MissingSkillsList } from "@/components/skill-match/MissingSkillsList";
import { useSkillMatch } from "@/hooks/useSkillMatch";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Sparkles, Loader2, Target, CheckCircle2 } from "lucide-react";

const SAMPLE_ROLES = [
  { id: "google-swe", name: "Google - Software Engineer III (Cloud Infra)" },
  { id: "microsoft-swe", name: "Microsoft - Software Engineer II (Azure Core)" },
  { id: "google-ds", name: "Google - Senior Data Scientist (Search)" },
  { id: "oracle-ase", name: "Oracle - Associate Software Engineer (OCI)" },
];

export default function SkillMatchPage() {
  const { candidateId } = useAuth();
  const { runMatch, result, isMatching } = useSkillMatch();
  const [selectedJdId, setSelectedJdId] = useState(SAMPLE_ROLES[0].id);

  const handleRunMatch = async () => {
    await runMatch({
      profileId: candidateId,
      jdId: selectedJdId,
    });
  };

  return (
    <div className="flex min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Two-Pass Skill Match Engine"
          subtitle="Pass 1 performs exact canonical matching; Pass 2 leverages dense Sentence-Transformers embeddings for semantic concept alignment."
        >
          {/* Controls Bar */}
          <Card className="bg-white border-slate-200/90 shadow-sm">
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="w-full sm:max-w-md">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Target Job Benchmark Role
                </label>
                <Select
                  value={selectedJdId}
                  onChange={(e) => setSelectedJdId(e.target.value)}
                  disabled={isMatching}
                  className="bg-white border-slate-200 text-slate-900 font-medium"
                >
                  {SAMPLE_ROLES.map((r) => (
                    <option key={r.id} value={r.id} className="bg-white text-slate-900">
                      {r.name}
                    </option>
                  ))}
                </Select>
              </div>

              <Button
                onClick={handleRunMatch}
                disabled={isMatching}
                className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shrink-0 h-10 px-6 font-semibold"
              >
                {isMatching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Computing Vector Alignment...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Run Semantic Alignment</span>
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results Output */}
          {result ? (
            <div className="space-y-6 pt-2 animate-fadeIn">
              {/* Match Score Gauge */}
              <MatchScoreBar
                score={result.overall_match_score}
                totalSkillsCount={result.matched_skills.length + result.missing_skills.length}
                matchedCount={result.matched_skills.length}
              />

              {/* Matched vs Missing Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <MatchedSkillsList skills={result.matched_skills} />
                <MissingSkillsList
                  skills={result.missing_skills}
                  studyTopics={result.study_topics}
                />
              </div>
            </div>
          ) : (
            <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-4 shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 mx-auto shadow-xs">
                <Target className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Ready to Calculate Semantic Overlap?
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Choose a target benchmark role above and click “Run Semantic Alignment” to analyze skill overlaps, missing qualifications, and personalized study roadmaps.
                </p>
              </div>
              <Button
                onClick={handleRunMatch}
                variant="outline"
                className="gap-2 text-xs font-semibold"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Simulate Match Against Google SWE III</span>
              </Button>
            </div>
          )}
        </PageWrapper>
      </div>
    </div>
  );
}
