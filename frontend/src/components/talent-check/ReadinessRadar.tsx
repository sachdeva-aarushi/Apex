"use client";

import React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { RadarCategoryScore } from "@/types/apex";

interface ReadinessRadarProps {
  radarData: RadarCategoryScore[];
  companyName?: string;
}

export function ReadinessRadar({ radarData, companyName = "Company Benchmark" }: ReadinessRadarProps) {
  // Format data for Recharts
  const chartData = radarData.map((item) => ({
    category: item.category_name,
    candidate: item.candidate_score,
    company: item.company_benchmark,
    fullMark: 10,
  }));

  return (
    <div className="w-full h-[420px] flex items-center justify-center bg-white rounded-2xl p-4">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
          <PolarGrid stroke="#E2E8F0" strokeDasharray="3 3" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: "#475569", fontSize: 11, fontWeight: 500 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 10]}
            tick={{ fill: "#94A3B8", fontSize: 10 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#E2E8F0",
              borderRadius: "1rem",
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.08)",
              color: "#0F172A",
              fontSize: "12px",
            }}
          />
          <Legend
            wrapperStyle={{
              paddingTop: "16px",
              fontSize: "12px",
              fontWeight: 600,
            }}
          />
          <Radar
            name="Your Rating"
            dataKey="candidate"
            stroke="#4F46E5"
            fill="#4F46E5"
            fillOpacity={0.35}
          />
          <Radar
            name={`${companyName} Bar`}
            dataKey="company"
            stroke="#059669"
            fill="#059669"
            fillOpacity={0.15}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
