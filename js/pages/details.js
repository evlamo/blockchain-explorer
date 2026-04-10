// ============================================================
// DETAIL VIEWS — Block, Transaction, Account
// ============================================================

export async function loadDetailsPage() {
  // Detail views are pre-rendered mockups.
  // In a full implementation, these would be driven by the router
  // parsing #/details/block/{height}, #/details/tx/{hash}, etc.
  
  // Wire up detail tabs
  document.querySelectorAll('#page-details .detail-tabs').forEach(tabGroup => {
    tabGroup.querySelectorAll('.detail-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabGroup.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      });
    });
  });
}
