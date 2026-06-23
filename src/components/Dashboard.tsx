"use client";

import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, PolarAngleAxis
} from 'recharts';
import { User, BookOpen, Target, TrendingUp, ChevronRight, Activity, MapPin } from 'lucide-react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';

const glassCard = "bg-white/70 backdrop-blur-xl border border-slate-200/60 rounded-3xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1),_0_0_40px_-10px_rgba(59,130,246,0.1)] transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_40px_70px_-15px_rgba(0,0,0,0.2),_0_0_60px_-15px_rgba(59,130,246,0.2)] hover:border-slate-300/60 text-slate-900";

export interface PredictionItem {
  id: string;
  college: string;
  branch: string;
  previousCutoff: number;
  previousRank?: number;
  status: string;
}

export interface DashboardData {
  studentProfile: {
    name: string;
    applicationNumber: string;
    maths: number;
    physics: number;
    chemistry: number;
    cutoff: number;
  };
  topMatch: {
    college: string;
    branch: string;
  };
  admissionOdds: number;
  trendsData: { name: string; '2024': number; '2025'?: number }[];
  safeChoices: PredictionItem[];
  ambitiousChoices: PredictionItem[];
  isCollegeSearch?: boolean;
  searchedCollege?: string;
  view?: string;
  selectedYear?: string;
}

