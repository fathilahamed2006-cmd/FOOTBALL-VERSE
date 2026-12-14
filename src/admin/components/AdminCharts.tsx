import { useState } from 'react';
import { formatINR } from '../../utils/pricing';
import type { CategorySalesPoint, RevenuePoint } from '../types/admin';

export function RevenueAreaChart({
  seriesMap,
}: {
  seriesMap: Record<'7D' | '30D' | '12M', RevenuePoint[]>;
}) {
  const [range, setRange] = useState<'7D' | '30D' | '12M'>('7D');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const data = seriesMap[range];
  const width = 640;
  const height = 220;
  const padX = 40;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const maxRev = Math.max(...data.map((d) => d.revenue), 1);
  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW;

  const coords = data.map((d, i) => ({
    x: padX + i * stepX,
    y: padTop + innerH - (d.revenue / maxRev) * innerH,
    point: d,
  }));

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${padTop + innerH} L ${coords[0].x.toFixed(1)} ${padTop + innerH} Z`
      : '';

  const active = hoverIdx !== null && coords[hoverIdx] ? coords[hoverIdx] : coords[coords.length - 1];

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-slate-900">Revenue Analytics (Sample)</h2>
          <p className="text-[12px] text-slate-500">
            {active
              ? `${active.point.label}: ${formatINR(active.point.revenue)} · ${active.point.orders} sample orders`
              : 'Sample revenue curve'}
          </p>
        </div>
        <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-md border border-slate-200">
          {(['7D', '30D', '12M'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRange(r);
                setHoverIdx(null);
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                range === r ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible" role="img" aria-label="Sample revenue analytics chart">
          <defs>
            <linearGradient id="fvAdminRevFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padTop + innerH * t;
            const val = Math.round(maxRev * (1 - t));
            return (
              <g key={t}>
                <line
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padX - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px]"
                >
                  {val >= 1000 ? `${Math.round(val / 1000)}k` : val}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#fvAdminRevFill)" />}
          {linePath && (
            <path d={linePath} fill="none" stroke="#2563EB" strokeWidth="2.25" strokeLinecap="round" />
          )}

          {coords.map((c, idx) => {
            const isHovered = hoverIdx === idx || (hoverIdx === null && idx === coords.length - 1);
            return (
              <g
                key={c.point.label}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={c.x - stepX / 2}
                  y={padTop}
                  width={Math.max(stepX, 24)}
                  height={innerH + padBottom}
                  fill="transparent"
                />
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isHovered ? 4.5 : 3}
                  fill={isHovered ? '#2563EB' : '#FFFFFF'}
                  stroke="#2563EB"
                  strokeWidth="2"
                />
                <text
                  x={c.x}
                  y={height - 8}
                  textAnchor="middle"
                  className={`text-[10px] ${isHovered ? 'fill-slate-900 font-semibold' : 'fill-slate-500'}`}
                >
                  {c.point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function SalesBarChart({ data }: { data: CategorySalesPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const maxUnits = Math.max(...data.map((d) => d.units), 1);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col gap-4">
      <div>
        <h2 className="text-[15px] font-semibold text-slate-900">Sales Performance (Sample)</h2>
        <p className="text-[12px] text-slate-500">
          {hoverIdx !== null && data[hoverIdx]
            ? `${data[hoverIdx].category}: ${data[hoverIdx].units} units · ${formatINR(data[hoverIdx].revenue)}`
            : 'Units & revenue breakdown by jersey category'}
        </p>
      </div>

      <div className="flex flex-col gap-3.5 pt-1">
        {data.map((item, idx) => {
          const pct = Math.max(8, Math.round((item.units / maxUnits) * 100));
          const active = hoverIdx === idx;
          return (
            <div
              key={item.category}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-slate-800">{item.category}</span>
                <span className="text-slate-500 tabular-nums">
                  {item.units} units · <strong className="text-slate-900">{formatINR(item.revenue)}</strong>
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className={`h-full rounded-full transition-colors ${
                    active ? 'bg-blue-700' : 'bg-blue-600/85'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
