"use client";

import React from "react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell
} from "recharts";

interface ChartData {
  date: string;
  exercise: string;
  reps: number;
  averageFormScore: number;
  stabilityScore: number;
  symmetryScore: number;
}

interface PerformanceChartsProps {
  history: ChartData[];
}

export const PerformanceCharts: React.FC<PerformanceChartsProps> = ({ history }) => {
  // Sort history chronologically
  const sortedData = [...history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Aggregate total reps per exercise type
  const exerciseTotals: Record<string, number> = {};
  sortedData.forEach(item => {
    exerciseTotals[item.exercise] = (exerciseTotals[item.exercise] || 0) + item.reps;
  });

  const barData = Object.keys(exerciseTotals).map(key => ({
    name: key,
    reps: exerciseTotals[key]
  }));

  // Neon colors for each exercise bar
  const barColors = ["#00E5FF", "#2979FF", "#7C4DFF", "#FF007A"];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* 1. Form Accuracy timeline AreaChart */}
      <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 flex flex-col gap-4">
        <div>
          <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">PERFORMANCE GAINS</span>
          <h3 className="font-space text-sm font-bold text-white tracking-wide">Form Accuracy Timeline</h3>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sortedData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#00E5FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="date" 
                stroke="#52525b" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                domain={[50, 100]} 
                stroke="#52525b" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "#0A0A0B", 
                  borderColor: "rgba(255,255,255,0.08)", 
                  borderRadius: "12px",
                  fontSize: "12px"
                }}
                labelStyle={{ color: "#71717a", fontWeight: "bold" }}
                itemStyle={{ color: "#00E5FF" }}
              />
              <Area 
                type="monotone" 
                dataKey="averageFormScore" 
                name="Form Accuracy %"
                stroke="#00E5FF" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#colorScore)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Reps per exercise BarChart */}
      <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 flex flex-col gap-4">
        <div>
          <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">WORKOUT VOLUME</span>
          <h3 className="font-space text-sm font-bold text-white tracking-wide">Total Repetitions Tracked</h3>
        </div>

        <div className="h-64 w-full">
          {barData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-zinc-500">
              No session data logged yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis 
                  dataKey="name" 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.02)" }}
                  contentStyle={{ 
                    backgroundColor: "#0A0A0B", 
                    borderColor: "rgba(255,255,255,0.08)", 
                    borderRadius: "12px",
                    fontSize: "12px"
                  }}
                  itemStyle={{ color: "#FFFFFF" }}
                />
                <Bar dataKey="reps" name="Reps Completed" radius={[6, 6, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};
