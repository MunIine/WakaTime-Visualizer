/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, Cell as RechartsCell
} from 'recharts';
import { 
  Upload, 
  Clock, 
  Code2, 
  FolderKanban, 
  Calendar, 
  TrendingUp, 
  FileJson,
  AlertCircle,
  ChevronRight,
  Filter,
  Download,
  Target,
  Zap,
  ArrowLeft,
  ExternalLink
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

type DateInterval = '7d' | '30d' | '90d' | 'all' | 'custom';

interface StatItem {
  name: string;
  total_seconds: number;
  percent: number;
}

interface WakaTimeDay {
  date: string;
  grand_total: {
    total_seconds: number;
    text: string;
    hours: number;
    minutes: number;
    decimal: string;
  };
  languages: StatItem[];
  projects: Array<{
    name: string;
    grand_total: {
      total_seconds: number;
      text: string;
      hours: number;
      minutes: number;
      decimal: string;
    };
    languages?: StatItem[];
  }>;
  editors?: StatItem[];
  operating_systems?: StatItem[];
}

interface WakaTimeJSON {
  days: WakaTimeDay[];
  user?: any;
  range?: any;
}

// --- Constants ---

const COLORS = [
  '#6366f1', // Indigo
  '#ec4899', // Pink
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#8b5cf6', // Violet
];

const CHART_GRADIENT = {
  start: '#6366f1',
  end: '#a855f7'
};

// --- Components ---

const Card = ({ children, className, title }: { children: React.ReactNode; className?: string; title?: string }) => (
  <div className={cn("bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl p-6 flex flex-col gap-4 shadow-sm hover:shadow-md transition-shadow", className)}>
    {title && (
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
        <h3 className="font-sans font-semibold text-xs uppercase tracking-wider text-slate-500">{title}</h3>
        <ChevronRight className="w-4 h-4 text-slate-300" />
      </div>
    )}
    {children}
  </div>
);

const StatCard = ({ label, value, icon: Icon, colorClass }: { label: string; value: string; icon: any; colorClass: string }) => (
  <div className={cn("bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-5 hover:border-indigo-300 transition-all group shadow-sm", colorClass)}>
    <div className="p-3 rounded-xl bg-slate-50 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6 text-slate-700" />
    </div>
    <div>
      <p className="font-sans font-medium text-[11px] uppercase tracking-wider text-slate-400 mb-1">{label}</p>
      <p className="font-sans text-2xl font-bold tracking-tight text-slate-900">{value}</p>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-4 rounded-xl shadow-2xl border border-white/10 backdrop-blur-md">
        <p className="text-[10px] text-slate-400 mb-1 uppercase font-bold tracking-widest">{label}</p>
        <p className="text-lg font-bold text-indigo-300">{payload[0].payload.text}</p>
        <div className="h-[1px] bg-white/10 my-2" />
        <p className="text-[10px] text-slate-500 uppercase font-medium">Daily Coding Session</p>
      </div>
    );
  }
  return null;
};

