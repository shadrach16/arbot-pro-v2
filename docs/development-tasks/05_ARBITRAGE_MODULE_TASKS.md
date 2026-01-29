# Arbot Pro - Arbitrage Module Tasks

## Module: DEX/CEX Arbitrage Scanner

**Document ID:** 05_ARBITRAGE_MODULE_TASKS.md  
**Phase:** 2 - Core Features  
**Priority:** HIGH  
**Estimated Effort:** 6 days  
**Dependencies:** 01_FOUNDATION_SETUP_TASKS.md, 02_AUTH_WALLET_TASKS.md

---

## Overview

This document covers the implementation of the DEX/CEX Arbitrage module, which provides real-time price comparison between decentralized and centralized exchanges. This module uses **real data** from DEX Screener, CoinGecko, and GoPlus Security APIs.

---

## Reference Documents

- [PRD-ARBOT-PRO.md](../../PRD-ARBOT-PRO.md) - Section 5.3: Arbitrage Module
- [DEX Screener API](https://docs.dexscreener.com/)
- [GoPlus Security API](https://docs.gopluslabs.io/)
- [CoinGecko API](https://www.coingecko.com/en/api/documentation)

---

## Task 5.1: Implement DEX Screener Price Service

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create a service that fetches real-time token prices and pair data from DEX Screener's free API.

### Implementation Details

**Data Source:** DEX Screener API (Free, no key required)

**Endpoints to Use:**
- `GET /latest/dex/tokens/{address}` - Token info by address
- `GET /latest/dex/pairs/{chainId}/{pairAddress}` - Pair details
- `GET /latest/dex/search?q={query}` - Search pairs

**Service Functions:**

| Function | Description |
|----------|-------------|
| `getTokenPairs(address, chain)` | Get all pairs for token |
| `getPairDetails(pairAddress)` | Get specific pair data |
| `searchPairs(query)` | Search by name/symbol |
| `getTopPairsByChain(chainId)` | Top pairs on network |

**Supported Chains:**

| Chain | DEX Screener ID |
|-------|-----------------|
| Ethereum | ethereum |
| BSC | bsc |
| Polygon | polygon |
| Arbitrum | arbitrum |

**Data Transformation:**
- Normalize chain identifiers
- Extract USD price
- Calculate liquidity metrics
- Track price changes

**Rate Limiting:**
- DEX Screener has generous limits
- Implement reasonable caching
- Queue requests if needed

### Acceptance Criteria

- [ ] Fetches token pair data
- [ ] All supported chains work
- [ ] Price data accurate
- [ ] Liquidity data included
- [ ] Rate limiting respected
- [ ] Errors handled gracefully

---

## Task 5.2: Implement CoinGecko Price Service

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Integrate CoinGecko API for CEX price data and additional market information. Enhance existing price fetching if present.

### Implementation Details

**Data Source:** CoinGecko API (Free tier: 10-30 calls/min)

**Endpoints to Use:**
- `GET /simple/price` - Current prices
- `GET /coins/{id}` - Detailed coin info
- `GET /coins/list` - All coins list

**Service Functions:**

| Function | Description |
|----------|-------------|
| `getPrices(coinIds, currencies)` | Batch price lookup |
| `getCoinDetails(coinId)` | Full coin info |
| `getCoinList()` | All available coins |
| `getMarketData(coinId)` | Market cap, volume |

**Price Data Fields:**
- Current price USD
- 24h change percentage
- Market cap
- Trading volume
- Last updated time

**Coin ID Mapping:**
Create mapping between:
- Token addresses → CoinGecko IDs
- Symbols → CoinGecko IDs
- Chain-specific addresses

**Caching Strategy:**
- Cache coin list for 24 hours
- Cache prices for 30-60 seconds
- Background refresh

### Acceptance Criteria

- [ ] Fetches prices from CoinGecko
- [ ] Batch price lookup works
- [ ] ID mapping accurate
- [ ] Rate limits respected
- [ ] Cache reduces API calls
- [ ] Fallback on errors

---

## Task 5.3: Implement GoPlus Security Service

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Integrate GoPlus Security API to check token contracts for honeypots, hidden fees, and other security risks.

### Implementation Details

**Data Source:** GoPlus Security API (Free tier: ~100 calls/day)

**Endpoints to Use:**
- `GET /api/v1/token_security/{chain_id}?contract_addresses={addr}`

**Service Functions:**

| Function | Description |
|----------|-------------|
| `checkTokenSecurity(address, chain)` | Full security check |
| `isHoneypot(address, chain)` | Quick honeypot check |
| `getBuyTax(address, chain)` | Get buy tax |
| `getSellTax(address, chain)` | Get sell tax |
| `getSecurityScore(address, chain)` | Calculated score |

**Security Check Fields:**
- Is honeypot
- Buy tax percentage
- Sell tax percentage
- Is open source
- Has proxy contract
- Can owner change balance
- Hidden owner
- Can take back ownership

**Security Score Calculation:**
Start at 100, deduct for each risk:
- Honeypot: -100 (instant fail)
- Hidden owner: -20
- Buy tax > 10%: -15
- Sell tax > 10%: -15
- Not open source: -10
- Proxy contract: -5

**Caching Strategy:**
- Cache security results for 1 hour
- Most tokens don't change often
- Priority for real-time for new tokens

**Rate Limit Management:**
- 100 calls/day is limited
- Queue requests
- Prioritize user-requested checks
- Use cached results when possible

### Acceptance Criteria

- [ ] Security checks return data
- [ ] Honeypot detection works
- [ ] Tax percentages extracted
- [ ] Security score calculated
- [ ] Results cached
- [ ] Rate limits managed
- [ ] All chains supported

---

## Task 5.4: Implement Arbitrage Signal Detector

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Backend Developer

### Description

Create a service that compares DEX and CEX prices to detect arbitrage opportunities.

### Implementation Details

**Detection Logic:**

1. Get DEX price from DEX Screener
2. Get CEX price from CoinGecko
3. Calculate spread: `(dexPrice - cexPrice) / cexPrice * 100`
4. If spread > threshold, create signal
5. Check token security
6. Calculate profit after fees

**Signal Data Structure:**
```javascript
{
  id: 'sig_123',
  asset: 'TOKEN',
  network: 'ethereum',
  dexName: 'uniswap_v3',
  dexPrice: 1.05,
  cexName: 'binance',
  cexPrice: 1.00,
  spreadPercent: 5.0,
  profitUsd: 45.00,
  gasCostUsd: 5.00,
  netProfitUsd: 40.00,
  liquidityUsd: 100000,
  contractAddress: '0x...',
  isHoneypot: false,
  hiddenFee: 0,
  securityScore: 85,
  timestamp: Date
}
```

**Profit Calculation:**
- Gross profit = (spread / 100) * tradeAmount
- Gas cost = estimated gas * gas price
- DEX fee = tradeAmount * 0.3% (Uniswap)
- CEX fee = tradeAmount * 0.1% (typical)
- Net profit = gross - gas - fees

**Token Watchlist:**
- Maintain list of tokens to monitor
- Popular tokens with good liquidity
- User can add custom tokens
- Exclude known scams

**Signal Filtering:**
- Minimum spread threshold
- Minimum liquidity
- Security score minimum
- Exclude honeypots

### Acceptance Criteria

- [ ] Compares DEX and CEX prices
- [ ] Calculates spread correctly
- [ ] Profit includes all fees
- [ ] Security check integrated
- [ ] Honeypots filtered out
- [ ] Signals stored/cached
- [ ] Multiple networks supported

---

## Task 5.5: Implement Binance Order Book Service

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create a service that fetches real-time order book data from Binance for supported trading pairs.

### Implementation Details

**Data Source:** Binance Public API / WebSocket

**REST Endpoint:**
- `GET /api/v3/depth?symbol={symbol}&limit={limit}`

**WebSocket Stream:**
- `wss://stream.binance.com:9443/ws/{symbol}@depth{levels}@100ms`

**Service Functions:**

| Function | Description |
|----------|-------------|
| `getOrderBook(symbol, depth)` | REST fetch |
| `subscribeOrderBook(symbol, callback)` | WebSocket stream |
| `getBestBidAsk(symbol)` | Top of book |
| `getDepthAtPrice(symbol, price)` | Liquidity at price |

**Order Book Data:**
- Bids: price/quantity arrays
- Asks: price/quantity arrays
- Last update ID
- Timestamp

**WebSocket Management:**
- Connection pooling
- Auto-reconnect
- Message parsing
- Error handling

**Use Cases:**
- Show order book visualization
- Calculate slippage for trade size
- Compare depth across exchanges

### Acceptance Criteria

- [ ] Order book fetched via REST
- [ ] WebSocket streams work
- [ ] Bid/ask spread calculated
- [ ] Depth visualization data ready
- [ ] Auto-reconnect on disconnect
- [ ] Multiple symbols supported

---

## Task 5.6: Implement Arbitrage API Endpoints

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create REST API endpoints for frontend to access arbitrage signals and related data.

### Implementation Details

**Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/arbitrage/signals` | Get current signals |
| GET | `/api/arbitrage/networks` | Network statistics |
| POST | `/api/arbitrage/security-check` | Check token security |
| GET | `/api/arbitrage/order-book` | Get order book |
| GET | `/api/arbitrage/tokens` | Monitored tokens |

**Query Parameters for signals:**
- `network` - Filter by network
- `minProfit` - Minimum profit USD
- `minLiquidity` - Minimum liquidity
- `includeHoneypots` - Include risky tokens
- `sortBy` - Sort field
- `limit` - Number of results

**Security Check Request:**
```json
{
  "contractAddress": "0x...",
  "network": "ethereum"
}
```

**Security Check Response:**
```json
{
  "isHoneypot": false,
  "buyTax": 0,
  "sellTax": 0,
  "isOpenSource": true,
  "securityScore": 95,
  "warnings": []
}
```

**Authorization:**
- `/api/arbitrage/networks` - Public (stats only)
- `/api/arbitrage/signals` - Requires dex_cex plan
- `/api/arbitrage/security-check` - Requires dex_cex plan
- `/api/arbitrage/order-book` - Requires standard plan

### Acceptance Criteria

- [ ] All endpoints functional
- [ ] Query filtering works
- [ ] Security check returns data
- [ ] Order book data accurate
- [ ] Authorization enforced
- [ ] Response format consistent

---

## Task 5.7: Create Signal Table Component

**Priority:** P0 - Critical  
**Estimated Hours:** 6  
**Assignee:** Frontend Developer

### Description

Build the main arbitrage signal table that displays opportunities across all networks.

### Implementation Details

**Component Structure:**
- `SignalTable` - Main table
- `SignalRow` - Individual signal
- `NetworkTabs` - Network filter tabs
- `SignalFilters` - Filter controls
- `SecurityBadge` - Security indicator

**Table Columns:**

| Column | Description |
|--------|-------------|
| Asset | Token name and icon |
| DEX | DEX name and price |
| CEX | CEX name and price |
| Spread | Percentage spread |
| Profit | Net profit USD |
| Liquidity | Available liquidity |
| Security | Security score badge |
| Action | Details button |

**Network Tabs:**
- All Networks
- Ethereum
- BSC
- Polygon
- Arbitrum

**Features:**
- Real-time updates
- Sort by any column
- Filter by spread/profit/security
- Security warnings inline
- Expandable row for details

**Visual Design:**
- Spread color coding (higher = greener)
- Security badges (green/yellow/red)
- Honeypot warning icons
- Row highlight on hover

### Acceptance Criteria

- [ ] Table displays all signals
- [ ] Network tabs filter data
- [ ] Sorting works
- [ ] Security badges accurate
- [ ] Honeypot warnings shown
- [ ] Real-time updates
- [ ] Responsive on mobile

---

## Task 5.8: Create Security Check Component

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Build component to display token security information and allow manual security checks.

### Implementation Details

**Component Structure:**
- `SecurityCheck` - Main container
- `SecurityScoreCard` - Overall score
- `SecurityDetails` - Detailed breakdown
- `SecurityCheckForm` - Manual check input

**Security Score Display:**
- Large score number (0-100)
- Color-coded (green/yellow/red)
- Risk level label (Safe/Caution/Danger)
- Breakdown of checks

**Security Breakdown:**

| Check | Status |
|-------|--------|
| Honeypot | ✓ Safe / ✗ Danger |
| Buy Tax | X% |
| Sell Tax | X% |
| Open Source | ✓ / ✗ |
| Proxy Contract | ✓ / ✗ |
| Owner Privileges | List |

**Manual Check Form:**
- Contract address input
- Network selector
- Check button
- Loading state
- Result display

**Integration:**
- Show in signal row expansion
- Standalone check page/modal
- Link from warning badges

### Acceptance Criteria

- [ ] Security score displays
- [ ] Breakdown shows all checks
- [ ] Manual check works
- [ ] Loading states shown
- [ ] Errors handled
- [ ] Color coding accurate

---

## Task 5.9: Create Order Book Visualization

**Priority:** P1 - High  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Build component to visualize order book depth for supported trading pairs.

### Implementation Details

**Component Structure:**
- `OrderBookView` - Main container
- `OrderBookChart` - Depth chart
- `OrderBookTable` - Price levels
- `PairSelector` - Symbol selector

**Visualization Types:**
- Depth chart (cumulative)
- Ladder view (price levels)
- Spread indicator

**Depth Chart:**
- Bids on left (green)
- Asks on right (red)
- Cumulative volume
- Current price line
- Zoom controls

**Ladder View:**
- Price column (center)
- Bid sizes (left)
- Ask sizes (right)
- Color intensity by size
- Scroll through levels

**Real-time Updates:**
- WebSocket for live data
- Smooth animations
- Throttle renders for performance

### Acceptance Criteria

- [ ] Depth chart renders
- [ ] Ladder view works
- [ ] Real-time updates
- [ ] Pair selector works
- [ ] Zoom/scroll works
- [ ] Performance acceptable

---

## Task 5.10: Create Arbitrage Page Layout

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Create the main Arbitrage page that combines signal table, security checks, and order book.

### Implementation Details

**Page Sections:**
1. Header with network stats
2. Network tabs
3. Signal table (main)
4. Side panel for details
5. Quick security check

**Layout Structure:**
- Full-width signal table
- Slide-out panel for signal details
- Modal for security checks
- Floating stats bar

**Network Stats:**
- Signals per network
- Total profit opportunity
- Average spread
- Last update time

**Signal Details Panel:**
- Full security report
- Order book preview
- Price history
- Action buttons (future)

**Responsive Behavior:**
- Desktop: Table with side panel
- Tablet: Stacked layout
- Mobile: Card-based signals

### Acceptance Criteria

- [ ] Page renders all sections
- [ ] Network tabs switch content
- [ ] Details panel opens
- [ ] Stats update in real-time
- [ ] Responsive on all devices
- [ ] Loading states handled

---

## Task 5.11: Implement Arbitrage Background Job

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create background job that continuously scans for arbitrage opportunities.

### Implementation Details

**Job Schedule:**
- Run every 60 seconds
- Scan all monitored tokens
- Update signal cache
- Broadcast new signals

**Scanning Process:**
1. Get token watchlist
2. For each token:
   a. Fetch DEX prices
   b. Fetch CEX prices
   c. Calculate spreads
   d. Check security (cached)
   e. Create signals if profitable
3. Update signal cache
4. Broadcast via WebSocket
5. Log statistics

**Token Watchlist Management:**
- Start with top 100 tokens
- Add user-requested tokens
- Remove inactive tokens
- Priority for high-volume tokens

**Rate Limit Management:**
- Distribute API calls over time
- Prioritize liquid pairs
- Use cached security data
- Queue low-priority checks

**Signal Expiry:**
- Signals expire after 5 minutes
- Remove stale signals
- Track signal age

### Acceptance Criteria

- [ ] Job runs on schedule
- [ ] Tokens scanned systematically
- [ ] Signals created correctly
- [ ] Cache updated
- [ ] WebSocket broadcast works
- [ ] Rate limits managed
- [ ] Stale signals cleaned up

---

## Summary

| Task | Title | Est. Hours | Priority |
|------|-------|------------|----------|
| 5.1 | Implement DEX Screener Price Service | 4 | P0 |
| 5.2 | Implement CoinGecko Price Service | 3 | P0 |
| 5.3 | Implement GoPlus Security Service | 4 | P0 |
| 5.4 | Implement Arbitrage Signal Detector | 5 | P0 |
| 5.5 | Implement Binance Order Book Service | 4 | P1 |
| 5.6 | Implement Arbitrage API Endpoints | 4 | P0 |
| 5.7 | Create Signal Table Component | 6 | P0 |
| 5.8 | Create Security Check Component | 4 | P0 |
| 5.9 | Create Order Book Visualization | 5 | P1 |
| 5.10 | Create Arbitrage Page Layout | 4 | P0 |
| 5.11 | Implement Arbitrage Background Job | 4 | P1 |

**Total Estimated Hours:** 47 hours (~6 working days)

---

## Next Phase

Upon completion of all arbitrage tasks, proceed to:
- **[06_CALCULATOR_CHARTS_TASKS.md](06_CALCULATOR_CHARTS_TASKS.md)** - Calculator & Charts Module
