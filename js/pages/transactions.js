// ============================================================
// TRANSACTIONS PAGE
// ============================================================

import { manyAPI } from '../api/many.js';
import { cosmosAPI } from '../api/cosmos.js';
import { renderTable, renderSkeletonTable } from '../components/table.js';
import { formatNumber, timeAgo, truncateHash, truncateAddress } from '../services/formatting.js';

let manyPage = 1;
let cosmosPage = 1;
const perPage = 8;

const manyColumns = [
  { key: 'hash', label: 'Tx Hash', width: '180px' },
  { key: 'method', label: 'Method', width: '100px' },
  { key: 'block', label: 'Block', width: '90px' },
  { key: 'sender', label: 'Sender', width: '120px' },
  { key: 'time', label: 'Time', width: '80px' },
];

const cosmosColumns = [
  { key: 'hash', label: 'Tx Hash', width: '140px' },
  { key: 'type', label: 'Type', width: '120px' },
  { key: 'block', label: 'Block', width: '80px' },
  { key: 'from', label: 'From', width: '120px' },
  { key: 'fee', label: 'Fee', width: '80px' },
  { key: 'status', label: 'Status', width: '60px' },
  { key: 'time', label: 'Time', width: '80px' },
];

export async function loadTransactionsPage(chain) {
  if (chain === 'many') {
    await loadManyTransactions();
  } else {
    await loadCosmosTransactions();
  }
}

async function loadManyTransactions(page = 1) {
  manyPage = page;
  const container = document.querySelector('#chain-many-transactions .card');
  if (!container) return;

  renderSkeletonTable(container, manyColumns, perPage);

  const [txsData, neighborhood] = await Promise.all([
    manyAPI.getTransactions(page, perPage),
    manyAPI.getNeighborhood(),
  ]);

  const total = neighborhood ? neighborhood.totalTransactions : 0;

  const badge = document.getElementById('txs-total-badge');
  if (badge) badge.textContent = `${formatNumber(total, 0)} total`;

  renderTable(container, {
    columns: manyColumns,
    rows: txsData.items,
    total: total,
    page: manyPage,
    perPage: perPage,
    onPageChange: (p) => loadManyTransactions(p),
    renderRow: (tx) => `<tr>
      <td><a class="hash-link" href="#/details/tx/${tx.hash}">${truncateHash(tx.hash, 14, 4)}</a><button class="copy-btn" data-copy="${tx.hash}"><i data-lucide="copy" style="width:12px;height:12px"></i></button></td>
      <td><span class="badge badge-accent">${tx.method}</span></td>
      <td class="mono"><a class="hash-link" href="#/details/block/${tx.blockHeight}">${formatNumber(tx.blockHeight, 0)}</a></td>
      <td><a class="hash-link" href="#/details/address/${tx.sender}">${truncateAddress(tx.sender, 7, 4)}</a></td>
      <td class="mono" style="color:var(--color-text-muted)">${timeAgo(tx.time)}</td>
    </tr>`,
  });
}

async function loadCosmosTransactions(page = 1) {
  cosmosPage = page;
  const container = document.querySelector('#chain-cosmos-transactions .card');
  if (!container) return;

  renderSkeletonTable(container, cosmosColumns, perPage);

  // For Cosmos, fetch txs from recent blocks
  const latestBlock = await cosmosAPI.getLatestBlock();
  if (!latestBlock) {
    container.innerHTML = '<div style="padding:var(--space-8);text-align:center;color:var(--color-text-faint)">Unable to fetch transactions</div>';
    return;
  }

  let allTxs = [];
  let height = latestBlock.height - ((page - 1) * 50);
  let attempts = 0;

  while (allTxs.length < perPage && attempts < 30 && height > 0) {
    const txs = await cosmosAPI.getTxsByHeight(height, 100);
    allTxs.push(...txs);
    height--;
    attempts++;
  }

  const txs = allTxs.slice(0, perPage);

  renderTable(container, {
    columns: cosmosColumns,
    rows: txs,
    total: 1401, // Approximate from mockup
    page: cosmosPage,
    perPage: perPage,
    onPageChange: (p) => loadCosmosTransactions(p),
    renderRow: (tx) => `<tr>
      <td><a class="hash-link" href="#/details/tx/${tx.hash}">${truncateHash(tx.hash, 6, 4)}</a><button class="copy-btn" data-copy="${tx.hash}"><i data-lucide="copy" style="width:12px;height:12px"></i></button></td>
      <td><span class="badge badge-accent">${tx.type}</span></td>
      <td class="mono">${formatNumber(tx.height, 0)}</td>
      <td><a class="hash-link" href="#/details/address/${tx.from}">${truncateAddress(tx.from, 12, 3)}</a></td>
      <td class="mono">${tx.fee > 0 ? tx.fee.toFixed(3) + ' MFX' : '0 MFX'}</td>
      <td><span class="badge ${tx.status === 'Success' ? 'badge-success' : 'badge-error'}">${tx.status}</span></td>
      <td class="mono" style="color:var(--color-text-muted)">${timeAgo(tx.time)}</td>
    </tr>`,
  });
}
