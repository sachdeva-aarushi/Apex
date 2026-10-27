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
    <div className="w-full h-[400px] flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
          <PolarGrid stroke="#334155" strokeDasharray="3 3" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 10]}
            tick={{ fill: "#64748b", fontSize: 10 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              borderColor: "#334155",
              borderRadius: "0.75rem",
              color: "#f8fafc",
              fontSize: "12px",
            }}
          />
          <Legend
            wrapperStyle={{
              paddingTop: "16px",
              fontSize: "12px",
            }}
          />
          <Radar
            name="Your Rating"
            dataKey="candidate"
            stroke="#6366f1"
            fill="#6366f1"
            fillOpacity={0.45}
          />
          <Radar
            name={`${companyName} Bar`}
            dataKey="company"
            stroke="#10b981"
            fill="#10b981"
            fillOpacity={0.2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
