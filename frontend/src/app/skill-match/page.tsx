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
import { Sparkles, Loader2 } from "lucide-react";

const SAMPLE_ROLES = [
  { id: "google-swe", name: "Google - Software Engineer III (Cloud Infra)" },
  { id: "microsoft-swe", name: "Microsoft - Software Engineer II (Azure Core)" },
  { id: "google-ds", name: "Google - Senior Data Scientist (Search)" },
  { id: "oracle-ase", name: "Oracle - Associate Software Engineer (OCI)" },
];

export function SkillMatchPage() {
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
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <PageWrapper
          title="Two-Pass Skill Match Engine"
          subtitle="Pass 1 performs exact canonical matching; Pass 2 leverages dense Sentence-Transformers embeddings for semantic concept alignment."
        >
          {/* Controls Bar */}
          <Card className="bg-slate-900/60 border-slate-800">
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="w-full sm:max-w-md">
                <label className="text-xs text-slate-400 block mb-1">
                  Target Job Description Benchmark
                </label>
                <Select
                  value={selectedJdId}
                  onChange={(e) => setSelectedJdId(e.target.value)}
                  disabled={isMatching}
                  className="bg-slate-900 border-slate-800"
                >
                  {SAMPLE_ROLES.map((r) => (
                    <option key={r.id} value={r.id} className="bg-slate-950 text-slate-100">
                      {r.name}
                    </option>
                  ))}
                </Select>
              </div>

              <Button
                onClick={handleRunMatch}
                disabled={isMatching}
                className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20"
              >
                {isMatching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Computing Vector Match...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Run Semantic Match
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {result ? (
            <div className="space-y-6 animate-fadeIn">
              <MatchScoreBar
                score={result.overall_match_score}
                totalSkillsCount={result.matched_skills.length + result.missing_skills.length}
                matchedCount={result.matched_skills.length}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <MatchedSkillsList skills={result.matched_skills} />
                <MissingSkillsList
                  skills={result.missing_skills}
                  studyTopics={result.study_topics}
                />
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/20 text-slate-500 text-sm">
              Select a target role benchmark above and run semantic skill match to evaluate alignment.
            </div>
          )}
        </PageWrapper>
      </div>
    </div>
  );
}

export default SkillMatchPage;
