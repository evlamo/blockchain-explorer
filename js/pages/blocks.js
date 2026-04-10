// ============================================================
// BLOCKS PAGE
// ============================================================

import { manyAPI } from '../api/many.js';
import { cosmosAPI } from '../api/cosmos.js';
import { renderTable, renderSkeletonTable } from '../components/table.js';
import { formatNumber, timeAgo, truncateHash } from '../services/formatting.js';

let manyPage = 1;
let cosmosPage = 1;
const perPage = 8;

const manyColumns = [
  { key: 'height', label: 'Height', width: '90px' },
  { key: 'hash', label: 'Block Hash', width: '180px' },
  { key: 'appHash', label: 'App Hash', width: '120px' },
  { key: 'txCount', label: 'Tx Count', width: '60px' },
  { key: 'time', label: 'Time', width: '80px' },
];

const cosmosColumns = [
  { key: 'height', label: 'Height', width: '90px' },
  { key: 'hash', label: 'Block Hash', width: '180px' },
  { key: 'proposer', label: 'Proposer', width: '140px' },
  { key: 'txCount', label: 'Txs', width: '40px' },
  { key: 'gasUsed', label: 'Gas Used', width: '80px' },
  { key: 'time', label: 'Time', width: '80px' },
];

export async function loadBlocksPage(chain) {
  if (chain === 'many') {
    await loadManyBlocks();
  } else {
    await loadCosmosBlocks();
  }
}

async function loadManyBlocks(page = 1) {
  manyPage = page;
  const container = document.querySelector('#chain-many-blocks .card');
  if (!container) return;

  renderSkeletonTable(container, manyColumns, perPage);

  const [blocksData, neighborhood] = await Promise.all([
    manyAPI.getBlocks(page, perPage),
    manyAPI.getNeighborhood(),
  ]);

  const total = neighborhood ? neighborhood.blockHeight : 0;

  // Update badge
  const badge = document.getElementById('blocks-total-badge');
  if (badge) badge.textContent = `${formatNumber(total, 0)} total`;

  renderTable(container, {
    columns: manyColumns,
    rows: blocksData.items,
    total: total,
    page: manyPage,
    perPage: perPage,
    onPageChange: (p) => loadManyBlocks(p),
    renderRow: (b) => `<tr>
      <td><a class="hash-link" href="#/details/block/${b.height}">${formatNumber(b.height, 0)}</a></td>
      <td><a class="hash-link" href="#/details/block/${b.hash}">${truncateHash(b.hash, 14, 4)}</a><button class="copy-btn" data-copy="${b.hash}"><i data-lucide="copy" style="width:12px;height:12px"></i></button></td>
      <td class="mono" style="color:var(--color-text-muted)">${truncateHash(b.appHash, 8, 4)}</td>
      <td class="mono">${b.txCount}</td>
      <td class="mono" style="color:var(--color-text-muted)">${timeAgo(b.time)}</td>
    </tr>`,
  });
}

async function loadCosmosBlocks(page = 1) {
  cosmosPage = page;
  const container = document.querySelector('#chain-cosmos-blocks .card');
  if (!container) return;

  renderSkeletonTable(container, cosmosColumns, perPage);

  const latestBlock = await cosmosAPI.getLatestBlock();
  if (!latestBlock) {
    container.innerHTML = '<div style="padding:var(--space-8);text-align:center;color:var(--color-text-faint)">Unable to fetch blocks</div>';
    return;
  }

  const total = latestBlock.height;
  const startHeight = latestBlock.height - ((page - 1) * perPage);
  
  // Fetch blocks for current page
  const promises = [];
  for (let i = 0; i < perPage && (startHeight - i) > 0; i++) {
    promises.push(cosmosAPI.getBlock(startHeight - i));
  }
  const blocks = (await Promise.all(promises)).filter(Boolean);

  // Update badge
  const badge = document.getElementById('blocks-total-badge');
  if (badge) badge.textContent = `${formatNumber(total, 0)} total`;

  renderTable(container, {
    columns: cosmosColumns,
    rows: blocks,
    total: total,
    page: cosmosPage,
    perPage: perPage,
    onPageChange: (p) => loadCosmosBlocks(p),
    renderRow: (b) => `<tr>
      <td><a class="hash-link" href="#/details/block/${b.height}">${formatNumber(b.height, 0)}</a></td>
      <td><a class="hash-link" href="#/details/block/${b.hash}">${truncateHash(b.hash, 14, 4)}</a><button class="copy-btn" data-copy="${b.hash}"><i data-lucide="copy" style="width:12px;height:12px"></i></button></td>
      <td style="color:var(--color-text-secondary)">${truncateHash(b.proposer, 8, 4)}</td>
      <td class="mono">${b.txCount}</td>
      <td class="mono">—</td>
      <td class="mono" style="color:var(--color-text-muted)">${timeAgo(b.time)}</td>
    </tr>`,
  });
}
