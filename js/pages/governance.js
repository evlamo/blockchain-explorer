// ============================================================
// GOVERNANCE PAGE — Cosmos-only, mockup/placeholder
// Governance proposals require group module queries which
// are not yet exposed via the standard REST API.
// ============================================================

export async function loadGovernancePage() {
  // Governance data is static mockup — no live API available
  // for group proposals on the standard REST endpoint.
  // The HTML is pre-rendered in index.html.
  
  // Wire up toggle tabs
  const tabGroup = document.querySelector('#page-governance .toggle-tabs');
  if (tabGroup) {
    tabGroup.querySelectorAll('.toggle-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabGroup.querySelectorAll('.toggle-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      });
    });
  }
}
