'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import type { RegimeState } from '../lib/types';
import { Pill } from './Pill';
import { formatLabel, fmtPct, PIPELINE_UPDATED_EVENT } from '../lib/format';

interface TopBarProps {
  menuOpen: boolean;
  onToggleMenu: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

type RunState =
  | { kind: 'idle' }
  | { kind: 'running' }
  | { kind: 'done'; at: string }
  | { kind: 'error'; message: string };

export function TopBar({ menuOpen, onToggleMenu, theme, onToggleTheme }: TopBarProps) {
  const [regime, setRegime] = useState<RegimeState | null>(null);
  const [run, setRun] = useState<RunState>({ kind: 'idle' });

  const loadRegime = useCallback(() => {
    api.regime().then(setRegime).catch(() => setRegime(null));
  }, []);

  useEffect(() => {
    loadRegime();
  }, [loadRegime]);

  const handleRerun = async () => {
    setRun({ kind: 'running' });
    try {
      const result = await api.pipelineRun();
      loadRegime();
      window.dispatchEvent(new Event(PIPELINE_UPDATED_EVENT));
      setRun({ kind: 'done', at: result.lastRunAt || new Date().toISOString() });
    } catch (e) {
      setRun({ kind: 'error', message: e instanceof Error ? e.message : 'Pipeline run failed' });
    }
  };

  const mode = regime?.operatingMode;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="btn-icon menu-button"
          aria-controls="primary-nav"
          aria-expanded={menuOpen}
          onClick={onToggleMenu}
        >
          Menu
        </button>
        <div className="topbar-regime">
          <span className="topbar-regime-kicker">Regime</span>
          <span className="topbar-regime-label">{regime ? formatLabel(regime.label) : '—'}</span>
        </div>
        {mode && <Pill label={formatLabel(mode)} variant={mode} />}
        {regime?.confidence !== undefined && (
          <span className="topbar-meta">Confidence {fmtPct(regime.confidence)}</span>
        )}
      </div>
      <div className="topbar-right">
        <span className="data-notice" title="All data comes from deterministic mock connectors">
          Simulated data
        </span>
        <span
          className={`topbar-status${run.kind === 'error' ? ' is-error' : ''}`}
          role="status"
          aria-live="polite"
        >
          {run.kind === 'running' && 'Running pipeline…'}
          {run.kind === 'done' && `Updated ${new Date(run.at).toLocaleTimeString()}`}
          {run.kind === 'error' && `Run failed: ${run.message}`}
        </span>
        <button
          type="button"
          className="btn-icon theme-toggle"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
        <button
          type="button"
          className="btn-rerun"
          onClick={handleRerun}
          disabled={run.kind === 'running'}
        >
          {run.kind === 'running' ? 'Running…' : 'Re-run pipeline'}
        </button>
      </div>
    </header>
  );
}
