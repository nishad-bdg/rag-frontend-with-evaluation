"use client";

import { useState } from "react";

import { format } from "@/lib/evaluation";

type Series = { name: string; values: (number | null)[] };

const WIDTH = 340;
const HEIGHT = 200;
const LEFT = 30;
const TOP = 8;
const PLOT_W = WIDTH - LEFT - 10;
const PLOT_H = HEIGHT - TOP - 34;
// shape as well as colour tells series apart
const MARKERS = ["M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0", "M-3.5-3.5h7v7h-7z", "M0-4.5L4.5 3.5h-9z", "M0-5L5 0L0 5L-5 0z"];

const color = (index: number) => `var(--chart-${index + 1})`;
const y = (value: number) => TOP + (1 - value) * PLOT_H;

export function Legend({ names }: { names: string[] }) {
  return (
    <ul className="flex flex-wrap gap-4 text-sm">
      {names.map((name, index) => (
        <li key={name} className="flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="-6 -6 12 12" aria-hidden>
            <path d={MARKERS[index]} fill={color(index)} />
          </svg>
          {name}
        </li>
      ))}
    </ul>
  );
}

/** Scores from 0 to 1 against k. */
export function LineChart({ title, ks, series }: { title: string; ks: number[]; series: Series[] }) {
  const [active, setActive] = useState<number | null>(null);
  const x = (index: number) => LEFT + ((index + 0.5) * PLOT_W) / ks.length;

  return (
    <figure className="card relative">
      <figcaption className="text-sm font-semibold">{title}</figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label={`${title} by k`} onMouseLeave={() => setActive(null)}>
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={WIDTH - 10} y1={y(tick)} y2={y(tick)} stroke="var(--line)" />
            <text x={LEFT - 6} y={y(tick) + 3} textAnchor="end" fontSize="10" fill="var(--muted)">{tick}</text>
          </g>
        ))}
        {ks.map((k, index) => (
          <text key={k} x={x(index)} y={HEIGHT - 18} textAnchor="middle" fontSize="10" fill="var(--muted)">{k}</text>
        ))}
        <text x={LEFT + PLOT_W / 2} y={HEIGHT - 4} textAnchor="middle" fontSize="10" fill="var(--muted)">k</text>
        {active !== null && <line x1={x(active)} x2={x(active)} y1={TOP} y2={TOP + PLOT_H} stroke="var(--muted)" />}
        {series.map((line, s) => (
          <g key={line.name}>
            <polyline
              fill="none"
              stroke={color(s)}
              strokeWidth="2"
              points={line.values.flatMap((v, i) => (v === null ? [] : [`${x(i)},${y(v)}`])).join(" ")}
            />
            {line.values.map((v, i) =>
              v === null ? null : <path key={i} d={MARKERS[s]} transform={`translate(${x(i)} ${y(v)})`} fill={color(s)} />,
            )}
          </g>
        ))}
        {ks.map((k, index) => (
          <rect
            key={k}
            x={x(index) - PLOT_W / ks.length / 2}
            y={TOP}
            width={PLOT_W / ks.length}
            height={PLOT_H}
            fill="transparent"
            tabIndex={0}
            aria-label={`k ${k}: ${series.map((l) => `${l.name} ${format(l.values[index])}`).join(", ")}`}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
          />
        ))}
      </svg>
      {active !== null && (
        <div className="pointer-events-none absolute right-3 top-10 rounded-md border border-line bg-surface p-2 text-xs shadow-lg">
          <strong>k = {ks[active]}</strong>
          {series.map((line, s) => (
            <div key={line.name} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: color(s) }} />
              {line.name}: {format(line.values[active])}
            </div>
          ))}
        </div>
      )}
      <details className="text-xs">
        <summary className="cursor-pointer text-muted">Table</summary>
        <table className="data-table">
          <thead>
            <tr>
              <th>Chunk size</th>
              {ks.map((k) => <th key={k}>k={k}</th>)}
            </tr>
          </thead>
          <tbody>
            {series.map((line) => (
              <tr key={line.name}>
                <th>{line.name}</th>
                {line.values.map((v, i) => <td key={i}>{format(v)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
