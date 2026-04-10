// ============================================================
// NAVIGATION + CHAIN TOGGLE
// ============================================================

let currentChain = 'many';
let onChainChange = null;
let onPageChange = null;

export function initNav({ onChainSwitch, onNavigate }) {
  onChainChange = onChainSwitch;
  onPageChange = onNavigate;

  // Nav links
  document.querySelectorAll('#navLinks a[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.getAttribute('data-page');
      if (onPageChange) onPageChange(page);
    });
  });

  // Logo click
  const logo = document.querySelector('.logo');
  if (logo) {
    logo.addEventListener('click', (e) => {
      e.preventDefault();
      if (onPageChange) onPageChange('dashboard');
    });
  }

  // Chain toggle buttons
  document.querySelectorAll('.chain-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const chain = btn.getAttribute('data-chain');
      switchChain(chain);
    });
  });
}

export function switchChain(chain) {
  if (chain === currentChain) return;
  currentChain = chain;

  // Update toggle buttons
  document.querySelectorAll('.chain-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-chain') === chain);
  });

  // Update chain content visibility on all pages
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

  // Persist in URL hash
  const hash = window.location.hash;
  const page = getCurrentPageFromHash(hash);
  window.location.hash = `#/${page}/${chain}`;

  if (onChainChange) onChainChange(chain);
}

export function setActiveNavLink(page) {
  document.querySelectorAll('#navLinks a[data-page]').forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-page') === page);
  });
}

export function getCurrentChain() {
  return currentChain;
}

export function setChainFromHash(hash) {
  const parts = hash.replace('#/', '').split('/');
  if (parts[1] === 'cosmos' || parts[1] === 'many') {
    currentChain = parts[1];
    document.querySelectorAll('.chain-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-chain') === currentChain);
    });
  }
}

function getCurrentPageFromHash(hash) {
  const parts = hash.replace('#/', '').split('/');
  return parts[0] || 'dashboard';
}

export function updateLastRefresh() {
  const el = document.getElementById('lastUpdated');
  if (el) {
    el.textContent = 'just now';
    // Start counting up
    let seconds = 0;
    if (el._interval) clearInterval(el._interval);
    el._interval = setInterval(() => {
      seconds++;
      if (seconds < 60) {
        el.textContent = `${seconds}s ago`;
      } else {
        el.textContent = `${Math.floor(seconds / 60)}m ago`;
      }
    }, 1000);
  }
}
