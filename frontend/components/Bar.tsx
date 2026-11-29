'use client';
import React from 'react';
import { formatLabel } from '../lib/format';

interface BarProps {
  value: number; // 0..1 or -1..1
  max?: number;   // default 1
  label?: string;
  color?: string;
  showValue?: boolean;
  diverging?: boolean; // if true, treat 0 as center (-1..1)
  height?: number;
  emphasis?: boolean; // highlight the leading row
  rawLabel?: boolean; // show label as-is (no formatting)
}

export function Bar({
  value,
  max = 1,
  label,
  color,
  showValue = true,
  diverging = false,
  height = 8,
  emphasis = false,
  rawLabel = false,
}: BarProps) {
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

  let leftPct: number;
  let widthPct: number;
  let barColor: string;

  if (diverging) {
    const norm = clamp(value / max, -1, 1);
    widthPct = Math.abs(norm) * 50;
    leftPct = norm >= 0 ? 50 : 50 - widthPct;
    barColor = color || (norm >= 0 ? 'var(--clr-bullish)' : 'var(--clr-bearish)');
  } else {
    const norm = clamp(value / max, 0, 1);
    widthPct = norm * 100;
    leftPct = 0;
    barColor = color || (emphasis ? 'var(--clr-accent)' : 'var(--bar-neutral)');
  }

  return (
    <div className={`bar-wrapper${emphasis ? ' is-emphasis' : ''}`}>
      {label && (
        <span className="bar-label" title={label}>
          {rawLabel ? label : formatLabel(label)}
        </span>
      )}
      <div className="bar-track" style={{ height }} aria-hidden="true">
        {diverging && <div className="bar-center-line" />}
        <div
          className="bar-fill"
          style={{
            left: `${leftPct}%`,
            width: `${widthPct}%`,
            background: barColor,
            height: '100%',
          }}
        />
      </div>
      {showValue && (
        <span className="bar-value">
          {typeof value === 'number' ? value.toFixed(2) : value}
        </span>
      )}
    </div>
  );
}
