// ============================================================
// DASHBOARD PAGE — Both MANY and Cosmos chains
// ============================================================

import { manyAPI } from '../api/many.js';
import { cosmosAPI } from '../api/cosmos.js';
import { metricsAPI } from '../api/metrics.js';
import { supplyService } from '../services/supply.js';
import { BURN_DATA } from '../services/burns.js';
import { formatNumber, formatMemory, timeAgo, truncateHash, truncateAddress } from '../services/formatting.js';

// ── MANY Dashboard ────────────────────────────────────────────
export async function loadManyDashboard() {
  // Fetch everything in parallel
  const [neighborhood, metrics, blocksData, txsData] = await Promise.all([
    manyAPI.getNeighborhood(),
    metricsAPI.getDashboardMetrics(),
    manyAPI.getBlocks(1, 8),
    manyAPI.getTransactions(1, 8),
  ]);

  // Also fetch neighborhood list for count
  let neighborhoods = await manyAPI.getNeighborhoods();
  if (!Array.isArray(neighborhoods)) neighborhoods = neighborhoods?.items || [];
  const activeCount = neighborhoods.length > 0 ? neighborhoods.filter(n => n.enabled).length : 1;
  const totalNeighborhoods = neighborhoods.length > 0 ? neighborhoods.length : 5;

  // ── KPI Row 1 ──
  setVal('many-block-height', neighborhood ? formatNumber(neighborhood.blockHeight, 0) : '—');
  setVal('many-total-txs', metrics.totalTransactions ? formatNumber(parseInt(metrics.totalTransactions), 0) : (neighborhood ? formatNumber(neighborhood.totalTransactions, 0) : '—'));
  setVal('many-total-tokens', metrics.totalTokens || '—');
  setVal('many-power-rate', metrics.powerConversion ? `${parseFloat(metrics.powerConversion).toFixed(2)} : 1` : '3.79 : 1');

  // ── KPI Row 2 ──
  setVal('many-network-blocks', metrics.totalBlocks ? formatNumber(parseInt(metrics.totalBlocks), 0) : '—');
  setVal('many-total-addresses', metrics.totalAddresses ? formatNumber(parseInt(metrics.totalAddresses), 0) : '—');
  setVal('many-neighborhoods', `${activeCount} <span style="font-size:0.875rem;color:var(--color-text-muted);font-weight:400">/ ${totalNeighborhoods} total</span>`, true);
  setVal('many-neighborhoods-sub', `${activeCount} active (ID 6), ${totalNeighborhoods - activeCount} inactive`);
  
  // MFX Supply on MANY chain
  const tokensData = await manyAPI.getTokens(1, 50);
  const mfxToken = tokensData.items.find(t => t.symbol === 'MFX');
  if (mfxToken) {
    const supply = parseInt(mfxToken.totalSupply) / Math.pow(10, mfxToken.precision || 9);
    setVal('many-mfx-supply', formatNumber(supply, 2));
  }

  // ── Infrastructure ──
  setVal('infra-nodes', metrics.nodeCount ? formatNumber(parseInt(metrics.nodeCount), 0) : '—');
  setVal('infra-cpu', metrics.cpuCores ? formatNumber(parseInt(metrics.cpuCores), 0) : '—');
  setVal('infra-gpus', metrics.totalGPUs || '—');
  setVal('infra-memory', metrics.totalMemory ? formatMemory(parseFloat(metrics.totalMemory)) : '—');
  setVal('infra-memory-used', metrics.usedMemory ? `${formatMemory(parseFloat(metrics.usedMemory))} used` : '');
  
  setVal('infra-webservers', metrics.webServers || '—');
  setVal('infra-sites', metrics.sitesCount || '—');
  setVal('infra-nginx', metrics.nginxRPS ? parseFloat(metrics.nginxRPS).toFixed(2) : '—');
  // Bandwidth is in bytes/s → convert to MB/s
  const bwSent = metrics.bandwidthSent ? parseFloat(metrics.bandwidthSent) / (1024 * 1024) : 0;
  const bwRecv = metrics.bandwidthRecv ? parseFloat(metrics.bandwidthRecv) / (1024 * 1024) : 0;
  setVal('infra-bw-sent', metrics.bandwidthSent ? `${bwSent.toFixed(1)} <span style="font-size:0.75rem;color:var(--color-text-muted);font-weight:400">MB/s ↑</span>` : '—', true);
  setVal('infra-bw-recv', metrics.bandwidthRecv ? `${bwRecv.toFixed(1)} MB/s ↓` : '');

  // Object storage is in bytes → convert to TB
  const objStorageBytes = metrics.objectStorage ? parseFloat(metrics.objectStorage) : 0;
  const objStorageTB = objStorageBytes / (1024 * 1024 * 1024 * 1024);
  setVal('infra-storage', metrics.objectStorage ? `${objStorageTB.toFixed(1)} TB` : '—');
  setVal('infra-objects', metrics.totalObjects ? `${formatNumber(parseInt(metrics.totalObjects), 0)} objects` : '');
  setVal('infra-buckets', metrics.buckets || '—');
  setVal('infra-disk', metrics.totalDisk ? formatMemory(parseFloat(metrics.totalDisk)) : '—');
  setVal('infra-disk-used', metrics.usedDisk ? `${formatMemory(parseFloat(metrics.usedDisk))} used` : '');
  setVal('infra-kube', metrics.kubeNodes ? `${metrics.kubeNodes} <span style="font-size:0.75rem;color:var(--color-text-muted);font-weight:400">nodes</span>` : '—', true);
  setVal('infra-kube-cpus', metrics.kubeCPUs ? `${formatNumber(parseInt(metrics.kubeCPUs), 0)} CPUs` : '');

  // ── Latest Transactions (MANY) ──
  renderManyTxTable('many-latest-txs', txsData.items);

  // ── Latest Blocks (MANY) ──
  renderManyBlockTable('many-latest-blocks', blocksData.items);

  removeSkeleton('chain-many-dashboard');
}

