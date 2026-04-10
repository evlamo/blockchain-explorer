// ============================================================
// SEARCH BAR
// ============================================================

export function initSearch(onSearch) {
  const input = document.querySelector('.search-bar input');
  if (!input) return;

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const query = input.value.trim();
      if (query && onSearch) {
        onSearch(query);
        input.value = '';
      }
    }
  });
}

/**
 * Determine what type of search query was entered
 * @returns {{ type: string, value: string }}
 */
export function parseSearchQuery(query) {
  const q = query.trim();
  
  // MANY address (mae...)
  if (q.startsWith('mae')) {
    return { type: 'many-address', value: q };
  }
  
  // Cosmos address (manifest1...)
  if (q.startsWith('manifest1')) {
    return { type: 'cosmos-address', value: q };
  }
  
  // Block height (pure number)
  if (/^\d+$/.test(q)) {
    return { type: 'block-height', value: q };
  }
  
  // Tx hash (hex string, 64 chars)
  if (/^[a-fA-F0-9]{64}$/.test(q)) {
    return { type: 'tx-hash', value: q };
  }
  
  // Partial hash or unknown
  if (/^[a-fA-F0-9]+$/.test(q) && q.length >= 6) {
    return { type: 'hash', value: q };
  }
  
  return { type: 'unknown', value: q };
}
