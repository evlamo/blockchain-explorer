// ============================================================
// REUSABLE TABLE COMPONENT WITH PAGINATION
// ============================================================

import { copyToClipboard } from '../services/formatting.js';

/**
 * Render a data table with optional pagination
 *
 * @param {HTMLElement} container - The container element
 * @param {Object} options
 * @param {Array<{key:string, label:string, sortable?:boolean}>} options.columns
 * @param {Array<Object>} options.rows - Data rows
 * @param {Function} options.renderRow - (row, index) => HTML string for <tr>
 * @param {number} options.page - Current page (1-based)
 * @param {number} options.perPage - Items per page
 * @param {number} options.total - Total item count
 * @param {Function} options.onPageChange - (page) => void
 * @param {string} options.emptyMessage - Message when no rows
 */
export function renderTable(container, options) {
  const {
    columns, rows, renderRow, page = 1, perPage = 8,
    total = 0, onPageChange, emptyMessage = 'No data available'
  } = options;

  if (!container) return;

  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const showFrom = rows.length > 0 ? ((page - 1) * perPage + 1) : 0;
  const showTo = Math.min(page * perPage, total);

  let html = `<div style="overflow-x: auto;"><table class="data-table"><thead><tr>`;
  for (const col of columns) {
    html += `<th>${col.label}</th>`;
  }
  html += `</tr></thead><tbody>`;

  if (rows.length === 0) {
    html += `<tr><td colspan="${columns.length}" style="text-align:center;padding:var(--space-8);color:var(--color-text-faint)">${emptyMessage}</td></tr>`;
  } else {
    rows.forEach((row, i) => {
      html += renderRow(row, i);
    });
  }

  html += `</tbody></table></div>`;

  // Pagination
  if (total > perPage) {
    html += `<div class="pagination">`;
    html += `<span>Showing ${showFrom.toLocaleString()}–${showTo.toLocaleString()} of ${total.toLocaleString()}</span>`;
    html += `<div class="pagination-buttons">`;
    html += `<button class="page-btn" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}><i data-lucide="chevron-left" style="width:14px;height:14px"></i></button>`;

    // Page numbers
    const pages = getPaginationPages(page, totalPages);
    for (const p of pages) {
      if (p === '...') {
        html += `<button class="page-btn" disabled>...</button>`;
      } else {
        html += `<button class="page-btn ${p === page ? 'active' : ''}" data-page="${p}">${p.toLocaleString()}</button>`;
      }
    }

    html += `<button class="page-btn" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''}><i data-lucide="chevron-right" style="width:14px;height:14px"></i></button>`;
    html += `</div></div>`;
  }

  container.innerHTML = html;

  // Re-init Lucide icons in the new content
  if (window.lucide) window.lucide.createIcons();

  // Bind pagination clicks
  if (onPageChange) {
    container.querySelectorAll('.page-btn[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = parseInt(btn.getAttribute('data-page'));
        if (p >= 1 && p <= totalPages) {
          onPageChange(p);
        }
      });
    });
  }

  // Bind copy buttons
  container.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || btn.previousElementSibling?.textContent || '';
      const ok = await copyToClipboard(text.trim());
      if (ok) {
        const origHTML = btn.innerHTML;
        btn.innerHTML = '<i data-lucide="check" style="width:12px;height:12px"></i>';
        if (window.lucide) window.lucide.createIcons();
        setTimeout(() => {
          btn.innerHTML = origHTML;
          if (window.lucide) window.lucide.createIcons();
        }, 1500);
      }
    });
  });
}

/**
 * Generate pagination page number array with ellipsis
 */
function getPaginationPages(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [];
  pages.push(1);
  if (current > 3) pages.push('...');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
    pages.push(i);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

/**
 * Render skeleton loading rows
 */
export function renderSkeletonTable(container, columns, rowCount = 8) {
  let html = `<div style="overflow-x: auto;"><table class="data-table"><thead><tr>`;
  for (const col of columns) {
    html += `<th>${col.label}</th>`;
  }
  html += `</tr></thead><tbody>`;
  for (let i = 0; i < rowCount; i++) {
    html += `<tr>`;
    for (const col of columns) {
      html += `<td><span class="skeleton" style="display:inline-block;width:${col.width || '80px'};height:1em"></span></td>`;
    }
    html += `</tr>`;
  }
  html += `</tbody></table></div>`;
  container.innerHTML = html;
}