// ── Cosmos Dashboard ──────────────────────────────────────────
export async function loadCosmosDashboard() {
  const [latestBlock, supply, validators, burnData] = await Promise.all([
    cosmosAPI.getLatestBlock(),
    supplyService.getAll(),
    cosmosAPI.getAllValidators(),
    BURN_DATA.refreshCurrentSupply(),
  ]);

  // ── KPI Row 1 ──
  setVal('cosmos-block-height', latestBlock ? formatNumber(latestBlock.height, 0) : '—');
  setVal('cosmos-block-sub', '~6.2s block time');
  // We don't have a total tx count from Cosmos REST without indexing. 
  // Leave the mockup's approximate value or use a placeholder.
  setVal('cosmos-total-txs', '—');
  setVal('cosmos-total-txs-sub', 'Requires indexing');
  setVal('cosmos-active-validators', `${validators.activeCount} / ${validators.totalCount}`);
  setVal('cosmos-validator-pct', `${((validators.activeCount / validators.totalCount) * 100).toFixed(1)}% participation`);

  // ── KPI Row 2: Supply ──
  if (supply.mfx.circulating !== null) {
    setVal('cosmos-circulating', formatNumber(supply.mfx.circulating, 2));
  }
  if (supply.mfx.total !== null) {
    setVal('cosmos-total-supply', formatNumber(supply.mfx.total, 2));
  }
  if (supply.pwr.supply !== null) {
    setVal('cosmos-pwr-supply', formatNumber(supply.pwr.supply, 2));
  }
  if (supply.poa.bonded !== null && supply.poa.supply !== null) {
    setVal('cosmos-poa-bonded', `${formatNumber(supply.poa.bonded, 0)} / ${formatNumber(supply.poa.supply, 0)}`);
    setVal('cosmos-poa-pct', `${supply.poa.bondedPct?.toFixed(2)}% bonded`);
  }
  setVal('cosmos-inflation', `${supply.inflation?.toFixed(0) || 0}%`);

  // ── Burn & Usage Section ──
  setVal('burn-mfx-total', formatNumber(burnData.totalMfxBurned, 2));
  setVal('burn-mfx-pct', `${burnData.mfxBurnedPctOfSupply.toFixed(2)}% of total supply`);
  setVal('burn-pwr-minted', formatNumber(burnData.totalPwrMinted, 2));
  setVal('burn-mint-count', `${burnData.mintTxCount} mint transactions`);
  setVal('burn-rate', `${burnData.mfxPerPwr.toFixed(2)} <span style="font-size:0.75rem;color:var(--color-text-muted)">MFX/PWR</span>`, true);
  setVal('burn-pwr-burned', formatNumber(burnData.totalPwrBurned, 2));
  setVal('burn-pwr-burn-count', `${burnData.burnTxCount} burn transactions`);
  setVal('burn-pwr-remaining', formatNumber(burnData.currentPwrSupply, 2));
  setVal('burn-pwr-consumed-pct', `${burnData.pwrConsumedPct.toFixed(1)}% of total minted consumed`);
  setVal('burn-total-txs', formatNumber(burnData.totalBurnMintTxs, 0));
  setVal('burn-total-txs-sub', `${burnData.mintTxCount} mints + ${burnData.burnTxCount} burns`);

  // ── Latest Blocks (Cosmos) ──
  const recentBlocks = await cosmosAPI.getRecentBlocks(8);
  renderCosmosBlockTable('cosmos-latest-blocks', recentBlocks, validators.active);

  // ── Latest Transactions (Cosmos) ──
  // Attempt to gather txs from recent blocks
  let recentTxs = [];
  for (const block of recentBlocks) {
    if (block.txCount > 0 && recentTxs.length < 8) {
      const txs = await cosmosAPI.getTxsByHeight(block.height, 10);
      recentTxs.push(...txs);
    }
    if (recentTxs.length >= 8) break;
  }
  renderCosmosTxTable('cosmos-latest-txs', recentTxs.slice(0, 8));

  removeSkeleton('chain-cosmos-dashboard');
}

// ── Rendering Helpers ─────────────────────────────────────────

