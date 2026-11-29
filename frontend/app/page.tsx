'use client';
export const dynamic = 'force-dynamic';

import React from 'react';
import { useApi } from '../lib/hooks';
import { api } from '../lib/api';
import { Loading } from '../components/Loading';
import { Pill } from '../components/Pill';
import { Bar } from '../components/Bar';
import { formatLabel, fmtNum, fmtPct } from '../lib/format';
import type { OperatingMode } from '../lib/types';

const MODE_DESCRIPTIONS: Record<OperatingMode, string> = {
  offensive: 'Lowest thresholds; the most candidates are accepted.',
  selective: 'Moderate thresholds; only stronger setups are accepted.',
  defensive: 'High thresholds; few candidates are accepted.',
  watchlist_only: 'Acceptance threshold 0.99; effectively nothing new is accepted.',
};

export default function RegimePage() {
  const { data: regime, loading, error } = useApi(() => api.regime());

  if (loading || !regime) return <Loading error={error} />;

  const policy = regime.policy;
  const scores = Object.entries(regime.scores || {}).sort(([, a], [, b]) => b - a);
  const weights = Object.entries(policy?.signalWeights || {}).sort(([, a], [, b]) => b - a);
  const mode = regime.operatingMode;
  const favored = policy?.favoredSignals || [];
  const penalized = policy?.penalizedSignals || [];

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Market regime</h1>
        <p className="page-subtitle" style={{ marginBottom: 0 }}>
          The regime classification sets the thresholds and signal weights that every downstream
          engine uses. Values below come from the latest simulated pipeline run.
        </p>
      </header>

      <section className="regime-summary" aria-labelledby="regime-name">
        <div>
          <div className="regime-kicker">Current classification</div>
          <div className="regime-header">
            <h2 id="regime-name" className="regime-title">
              {formatLabel(regime.label)}
            </h2>
            {mode && <Pill label={mode} variant={mode} />}
          </div>
          {regime.explanation && <p className="regime-explanation">{regime.explanation}</p>}
        </div>

        <dl className="regime-keyfigures">
          <div>
            <dt className="keyfigure-label">Classifier confidence</dt>
            <dd className="keyfigure-value">{fmtPct(regime.confidence, 1)}</dd>
          </div>
          <div>
            <dt className="keyfigure-label">Portfolio aggressiveness</dt>
            <dd className="keyfigure-value">{fmtPct(policy?.portfolioAggressiveness)}</dd>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <dt className="keyfigure-label">Operating mode</dt>
            <dd className="keyfigure-value is-small">
              {mode ? formatLabel(mode) : '—'}
              {mode && (
                <span className="threshold-help" style={{ display: 'block', fontSize: 12.5, fontWeight: 400, color: 'var(--text-secondary)' }}>
                  {MODE_DESCRIPTIONS[mode]}
                </span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel" aria-labelledby="thresholds-title">
        <h2 id="thresholds-title" className="panel-title">Policy thresholds</h2>
        <p className="panel-note">Set by the operating mode and adjusted for the regime. Higher values are stricter.</p>
        <dl className="threshold-list">
          <div className="threshold-item">
            <dt>Acceptance</dt>
            <dd>
              {fmtNum(policy?.acceptanceThreshold, 3)}
              <div className="threshold-help">Minimum SR score to enter a tier</div>
            </dd>
          </div>
          <div className="threshold-item">
            <dt>Alert</dt>
            <dd>
              {fmtNum(policy?.alertThreshold, 3)}
              <div className="threshold-help">Minimum SR score for a tier-1 alert</div>
            </dd>
          </div>
          <div className="threshold-item">
            <dt>Conviction</dt>
            <dd>
              {fmtNum(policy?.convictionThreshold, 3)}
              <div className="threshold-help">Minimum conviction to act on a candidate</div>
            </dd>
          </div>
        </dl>
      </section>

      {scores.length > 0 && (
        <section className="panel" aria-labelledby="scores-title">
          <h2 id="scores-title" className="panel-title">Regime probabilities</h2>
          <p className="panel-note">
            Score for each candidate regime; the highest determines the classification.
          </p>
          <div className="score-row">
            {scores.map(([label, score], i) => (
              <Bar key={label} label={label} value={score} max={1} emphasis={i === 0} showValue />
            ))}
          </div>
        </section>
      )}

      <div className="two-col">
        <section className="panel" aria-labelledby="favored-title">
          <h2 id="favored-title" className="panel-title">Favoured signals</h2>
          <div className="signal-list">
            {favored.length === 0 ? (
              <span className="empty-inline">None in this regime.</span>
            ) : (
              favored.map((s) => (
                <span key={s} className="signal-chip is-favored">
                  {formatLabel(s)}
                </span>
              ))
            )}
          </div>
        </section>

        <section className="panel" aria-labelledby="penalized-title">
          <h2 id="penalized-title" className="panel-title">Penalised signals</h2>
          <div className="signal-list">
            {penalized.length === 0 ? (
              <span className="empty-inline">None in this regime.</span>
            ) : (
              penalized.map((s) => (
                <span key={s} className="signal-chip is-penalized">
                  {formatLabel(s)}
                </span>
              ))
            )}
          </div>
        </section>
      </div>

      {weights.length > 0 && (
        <section className="panel" aria-labelledby="weights-title">
          <h2 id="weights-title" className="panel-title">Signal weights</h2>
          <p className="panel-note">How much each signal family contributes to scores in this regime.</p>
          <div className="score-row">
            {weights.map(([label, weight]) => (
              <Bar key={label} label={label} value={weight} max={1} showValue />
            ))}
          </div>
        </section>
      )}

      {regime.id && (
        <p className="empty-inline" style={{ marginTop: 'var(--sp-4)' }}>
          Regime record <span className="mono">{regime.id}</span>
        </p>
      )}
    </div>
  );
}
