/**
 * Display helpers. The engine uses snake_case identifiers
 * (e.g. "ai_innovation_mania"); the UI should never show those raw.
 */

const ACRONYMS = new Set(['ai', 'eep', 'sr', 'ic', 'pmi', 'vix', 'capex', 'gpu', 'hbm', 'eps', 'fcf', 'dma', 'rs', 'us', 'eu', 'llm', 'roic']);

/** "ai_innovation_mania" -> "AI innovation mania" */
export function formatLabel(raw: string | null | undefined): string {
  if (!raw) return '—';
  const words = String(raw)
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])(\d)/gi, '$1 $2') // "tier1" -> "tier 1"
    .trim()
    .split(/\s+/);
  return words
    .map((w, i) => {
      const lower = w.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      return i === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
    })
    .join(' ');
}

export function fmtNum(n: number | null | undefined, digits = 2): string {
  return typeof n === 'number' && Number.isFinite(n) ? n.toFixed(digits) : '—';
}

export function fmtPct(n: number | null | undefined, digits = 0): string {
  return typeof n === 'number' && Number.isFinite(n) ? `${(n * 100).toFixed(digits)}%` : '—';
}

/** Event fired after a pipeline re-run so every page can refetch. */
export const PIPELINE_UPDATED_EVENT = 'omega:pipeline-updated';
