// ============================================================
// SUPPLY CALCULATION SERVICE
// Circulating MFX = Total MFX supply - Treasury balance
// Treasury: manifest17nrv4m7n7q7t8xckjsd5f8tvucjhxqeznkzg7f
// ============================================================

import { cosmosAPI } from '../api/cosmos.js';

class SupplyService {
  constructor() {
    this._cache = {};
    this._lastFetch = 0;
    this._ttl = 30000; // 30s cache
  }

  async getAll() {
    const now = Date.now();
    if (this._cache.data && (now - this._lastFetch < this._ttl)) {
      return this._cache.data;
    }

    const [mfxTotal, pwrSupply, poaSupply, treasuryBal, pool, inflation] = await Promise.all([
      cosmosAPI.getMfxSupply(),
      cosmosAPI.getPwrSupply(),
      cosmosAPI.getPoaSupply(),
      cosmosAPI.getTreasuryMfxBalance(),
      cosmosAPI.getStakingPool(),
      cosmosAPI.getInflation(),
    ]);

    const circulating = mfxTotal !== null && treasuryBal !== null
      ? mfxTotal - treasuryBal
      : null;

    const data = {
      mfx: {
        total: mfxTotal,
        treasury: treasuryBal,
        circulating: circulating,
        circulatingPct: mfxTotal ? ((circulating / mfxTotal) * 100) : null,
      },
      pwr: {
        supply: pwrSupply,
      },
      poa: {
        supply: poaSupply,
        bonded: pool ? pool.bondedTokens : null,
        notBonded: pool ? pool.notBondedTokens : null,
        bondedPct: pool && poaSupply
          ? ((pool.bondedTokens / poaSupply) * 100)
          : null,
      },
      inflation: parseFloat(inflation) * 100,
    };

    this._cache.data = data;
    this._lastFetch = now;
    return data;
  }
}

export const supplyService = new SupplyService();
