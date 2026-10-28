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
          <PolarGrid stroke="#E4E4E7" strokeDasharray="3 3" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: "#141414", fontSize: 11, fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 10]}
            tick={{ fill: "#A1A1AA", fontSize: 10 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#141414",
              borderColor: "#27272A",
              borderRadius: "1rem",
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.2)",
              color: "#FFFFFF",
              fontSize: "12px",
              fontWeight: 500,
            }}
            itemStyle={{ color: "#F4F4F5" }}
            labelStyle={{ color: "#A1A1AA", fontWeight: 600, marginBottom: "4px" }}
          />
          <Legend
            wrapperStyle={{
              paddingTop: "16px",
              fontSize: "12px",
              fontWeight: 600,
              color: "#141414",
            }}
          />
          <Radar
            name="Your Rating"
            dataKey="candidate"
            stroke="#141414"
            fill="#141414"
            fillOpacity={0.22}
            strokeWidth={2}
          />
          <Radar
            name={`${companyName} Bar`}
            dataKey="company"
            stroke="#71717A"
            strokeDasharray="4 4"
            fill="#71717A"
            fillOpacity={0.10}
            strokeWidth={1.5}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
