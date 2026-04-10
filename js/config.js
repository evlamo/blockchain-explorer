// ============================================================
// CONFIG.JS — Central configuration for all API endpoints,
// chain parameters, addresses, and refresh intervals
// ============================================================

export const CONFIG = {
  defaultChain: 'many',

  // ── MANY Chain (Talib) ──────────────────────────────────────
  many: {
    name: 'MANY Network',
    api: 'https://talib.liftedinit.app/api/v1',
    neighborhoodId: 6,
    endpoints: {
      blocks: (nid, page, limit) => `/neighborhoods/${nid}/blocks?page=${page}&count=${limit}&order=descending`,
      block: (nid, hash) => `/neighborhoods/${nid}/blocks/${hash}`,
      transactions: (nid, page, limit) => `/neighborhoods/${nid}/transactions?page=${page}&count=${limit}&order=descending`,
      transaction: (nid, hash) => `/neighborhoods/${nid}/transactions/${hash}`,
      addresses: (nid) => `/neighborhoods/${nid}/addresses`,
      address: (nid, addr) => `/neighborhoods/${nid}/addresses/${addr}`,
      addressTxs: (nid, addr) => `/neighborhoods/${nid}/addresses/${addr}/transactions`,
      addressBalances: (nid, addr) => `/neighborhoods/${nid}/addresses/${addr}/balances`,
      tokens: (nid, page, limit) => `/neighborhoods/${nid}/tokens?page=${page}&count=${limit}`,
      token: (nid, addr) => `/neighborhoods/${nid}/tokens/${addr}`,
      neighborhood: (nid) => `/neighborhoods/${nid}`,
      neighborhoods: () => `/neighborhoods`,
    },
    metrics: {
      api: 'https://talib.liftedinit.app/api/v1',
      current: (name) => `/metrics/${name}/current`,
      series: (name, from, to) => `/metrics/${name}/series?from=${from}&to=${to}`,
      names: {
        powerConversion: 'mfxpowerconversion',
        totalTokens: 'totaltokens',
        totalAddresses: 'totaladdresses',
        totalBlocks: 'totalnetworkblocks',
        totalTransactions: 'totaltransactions',
        nodeCount: 'nodecount',
        cpuCores: 'cpucores',
        totalMemory: 'totalmemory',
        usedMemory: 'usedmemory',
        totalDisk: 'totaldiskspace',
        usedDisk: 'useddiskspace',
        kubeNodes: 'kubenodecount',
        kubeCPUs: 'totalkubecpus',
        kubeMemory: 'totalkubememory',
        totalGPUs: 'totalgpus',
        sitesCount: 'totalsitecount',
        webServers: 'totalwebservers',
        nginxRPS: 'nginxrequestssec',
        bandwidthSent: 'ipv4bandwidthsent',
        bandwidthRecv: 'ipv4bandwidthreceived',
        buckets: 'totalbuckets',
        totalObjects: 'totalobjects',
        objectStorage: 'usedobjectstorage',
      }
    }
  },

  // ── Cosmos MFX Chain ────────────────────────────────────────
  cosmos: {
    name: 'MFX Cosmos',
    chainId: 'manifest-ledger-mainnet',
    api: 'https://api.manifest.network',
    rpc: 'https://manifest-rpc.liftedinit.app',
    bech32Prefix: 'manifest',
    endpoints: {
      supply: () => '/cosmos/bank/v1beta1/supply',
      supplyByDenom: (denom) => `/cosmos/bank/v1beta1/supply/by_denom?denom=${denom}`,
      balances: (addr) => `/cosmos/bank/v1beta1/balances/${addr}`,
      validators: (status) => `/cosmos/staking/v1beta1/validators?status=${status}&pagination.limit=50`,
      latestBlock: () => '/cosmos/base/tendermint/v1beta1/blocks/latest',
      block: (height) => `/cosmos/base/tendermint/v1beta1/blocks/${height}`,
      txSearch: (events, limit, order) => `/cosmos/tx/v1beta1/txs?events=${encodeURIComponent(events)}&pagination.limit=${limit}&order_by=${order}`,
      txsByHeight: (height, limit) => `/cosmos/tx/v1beta1/txs?events=${encodeURIComponent(`tx.height=${height}`)}&pagination.limit=${limit}&order_by=ORDER_BY_DESC`,
      tx: (hash) => `/cosmos/tx/v1beta1/txs/${hash}`,
      denomOwners: (denom) => `/cosmos/bank/v1beta1/denom_owners/${denom}`,
      stakingPool: () => '/cosmos/staking/v1beta1/pool',
      inflation: () => '/cosmos/mint/v1beta1/inflation',
    },
    denoms: {
      mfx: 'umfx',
      poa: 'upoa',
      pwr: 'factory/manifest1afk9zr2hn2jsac63h4hm60vl9z3e5u69gndzf7c99cqge3vzwjzsfmy9qj/upwr',
    },
    decimals: {
      mfx: 6,
      poa: 6,
      pwr: 6,
    },
    treasury: 'manifest17nrv4m7n7q7t8xckjsd5f8tvucjhxqeznkzg7f',
    groupPolicy: 'manifest1afk9zr2hn2jsac63h4hm60vl9z3e5u69gndzf7c99cqge3vzwjzsfmy9qj',
    burnAddress: 'manifest1s9lmtuetynxf2urlvswa2mj6s09vdfevww9c2f',
    powerMfxRate: 3.79,
  },

  // ── CORS Proxy ─────────────────────────────────────────────
  // The Talib and Cosmos APIs do not set CORS headers, so browser
  // fetch from a different origin will fail. Use a CORS proxy in
  // development or configure the server to add headers in production.
  // Set to empty string '' to disable the proxy (e.g., when served
  // from the same origin or when a reverse proxy handles CORS).
  corsProxy: 'https://corsproxy.io/?',

  // ── Refresh intervals ──────────────────────────────────────
  refreshInterval: 30000,
  metricsRefreshInterval: 60000,
};
