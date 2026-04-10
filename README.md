# Manifest Explorer

Production-ready blockchain explorer for the Manifest Network — a dual-chain explorer covering both the **MANY Network** (Talib) and **MFX Cosmos** chains.

## Architecture

```
manifest-explorer-prod/
├── index.html              # Main HTML shell (semantic, no inline styles)
├── css/
│   ├── variables.css       # CSS custom properties (colors, spacing, fonts)
│   ├── base.css            # Reset, typography, dark/light theme, skeleton loading
│   ├── components.css      # Cards, tables, badges, buttons, nav, infrastructure, etc.
│   ├── layout.css          # Grid, containers, responsive breakpoints
│   └── pages.css           # Page-specific styles (dashboard, validators, holders, etc.)
├── js/
│   ├── config.js           # API endpoints, chain config, constants, addresses
│   ├── api/
│   │   ├── cosmos.js       # Cosmos REST API client (MFX chain)
│   │   ├── many.js         # MANY/Talib API client
│   │   └── metrics.js      # Infrastructure metrics API client
│   ├── services/
│   │   ├── supply.js       # Supply calculation (circulating = total - treasury)
│   │   ├── burns.js        # Burn data aggregation (PWR mints/burns, MFX burned calc)
│   │   └── formatting.js   # Number formatting, time ago, hash truncation
│   ├── pages/
│   │   ├── dashboard.js    # Dashboard page logic (both chains)
│   │   ├── blocks.js       # Blocks page with pagination
│   │   ├── transactions.js # Transactions page with pagination
│   │   ├── validators.js   # Validators page (live from Cosmos)
│   │   ├── tokens.js       # Tokens page (MANY + Cosmos)
│   │   ├── governance.js   # Governance page (mockup)
│   │   ├── holders.js      # Holders page (conceptual/future)
│   │   └── details.js      # Detail views (block, tx, account)
│   ├── components/
│   │   ├── nav.js          # Navigation + chain toggle + hash routing
│   │   ├── search.js       # Search bar with query type detection
│   │   ├── theme.js        # Dark/light mode toggle with persistence
│   │   └── table.js        # Reusable table component with sorting/pagination
│   └── app.js              # Main app entry, router, init, auto-refresh
├── package.json
├── .gitignore
├── .env.example
└── README.md
```

## Live API Integration

### MANY Chain (Talib)
- **Base URL:** `https://talib.liftedinit.app/api/v1`
- **Neighborhood:** ID 6 ("Manifest Alpha 2 (Current)")
- **Endpoints:** Blocks, transactions, addresses, tokens, infrastructure metrics
- **Swagger:** https://talib.liftedinit.app/api

### Cosmos MFX Chain
- **REST API:** `https://api.manifest.network`
- **Chain ID:** `manifest-ledger-mainnet`
- **Endpoints:** Supply, balances, validators, blocks, staking pool, inflation

### Live Data Points
| Data | Source | Method |
|------|--------|--------|
| Block height (MANY) | `/neighborhoods/6` | Live |
| Total transactions | `/metrics/totaltransactions/current` | Live |
| Infrastructure metrics | `/metrics/{name}/current` | Live |
| MFX total supply | `/cosmos/bank/v1beta1/supply/by_denom?denom=umfx` | Live |
| Circulating MFX | Total supply - Treasury balance | Live (calculated) |
| PWR supply | `/cosmos/bank/v1beta1/supply/by_denom?denom=factory/.../upwr` | Live |
| Validators | `/cosmos/staking/v1beta1/validators` | Live |
| Burn data | Pre-calculated (historical) + live PWR supply | Semi-live |

### Key Addresses
- **Treasury:** `manifest17nrv4m7n7q7t8xckjsd5f8tvucjhxqeznkzg7f`
- **Group Policy:** `manifest1afk9zr2hn2jsac63h4hm60vl9z3e5u69gndzf7c99cqge3vzwjzsfmy9qj`

## Running Locally

```bash
# No build step required — pure vanilla JS with ES modules
npx serve . -p 3000

# Or use any static file server:
python -m http.server 3000
```

## Features

- **Dual-chain support** — Toggle between MANY Network and MFX Cosmos
- **Live data** — Auto-refreshes every 30 seconds on the dashboard
- **Dark/light theme** — Persisted in localStorage
- **Skeleton loading** — Shimmer placeholders while data loads
- **Hash-based routing** — Deep links to pages and chains
- **Responsive design** — Optimized for desktop and mobile
- **Copy to clipboard** — One-click copy for hashes and addresses

## Circulating Supply Calculation

```
Circulating MFX = Total MFX Supply - Treasury Balance
Treasury: manifest17nrv4m7n7q7t8xckjsd5f8tvucjhxqeznkzg7f
```

## Burn Mechanics

```
MFX → PWR: Burns MFX at 3.79:1 ratio to create PWR credits
PWR → Network: PWR is consumed for compute, storage, bandwidth
Total MFX Burned = Total PWR Ever Minted × 3.79
```

Historical burn/mint totals are pre-calculated (119 mint txs, 151 burn txs) since the standard Cosmos tx search index is not available on the connected node. Current PWR supply is fetched live from the API.

## Technology

- **Vanilla JS** — No framework, ES modules
- **CSS Custom Properties** — Full theming support
- **General Sans** (Fontshare) — Body font
- **JetBrains Mono** (Google Fonts) — Mono/data font
- **Lucide Icons** — Icon library via CDN