export default function App() {
  const [data, setData] = useState<WakaTimeDay[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Filtering State
  const [interval, setInterval] = useState<DateInterval>('all');
  const [customStart, setCustomStart] = useState<string>('');
  const [customEnd, setCustomEnd] = useState<string>('');

  // Deep Dive State
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string) as WakaTimeJSON;
        if (!json.days || !Array.isArray(json.days)) {
          throw new Error("Invalid WakaTime JSON format. Expected 'days' array.");
        }
        
        // Sort data by date ascending
        const sortedDays = [...json.days].sort((a, b) => 
          new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        
        setData(sortedDays);
        setError(null);
        
        // Set default custom range
        if (sortedDays.length > 0) {
          setCustomStart(sortedDays[0].date);
          setCustomEnd(sortedDays[sortedDays.length - 1].date);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to parse JSON file.");
        setData(null);
      }
    };
    reader.readAsText(file);
  };

  const filteredData = useMemo(() => {
    if (!data) return null;
    
    let result = [...data];
    const latestDate = new Date(data[data.length - 1].date);

    if (interval === '7d') {
      const cutoff = new Date(latestDate);
      cutoff.setDate(cutoff.getDate() - 7);
      result = result.filter(d => new Date(d.date) >= cutoff);
    } else if (interval === '30d') {
      const cutoff = new Date(latestDate);
      cutoff.setDate(cutoff.getDate() - 30);
      result = result.filter(d => new Date(d.date) >= cutoff);
    } else if (interval === '90d') {
      const cutoff = new Date(latestDate);
      cutoff.setDate(cutoff.getDate() - 90);
      result = result.filter(d => new Date(d.date) >= cutoff);
    } else if (interval === 'custom') {
      if (customStart) {
        result = result.filter(d => d.date >= customStart);
      }
      if (customEnd) {
        result = result.filter(d => d.date <= customEnd);
      }
    }

    return result;
  }, [data, interval, customStart, customEnd]);

  const stats = useMemo(() => {
    if (!filteredData || filteredData.length === 0) return null;

    const totalSeconds = filteredData.reduce((acc, curr) => acc + curr.grand_total.total_seconds, 0);
    const avgSeconds = totalSeconds / filteredData.length;
    const maxDay = [...filteredData].sort((a, b) => b.grand_total.total_seconds - a.grand_total.total_seconds)[0];

    // Aggregate languages
    const langMap: Record<string, number> = {};
    filteredData.forEach(day => {
      if (day.languages) {
        day.languages.forEach(lang => {
          langMap[lang.name] = (langMap[lang.name] || 0) + lang.total_seconds;
        });
      }
    });
    const topLanguages = Object.entries(langMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Aggregate projects
    const projMap: Record<string, number> = {};
    filteredData.forEach(day => {
      if (day.projects) {
        day.projects.forEach(proj => {
          projMap[proj.name] = (projMap[proj.name] || 0) + proj.grand_total.total_seconds;
        });
      }
    });
    const topProjects = Object.entries(projMap)
      .map(([name, value]) => ({ name, value }))
      .filter(p => p.value >= 60) // Filter out projects with less than 1 minute
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const formatTime = (seconds: number) => {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      return `${h}h ${m}m`;
    };

    return {
      totalTime: formatTime(totalSeconds),
      avgTime: formatTime(avgSeconds),
      maxDay: maxDay.date,
      maxDayTime: maxDay.grand_total.text,
      topLanguages,
      topProjects,
      chartData: filteredData.map(d => ({
        date: d.date,
        hours: (d.grand_total.total_seconds / 3600).toFixed(2),
        text: d.grand_total.text
      }))
    };
  }, [filteredData]);

  // Project Deep Dive Data
  const projectDeepDiveData = useMemo(() => {
    if (!data || !selectedProject) return null;

    const projectDays = data.filter(d => d.projects?.some(p => p.name === selectedProject));
    
    const chartData = projectDays.map(d => {
      const proj = d.projects?.find(p => p.name === selectedProject);
      return {
        date: d.date,
        hours: proj ? (proj.grand_total.total_seconds / 3600).toFixed(2) : 0,
        text: proj ? proj.grand_total.text : '0 secs'
      };
    });

    const totalSeconds = projectDays.reduce((acc, curr) => {
      const proj = curr.projects?.find(p => p.name === selectedProject);
      return acc + (proj?.grand_total.total_seconds || 0);
    }, 0);

    // Languages within this project
    const langMap: Record<string, number> = {};
    projectDays.forEach(day => {
      const proj = day.projects?.find(p => p.name === selectedProject);
      if (proj?.languages) {
        proj.languages.forEach(lang => {
          langMap[lang.name] = (langMap[lang.name] || 0) + lang.total_seconds;
        });
      }
    });

    const projectLanguages = Object.entries(langMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      name: selectedProject,
      totalTime: Math.floor(totalSeconds / 3600) + 'h ' + Math.floor((totalSeconds % 3600) / 60) + 'm',
      avgTimePerDay: Math.floor((totalSeconds / projectDays.length) / 3600) + 'h ' + Math.floor(((totalSeconds / projectDays.length) % 3600) / 60) + 'm',
      daysActive: projectDays.length,
      chartData,
      projectLanguages
    };
  }, [data, selectedProject]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8 selection:bg-indigo-100 selection:text-indigo-900">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <Code2 className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">WakaTime<span className="text-indigo-600">.</span>Visualizer</h1>
            </div>
            <p className="text-slate-500 font-medium pl-1">Transform your coding data into actionable insights</p>
          </div>
          
          <div className="flex items-center gap-4">
            <label className="cursor-pointer bg-slate-900 text-white px-8 py-3.5 rounded-2xl flex items-center gap-3 hover:bg-slate-800 transition-all hover:scale-[1.02] active:scale-95 shadow-xl shadow-slate-200 font-bold text-sm">
              <Upload className="w-5 h-5" />
              IMPORT JSON DATA
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </header>

        {!data ? (
          <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-slate-200 rounded-[32px] bg-white/50 backdrop-blur-sm">
            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
              <FileJson className="w-12 h-12 text-indigo-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Ready to visualize?</h2>
            <p className="text-slate-500 max-w-md text-center font-medium">
              Upload your WakaTime "Daily Totals" JSON export to unlock your coding dashboard.
            </p>
          </div>
        ) : selectedProject && projectDeepDiveData ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
            {/* Project Deep Dive Header */}
            <div className="flex items-center justify-between bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => setSelectedProject(null)}
                  className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  <ArrowLeft className="w-6 h-6 text-slate-600" />
                </button>
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{selectedProject}</h2>
                  <p className="text-slate-500 font-medium italic">Project Deep Dive Analysis</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Project Time</p>
                  <p className="text-2xl font-black text-indigo-600">{projectDeepDiveData.totalTime}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard label="Days Active" value={projectDeepDiveData.daysActive.toString()} icon={Calendar} colorClass="bg-white" />
              <StatCard label="Avg Time / Day" value={projectDeepDiveData.avgTimePerDay} icon={Clock} colorClass="bg-white" />
              <StatCard label="Primary Project" value="Active" icon={Zap} colorClass="bg-white" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card title="Project Activity (Hours)" className="md:col-span-2 h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={projectDeepDiveData.chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                    <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              <Card title="Languages in Project" className="h-[400px]">
                <div className="space-y-4 overflow-auto h-full pr-2">
                  {projectDeepDiveData.projectLanguages.map((lang, i) => {
                    const h = Math.floor(lang.value / 3600);
                    const m = Math.floor((lang.value % 3600) / 60);
                    return (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="font-bold text-slate-700">{lang.name}</span>
                        </div>
                        <span className="text-xs font-mono bg-white px-2 py-1 rounded-md border border-slate-200">
                          {h}h {m}m
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            
            {/* Stats Overview */}
            <div className="md:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Coding Time" value={stats?.totalTime || '0'} icon={Clock} colorClass="hover:border-indigo-200" />
              <StatCard label="Daily Average" value={stats?.avgTime || '0'} icon={TrendingUp} colorClass="hover:border-emerald-200" />
              <StatCard label="Peak Date" value={stats?.maxDay || 'N/A'} icon={Calendar} colorClass="hover:border-amber-200" />
              <StatCard label="Peak Session" value={stats?.maxDayTime || '0'} icon={TrendingUp} colorClass="hover:border-pink-200" />
            </div>

            {/* Main Chart */}
            <Card title="Daily Activity (Hours)" className="md:col-span-3 h-[450px]">
              <div className="flex flex-col gap-6 h-full">
                {/* Filters */}
                <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 mr-4">
                    <Filter className="w-4 h-4 text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Time Range</span>
                  </div>
                  
                  <div className="flex bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
                    {(['7d', '30d', '90d', 'all', 'custom'] as const).map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setInterval(opt)}
                        className={cn(
                          "px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all",
                          interval === opt 
                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" 
                            : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        {opt === 'all' ? 'All Time' : opt.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  {interval === 'custom' && (
                    <div className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-300">
                      <input 
                        type="date" 
                        value={customStart}
                        onChange={(e) => setCustomStart(e.target.value)}
                        className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <span className="text-slate-300">—</span>
                      <input 
                        type="date" 
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats?.chartData}>
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={CHART_GRADIENT.start} stopOpacity={1}/>
                          <stop offset="100%" stopColor={CHART_GRADIENT.end} stopOpacity={1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="date" 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }}
                      />
                      <Tooltip 
                        content={<CustomTooltip />}
                        cursor={{ fill: '#f8fafc' }}
                      />
                      <Bar 
                        dataKey="hours" 
                        fill="url(#barGradient)" 
                        radius={[6, 6, 0, 0]}
                        barSize={interval === 'all' ? undefined : 40}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Card>

            {/* Languages Breakdown */}
            <Card title="Top Languages" className="md:col-span-1 h-[450px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.topLanguages}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {stats?.topLanguages.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        const h = Math.floor(data.value / 3600);
                        const m = Math.floor((data.value % 3600) / 60);
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl text-xs font-bold">
                            {data.name}: {h}h {m}m
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={80} 
                    iconType="circle"
                    formatter={(value) => <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            {/* Projects Breakdown */}
            <Card title="Top Projects (Click to Deep Dive)" className="md:col-span-2 h-[400px]">
              <div className="flex flex-col h-full">
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats?.topProjects}
                        cx="50%"
                        cy="50%"
                        outerRadius={120}
                        dataKey="value"
                        labelLine={false}
                        label={({ index, percent }) => {
                          if (!stats?.topProjects) return '';
                          
                          const threshold = 0.05;
                          if (percent > threshold) {
                            const entry = stats.topProjects[index];
                            return `${entry.name} ${(percent * 100).toFixed(0)}%`;
                          }
                          
                          // Find the first index that is below threshold
                          const firstSmallIndex = stats.topProjects.findIndex(p => {
                            const total = stats.topProjects.reduce((acc, curr) => acc + curr.value, 0);
                            return (p.value / total) <= threshold;
                          });
                          
                          if (index === firstSmallIndex) {
                            const totalValue = stats.topProjects.reduce((acc, curr) => acc + curr.value, 0);
                            const smallProjects = stats.topProjects.filter(p => (p.value / totalValue) <= threshold);
                            const combinedPercent = smallProjects.reduce((acc, p) => acc + (p.value / totalValue), 0);
                            const displayPercent = (combinedPercent * 100).toFixed(0);
                            
                            // Don't show if combined percentage rounds to 0
                            if (displayPercent === '0') return '';
                            
                            return `others ${displayPercent}%`;
                          }
                          
                          return '';
                        }}
                        stroke="none"
                        onClick={(data) => setSelectedProject(data.name)}
                        className="cursor-pointer"
                      >
                        {stats?.topProjects.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="hover:opacity-80 transition-opacity" />
                        ))}
                      </Pie>
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            const h = Math.floor(data.value / 3600);
                            const m = Math.floor((data.value % 3600) / 60);
                            return (
                              <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl text-xs font-bold">
                                <p className="mb-1">{data.name}</p>
                                <p className="text-indigo-300">{h}h {m}m</p>
                                <p className="text-[10px] text-slate-500 mt-1 uppercase">Click to explore</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Card>

            {/* Raw Data Table Snippet */}
            <Card title="Recent Logs" className="md:col-span-2 h-[400px] overflow-hidden">
              <div className="overflow-auto h-full pr-2 custom-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 font-bold text-[10px] uppercase tracking-widest text-slate-400">
                      <th className="py-3">Date</th>
                      <th className="py-3">Total Time</th>
                      <th className="py-3">Top Lang</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {data.slice(-10).reverse().map((day, i) => (
                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                        <td className="py-4 text-slate-500 font-medium">{day.date}</td>
                        <td className="py-4 font-bold text-slate-800">
                          <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md text-xs">
                            {day.grand_total.text}
                          </span>
                        </td>
                        <td className="py-4">
                          <span className="text-slate-400 font-medium group-hover:text-slate-600 transition-colors">
                            {day.languages?.[0]?.name || 'N/A'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-100 text-rose-600 px-6 py-4 rounded-2xl flex items-center gap-4 font-bold text-sm shadow-sm animate-in zoom-in-95">
            <AlertCircle className="w-6 h-6" />
            <span>{error}</span>
          </div>
        )}

        {/* Footer */}
        <footer className="border-t border-slate-100 pt-8 pb-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3 text-slate-400 font-bold text-[11px] uppercase tracking-widest">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            <span>SYSTEM LIVE</span>
          </div>
          <div className="text-slate-400 font-medium text-xs">
            WakaTime Visualizer &bull; Built with AI Studio
          </div>
        </footer>
      </div>
    </div>
  );
}