function renderManyTxTable(containerId, txs) {
  const container = document.getElementById(containerId);
  if (!container) return;
  let html = `<table class="data-table"><thead><tr><th>Hash</th><th>Method</th><th>Block</th><th>Sender</th><th>Time</th></tr></thead><tbody>`;
  if (!txs || txs.length === 0) {
    html += `<tr><td colspan="5" style="text-align:center;padding:var(--space-6);color:var(--color-text-faint)">No transactions found</td></tr>`;
  } else {
    for (const tx of txs) {
      html += `<tr>
        <td><a class="hash-link" href="#/details/tx/${tx.hash}">${truncateHash(tx.hash, 8, 4)}</a></td>
        <td><span class="badge badge-accent">${tx.method}</span></td>
        <td class="mono">${tx.blockHeight ? formatNumber(tx.blockHeight, 0) : '—'}</td>
        <td class="mono" style="color:var(--color-text-muted)">${truncateAddress(tx.sender, 7, 4)}</td>
        <td class="mono" style="color:var(--color-text-muted)">${timeAgo(tx.time)}</td>
      </tr>`;
    }
  }
  html += `</tbody></table>`;
  container.innerHTML = html;
}

function renderManyBlockTable(containerId, blocks) {
  const container = document.getElementById(containerId);
  if (!container) return;
  let html = `<table class="data-table"><thead><tr><th>Height</th><th>Block Hash</th><th>Tx Count</th><th>Time</th></tr></thead><tbody>`;
  if (!blocks || blocks.length === 0) {
    html += `<tr><td colspan="4" style="text-align:center;padding:var(--space-6);color:var(--color-text-faint)">No blocks found</td></tr>`;
  } else {
    for (const b of blocks) {
      html += `<tr>
        <td><a class="hash-link" href="#/details/block/${b.height}">${formatNumber(b.height, 0)}</a></td>
        <td class="mono" style="color:var(--color-text-muted)">${truncateHash(b.hash, 6, 4)}</td>
        <td class="mono">${b.txCount}</td>
        <td class="mono" style="color:var(--color-text-muted)">${timeAgo(b.time)}</td>
      </tr>`;
    }
  }
  html += `</tbody></table>`;
  container.innerHTML = html;
}

function renderCosmosTxTable(containerId, txs) {
  const container = document.getElementById(containerId);
  if (!container) return;
  let html = `<table class="data-table"><thead><tr><th>Hash</th><th>Type</th><th>Height</th><th>Fee</th><th>Time</th></tr></thead><tbody>`;
  if (!txs || txs.length === 0) {
    html += `<tr><td colspan="5" style="text-align:center;padding:var(--space-6);color:var(--color-text-faint)">No recent transactions</td></tr>`;
  } else {
    for (const tx of txs) {
      html += `<tr>
        <td><a class="hash-link" href="#/details/tx/${tx.hash}">${truncateHash(tx.hash, 6, 4)}</a></td>
        <td><span class="badge badge-accent">${tx.type}</span></td>
        <td class="mono">${formatNumber(tx.height, 0)}</td>
        <td class="mono">${tx.fee > 0 ? tx.fee.toFixed(3) + ' MFX' : '0 MFX'}</td>
        <td class="mono" style="color:var(--color-text-muted)">${timeAgo(tx.time)}</td>
      </tr>`;
    }
  }
  html += `</tbody></table>`;
  container.innerHTML = html;
}

function renderCosmosBlockTable(containerId, blocks, validators) {
  const container = document.getElementById(containerId);
  if (!container) return;
  // Build proposer map if validators available
  const proposerMap = {};
  if (validators) {
    validators.forEach(v => {
      // Map consensus address to moniker
      if (v.consensus_pubkey) {
        proposerMap[v.operator_address] = v.description?.moniker || v.operator_address;
      }
    });
  }

  let html = `<table class="data-table"><thead><tr><th>Height</th><th>Hash</th><th>Proposer</th><th>Txs</th><th>Time</th></tr></thead><tbody>`;
  if (!blocks || blocks.length === 0) {
    html += `<tr><td colspan="5" style="text-align:center;padding:var(--space-6);color:var(--color-text-faint)">No blocks found</td></tr>`;
  } else {
    for (const b of blocks) {
      const proposer = truncateHash(b.proposer || '', 6, 4);
      html += `<tr>
        <td><a class="hash-link" href="#/details/block/${b.height}">${formatNumber(b.height, 0)}</a></td>
        <td class="mono" style="color:var(--color-text-muted)">${truncateHash(b.hash, 4, 4)}</td>
        <td style="color:var(--color-text-secondary)">${proposer}</td>
        <td class="mono">${b.txCount}</td>
        <td class="mono" style="color:var(--color-text-muted)">${timeAgo(b.time)}</td>
      </tr>`;
    }
  }
  html += `</tbody></table>`;
  container.innerHTML = html;
}

// ── DOM Helpers ───────────────────────────────────────────────

function setVal(id, value, isHTML = false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('skeleton');
  if (isHTML) {
    el.innerHTML = value;
  } else {
    el.textContent = value;
  }
}

function removeSkeleton(containerId) {
  const container = document.getElementById(containerId);
  if (container) {
    container.querySelectorAll('.skeleton').forEach(el => {
      el.classList.remove('skeleton');
    });
  }
}
