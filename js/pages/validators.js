// ============================================================
// VALIDATORS PAGE — Live from Cosmos API
// ============================================================

import { cosmosAPI } from '../api/cosmos.js';
import { supplyService } from '../services/supply.js';
import { formatNumber } from '../services/formatting.js';

export async function loadValidatorsPage() {
  const [validatorData, supply] = await Promise.all([
    cosmosAPI.getAllValidators(),
    supplyService.getAll(),
  ]);

  const { active, inactive, activeCount, totalCount } = validatorData;

  // Update stats bar
  setVal('val-bonded', supply.poa.bonded !== null && supply.poa.supply !== null
    ? `${formatNumber(supply.poa.bonded, 0)} / ${formatNumber(supply.poa.supply, 0)}`
    : '—');
  setVal('val-bonded-pct', supply.poa.bondedPct ? `${supply.poa.bondedPct.toFixed(2)}%` : '—');
  setVal('val-count-badge', `${activeCount} active / ${totalCount} total`);

  // Update validator share based on active count
  const sharePct = activeCount > 0 ? (100 / activeCount).toFixed(2) : '—';
  setVal('val-share', `${sharePct}%`);

  // Render table
  const tbody = document.getElementById('validators-tbody');
  if (!tbody) return;

  let html = '';
  active.forEach((v, i) => {
    const moniker = v.description?.moniker || `Validator ${i + 1}`;
    const tokens = parseInt(v.tokens || 0) / 1e6;
    const commission = parseFloat(v.commission?.commission_rates?.rate || 0) * 100;
    const jailed = v.jailed;

    html += `<tr>
      <td class="mono">${i + 1}</td>
      <td style="font-weight:500;color:var(--color-text)">${moniker}</td>
      <td class="mono">${formatNumber(tokens, 0)} POA</td>
      <td class="mono">${sharePct}%</td>
      <td class="mono">${commission.toFixed(0)}%</td>
      <td class="mono">1</td>
      <td>
        <div class="uptime-indicator">
          ${Array(10).fill(0).map(() => `<div class="uptime-block"></div>`).join('')}
        </div>
      </td>
      <td><span class="badge ${jailed ? 'badge-error' : 'badge-success'}">${jailed ? 'Jailed' : 'Active'}</span></td>
    </tr>`;
  });

  // Add inactive validators
  inactive.forEach((v, i) => {
    const moniker = v.description?.moniker || `Validator ${activeCount + i + 1}`;
    const tokens = parseInt(v.tokens || 0) / 1e6;
    const commission = parseFloat(v.commission?.commission_rates?.rate || 0) * 100;

    html += `<tr>
      <td class="mono">${activeCount + i + 1}</td>
      <td style="font-weight:500;color:var(--color-text-muted)">${moniker}</td>
      <td class="mono">${formatNumber(tokens, 0)} POA</td>
      <td class="mono">0%</td>
      <td class="mono">${commission.toFixed(0)}%</td>
      <td class="mono">0</td>
      <td>
        <div class="uptime-indicator">
          ${Array(10).fill(0).map(() => `<div class="uptime-block missed"></div>`).join('')}
        </div>
      </td>
      <td><span class="badge badge-warning">Inactive</span></td>
    </tr>`;
  });

  tbody.innerHTML = html;
}

function setVal(id, value) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.remove('skeleton');
    el.textContent = value;
  }
}
