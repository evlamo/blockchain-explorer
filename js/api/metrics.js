// ============================================================
// INFRASTRUCTURE METRICS API CLIENT
// ============================================================

import { CONFIG } from '../config.js';

class MetricsAPI {
  constructor() {
    this.baseUrl = CONFIG.many.metrics.api;
    this.names = CONFIG.many.metrics.names;
  }

  async fetch(endpoint) {
    const url = `${this.baseUrl}${endpoint}`;
    const proxy = CONFIG.corsProxy || '';
    try {
      const response = await fetch(`${proxy}${encodeURIComponent(url)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`[MetricsAPI] ${endpoint}:`, error.message);
      return null;
    }
  }

  /**
   * Get current value for a named metric
   * @returns {string|null} The current metric value as a string, or null on error
   */
  async getCurrent(metricName) {
    const resp = await this.fetch(CONFIG.many.metrics.current(metricName));
    if (!resp) return null;
    // API returns { id, timestamp, data: "value" }
    if (resp.data !== undefined) return String(resp.data);
    if (resp.value !== undefined) return String(resp.value);
    return null;
  }

  /**
   * Get time series for a named metric
   */
  async getSeries(metricName, from, to) {
    const data = await this.fetch(CONFIG.many.metrics.series(metricName, from, to));
    return data || [];
  }

  /**
   * Fetch all infrastructure metrics in parallel
   * @returns {Object} Map of metric names to their current values
   */
  async getAllCurrentMetrics() {
    const names = this.names;
    const entries = Object.entries(names);
    const promises = entries.map(async ([key, metricName]) => {
      const val = await this.getCurrent(metricName);
      return [key, val];
    });
    const results = await Promise.all(promises);
    const metrics = {};
    for (const [key, val] of results) {
      metrics[key] = val;
    }
    return metrics;
  }

  /**
   * Fetch a subset of key dashboard metrics
   */
  async getDashboardMetrics() {
    const keys = [
      'totalBlocks', 'totalTransactions', 'totalTokens', 'totalAddresses',
      'powerConversion', 'nodeCount', 'cpuCores', 'totalGPUs',
      'totalMemory', 'usedMemory', 'webServers', 'sitesCount',
      'nginxRPS', 'bandwidthSent', 'bandwidthRecv',
      'objectStorage', 'totalObjects', 'buckets',
      'totalDisk', 'usedDisk', 'kubeNodes', 'kubeCPUs',
    ];
    const promises = keys.map(async (key) => {
      const metricName = this.names[key];
      if (!metricName) return [key, null];
      const val = await this.getCurrent(metricName);
      return [key, val];
    });
    const results = await Promise.all(promises);
    const metrics = {};
    for (const [key, val] of results) {
      metrics[key] = val;
    }
    return metrics;
  }
}

export const metricsAPI = new MetricsAPI();
