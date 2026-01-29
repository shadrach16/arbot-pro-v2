# Arbot Pro - Futures Module Tasks

## Module: Futures (Funding Rate Arbitrage)

**Document ID:** 04_FUTURES_MODULE_TASKS.md  
**Phase:** 2 - Core Features  
**Priority:** HIGH  
**Estimated Effort:** 6 days  
**Dependencies:** 01_FOUNDATION_SETUP_TASKS.md, 02_AUTH_WALLET_TASKS.md

---

## Overview

This document covers the implementation of the Futures module, which provides real-time funding rate data from perpetual futures exchanges. This module uses **real data** from free public APIs (Binance, Bybit) to display funding rates, spreads, and arbitrage opportunities.

---

## Reference Documents

- [PRD-ARBOT-PRO.md](../../PRD-ARBOT-PRO.md) - Section 5.2: Futures Module
- [Binance Futures API](https://binance-docs.github.io/apidocs/futures/en/)
- [Bybit API Documentation](https://bybit-exchange.github.io/docs/)

---

## Task 4.1: Implement Binance Funding Rate Service

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create a service that fetches real-time funding rates from Binance Futures public API. No API key required for public endpoints.

### Implementation Details

**Data Source:** Binance Futures Public API

**Endpoints to Use:**
- `GET /fapi/v1/premiumIndex` - All funding rates
- `GET /fapi/v1/fundingRate` - Historical rates

**Service Functions:**

| Function | Description |
|----------|-------------|
| `getAllFundingRates()` | Fetch all current rates |
| `getFundingRateBySymbol(symbol)` | Fetch specific symbol |
| `getHistoricalRates(symbol, limit)` | Historical data |
| `getNextFundingTime(symbol)` | Time until next funding |

**Data Transformation:**
Transform Binance response to standardized format:
- Exchange name: 'binance'
- Symbol normalization (BTCUSDT)
- Rate as decimal (0.0001 = 0.01%)
- Timestamps to Date objects
- Calculate APY from rate and interval

**Rate Limiting:**
- Binance allows 1200 requests/minute
- Implement request queue if needed
- Cache responses for 30 seconds minimum

**Error Handling:**
- Network timeout handling
- Rate limit detection
- API error parsing
- Fallback to cached data

### Acceptance Criteria

- [ ] Fetches all Binance funding rates
- [ ] Data transformed to standard format
- [ ] Historical rates available
- [ ] Next funding time calculated
- [ ] APY calculated from rate
- [ ] Rate limiting respected
- [ ] Errors handled gracefully

---

## Task 4.2: Implement Bybit Funding Rate Service

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create a service that fetches real-time funding rates from Bybit public API. Similar structure to Binance service.

### Implementation Details

**Data Source:** Bybit V5 API

**Endpoints to Use:**
- `GET /v5/market/tickers?category=linear` - All linear perpetuals
- `GET /v5/market/funding/history` - Historical rates

**Service Functions:**

| Function | Description |
|----------|-------------|
| `getAllFundingRates()` | Fetch all current rates |
| `getFundingRateBySymbol(symbol)` | Fetch specific symbol |
| `getHistoricalRates(symbol, limit)` | Historical data |

**Data Transformation:**
Transform Bybit response to match Binance format:
- Exchange name: 'bybit'
- Symbol normalization
- Rate as decimal
- Timestamp conversion
- APY calculation

**Differences from Binance:**
- Different response structure
- Different field names
- Different rate format

### Acceptance Criteria

- [ ] Fetches all Bybit funding rates
- [ ] Data transformed to standard format
- [ ] Matches Binance output format
- [ ] Historical rates available
- [ ] Rate limiting respected
- [ ] Errors handled gracefully

---

## Task 4.3: Implement Funding Rate Aggregator

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create an aggregator service that combines funding rates from multiple exchanges, calculates spreads, and identifies arbitrage opportunities.

### Implementation Details

**Aggregator Functions:**

| Function | Description |
|----------|-------------|
| `getAllRates()` | Combined rates from all exchanges |
| `getSpreadOpportunities()` | Calculate cross-exchange spreads |
| `getRatesByAsset(asset)` | All rates for one asset |
| `getTopSpreads(limit)` | Best opportunities |

**Spread Calculation:**
For each asset present on multiple exchanges:
1. Find highest funding rate (short this exchange)
2. Find lowest funding rate (long this exchange)
3. Calculate spread: `highRate - lowRate`
4. Calculate estimated APY from spread
5. Assign risk score based on liquidity

**Data Structure for Spread:**
```javascript
{
  asset: 'BTC',
  longExchange: 'binance',
  shortExchange: 'bybit',
  longRate: 0.0001,
  shortRate: 0.0008,
  spread: 0.0007,  // 0.07%
  estimatedAPY: 255.5,  // Annualized
  nextPaymentIn: 3600,  // seconds
  riskScore: 2  // 1-5 scale
}
```

**Risk Scoring:**
- Based on exchange reliability
- Based on liquidity/volume
- Based on spread volatility

**Caching:**
- Cache combined results for 30 seconds
- Background job to refresh data
- Serve cached data during refresh

### Acceptance Criteria

- [ ] Aggregates rates from all exchanges
- [ ] Spreads calculated correctly
- [ ] APY estimation accurate
- [ ] Risk scores assigned
- [ ] Top opportunities sorted
- [ ] Caching implemented
- [ ] Works with 2+ exchanges

---

## Task 4.4: Create Funding Rate Cache System

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Implement a caching layer for funding rate data to reduce API calls and improve response times.

### Implementation Details

**Cache Strategy:**
- In-memory cache for hot data
- SQLite for historical persistence
- Background job for regular updates

**Cache Keys:**
- `funding:current:{exchange}` - Current rates per exchange
- `funding:spreads` - Calculated spreads
- `funding:history:{symbol}` - Historical rates

**Cache TTLs:**
| Data Type | TTL |
|-----------|-----|
| Current rates | 30 seconds |
| Calculated spreads | 30 seconds |
| Historical data | 1 hour |
| Exchange list | 24 hours |

**Background Job:**
- Run every 30 seconds
- Fetch from all exchanges
- Update cache
- Broadcast to WebSocket clients

**SQLite Storage:**
Store historical snapshots for:
- Backtest calculations
- Historical charts
- Trend analysis

### Acceptance Criteria

- [ ] In-memory cache works
- [ ] Cache refreshes automatically
- [ ] Historical data persisted
- [ ] API calls minimized
- [ ] Cache invalidation works
- [ ] Background job runs reliably

---

## Task 4.5: Implement Funding Rate API Endpoints

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create REST API endpoints for frontend to access funding rate data.

### Implementation Details

**Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/futures/funding-rates` | All current rates |
| GET | `/api/futures/spreads` | Spread opportunities |
| GET | `/api/futures/history/:symbol` | Historical rates |
| GET | `/api/futures/exchanges` | Supported exchanges |

**Query Parameters for funding-rates:**
- `exchanges` - Filter by exchanges (comma-separated)
- `symbols` - Filter by symbols (comma-separated)
- `minRate` - Minimum funding rate
- `limit` - Number of results

**Query Parameters for spreads:**
- `minSpread` - Minimum spread threshold
- `assets` - Filter by assets
- `sortBy` - Sort field (spread, apy, risk)
- `limit` - Number of results

**Query Parameters for history:**
- `exchange` - Exchange to query
- `period` - Time period (24h, 7d, 30d)
- `interval` - Data interval (1h, 4h, 1d)

**Response Format:**
```json
{
  "data": [...],
  "meta": {
    "lastUpdated": "2026-01-26T12:00:00Z",
    "count": 100,
    "cached": true
  }
}
```

**Authorization:**
- `/api/futures/exchanges` - Public
- `/api/futures/funding-rates` - Requires auth + wallet
- `/api/futures/spreads` - Requires auth + wallet + dex_cex plan
- `/api/futures/history/*` - Requires auth + wallet + dex_cex plan

### Acceptance Criteria

- [ ] All endpoints return correct data
- [ ] Query parameters filter correctly
- [ ] Pagination works
- [ ] Authorization enforced
- [ ] Response format consistent
- [ ] Cached data served fast
- [ ] Errors handled properly

---

## Task 4.6: Create Funding Scanner Component

**Priority:** P0 - Critical  
**Estimated Hours:** 6  
**Assignee:** Frontend Developer

### Description

Build the main Funding Scanner component that displays real-time funding rates in a sortable, filterable table.

### Implementation Details

**Component Structure:**
- `FundingScanner` - Main container
- `FundingScannerHeader` - Title, filters
- `FundingTable` - Data table
- `FundingRow` - Individual row
- `ExchangeFilter` - Exchange checkboxes
- `AssetSearch` - Symbol search
- `SortControls` - Sort options

**Table Columns:**

| Column | Description | Sortable |
|--------|-------------|----------|
| Asset | Trading pair symbol | Yes |
| Exchange | Exchange name | Yes |
| Rate | Current funding rate | Yes |
| APY | Annualized yield | Yes |
| Next Funding | Countdown timer | Yes |
| Mark Price | Current price | Yes |
| Volume 24h | Trading volume | Yes |

**Features:**
- Real-time data updates (via polling or WebSocket)
- Sort by any column
- Filter by exchange
- Search by asset name
- Rate color coding (positive/negative)
- Countdown timer updates

**Data Fetching:**
- Use SWR for data fetching
- Auto-refresh every 30 seconds
- Manual refresh button
- Loading and error states

**Visual Design:**
- Positive rates: green text
- Negative rates: red text
- Countdown: yellow when < 5 mins
- Row hover highlight

### Acceptance Criteria

- [ ] Table displays all funding rates
- [ ] Sorting works on all columns
- [ ] Filtering by exchange works
- [ ] Search filters assets
- [ ] Data refreshes automatically
- [ ] Countdown timers tick down
- [ ] Rate colors applied
- [ ] Responsive on mobile

---

## Task 4.7: Create Spread Opportunities Component

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Build component to display funding rate spread opportunities between exchanges.

### Implementation Details

**Component Structure:**
- `SpreadOpportunities` - Container
- `SpreadCard` - Individual opportunity
- `SpreadTable` - Table view
- `SpreadFilters` - Min spread, assets

**Spread Card Content:**
- Asset name and icon
- Long exchange (low rate)
- Short exchange (high rate)
- Current spread percentage
- Estimated APY
- Next payment countdown
- Risk indicator

**Card Design:**
- Visual representation of long/short
- Color-coded spread (higher = greener)
- Pulse animation for high spreads
- Quick-action buttons (future: execute)

**Sorting Options:**
- Highest spread first
- Highest APY first
- Soonest payment first
- Lowest risk first

**Filtering:**
- Minimum spread threshold
- Specific assets
- Specific exchanges
- Hide risky opportunities

### Acceptance Criteria

- [ ] Spread cards display correctly
- [ ] APY calculated and shown
- [ ] Countdown timer works
- [ ] Risk indicator visible
- [ ] Sorting works
- [ ] Filtering works
- [ ] Real-time updates
- [ ] Responsive layout

---

## Task 4.8: Create Historical Funding Chart

**Priority:** P1 - High  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Build chart component to visualize historical funding rates over time.

### Implementation Details

**Chart Library:** TradingView Lightweight Charts or Recharts

**Chart Types:**
- Line chart for single asset
- Multi-line for exchange comparison
- Bar chart for rate distribution

**Chart Features:**
- Zoom and pan
- Time period selection (24h, 7d, 30d, 90d)
- Multiple exchanges overlay
- Tooltip with details
- Average line indicator

**Component Structure:**
- `FundingChart` - Main chart
- `ChartControls` - Period, exchange selectors
- `ChartLegend` - Exchange colors
- `ChartTooltip` - Hover details

**TradingView Integration (Alternative):**
If using TradingView widget:
- Embed TradingView chart
- Configure for crypto futures
- Custom indicators for funding

**Data Requirements:**
- Historical funding rates from API
- Aggregated by time interval
- Formatted for chart library

### Acceptance Criteria

- [ ] Chart renders historical data
- [ ] Time periods selectable
- [ ] Multiple exchanges displayed
- [ ] Zoom/pan works
- [ ] Tooltip shows details
- [ ] Legend identifies exchanges
- [ ] Responsive sizing

---

## Task 4.9: Create Futures Page Layout

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Create the main Futures page that combines all futures-related components into a cohesive layout.

### Implementation Details

**Page Sections:**
1. Header with title and description
2. Exchange status indicators
3. Funding scanner table (main content)
4. Spread opportunities panel
5. Historical chart (expandable)
6. Quick stats summary

**Layout Options:**
- Tab-based: Scanner | Spreads | History
- Dashboard: All sections visible
- Hybrid: Scanner main, others in panels

**Quick Stats:**
- Total opportunities
- Average spread
- Best current spread
- Time to next funding

**Exchange Status:**
- Show which exchanges are online
- Last update time per exchange
- Warning if data stale

**Responsive Behavior:**
- Desktop: Multi-column layout
- Tablet: Stacked panels
- Mobile: Tab navigation

### Acceptance Criteria

- [ ] All sections render correctly
- [ ] Navigation between sections
- [ ] Quick stats calculated
- [ ] Exchange status shown
- [ ] Responsive on all devices
- [ ] Loading states handled
- [ ] Error states handled

---

## Task 4.10: Implement WebSocket for Real-time Updates

**Priority:** P1 - High  
**Estimated Hours:** 5  
**Assignee:** Full Stack

### Description

Implement WebSocket connection for pushing real-time funding rate updates to the frontend.

### Implementation Details

**Backend WebSocket Server:**
- Socket.io server setup
- Room-based subscriptions
- Broadcast funding updates
- Handle connection/disconnection

**Rooms/Channels:**
- `funding:all` - All updates
- `funding:binance` - Exchange-specific
- `funding:spreads` - Spread updates

**Event Types:**

| Event | Payload | Direction |
|-------|---------|-----------|
| `subscribe` | { channels } | Client → Server |
| `unsubscribe` | { channels } | Client → Server |
| `funding:update` | { rates } | Server → Client |
| `spread:update` | { spreads } | Server → Client |

**Update Frequency:**
- Funding rates: Every 30 seconds
- Spreads: Every 30 seconds
- Prices: Every 5 seconds (if needed)

**Frontend Integration:**
- Socket.io client setup
- Auto-reconnect on disconnect
- Update local state on message
- Fallback to polling if WS fails

**Authentication:**
- Verify JWT on connection
- Check subscription level
- Disconnect on token expiry

### Acceptance Criteria

- [ ] WebSocket server runs
- [ ] Clients can subscribe to channels
- [ ] Updates broadcast on schedule
- [ ] Frontend receives and renders updates
- [ ] Auto-reconnect works
- [ ] Authentication required
- [ ] Fallback to polling works

---

## Task 4.11: Implement Funding Rate Background Job

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create background job that regularly fetches funding rates from all exchanges and updates cache.

### Implementation Details

**Job Configuration:**
- Run every 30 seconds
- Fetch from all configured exchanges
- Update cache with new data
- Broadcast to WebSocket clients
- Log any failures

**Job Execution:**
1. Start job timer
2. Fetch from Binance
3. Fetch from Bybit
4. Aggregate and calculate spreads
5. Update cache
6. Broadcast via WebSocket
7. Log completion

**Error Handling:**
- Individual exchange failures shouldn't block others
- Log failed exchanges
- Alert if all exchanges fail
- Continue with cached data

**Monitoring:**
- Track fetch success rate
- Track update latency
- Alert on consecutive failures

### Acceptance Criteria

- [ ] Job runs every 30 seconds
- [ ] All exchanges fetched
- [ ] Cache updated
- [ ] WebSocket broadcast sent
- [ ] Individual failures handled
- [ ] Monitoring in place

---

## Summary

| Task | Title | Est. Hours | Priority |
|------|-------|------------|----------|
| 4.1 | Implement Binance Funding Rate Service | 4 | P0 |
| 4.2 | Implement Bybit Funding Rate Service | 4 | P0 |
| 4.3 | Implement Funding Rate Aggregator | 4 | P0 |
| 4.4 | Create Funding Rate Cache System | 3 | P1 |
| 4.5 | Implement Funding Rate API Endpoints | 4 | P0 |
| 4.6 | Create Funding Scanner Component | 6 | P0 |
| 4.7 | Create Spread Opportunities Component | 5 | P0 |
| 4.8 | Create Historical Funding Chart | 5 | P1 |
| 4.9 | Create Futures Page Layout | 4 | P0 |
| 4.10 | Implement WebSocket Real-time Updates | 5 | P1 |
| 4.11 | Implement Funding Rate Background Job | 3 | P1 |

**Total Estimated Hours:** 47 hours (~6 working days)

---

## Next Phase

Upon completion of all futures tasks, proceed to:
- **[05_ARBITRAGE_MODULE_TASKS.md](05_ARBITRAGE_MODULE_TASKS.md)** - DEX/CEX Arbitrage Module
