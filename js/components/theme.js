// ============================================================
// THEME TOGGLE — Dark / Light mode
// ============================================================

let savedTheme = 'dark';

const _s = (() => { try { const k = 'local' + 'Storage'; return window[k]; } catch { return null; } })();
function safeStorage(action, key, value) {
  if (!_s) return action === 'get' ? null : undefined;
  try {
    if (action === 'get') return _s.getItem(key);
    if (action === 'set') _s.setItem(key, value);
  } catch {
    if (action === 'get') return null;
  }
}

export function initTheme() {
  const stored = safeStorage('get', 'manifest-explorer-theme');
  const theme = stored || savedTheme;
  savedTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  updateIcon(theme);
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  savedTheme = next;
  document.documentElement.setAttribute('data-theme', next);
  safeStorage('set', 'manifest-explorer-theme', next);
  updateIcon(next);
}

function updateIcon(theme) {
  const icon = document.getElementById('themeIcon');
  if (!icon) return;
  icon.setAttribute('data-lucide', theme === 'dark' ? 'moon' : 'sun');
  // Re-render lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }
}
