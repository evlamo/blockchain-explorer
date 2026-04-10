// ============================================================
// MANY / TALIB API CLIENT
// ============================================================

import { CONFIG } from '../config.js';

class ManyAPI {
  constructor() {
    this.baseUrl = CONFIG.many.api;
    this.nid = CONFIG.many.neighborhoodId;
    this.endpoints = CONFIG.many.endpoints;
  }

  async fetch(endpoint) {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`[ManyAPI] ${endpoint}:`, error);
      return null;
    }
  }

  // ── Neighborhood Info ───────────────────────────────────────
  async getNeighborhood(nid = this.nid) {
    const data = await this.fetch(this.endpoints.neighborhood(nid));
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      blockHeight: data.latestBlockHeight,
      blockHash: data.latestBlockHash,
      totalTransactions: data.totalTransactionCount,
      enabled: data.enabled,
    };
  }

  async getNeighborhoods() {
    const data = await this.fetch(this.endpoints.neighborhoods());
    return data || [];
  }

  // ── Blocks ──────────────────────────────────────────────────
  async getBlocks(page = 1, limit = 8) {
    const data = await this.fetch(this.endpoints.blocks(this.nid, page, limit));
    if (!Array.isArray(data)) return { items: [], total: 0 };
    return {
      items: data.map(b => ({
        height: b.height,
        hash: b.hash,
        appHash: b.appHash || '',
        txCount: b.transactionCount || 0,
        time: b.dateTime,
      })),
      total: data.length,
    };
  }

  async getBlock(hashOrHeight) {
    const data = await this.fetch(this.endpoints.block(this.nid, hashOrHeight));
    if (!data) return null;
    return {
      height: data.height,
      hash: data.hash,
      appHash: data.appHash || '',
      txCount: data.transactionCount || 0,
      time: data.dateTime,
      transactions: data.transactions || [],
    };
  }

  // ── Transactions ────────────────────────────────────────────
  async getTransactions(page = 1, limit = 8) {
    const data = await this.fetch(this.endpoints.transactions(this.nid, page, limit));
    if (!Array.isArray(data)) return { items: [], total: 0 };
    return {
      items: data.map(tx => this._parseTx(tx)),
      total: data.length,
    };
  }

  async getTransaction(hash) {
    const data = await this.fetch(this.endpoints.transaction(this.nid, hash));
    if (!data) return null;
    return this._parseTx(data);
  }

  _parseTx(tx) {
    return {
      hash: tx.hash,
      method: tx.method || tx.request?.method || 'unknown',
      blockHeight: tx.blockHeight || tx.block_height,
      sender: tx.sender || tx.request?.from || '',
      time: tx.dateTime,
      argument: tx.argument || tx.request?.data || null,
      response: tx.response || null,
    };
  }

  // ── Addresses ───────────────────────────────────────────────
  async getAddresses() {
    const data = await this.fetch(this.endpoints.addresses(this.nid));
    return data || [];
  }

  async getAddress(addr) {
    const data = await this.fetch(this.endpoints.address(this.nid, addr));
    return data || null;
  }

  async getAddressTransactions(addr) {
    const data = await this.fetch(this.endpoints.addressTxs(this.nid, addr));
    return data || [];
  }

  async getAddressBalances(addr) {
    const data = await this.fetch(this.endpoints.addressBalances(this.nid, addr));
    return data || [];
  }

  // ── Tokens ──────────────────────────────────────────────────
  async getTokens(page = 1, limit = 50) {
    const data = await this.fetch(this.endpoints.tokens(this.nid, page, limit));
    if (!Array.isArray(data)) return { items: [], total: 0 };
    return {
      items: data.map(t => ({
        id: t.id,
        address: t.address,
        name: t.name || t.summary?.name || '',
        symbol: t.symbol || t.summary?.symbol || '',
        precision: t.summary?.precision || 0,
        totalSupply: t.summary?.totalSupply || '0',
        circulatingSupply: t.summary?.circulatingSupply || '0',
        owner: t.summary?.owner || '',
      })),
      total: data.length,
    };
  }

  async getToken(addr) {
    const data = await this.fetch(this.endpoints.token(this.nid, addr));
    return data || null;
  }
}

export const manyAPI = new ManyAPI();
