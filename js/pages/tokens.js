// ============================================================
// TOKENS PAGE — MANY tokens + Cosmos token supplies
// ============================================================

import { manyAPI } from '../api/many.js';
import { supplyService } from '../services/supply.js';
import { formatNumber } from '../services/formatting.js';

const TOKEN_COLORS = {
  'MFX': { bg: 'rgba(45,212,191,0.12)', color: 'var(--color-accent)' },
  'PWR': { bg: 'rgba(99,102,241,0.12)', color: '#818cf8' },
  'PWROT': { bg: 'rgba(99,102,241,0.12)', color: '#818cf8' },
  'PWROO': { bg: 'rgba(99,102,241,0.12)', color: '#818cf8' },
  'POA': { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24' },
  'OSMO': { bg: 'rgba(239,68,68,0.12)', color: '#f87171' },
};

const FALLBACK_COLORS = [
  { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24' },
  { bg: 'rgba(239,68,68,0.12)', color: '#f87171' },
  { bg: 'rgba(168,85,247,0.12)', color: '#c084fc' },
  { bg: 'rgba(34,197,94,0.12)', color: '#4ade80' },
  { bg: 'rgba(56,189,248,0.12)', color: '#38bdf8' },
  { bg: 'rgba(244,114,182,0.12)', color: '#f472b6' },
  { bg: 'rgba(251,191,36,0.12)', color: '#fbbf24' },
  { bg: 'rgba(20,184,166,0.12)', color: '#14b8a6' },
];

export async function loadTokensPage(chain) {
  if (chain === 'many') {
    await loadManyTokens();
  } else {
    await loadCosmosTokens();
  }
}

async function loadManyTokens() {
  const container = document.getElementById('many-tokens-grid');
  if (!container) return;

  container.innerHTML = '<div style="text-align:center;padding:var(--space-8)"><span class="skeleton" style="display:inline-block;width:200px;height:1em"></span></div>';

  const tokensData = await manyAPI.getTokens(1, 50);
  const tokens = tokensData.items;

  if (!tokens || tokens.length === 0) {
    container.innerHTML = '<div style="text-align:center;padding:var(--space-8);color:var(--color-text-faint)">No tokens found</div>';
    return;
  }

  // Update count badge
  const badge = document.getElementById('tokens-count-badge');
  if (badge) badge.textContent = `${tokens.length} tokens`;

  let html = '';
  tokens.forEach((token, i) => {
    const sym = token.symbol || token.name?.slice(0, 3) || '?';
    const colors = TOKEN_COLORS[sym] || FALLBACK_COLORS[i % FALLBACK_COLORS.length];
    const displayChar = sym.charAt(0);
    const supply = token.totalSupply ? parseInt(token.totalSupply) / Math.pow(10, token.precision || 0) : 0;

    html += `<div class="token-card">
      <div class="token-icon" style="background:${colors.bg};color:${colors.color}">${sym.length <= 3 ? sym : displayChar}</div>
      <div style="font-weight:600;margin-bottom:var(--space-1)">${token.name || sym}</div>
      <div style="font-size:0.75rem;color:var(--color-text-muted);margin-bottom:var(--space-3)">${sym}</div>
      <div class="flex justify-between" style="font-size:0.8125rem">
        <span style="color:var(--color-text-muted)">Supply</span>
        <span class="mono" style="color:var(--color-text-secondary)">${supply > 0 ? formatNumber(supply, 2) : '—'}</span>
      </div>
      ${token.precision ? `<div class="flex justify-between" style="font-size:0.8125rem;margin-top:var(--space-1)">
        <span style="color:var(--color-text-muted)">Precision</span>
        <span class="mono" style="color:var(--color-text-secondary)">${token.precision}</span>
      </div>` : ''}
    </div>`;
  });

  container.innerHTML = html;
}

async function loadCosmosTokens() {
  const container = document.getElementById('cosmos-tokens-table');
  if (!container) return;

  const supply = await supplyService.getAll();

  const tokens = [
    {
      name: 'Manifest Native Token', symbol: 'MFX', type: 'Native',
      circulating: supply.mfx.circulating, total: supply.mfx.total,
      colors: TOKEN_COLORS['MFX'], badgeClass: 'badge-accent',
    },
    {
      name: 'Manifest Power Token', symbol: 'PWR', type: 'Token Factory',
      circulating: supply.pwr.supply, total: supply.pwr.supply,
      colors: TOKEN_COLORS['PWR'], badgeClass: 'badge-muted',
    },
    {
      name: 'Proof of Authority Token', symbol: 'POA', type: 'Staking',
      circulating: supply.poa.supply, total: supply.poa.supply,
      colors: TOKEN_COLORS['POA'], badgeClass: 'badge-muted',
    },
    {
      name: 'Osmosis (IBC)', symbol: 'OSMO', type: 'IBC',
      circulating: 0, total: 0,
      colors: TOKEN_COLORS['OSMO'], badgeClass: 'badge-muted',
    },
  ];

  let html = `<table class="data-table">
    <thead><tr><th>Token</th><th>Symbol</th><th>Type</th><th>Circulating</th><th>Total Supply</th></tr></thead>
    <tbody>`;

  for (const t of tokens) {
    const c = t.colors;
    html += `<tr>
      <td>
        <div class="flex items-center gap-2">
          <div style="width:24px;height:24px;border-radius:50%;background:${c.bg};display:flex;align-items:center;justify-content:center;font-size:0.5625rem;font-weight:700;color:${c.color}">${t.symbol.slice(0, 3)}</div>
          ${t.name}
        </div>
      </td>
      <td class="mono">${t.symbol}</td>
      <td><span class="badge ${t.badgeClass}">${t.type}</span></td>
      <td class="mono" ${t.symbol === 'MFX' ? 'style="color:var(--color-accent);font-weight:600"' : ''}>${t.circulating !== null ? formatNumber(t.circulating, 2) : '—'}</td>
      <td class="mono" style="color:var(--color-text-muted)">${t.total !== null ? formatNumber(t.total, 2) : '—'}</td>
    </tr>`;
  }

  html += '</tbody></table>';
  container.innerHTML = html;
}
