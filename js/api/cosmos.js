// ============================================================
// COSMOS REST API CLIENT — MFX Chain
// ============================================================

import { CONFIG } from '../config.js';

class CosmosAPI {
  constructor() {
    this.baseUrl = CONFIG.cosmos.api;
    this.endpoints = CONFIG.cosmos.endpoints;
    this.denoms = CONFIG.cosmos.denoms;
    this.decimals = CONFIG.cosmos.decimals;
  }

  async fetch(endpoint) {
    const url = `${this.baseUrl}${endpoint}`;
    const proxy = CONFIG.corsProxy || '';
    try {
      const response = await fetch(`${proxy}${encodeURIComponent(url)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`[CosmosAPI] ${endpoint}:`, error.message);
      return null;
    }
  }

  // ── Supply ──────────────────────────────────────────────────
  async getSupplyByDenom(denom) {
    const data = await this.fetch(this.endpoints.supplyByDenom(denom));
    if (!data?.amount?.amount) return null;
    return data.amount.amount;
  }

  async getMfxSupply() {
    const raw = await this.getSupplyByDenom(this.denoms.mfx);
    return raw ? parseInt(raw) / Math.pow(10, this.decimals.mfx) : null;
  }

  async getPwrSupply() {
    const raw = await this.getSupplyByDenom(this.denoms.pwr);
    return raw ? parseInt(raw) / Math.pow(10, this.decimals.pwr) : null;
  }

  async getPoaSupply() {
    const raw = await this.getSupplyByDenom(this.denoms.poa);
    return raw ? parseInt(raw) / Math.pow(10, this.decimals.poa) : null;
  }

  // ── Balances ────────────────────────────────────────────────
  async getBalances(address) {
    const data = await this.fetch(this.endpoints.balances(address));
    if (!data?.balances) return {};
    const result = {};
    for (const bal of data.balances) {
      result[bal.denom] = bal.amount;
    }
    return result;
  }

  async getTreasuryMfxBalance() {
    const balances = await this.getBalances(CONFIG.cosmos.treasury);
    const raw = balances[this.denoms.mfx] || '0';
    return parseInt(raw) / Math.pow(10, this.decimals.mfx);
  }

  // ── Circulating Supply ──────────────────────────────────────
  async getCirculatingMfx() {
    const [total, treasuryBal] = await Promise.all([
      this.getMfxSupply(),
      this.getTreasuryMfxBalance()
    ]);
    if (total === null || treasuryBal === null) return null;
    return total - treasuryBal;
  }

  // ── Validators ──────────────────────────────────────────────
  async getValidators(status = 'BOND_STATUS_BONDED') {
    const data = await this.fetch(this.endpoints.validators(status));
    return data?.validators || [];
  }

  async getAllValidators() {
    const [bonded, unbonded, unbonding] = await Promise.all([
      this.getValidators('BOND_STATUS_BONDED'),
      this.getValidators('BOND_STATUS_UNBONDED'),
      this.getValidators('BOND_STATUS_UNBONDING'),
    ]);
    return {
      active: bonded,
      inactive: [...unbonded, ...unbonding],
      all: [...bonded, ...unbonded, ...unbonding],
      activeCount: bonded.length,
      totalCount: bonded.length + unbonded.length + unbonding.length,
    };
  }

  // ── Blocks ──────────────────────────────────────────────────
  async getLatestBlock() {
    const data = await this.fetch(this.endpoints.latestBlock());
    if (!data?.block) return null;
    return {
      height: parseInt(data.block.header.height),
      hash: data.block_id?.hash || '',
      time: data.block.header.time,
      proposer: data.block.header.proposer_address,
      txCount: data.block.data.txs ? data.block.data.txs.length : 0,
    };
  }

  async getBlock(height) {
    const data = await this.fetch(this.endpoints.block(height));
    if (!data?.block) return null;
    return {
      height: parseInt(data.block.header.height),
      hash: data.block_id?.hash || '',
      time: data.block.header.time,
      proposer: data.block.header.proposer_address,
      txCount: data.block.data.txs ? data.block.data.txs.length : 0,
    };
  }

  async getRecentBlocks(count = 8) {
    const latest = await this.getLatestBlock();
    if (!latest) return [];
    const blocks = [latest];
    const promises = [];
    for (let i = 1; i < count; i++) {
      promises.push(this.getBlock(latest.height - i));
    }
    const results = await Promise.all(promises);
    blocks.push(...results.filter(Boolean));
    return blocks;
  }

  // ── Transactions ────────────────────────────────────────────
  async getTxsByHeight(height, limit = 8) {
    const data = await this.fetch(this.endpoints.txsByHeight(height, limit));
    return this._parseTxResponse(data);
  }

  async getTx(hash) {
    const data = await this.fetch(this.endpoints.tx(hash));
    if (!data?.tx_response) return null;
    return this._parseSingleTx(data.tx_response);
  }

  async getRecentTxs(limit = 50) {
    // Fetch recent blocks and gather txs from them
    const latest = await this.getLatestBlock();
    if (!latest) return [];
    const txs = [];
    let height = latest.height;
    let attempts = 0;
    while (txs.length < limit && attempts < 20) {
      const data = await this.fetch(this.endpoints.txsByHeight(height, 100));
      const parsed = this._parseTxResponse(data);
      txs.push(...parsed);
      height--;
      attempts++;
    }
    return txs.slice(0, limit);
  }

  _parseTxResponse(data) {
    if (!data?.tx_responses) return [];
    return data.tx_responses.map(tx => this._parseSingleTx(tx));
  }

  _parseSingleTx(tx) {
    const messages = tx.tx?.body?.messages || [];
    const firstMsg = messages[0] || {};
    const typeUrl = firstMsg['@type'] || '';
    const typeParts = typeUrl.split('.');
    const shortType = typeParts[typeParts.length - 1]?.replace('Msg', '') || 'Unknown';
    
    const fee = tx.tx?.auth_info?.fee?.amount?.[0];
    const feeAmount = fee ? parseInt(fee.amount) / Math.pow(10, 6) : 0;
    
    return {
      hash: tx.txhash,
      height: parseInt(tx.height),
      type: shortType,
      typeUrl: typeUrl,
      from: firstMsg.sender || firstMsg.from_address || firstMsg.signer || '',
      to: firstMsg.receiver || firstMsg.to_address || '',
      fee: feeAmount,
      status: tx.code === 0 ? 'Success' : 'Failed',
      time: tx.timestamp,
      gasUsed: parseInt(tx.gas_used || 0),
      gasWanted: parseInt(tx.gas_wanted || 0),
      memo: tx.tx?.body?.memo || '',
      messages: messages,
      raw: tx,
    };
  }

  // ── Staking Pool ────────────────────────────────────────────
  async getStakingPool() {
    const data = await this.fetch(this.endpoints.stakingPool());
    if (!data?.pool) return null;
    return {
      bondedTokens: parseInt(data.pool.bonded_tokens) / Math.pow(10, 6),
      notBondedTokens: parseInt(data.pool.not_bonded_tokens) / Math.pow(10, 6),
    };
  }

  // ── Inflation ───────────────────────────────────────────────
  async getInflation() {
    const data = await this.fetch(this.endpoints.inflation());
    if (!data?.inflation) return '0';
    return data.inflation;
  }
}

export const cosmosAPI = new CosmosAPI();
