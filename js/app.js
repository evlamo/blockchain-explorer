// ============================================================
// APP.JS — Main entry point, router, initialization
// ============================================================

import { CONFIG } from './config.js';
import { initTheme, toggleTheme } from './components/theme.js';
import { initNav, switchChain, setActiveNavLink, getCurrentChain, setChainFromHash, updateLastRefresh } from './components/nav.js';
import { initSearch, parseSearchQuery } from './components/search.js';
import { loadManyDashboard, loadCosmosDashboard } from './pages/dashboard.js';
import { loadBlocksPage } from './pages/blocks.js';
import { loadTransactionsPage } from './pages/transactions.js';
import { loadValidatorsPage } from './pages/validators.js';
import { loadTokensPage } from './pages/tokens.js';
import { loadGovernancePage } from './pages/governance.js';
import { loadHoldersPage } from './pages/holders.js';
import { loadDetailsPage } from './pages/details.js';

// ── State ─────────────────────────────────────────────────────
let currentPage = 'dashboard';
let refreshTimer = null;

// ── Initialization ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  
  initNav({
    onChainSwitch: handleChainSwitch,
    onNavigate: navigateTo,
  });
  
  initSearch(handleSearch);
  
  // Expose toggleTheme globally for the button
  window.toggleTheme = toggleTheme;
  
  // Parse initial hash
  const hash = window.location.hash || '#/dashboard/many';
  const parts = hash.replace('#/', '').split('/');
  const page = parts[0] || 'dashboard';
  const chain = parts[1] || 'many';
  
  setChainFromHash(hash);
  navigateTo(page, false);
  
  // Set chain visibility
  updateChainContent(chain);
  
  // Listen for hash changes
  window.addEventListener('hashchange', () => {
    const h = window.location.hash;
    const p = h.replace('#/', '').split('/');
    const newPage = p[0] || 'dashboard';
    const newChain = p[1] || getCurrentChain();
    
    if (newPage !== currentPage) {
      navigateTo(newPage, false);
    }
    if (newChain !== getCurrentChain()) {
      switchChain(newChain);
    }
  });

  // Render lucide icons
  if (window.lucide) window.lucide.createIcons();
});

// ── Navigation ────────────────────────────────────────────────
function navigateTo(page, updateHash = true) {
  currentPage = page;
  
  // Show/hide page sections
  document.querySelectorAll('.page-section').forEach(el => {
    el.classList.toggle('active', el.id === `page-${page}`);
  });
  
  // Update nav highlight
  setActiveNavLink(page);
  
  // Update URL hash
  if (updateHash) {
    window.location.hash = `#/${page}/${getCurrentChain()}`;
  }
  
  // Load page data
  loadPageData(page);
  
  // Set up auto-refresh
  setupRefresh(page);
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Page Data Loading ─────────────────────────────────────────
async function loadPageData(page) {
  const chain = getCurrentChain();
  
  try {
    switch (page) {
      case 'dashboard':
        // Load both dashboards, show the active chain's
        await Promise.all([
          loadManyDashboard(),
          loadCosmosDashboard(),
        ]);
        updateLastRefresh();
        break;
        
      case 'blocks':
        await loadBlocksPage(chain);
        break;
        
      case 'transactions':
        await loadTransactionsPage(chain);
        break;
        
      case 'validators':
        await loadValidatorsPage();
        break;
        
      case 'tokens':
        await loadTokensPage(chain);
        break;
        
      case 'governance':
        await loadGovernancePage();
        break;
        
      case 'holders':
        await loadHoldersPage();
        break;
        
      case 'details':
        await loadDetailsPage();
        break;
    }
    
    // Re-render lucide icons after dynamic content
    if (window.lucide) window.lucide.createIcons();
    
    // Update network status
    setNetworkStatus(true);
  } catch (error) {
    console.error(`[App] Error loading ${page}:`, error);
    setNetworkStatus(false);
  }
}

// ── Chain Switching ───────────────────────────────────────────
function handleChainSwitch(chain) {
  updateChainContent(chain);
  loadPageData(currentPage);
}

function updateChainContent(chain) {
  document.querySelectorAll('.chain-content').forEach(el => {
    const id = el.id || '';
    const isMany = id.includes('many');
    const isCosmos = id.includes('cosmos');
    if (chain === 'many') {
      el.classList.toggle('active', isMany);
    } else {
      el.classList.toggle('active', isCosmos);
    }
  });
}

// ── Search ────────────────────────────────────────────────────
function handleSearch(query) {
  const parsed = parseSearchQuery(query);
  
  switch (parsed.type) {
    case 'block-height':
      navigateTo('details');
      break;
    case 'tx-hash':
    case 'hash':
      navigateTo('details');
      break;
    case 'many-address':
      switchChain('many');
      navigateTo('details');
      break;
    case 'cosmos-address':
      switchChain('cosmos');
      navigateTo('details');
      break;
    default:
      console.log('Unknown search query:', query);
  }
}

// ── Auto-Refresh ──────────────────────────────────────────────
function setupRefresh(page) {
  if (refreshTimer) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
  
  if (page === 'dashboard') {
    refreshTimer = setInterval(() => {
      loadPageData('dashboard');
    }, CONFIG.refreshInterval);
  }
}

// ── Network Status ────────────────────────────────────────────
function setNetworkStatus(isHealthy) {
  const dot = document.querySelector('.status-dot');
  const label = document.querySelector('.network-status span:last-child');
  if (dot) {
    dot.classList.toggle('error', !isHealthy);
  }
  if (label) {
    label.textContent = isHealthy ? 'Operational' : 'Degraded';
  }
}
