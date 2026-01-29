# Arbot Pro - Calculator & Charts Module Tasks

## Module: Calculator & Data Visualization

**Document ID:** 06_CALCULATOR_CHARTS_TASKS.md  
**Phase:** 3 - Tools & Services  
**Priority:** HIGH  
**Estimated Effort:** 5 days  
**Dependencies:** 04_FUTURES_MODULE_TASKS.md, 05_ARBITRAGE_MODULE_TASKS.md

---

## Overview

This document covers the implementation of the Calculator module for backtesting arbitrage strategies and the Charts module for data visualization. Includes TradingView widget integration for professional charting.

---

## Reference Documents

- [PRD-ARBOT-PRO.md](../../PRD-ARBOT-PRO.md) - Section 5.4: Calculators & Backtesting
- [TradingView Widget Documentation](https://www.tradingview.com/widget/)
- [Recharts Documentation](https://recharts.org/)

---

## Task 6.1: Implement Backtest Calculation Service

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Backend Developer

### Description

Create a service that calculates backtesting results for funding rate arbitrage strategies using historical data.

### Implementation Details

**Backtest Configuration:**
```javascript
{
  asset: 'BTC',
  longExchange: 'binance',
  shortExchange: 'bybit',
  capital: 10000,
  leverage: 1,
  period: '30d',
  fees: {
    makerFee: 0.02,
    takerFee: 0.05,
    fundingFee: true
  }
}
```

**Calculation Process:**
1. Fetch historical funding rates for period
2. Simulate opening positions on both exchanges
3. For each funding payment:
   - Calculate funding received (short) vs paid (long)
   - Net funding = received - paid
   - Track cumulative P&L
4. Calculate final metrics

**Output Metrics:**

| Metric | Description |
|--------|-------------|
| Estimated APY | Annualized return |
| Win Rate | Percentage of profitable payments |
| Max Drawdown | Worst cumulative loss |
| Sharpe Ratio | Risk-adjusted return |
| Net P&L | Total profit/loss |
| Total Trades | Number of funding periods |

**P&L Calculation:**
- Gross profit = sum of net funding payments
- Trading fees = entry + exit fees
- Funding fees = if applicable
- Net P&L = gross - all fees

**Historical Data Source:**
- Use cached funding rate history
- If not available, fetch from exchange APIs
- Store for future calculations

### Acceptance Criteria

- [ ] Backtest runs with given config
- [ ] Uses real historical data
- [ ] Calculates all metrics correctly
- [ ] Fees properly deducted
- [ ] P&L history generated
- [ ] Handles missing data gracefully
- [ ] Results cached for repeat queries

---

## Task 6.2: Implement Calculator API Endpoints

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create API endpoints for running backtests and retrieving calculator results.

### Implementation Details

**Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/calculator/backtest` | Run backtest |
| GET | `/api/calculator/assets` | Available assets |
| GET | `/api/calculator/exchanges` | Exchange pairs |
| GET | `/api/calculator/history/:id` | Past backtest |

**Backtest Request:**
```json
{
  "asset": "BTC",
  "longExchange": "binance",
  "shortExchange": "bybit",
  "capital": 10000,
  "leverage": 1,
  "period": "30d"
}
```

**Backtest Response:**
```json
{
  "id": "bt_123",
  "config": {...},
  "result": {
    "estimatedAPY": 25.5,
    "winRate": 78.5,
    "maxDrawdown": 2.3,
    "sharpeRatio": 1.8,
    "netPnL": 850.00,
    "pnlHistory": [...]
  },
  "createdAt": "2026-01-26T12:00:00Z"
}
```

**Authorization:**
- All calculator endpoints require auth + wallet
- Premium features require higher plan

**Rate Limiting:**
- Limit backtest runs per user
- Cache results for identical configs

### Acceptance Criteria

- [ ] Backtest endpoint runs calculation
- [ ] Returns complete results
- [ ] Config validated
- [ ] Results stored for retrieval
- [ ] Rate limiting in place
- [ ] Authorization enforced

---

## Task 6.3: Implement Spread Checker Service

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create a quick spread checker that shows current spreads between exchanges for any asset.

### Implementation Details

**Service Functions:**

| Function | Description |
|----------|-------------|
| `getCurrentSpread(asset, exchanges)` | Real-time spread |
| `getSpreadHistory(asset, period)` | Historical spreads |
| `getAllSpreads(asset)` | All exchange pairs |

**Spread Calculation:**
For each exchange pair:
1. Get current funding rate on exchange A
2. Get current funding rate on exchange B
3. Spread = rate_B - rate_A
4. Direction = which to long/short

**Response Format:**
```json
{
  "asset": "BTC",
  "spreads": [
    {
      "exchangeA": "binance",
      "exchangeB": "bybit",
      "rateA": 0.0001,
      "rateB": 0.0008,
      "spread": 0.0007,
      "estimatedAPY": 255.5,
      "direction": {
        "long": "binance",
        "short": "bybit"
      }
    }
  ],
  "timestamp": "2026-01-26T12:00:00Z"
}
```

**Historical Spreads:**
- Use cached funding rate history
- Calculate spread at each timestamp
- Return time series data

### Acceptance Criteria

- [ ] Real-time spreads calculated
- [ ] All exchange pairs included
- [ ] Historical spreads available
- [ ] Direction indicated
- [ ] APY calculated
- [ ] Fast response time

---

## Task 6.4: Create Calculator Dashboard Component

**Priority:** P0 - Critical  
**Estimated Hours:** 6  
**Assignee:** Frontend Developer

### Description

Build the main calculator interface where users configure and run backtests.

### Implementation Details

**Component Structure:**
- `CalculatorDashboard` - Main container
- `ConfigPanel` - Input form
- `ResultsPanel` - Metrics display
- `PnLChart` - Profit chart
- `SpreadChecker` - Quick spread tool

**Configuration Form Fields:**

| Field | Type | Options |
|-------|------|---------|
| Asset | Select | BTC, ETH, etc. |
| Long Exchange | Select | Binance, Bybit, etc. |
| Short Exchange | Select | Different from long |
| Capital | Number | Min 100, Max 1M |
| Leverage | Number | 1-10x |
| Period | Select | 24h, 7d, 30d, 90d |

**Form Validation:**
- Long and short exchange must differ
- Capital within allowed range
- Valid asset/exchange combination

**Results Display:**
- Large APY number (hero metric)
- Win rate percentage
- Max drawdown percentage
- Sharpe ratio
- P&L in USD
- P&L chart

**Loading States:**
- Form disabled during calculation
- Progress indicator
- Estimated time remaining

### Acceptance Criteria

- [ ] Config form works
- [ ] Validation prevents invalid inputs
- [ ] Backtest runs on submit
- [ ] Loading state shown
- [ ] Results display correctly
- [ ] All metrics visible
- [ ] Chart renders

---

## Task 6.5: Create P&L Chart Component

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Build chart component to visualize cumulative P&L over the backtest period.

### Implementation Details

**Chart Library:** Recharts

**Chart Features:**
- Line chart for cumulative P&L
- Area fill under line
- Date/time x-axis
- USD y-axis
- Tooltip with details
- Zero line indicator

**Data Format:**
```javascript
[
  { timestamp: '2026-01-01', cumulativePnL: 0, dailyPnL: 0 },
  { timestamp: '2026-01-02', cumulativePnL: 25, dailyPnL: 25 },
  { timestamp: '2026-01-03', cumulativePnL: 45, dailyPnL: 20 },
  // ...
]
```

**Visual Design:**
- Positive P&L: green fill
- Negative periods: red sections
- Grid lines for readability
- Responsive sizing

**Additional Views:**
- Daily P&L bar chart
- Spread over time overlay
- Toggle between views

### Acceptance Criteria

- [ ] Chart renders P&L data
- [ ] Cumulative line shows correctly
- [ ] Colors indicate profit/loss
- [ ] Tooltip shows details
- [ ] Responsive sizing
- [ ] Multiple view options

---

## Task 6.6: Integrate TradingView Charts

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Integrate TradingView's free widget for professional-grade price charts.

### Implementation Details

**TradingView Widgets to Use:**
- Advanced Chart (main)
- Mini Symbol Overview (cards)
- Ticker Tape (optional header)

**Advanced Chart Integration:**
```jsx
// Basic TradingView widget embed
<div id="tradingview_chart" />
<script src="https://s3.tradingview.com/tv.js" />
new TradingView.widget({
  container_id: "tradingview_chart",
  symbol: "BINANCE:BTCUSDT",
  interval: "60",
  theme: "dark",
  style: "1",
  locale: "en"
});
```

**Component Structure:**
- `TradingViewChart` - Main chart wrapper
- `ChartSymbolSelector` - Symbol picker
- `ChartControls` - Interval, style options

**Chart Configuration:**

| Setting | Options |
|---------|---------|
| Theme | dark, light |
| Style | Candlestick, Line, Area |
| Interval | 1m, 5m, 15m, 1h, 4h, 1d |
| Indicators | MA, RSI, MACD |

**Symbol Mapping:**
Map internal symbols to TradingView format:
- BTC → BINANCE:BTCUSDT
- ETH → BINANCE:ETHUSDT
- etc.

**Responsive Behavior:**
- Full width in container
- Height adjusts to viewport
- Mobile-friendly controls

### Acceptance Criteria

- [ ] TradingView widget loads
- [ ] Symbol changes work
- [ ] Interval changes work
- [ ] Theme matches app
- [ ] Responsive sizing
- [ ] No CORS/embedding issues

---

## Task 6.7: Create Mini Chart Components

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Frontend Developer

### Description

Create smaller chart components for inline use in tables, cards, and dashboards.

### Implementation Details

**Mini Chart Types:**
- Sparkline (7-day price)
- Mini candlestick
- Funding rate history
- Spread history

**Sparkline Component:**
- Simple line chart
- No axes
- Color indicates direction
- Hover for value

**Use Cases:**
- Asset rows in tables
- Dashboard summary cards
- Quick spread visualization

**Data Requirements:**
- Last 24-168 data points
- Fetched with main data
- Cached for performance

**Libraries:**
- Recharts for custom
- TradingView mini widget

### Acceptance Criteria

- [ ] Sparklines render
- [ ] Color indicates trend
- [ ] Hover shows value
- [ ] Fast rendering
- [ ] Works in tables

---

## Task 6.8: Create Charts Page Layout

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Create dedicated charts page with full TradingView integration and additional analytics.

### Implementation Details

**Page Sections:**
1. Main TradingView chart (large)
2. Symbol selector
3. Quick stats panel
4. Funding rate chart (below)
5. Related assets

**Layout:**
- Chart takes 70% of page
- Side panel for controls/info
- Collapsible sections

**Chart Tabs:**
- Price Chart (TradingView)
- Funding Chart (custom)
- Spread Chart (custom)

**Symbol Navigation:**
- Search by name/symbol
- Favorites list
- Recently viewed
- Category filters

### Acceptance Criteria

- [ ] Page layout renders
- [ ] TradingView chart prominent
- [ ] Tabs switch chart types
- [ ] Symbol navigation works
- [ ] Related assets shown
- [ ] Responsive layout

---

## Task 6.9: Implement Calculator Page Layout

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Frontend Developer

### Description

Create the main Calculator page combining backtest configuration and results.

### Implementation Details

**Page Structure:**
1. Header with description
2. Config panel (left/top)
3. Results panel (right/bottom)
4. P&L chart (expandable)
5. Past backtests (optional)

**Layout Options:**
- Desktop: Side-by-side
- Mobile: Stacked

**Quick Actions:**
- Run backtest button
- Reset form
- Save result
- Share result (future)

**Past Backtests:**
- List of user's previous runs
- Click to view results
- Delete option

### Acceptance Criteria

- [ ] Page renders all sections
- [ ] Config and results linked
- [ ] Chart displays below results
- [ ] Past backtests accessible
- [ ] Responsive layout

---

## Task 6.10: Create Spread Analysis Charts

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Build charts specifically for visualizing spread data between exchanges.

### Implementation Details

**Chart Types:**
- Spread over time (line)
- Spread distribution (histogram)
- Exchange comparison (bar)
- Heatmap (time x exchange)

**Spread Over Time:**
- X-axis: Time
- Y-axis: Spread percentage
- Multiple exchange pairs

**Spread Distribution:**
- X-axis: Spread buckets
- Y-axis: Frequency
- Shows typical spreads

**Component Structure:**
- `SpreadAnalysis` - Container
- `SpreadTimeChart` - Time series
- `SpreadDistribution` - Histogram
- `ExchangeCompare` - Bar chart

**Data Requirements:**
- Historical spread data
- Aggregated statistics
- Multiple exchange pairs

### Acceptance Criteria

- [ ] Time series chart works
- [ ] Distribution shows patterns
- [ ] Multi-exchange comparison
- [ ] Interactive tooltips
- [ ] Responsive sizing

---

## Summary

| Task | Title | Est. Hours | Priority |
|------|-------|------------|----------|
| 6.1 | Implement Backtest Calculation Service | 5 | P0 |
| 6.2 | Implement Calculator API Endpoints | 3 | P0 |
| 6.3 | Implement Spread Checker Service | 3 | P1 |
| 6.4 | Create Calculator Dashboard Component | 6 | P0 |
| 6.5 | Create P&L Chart Component | 4 | P0 |
| 6.6 | Integrate TradingView Charts | 5 | P0 |
| 6.7 | Create Mini Chart Components | 3 | P1 |
| 6.8 | Create Charts Page Layout | 4 | P1 |
| 6.9 | Implement Calculator Page Layout | 3 | P0 |
| 6.10 | Create Spread Analysis Charts | 4 | P1 |

**Total Estimated Hours:** 40 hours (~5 working days)

---

## Next Phase

Upon completion of all calculator and chart tasks, proceed to:
- **[07_SERVICES_NOTIFICATIONS_TASKS.md](07_SERVICES_NOTIFICATIONS_TASKS.md)** - Services & Notifications Module
