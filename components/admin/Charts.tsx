"use client";

import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, CartesianGrid,
} from "recharts";

const COLORS = ["#6366f1", "#14b8a6", "#fb7185", "#f59e0b", "#8b5cf6", "#06b6d4"];

const tooltipStyle = {
  borderRadius: 16,
  border: "1px solid rgba(255,255,255,0.4)",
  background: "rgba(30,30,45,0.85)",
  color: "#fff",
  fontSize: 13,
  backdropFilter: "blur(12px)",
};

export function TrafficChart({ data }: { data: { date: string; views: number }[] }) {
  if (data.length === 0) return <p className="type-subhead py-8 text-center text-[var(--ink-faint)]">Belum ada data.</p>;
  return (
    <div className="mt-3 h-56">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -18 }}>
          <defs>
            <linearGradient id="trafficFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke="currentColor" opacity={0.12} vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Area type="monotone" dataKey="views" stroke="#7c3aed" strokeWidth={2.5} fill="url(#trafficFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data }: { data: { name: string; value: number }[] }) {
  if (data.length === 0) return <p className="type-subhead py-8 text-center text-[var(--ink-faint)]">Belum ada data.</p>;
  return (
    <div className="mt-3 flex h-56 items-center gap-2">
      <ResponsiveContainer width="55%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="90%" paddingAngle={3} strokeWidth={0}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
      <ul className="flex flex-1 flex-col gap-1.5">
        {data.map((d, i) => (
          <li key={d.name} className="type-footnote flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="min-w-0 flex-1 truncate">{d.name}</span>
            <span className="font-bold tabular-nums">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarsChart({ data }: { data: { name: string; value: number }[] }) {
  if (data.length === 0) return <p className="type-subhead py-8 text-center text-[var(--ink-faint)]">Belum ada data.</p>;
  return (
    <div className="mt-3 h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -18 }}>
          <defs>
            <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke="currentColor" opacity={0.12} vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} interval={2} />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(124,58,237,0.08)" }} />
          <Bar dataKey="value" fill="url(#barFill)" radius={[6, 6, 2, 2]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
