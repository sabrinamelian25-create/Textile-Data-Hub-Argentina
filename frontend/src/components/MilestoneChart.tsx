"use client";

import { useState } from "react";

export interface MilestoneChartSeries {
  name: string;
  color: string;
  values: number[];
}

const W = 720;
const H = 300;
const M = { top: 30, right: 16, bottom: 28, left: 52 };

/** Líneas sobre un eje temporal, con los hitos marcados como líneas verticales. */
export function MilestoneChart({
  label,
  x,
  xLabels,
  ticks,
  yTicks,
  series,
  milestones,
  decimals = 0,
}: {
  label: string;
  /** Posición temporal de cada punto, en años decimales. */
  x: number[];
  xLabels: string[];
  ticks: { at: number; label: string }[];
  yTicks: number[];
  series: MilestoneChartSeries[];
  milestones: { at: number; label: string }[];
  decimals?: number;
}) {
  const [active, setActive] = useState<number | null>(null);
  const x0 = x[0];
  const x1 = x[x.length - 1];
  const y0 = yTicks[0];
  const y1 = yTicks[yTicks.length - 1];
  const px = (v: number) => M.left + ((v - x0) / (x1 - x0)) * (W - M.left - M.right);
  const py = (v: number) => H - M.bottom - ((v - y0) / (y1 - y0)) * (H - M.top - M.bottom);
  const fmt = (v: number) =>
    v.toLocaleString("es-AR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const pos = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    x.forEach((v, i) => {
      if (Math.abs(px(v) - pos) < Math.abs(px(x[best]) - pos)) best = i;
    });
    setActive(best);
  };

  return (
    <div>
      {series.length > 1 && (
        <ul className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-700">
          {series.map((s) => (
            <li key={s.name} className="flex items-center gap-2">
              <span aria-hidden className="h-0.5 w-5" style={{ backgroundColor: s.color }} />
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <p className="mb-1 text-xs text-slate-600 sm:hidden">Deslizá el gráfico para ver los años más recientes.</p>
      <div className="relative overflow-x-auto">
        <div className="relative min-w-[560px]">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={label}
            className="block w-full"
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setActive(null)}
          >
            {yTicks.map((t) => (
              <g key={t}>
                <line x1={M.left} x2={W - M.right} y1={py(t)} y2={py(t)} stroke="#E2E8F0" />
                <text x={M.left - 8} y={py(t) + 4} textAnchor="end" fontSize={12} fill="#475569">
                  {t.toLocaleString("es-AR")}
                </text>
              </g>
            ))}
            {ticks.map((t) => (
              <text key={t.label} x={px(t.at)} y={H - 8} textAnchor="middle" fontSize={12} fill="#475569">
                {t.label}
              </text>
            ))}
            {milestones.map((m) => (
              <g key={m.label}>
                <line
                  x1={px(m.at)}
                  x2={px(m.at)}
                  y1={M.top - 4}
                  y2={H - M.bottom}
                  stroke="#64748B"
                  strokeDasharray="3 3"
                />
                <text x={px(m.at)} y={M.top - 10} textAnchor="middle" fontSize={12} fontWeight={600} fill="#334155">
                  {m.label}
                </text>
              </g>
            ))}
            {active !== null && (
              <line x1={px(x[active])} x2={px(x[active])} y1={M.top} y2={H - M.bottom} stroke="#0F172A" />
            )}
            {series.map((s) => (
              <g key={s.name}>
                <polyline
                  points={s.values.map((v, i) => `${px(x[i])},${py(v)}`).join(" ")}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
                <circle
                  cx={px(x[active ?? x.length - 1])}
                  cy={py(s.values[active ?? x.length - 1])}
                  r={4.5}
                  fill={s.color}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              </g>
            ))}
          </svg>
          {active !== null && (
            <div
              className="pointer-events-none absolute top-8 z-10 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-md"
              style={{
                left: `${(px(x[active]) / W) * 100}%`,
                transform: active > x.length / 2 ? "translateX(calc(-100% - 10px))" : "translateX(10px)",
              }}
            >
              <p className="font-semibold text-slate-900">{xLabels[active]}</p>
              {series.map((s) => (
                <p key={s.name}>
                  {s.name}: <span className="font-semibold tabular-nums">{fmt(s.values[active])}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
