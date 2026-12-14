import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import { Globe, BookOpen, Eye } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const MONTHLY_TRAFFIC_DATA = [
  { month: "Jan", pageviews: 14.8 },
  { month: "Feb", pageviews: 15.1 },
  { month: "Mar", pageviews: 15.6 },
  { month: "Apr", pageviews: 15.4 },
  { month: "May", pageviews: 15.9 },
  { month: "Jun", pageviews: 16.2 },
  { month: "Jul", pageviews: 16.0 },
  { month: "Aug", pageviews: 16.4 },
  { month: "Sep", pageviews: 16.8 },
  { month: "Oct", pageviews: 17.1 },
  { month: "Nov", pageviews: 17.5 },
  { month: "Dec", pageviews: 17.9 },
];

const IMPACT_COMPARISON_DATA = [
  { metric: "Top Google Rank", withoutWiki: 24, withWiki: 96 },
  { metric: "Knowledge Panel", withoutWiki: 8, withWiki: 95 },
  { metric: "Buyer Confidence", withoutWiki: 34, withWiki: 92 },
  { metric: "Press Inbound", withoutWiki: 19, withWiki: 84 },
  { metric: "AI Search Accuracy", withoutWiki: 14, withWiki: 91 },
];

export default function WikipediaRealtimeChart() {
  const [activeTab, setActiveTab] = useState<"traffic" | "impact">("traffic");
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const gridStroke = isDark ? "#27272a" : "#e4e4e7";
  const axisStroke = isDark ? "#71717a" : "#71717a";
  const tooltipStyle = {
    backgroundColor: isDark ? "#111114" : "#ffffff",
    border: `1px solid ${isDark ? "#27272a" : "#e4e4e7"}`,
    borderRadius: "0.75rem",
    fontSize: "12px",
    color: isDark ? "#f4f4f5" : "#0f172a",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.12)",
  };

  return (
    <div
      className="w-full rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 p-5 sm:p-7"
      id="wikipedia-realtime-chart-card"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800">
        <div className="max-w-2xl">
          <h3 className="text-lg sm:text-xl font-bold font-display text-zinc-950 dark:text-white tracking-tight">
            Wikipedia&apos;s reach in numbers
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
            Wikipedia consistently ranks among the top five most visited websites in the world—and remains the primary reference Google and AI search tools consult first.
          </p>
        </div>

        {/* Clean Segmented Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("traffic")}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === "traffic"
                ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            }`}
          >
            Monthly Reach
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("impact")}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === "impact"
                ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            }`}
          >
            Search Impact
          </button>
        </div>
      </div>

      {/* 3 Clear Fact Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6">
        <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-2">
            <span>Global monthly views</span>
            <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-display tabular-nums text-zinc-950 dark:text-white">
            15B+
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Readers across 300+ languages every month
          </p>
        </div>

        <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-2">
            <span>English Wikipedia articles</span>
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-display tabular-nums text-zinc-950 dark:text-white">
            6.9M+
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Strict editorial standards keep quality high
          </p>
        </div>

        <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-2">
            <span>Global website rank</span>
            <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-display tabular-nums text-zinc-950 dark:text-white">
            Top 5
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Primary source for Google Knowledge Panels
          </p>
        </div>
      </div>

      {/* Chart Area */}
      <div className="w-full h-64 sm:h-72 pt-2">
        {activeTab === "traffic" ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MONTHLY_TRAFFIC_DATA} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="wikiViewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="month" stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} unit="B" domain={[13, 19]} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value: any) => [`${value}B views`, "Monthly pageviews"]}
              />
              <Area
                type="monotone"
                dataKey="pageviews"
                stroke="#2563eb"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#wikiViewsGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={IMPACT_COMPARISON_DATA} margin={{ top: 10, right: 10, left: -16, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="metric"
                stroke={axisStroke}
                fontSize={11}
                tickLine={false}
                axisLine={false}
                interval={0}
              />
              <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} unit="%" domain={[0, 100]} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value: any, name: string) => [
                  `${value}%`,
                  name === "withWiki" ? "With a Wikipedia page" : "Without a Wikipedia page",
                ]}
              />
              <Bar
                dataKey="withoutWiki"
                name="withoutWiki"
                fill={isDark ? "#3f3f46" : "#d4d4d8"}
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="withWiki"
                name="withWiki"
                fill="#2563eb"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Quiet Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 border-t border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-4">
          {activeTab === "traffic" ? (
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span>Estimated global Wikipedia views (billions per month)</span>
            </span>
          ) : (
            <>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                <span>With Wikipedia page</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 dark:bg-zinc-600" />
                <span>Without Wikipedia page</span>
              </span>
            </>
          )}
        </div>
        <span>Benchmarked across client brand audits</span>
      </div>
    </div>
  );
}
