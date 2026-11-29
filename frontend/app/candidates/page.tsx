'use client';
export const dynamic = 'force-dynamic';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useApi } from '../../lib/hooks';
import { api } from '../../lib/api';
import { Loading } from '../../components/Loading';
import { Pill } from '../../components/Pill';
import { Bar } from '../../components/Bar';
import type { Candidate, CandidateTier } from '../../lib/types';
import { formatLabel, fmtNum } from '../../lib/format';

const TIERS: CandidateTier[] = ['tier1', 'tier2', 'tier3', 'tier4', 'rejected'];
const TIER_LABELS: Record<CandidateTier, string> = {
  tier1: 'Tier 1 · Conviction',
  tier2: 'Tier 2 · Emerging',
  tier3: 'Tier 3 · Watchlist',
  tier4: 'Tier 4 · Monitor',
  rejected: 'Rejected (skeptic veto or weak evidence)',
};

type SortCol = 'eep' | 'srScore' | 'regimeFit' | 'conviction';
const SORT_LABELS: Record<SortCol, string> = {
  eep: 'EEP',
  srScore: 'SR score',
  regimeFit: 'Regime fit',
  conviction: 'Conviction',
};

export default function CandidatesPage() {
  const [tierFilter, setTierFilter] = useState('');
  const [themeFilter, setThemeFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [minEEP, setMinEEP] = useState('');
  const [minSR, setMinSR] = useState('');
  const [sortCol, setSortCol] = useState<SortCol>('srScore');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const { data: candidates, loading, error } = useApi(() => api.candidates());

  const themes = useMemo(() => {
    if (!candidates) return [];
    return [...new Set(candidates.map((c) => c.theme).filter(Boolean))] as string[];
  }, [candidates]);

  const filtered = useMemo(() => {
    if (!candidates) return [];
    return candidates.filter((c) => {
      if (tierFilter && c.tier !== tierFilter) return false;
      if (themeFilter && c.theme !== themeFilter) return false;
      if (stageFilter && c.setupStage !== stageFilter) return false;
      if (minEEP && (c.eep || 0) < parseFloat(minEEP)) return false;
      if (minSR && (c.srScore || 0) < parseFloat(minSR)) return false;
      return true;
    });
  }, [candidates, tierFilter, themeFilter, stageFilter, minEEP, minSR]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = (a[sortCol] as number) || 0;
      const bv = (b[sortCol] as number) || 0;
      return sortDir === 'desc' ? bv - av : av - bv;
    });
  }, [filtered, sortCol, sortDir]);

  const groupedByTier = useMemo(() => {
    const map: Partial<Record<CandidateTier, Candidate[]>> = {};
    TIERS.forEach((t) => { map[t] = []; });
    sorted.forEach((c) => {
      const tier = c.tier || 'tier4';
      if (!map[tier]) map[tier] = [];
      map[tier]!.push(c);
    });
    return map;
  }, [sorted]);

  const handleSort = (col: SortCol) => {
    if (sortCol === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortCol(col);
      setSortDir('desc');
    }
  };

  const hasFilters = Boolean(tierFilter || themeFilter || stageFilter || minEEP || minSR);
  const clearFilters = () => {
    setTierFilter('');
    setThemeFilter('');
    setStageFilter('');
    setMinEEP('');
    setMinSR('');
  };

  const sortHeader = (col: SortCol) => {
    const active = sortCol === col;
    return (
      <th
        key={col}
        scope="col"
        className="num"
        aria-sort={active ? (sortDir === 'desc' ? 'descending' : 'ascending') : 'none'}
      >
        <button type="button" className="sort-button" onClick={() => handleSort(col)}>
          {SORT_LABELS[col]}
          <span aria-hidden="true">{active ? (sortDir === 'desc' ? '↓' : '↑') : ''}</span>
        </button>
      </th>
    );
  };

  const scoreCell = (value: number | undefined, color = 'var(--clr-accent)') => (
    <td className="num">
      <div className="score-cell">
        <div className="score-cell-bar">
          <Bar value={value || 0} showValue={false} height={5} color={color} />
        </div>
        <span>{fmtNum(value)}</span>
      </div>
    </td>
  );

  if (loading) return <Loading message="Loading candidates…" />;
  if (error) return <Loading error={error} />;

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Candidates</h1>
        <p className="page-subtitle" style={{ marginBottom: 0 }}>
          Companies scored by the pipeline and grouped by tier. EEP is the expectation-expansion
          estimate; SR is the operational score used for acceptance. Select a ticker for the full
          score breakdown and the skeptic layer&apos;s objections.
        </p>
      </header>

      <form
        className="toolbar"
        role="search"
        aria-label="Filter candidates"
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="field">
          <span className="field-label">Tier</span>
          <select value={tierFilter} onChange={(e) => setTierFilter(e.target.value)}>
            <option value="">All tiers</option>
            {TIERS.map((t) => (
              <option key={t} value={t}>
                {formatLabel(t)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Theme</span>
          <select value={themeFilter} onChange={(e) => setThemeFilter(e.target.value)}>
            <option value="">All themes</option>
            {themes.map((t) => (
              <option key={t} value={t}>
                {formatLabel(t)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Setup stage</span>
          <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
            <option value="">All stages</option>
            {['early', 'emerging', 'confirmed', 'extended', 'late'].map((s) => (
              <option key={s} value={s}>
                {formatLabel(s)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Min. EEP</span>
          <input
            type="number"
            min="0"
            max="1"
            step="0.05"
            value={minEEP}
            onChange={(e) => setMinEEP(e.target.value)}
            placeholder="0.00"
          />
        </label>
        <label className="field">
          <span className="field-label">Min. SR</span>
          <input
            type="number"
            min="0"
            max="1"
            step="0.05"
            value={minSR}
            onChange={(e) => setMinSR(e.target.value)}
            placeholder="0.00"
          />
        </label>
        <div className="toolbar-meta" role="status" aria-live="polite">
          Showing {sorted.length} of {(candidates || []).length}
          {hasFilters && (
            <>
              {' · '}
              <button type="button" className="btn-link" onClick={clearFilters}>
                Clear filters
              </button>
            </>
          )}
        </div>
      </form>

      {TIERS.map((tier) => {
        const rows = groupedByTier[tier] || [];
        if (rows.length === 0) return null;

        return (
          <section key={tier} className="tier-group" aria-labelledby={`tier-${tier}`}>
            <h2 id={`tier-${tier}`} className="tier-group-title">
              {TIER_LABELS[tier]} <span className="tier-count">{rows.length}</span>
            </h2>
            <div className="table-scroll">
              <table className="data-table sticky-first">
                <thead>
                  <tr>
                    <th scope="col">Ticker</th>
                    <th scope="col">Company</th>
                    <th scope="col">Theme</th>
                    {sortHeader('eep')}
                    {sortHeader('srScore')}
                    {sortHeader('regimeFit')}
                    <th scope="col">Stage</th>
                    {sortHeader('conviction')}
                    <th scope="col">Portfolio role</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c, i) => (
                    <tr key={c.ticker || i}>
                      <td>
                        <Link href={`/candidates/${c.ticker}`} className="ticker-link">
                          {c.ticker}
                        </Link>
                      </td>
                      <td className="nowrap">{c.company}</td>
                      <td className="nowrap secondary">{formatLabel(c.theme)}</td>
                      {scoreCell(c.eep)}
                      {scoreCell(c.srScore)}
                      {scoreCell(c.regimeFit, 'var(--clr-teal)')}
                      <td>{c.setupStage && <Pill label={c.setupStage} variant="default" />}</td>
                      <td className="num">{fmtNum(c.conviction)}</td>
                      <td className="nowrap secondary">{formatLabel(c.portfolioRole)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      {sorted.length === 0 && (
        <div className="table-empty">
          No candidates match these filters.{' '}
          <button type="button" className="btn-link" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
