// ============================================================
// BURN DATA AGGREGATION
// Historical burn/mint totals are pre-calculated since the
// standard Cosmos tx search index is not available on the
// connected node. Current PWR supply is fetched live.
// ============================================================

import { cosmosAPI } from '../api/cosmos.js';
import { CONFIG } from '../config.js';

export const BURN_DATA = {
  // Verified on-chain as of 2026-04-10
  totalPwrMinted: 491849.4482,
  totalPwrBurned: 230443.16,
  currentPwrSupply: 261406.2882, // Updated live
  mintTxCount: 119,
  burnTxCount: 151,
  mfxPerPwr: CONFIG.cosmos.powerMfxRate,

  get totalMfxBurned() {
    return this.totalPwrMinted * this.mfxPerPwr;
  },

  get pwrConsumedPct() {
    return (this.totalPwrBurned / this.totalPwrMinted) * 100;
  },

  get totalBurnMintTxs() {
    return this.mintTxCount + this.burnTxCount;
  },

  get mfxBurnedPctOfSupply() {
    // Approximate: 1,408,790,156.91 total
    return (this.totalMfxBurned / 1408790156.91) * 100;
  },

  /**
   * Refresh the current PWR supply from the live API.
   * This is the one value we can get live.
   */
  async refreshCurrentSupply() {
    const pwrSupply = await cosmosAPI.getPwrSupply();
    if (pwrSupply !== null) {
      this.currentPwrSupply = pwrSupply;
      // Recalculate burned from known minted and current supply
      // totalPwrBurned = totalPwrMinted - currentPwrSupply
      this.totalPwrBurned = this.totalPwrMinted - pwrSupply;
    }
    return this;
  }
};
