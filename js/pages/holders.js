// ============================================================
// HOLDERS PAGE — Conceptual/future (requires indexer)
// ============================================================

export async function loadHoldersPage() {
  // Holder analytics require a dedicated indexing service.
  // The HTML is pre-rendered as a conceptual design.
  
  // Wire up token tabs
  const tabs = document.getElementById('holderTokenTabs');
  if (tabs) {
    tabs.querySelectorAll('.toggle-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.querySelectorAll('.toggle-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      });
    });
  }
}