export default function Dashboard({ data }: { data: DashboardData }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { studentProfile, topMatch, admissionOdds, trendsData, safeChoices = [], ambitiousChoices = [], view, selectedYear } = data;
  const [showAllSafe, setShowAllSafe] = useState(false);
  const [showAllAmbitious, setShowAllAmbitious] = useState(false);

  const handleYearChange = (yr: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (yr === 'now') {
      params.delete('year');
    } else {
      params.set('year', yr);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const gaugeData = [{ name: 'Odds', value: admissionOdds, fill: 'url(#colorUv)' }];
  const isRank = data.searchedCollege?.startsWith('Rank:') || false;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 relative min-w-0">
      {/* Decorative ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Year Selector Tab Bar */}
      {view === 'previous-year' && (
        <div className={`md:col-span-12 p-6 flex flex-col sm:flex-row justify-between items-center gap-4 ${glassCard}`}>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-slate-900">Select Previous Year Data</h2>
            <p className="text-sm text-slate-600 mt-1">Toggle between historical cutoffs to see predictions based on specific years or both combined.</p>
          </div>
          <div className="flex gap-2 p-1.5 bg-slate-100/80 rounded-2xl border border-slate-200/60 shrink-0">
            {['2024', '2025', 'now'].map((yr) => {
              const isActive = (selectedYear || 'now') === yr;
              return (
                <button
                  key={yr}
                  onClick={() => handleYearChange(yr)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all select-none capitalize ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/25'
                      : 'text-slate-600 hover:text-blue-600'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Student Profile Panel (Col-span 3) */}
      <div className={`md:col-span-3 flex flex-col p-4 sm:p-6 relative overflow-hidden ${glassCard}`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-10 -mt-10" />

        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-700 to-emerald-600 p-[2px] shadow-lg shadow-blue-500/25">
            <div className="w-full h-full rounded-2xl bg-slate-900/80 backdrop-blur-sm flex items-center justify-center">
              <User className="w-8 h-8 text-emerald-400" />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-wide">{studentProfile.name}</h2>
            <p className="text-xs text-blue-700 font-mono">{studentProfile.applicationNumber}</p>
          </div>
        </div>

        <div className="flex-grow flex flex-col items-center justify-center p-6 bg-slate-50/50 rounded-2xl border border-slate-100">
          <p className="text-sm text-slate-600 mb-2">Calculated Cutoff</p>
          <div className="flex items-center gap-4">
            <h3 className="text-4xl sm:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-emerald-600">
              {studentProfile.cutoff}
            </h3>
            <Target className="w-8 h-8 text-emerald-500/50" />
          </div>
        </div>
      </div>

      {/* Analysis Dashboard - Admission Odds (Col-span 5) */}
      <div className={`md:col-span-5 p-5 sm:p-8 flex flex-col items-center justify-center relative overflow-hidden ${glassCard}`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent opacity-60" />

        <div className="text-center mb-4 sm:mb-6 relative z-10 w-full flex justify-between items-start">
          <div className="text-left flex-1 pr-2 sm:pr-4 min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-slate-800 truncate">
              {data.isCollegeSearch ? 'Best Branch Odds' : 'Top Match Odds'}
            </h2>
            <p className="text-sm text-slate-600 truncate w-full" title={`${topMatch.college} - ${topMatch.branch}`}>
              {topMatch.college ? `${topMatch.college} - ${topMatch.branch}` : "No match found"}
            </p>
          </div>
          <div className="p-2 bg-blue-500/20 rounded-xl border border-blue-500/30 shadow-[0_0_15px_-3px_rgba(59,130,246,0.3)] shrink-0">
            <Activity className="w-5 h-5 text-emerald-400" />
          </div>
        </div>

        <div className="relative w-full h-[250px] z-10">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="70%"
              innerRadius="70%"
              outerRadius="100%"
              barSize={20}
              data={gaugeData}
              startAngle={180}
              endAngle={0}
            >
              <defs>
                <linearGradient id="colorUv" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar
                background={{ fill: 'rgba(0,0,0,0.05)' }}
                dataKey="value"
                cornerRadius={10}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center mt-12 pointer-events-none">
            <span className="text-4xl sm:text-5xl font-black text-slate-900 drop-shadow-[0_0_15px_rgba(0,0,0,0.1)]">{admissionOdds}%</span>
            <span className="text-sm text-blue-700 font-medium tracking-widest uppercase mt-2">Chances</span>
          </div>
        </div>
      </div>

      {/* Recent Trends Panel (Col-span 4) */}
      <div className={`md:col-span-4 p-5 sm:p-6 flex flex-col relative overflow-hidden ${glassCard}`}>
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-slate-800 truncate">Cutoff Trends</h2>
            <p className="text-xs sm:text-sm text-slate-600 truncate">CS & Engineering</p>
          </div>
          <TrendingUp className="w-5 h-5 text-slate-400" />
        </div>

        <div className="flex-grow w-full h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" vertical={false} />
              <XAxis dataKey="name" stroke="rgba(0,0,0,0.4)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis domain={['dataMin - 2', 'dataMax + 2']} stroke="rgba(0,0,0,0.4)" fontSize={12} tickLine={false} axisLine={false} />
              <RechartsTooltip
                contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', backdropFilter: 'blur(8px)' }}
                itemStyle={{ color: '#0f172a' }}
              />
              <Line type="monotone" dataKey="2024" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#1e3a8a' }} name="2024 Cutoff" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ambitious Choices Table (Col-span 12) */}
      <div className="md:col-span-12">
        <PredictionsTable
          title={data.isCollegeSearch ? `Ambitious Choices for ${data.searchedCollege}` : 'Ambitious Choices'}
          subtitle="Cutoff score for these choices was slightly higher than yours last year. You have a chance, but it is a stretch (Chances < 80%)."
          choices={ambitiousChoices}
          showAll={showAllAmbitious}
          onToggleShowAll={() => setShowAllAmbitious(!showAllAmbitious)}
          isRank={isRank}
          statusType="Low"
        />
      </div>

      {/* Safe Choices Table (Col-span 12) */}
      <div className="md:col-span-12">
        <PredictionsTable
          title={data.isCollegeSearch ? `Safe Choices for ${data.searchedCollege}` : 'Safe Choices'}
          subtitle="Your cutoff score meets or exceeds the required threshold for these choices. You have a very strong chance of admission (Chances ≥ 80%)."
          choices={safeChoices}
          showAll={showAllSafe}
          onToggleShowAll={() => setShowAllSafe(!showAllSafe)}
          isRank={isRank}
          statusType="High"
        />
      </div>
    </div>
  );
}

function PredictionsTable({
  title,
  subtitle,
  choices,
  showAll,
  onToggleShowAll,
  isRank,
  statusType
}: {
  title: string;
  subtitle: string;
  choices: PredictionItem[];
  showAll: boolean;
  onToggleShowAll: () => void;
  isRank: boolean;
  statusType: 'High' | 'Low';
}) {
  const visibleChoices = showAll ? choices : choices.slice(0, 10);

  return (
    <div className={`p-1 relative overflow-hidden ${glassCard}`}>
      <div className="p-4 sm:p-6 md:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div className="min-w-0 w-full">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-wide truncate">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">{subtitle}</p>
          </div>
          {choices.length > 10 && (
            <button
              onClick={onToggleShowAll}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 border border-slate-200/60 hover:bg-slate-200 text-sm font-medium text-slate-800 transition-colors flex items-center justify-center gap-2 shrink-0"
            >
              {showAll ? "Show Less" : "View All"} <ChevronRight className={`w-4 h-4 transition-transform ${showAll ? 'rotate-90' : ''}`} />
            </button>
          )}
        </div>

        {choices.length === 0 ? (
          <div className="py-8 text-center text-slate-500 font-medium">
            No matching college choices found in this category.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
            <table className="w-full text-left border-collapse min-w-[600px] sm:min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600 text-sm">
                  <th className="pb-4 font-medium pl-2">College Name</th>
                  <th className="pb-4 font-medium">Branch</th>
                  <th className="pb-4 font-medium text-right">{isRank ? 'Prev. Rank' : 'Prev. Cutoff'}</th>
                  <th className="pb-4 font-medium text-right pr-2">Chances</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {visibleChoices.map((pred) => (
                  <tr key={pred.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                    <td className="py-4 pl-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20 group-hover:scale-110 transition-transform">
                          <MapPin className="w-4 h-4 text-emerald-400" />
                        </div>
                        <span className="font-medium text-slate-800">{pred.college}</span>
                      </div>
                    </td>
                    <td className="py-4 text-slate-700">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-slate-500" />
                        {pred.branch}
                      </div>
                    </td>
                    <td className="py-4 text-right font-mono text-slate-700">
                      {isRank ? pred.previousRank?.toLocaleString() : pred.previousCutoff}
                    </td>
                    <td className="py-4 text-right pr-2">
                      <StatusPill status={statusType} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: 'High' | 'Low' }) {
  let colorStyles = "";
  let glowStyles = "";
  let label = "";

  if (status === 'High') {
    colorStyles = "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
    glowStyles = "shadow-[0_0_15px_-3px_rgba(16,185,129,0.3)]";
    label = "Safe (≥ 80%)";
  } else {
    colorStyles = "bg-rose-500/10 text-rose-600 border-rose-500/20";
    glowStyles = "shadow-[0_0_15px_-3px_rgba(244,63,94,0.3)]";
    label = "Ambitious (< 80%)";
  }

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${colorStyles} ${glowStyles}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-2 ${status === 'High' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
      {label}
    </span>
  );
}

