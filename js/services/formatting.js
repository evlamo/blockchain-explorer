// ============================================================
// FORMATTING UTILITIES
// ============================================================

/**
 * Format a number with commas and optional decimal places
 */
export function formatNumber(num, decimals = 2) {
  if (num === null || num === undefined || isNaN(num)) return '—';
  const n = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(n)) return '—';
  
  // For large integers, no decimals needed
  if (Number.isInteger(n) && decimals === 2 && n > 1000) {
    return n.toLocaleString('en-US');
  }
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format a large number into a compact human-readable form (e.g., 1.4B, 32.2M)
 */
export function formatCompact(num) {
  if (num === null || num === undefined || isNaN(num)) return '—';
  const n = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(n)) return '—';
  if (n >= 1e12) return (n / 1e12).toFixed(2) + ' T';
  if (n >= 1e9) return (n / 1e9).toFixed(2) + ' B';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + ' M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + ' K';
  return n.toFixed(2);
}

/**
 * Format bytes (MB) to human-readable (GB, TB)
 */
export function formatMemory(mb) {
  if (mb === null || mb === undefined) return '—';
  const n = typeof mb === 'string' ? parseFloat(mb) : mb;
  if (isNaN(n)) return '—';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + ' TB';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + ' GB';
  return n.toFixed(0) + ' MB';
}

/**
 * Format a timestamp to "X ago" relative time
 */
export function timeAgo(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  
  if (diffSec < 5) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  const diffMonth = Math.floor(diffDay / 30);
  return `${diffMonth}mo ago`;
}

/**
 * Truncate a hash for display: "a7f3b2...9d1e"
 */
export function truncateHash(hash, startLen = 6, endLen = 4) {
  if (!hash) return '—';
  if (hash.length <= startLen + endLen + 3) return hash;
  return `${hash.slice(0, startLen)}...${hash.slice(-endLen)}`;
}

/**
 * Truncate an address: "manifest1q7d...h5s" or "mae4ab7...c9d2"
 */
export function truncateAddress(addr, startLen = 10, endLen = 4) {
  if (!addr) return '—';
  if (addr.length <= startLen + endLen + 3) return addr;
  return `${addr.slice(0, startLen)}...${addr.slice(-endLen)}`;
}

/**
 * Format a date to a display string
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    timeZone: 'UTC', timeZoneName: 'short',
  });
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  }
}

/**
 * Add a skeleton class to an element (loading state)
 */
export function showSkeleton(el) {
  if (el) {
    el.classList.add('skeleton');
    el.textContent = '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0';
  }
}

/**
 * Remove skeleton class and set value
 */
export function setSkelValue(el, value) {
  if (el) {
    el.classList.remove('skeleton');
    el.textContent = value;
  }
}
