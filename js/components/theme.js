// ============================================================
// THEME TOGGLE — Dark / Light mode
// ============================================================

const STORAGE_KEY = 'manifest-explorer-theme';

export function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  const theme = saved || 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  updateIcon(theme);
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(STORAGE_KEY, next);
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
