# Arbot Pro - Development Tasks Index

## Master Task Reference Document

**Version:** 1.0  
**Date:** January 26, 2026  
**Purpose:** Comprehensive index of all development task documents for implementing Arbot Pro SaaS platform features

---

## Overview

This document serves as the master index for all development tasks required to integrate Arbot Pro arbitrage analytics features into the existing FanToken Swap application. Tasks are organized by module/feature for modularity and clear ownership.

Tasks combine both **frontend and backend** work to reduce fragmentation and provide clear end-to-end implementation guidance.

---

## Technology Stack

### Existing Stack (Preserved)

| Layer | Technology | Version |
|-------|------------|---------|
| **Frontend Framework** | React | 18+ |
| **Build Tool** | Vite | 5.x |
| **Styling** | TailwindCSS | 3.x |
| **Wallet Integration** | Wagmi | v3 |
| **State Management** | React Context | Native |
| **Backend Framework** | Express.js | 5.x |
| **Runtime** | Node.js | 20 LTS |

### New Technologies (To Be Added)

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Database** | SQLite (better-sqlite3) | Lightweight persistent storage |
| **Caching** | Redis (optional) | Session & data caching |
| **Auth** | JWT + bcrypt | Email authentication |
| **Payments** | Native Crypto (USDC/USDT/ETH) | Subscription via wallet |
| **Charts** | TradingView Widgets | Price & funding charts |
| **Real-time** | Socket.io | WebSocket connections |
| **Forms** | React Hook Form + Zod | Form validation |
| **State** | Zustand | Global state management |
| **Data Fetching** | SWR | API data caching |
| **Notifications** | Telegram Bot API | Alert delivery |

---

## Task Document Structure

Each task document follows this naming convention:
```
{NN}_{MODULE_NAME}_TASKS.md
```

Where `NN` is a two-digit sequence number indicating the recommended implementation order based on dependencies.

---

## Implementation Order & Dependencies

### Phase 1: Foundation (Weeks 1-2)

| Doc # | Document | Scope | Dependencies | Estimated Effort |
|-------|----------|-------|--------------|------------------|
| 01 | [01_FOUNDATION_SETUP_TASKS.md](01_FOUNDATION_SETUP_TASKS.md) | Project setup, SQLite, dependencies, routing | None | 4 days |
| 02 | [02_AUTH_WALLET_TASKS.md](02_AUTH_WALLET_TASKS.md) | Email auth, wallet linking, JWT, user settings | Foundation | 5 days |

### Phase 2: Core Features (Weeks 3-6)

| Doc # | Document | Scope | Dependencies | Estimated Effort |
|-------|----------|-------|--------------|------------------|
| 03 | [03_SUBSCRIPTION_PAYMENT_TASKS.md](03_SUBSCRIPTION_PAYMENT_TASKS.md) | Crypto payments, plans, pricing page | Auth & Wallet | 5 days |
| 04 | [04_FUTURES_MODULE_TASKS.md](04_FUTURES_MODULE_TASKS.md) | Funding rate scanner, exchange APIs, real-time data | Foundation | 6 days |
| 05 | [05_ARBITRAGE_MODULE_TASKS.md](05_ARBITRAGE_MODULE_TASKS.md) | DEX/CEX scanner, security checks, signals | Foundation | 6 days |

### Phase 3: Tools & Services (Weeks 7-10)

| Doc # | Document | Scope | Dependencies | Estimated Effort |
|-------|----------|-------|--------------|------------------|
| 06 | [06_CALCULATOR_CHARTS_TASKS.md](06_CALCULATOR_CHARTS_TASKS.md) | Backtesting, TradingView charts, data viz | Futures, Arbitrage | 5 days |
| 07 | [07_SERVICES_NOTIFICATIONS_TASKS.md](07_SERVICES_NOTIFICATIONS_TASKS.md) | Escrow, 2FA manager, Telegram bot, alerts | Auth & Wallet | 5 days |

### Phase 4: Polish & Launch (Weeks 11-14)

| Doc # | Document | Scope | Dependencies | Estimated Effort |
|-------|----------|-------|--------------|------------------|
| 08 | [08_UI_POLISH_RESPONSIVE_TASKS.md](08_UI_POLISH_RESPONSIVE_TASKS.md) | Mobile responsive, animations, UX improvements | All Modules | 4 days |
| 09 | [09_TESTING_DEPLOYMENT_TASKS.md](09_TESTING_DEPLOYMENT_TASKS.md) | Testing, security audit, CI/CD, production | All Modules | 5 days |

---

## Project Structure Overview

### Backend Structure (New Files)

```
backend/
├── index.js                    # Enhanced with new routes
├── config/
│   ├── database.js             # SQLite connection
│   ├── exchanges.js            # Exchange API config
│   └── constants.js            # App constants
├── routes/
│   ├── auth.js                 # NEW: Email auth routes
│   ├── wallet.js               # NEW: Wallet linking routes
│   ├── user.js                 # ENHANCED: User settings
│   ├── futures.js              # NEW: Funding rate routes
│   ├── arbitrage.js            # NEW: DEX/CEX routes
│   ├── calculator.js           # NEW: Calculator routes
│   ├── services.js             # NEW: Auxiliary services
│   ├── notifications.js        # NEW: Telegram/alerts
│   └── payments.js             # NEW: Crypto payment verification
├── services/
│   ├── authService.js          # NEW: Email auth logic
│   ├── fundingService.js       # NEW: Binance/Bybit data
│   ├── priceService.js         # NEW: CoinGecko/DEX Screener
│   ├── securityService.js      # NEW: GoPlus integration
│   ├── telegramBot.js          # NEW: Telegram alerts
│   └── stripeService.js        # NEW: Payments
├── middleware/
│   ├── auth.js                 # NEW: JWT verification
│   ├── requireWallet.js        # NEW: Wallet gate
│   ├── subscription.js         # NEW: Plan verification
│   └── rateLimiter.js          # NEW: Rate limiting
├── models/
│   └── index.js                # NEW: SQLite models
└── data/
    └── arbot.db                # NEW: SQLite database
```

### Frontend Structure (New Files)

```
frontend/src/
├── components/
│   ├── auth/                   # NEW: Login, signup, forgot password
│   ├── common/                 # NEW: Shared UI components
│   ├── charts/                 # NEW: TradingView, recharts
│   ├── futures/                # NEW: Funding scanner UI
│   ├── arbitrage/              # NEW: DEX/CEX scanner UI
│   ├── calculator/             # NEW: Backtest UI
│   ├── services/               # NEW: Escrow, 2FA, Telegram
│   ├── subscription/           # NEW: Pricing, checkout
│   └── layout/                 # NEW: Dashboard layout
├── pages/
│   ├── auth/                   # NEW: Auth pages
│   ├── FuturesPage.jsx         # NEW
│   ├── ArbitragePage.jsx       # NEW
│   ├── CalculatorPage.jsx      # NEW
│   ├── ServicesPage.jsx        # NEW
│   ├── SettingsPage.jsx        # NEW
│   └── PricingPage.jsx         # NEW
├── hooks/
│   ├── useAuth.js              # NEW: Email auth hook
│   ├── useRequireWallet.js     # NEW: Wallet gate hook
│   ├── useFunding.js           # NEW: Funding data
│   ├── useArbitrage.js         # NEW: Arbitrage signals
│   └── useSubscription.js      # NEW: Plan status
├── context/
│   ├── AuthContext.jsx         # NEW: Email auth state
│   └── SubscriptionContext.jsx # NEW: Plan state
└── services/
    ├── api.js                  # NEW: API client
    └── auth.js                 # NEW: Auth service
```

---

## API Endpoints Summary

### Authentication & Users

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Email/password login |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Complete password reset |
| GET | `/api/auth/session` | Get current session |
| POST | `/api/wallet/link` | Link wallet to account |
| DELETE | `/api/wallet/unlink` | Unlink wallet |
| GET | `/api/user/settings` | Get user settings |
| PUT | `/api/user/settings` | Update user settings |

### Futures Module

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/futures/funding-rates` | Get live funding rates |
| GET | `/api/futures/spreads` | Get funding spreads |
| GET | `/api/futures/history/:symbol` | Historical funding data |
| GET | `/api/futures/exchanges` | Supported exchanges |

### Arbitrage Module

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/arbitrage/signals` | Get arbitrage signals |
| GET | `/api/arbitrage/networks` | Network statistics |
| POST | `/api/arbitrage/security-check` | Token security check |
| GET | `/api/arbitrage/order-book` | Order book data |

### Subscriptions

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/subscriptions/plans` | Available plans |
| POST | `/api/subscriptions/checkout` | Initiate crypto payment |
| POST | `/api/subscriptions/verify` | Verify crypto payment |
| GET | `/api/subscriptions/current` | Current subscription |

---

## Free APIs Integration

| API | Purpose | Rate Limit |
|-----|---------|------------|
| **Binance Public API** | Funding rates, order books | 1200/min |
| **Bybit Public API** | Funding rates | 600/min |
| **CoinGecko** | Crypto prices | 10-30/min |
| **DEX Screener** | DEX prices, pairs | Generous |
| **GoPlus Security** | Token security checks | 100/day |
| **TradingView Widgets** | Embedded charts | Unlimited |

---

## Page Count Summary

| Module | Pages | Components |
|--------|-------|------------|
| Authentication | 4 | 10+ |
| Dashboard & Layout | 2 | 15+ |
| Futures | 3 | 12+ |
| Arbitrage | 3 | 15+ |
| Calculator & Charts | 2 | 10+ |
| Services | 4 | 12+ |
| Subscription | 2 | 8+ |
| Settings | 2 | 10+ |
| **TOTAL** | **22+** | **92+** |

---

## Timeline Summary

```
Week 1-2:   Foundation & Authentication
            ├── Project setup, SQLite, dependencies
            ├── Email authentication system
            ├── Wallet linking flow
            └── User settings

Week 3-4:   Subscription & Core Infrastructure
            ├── Crypto payment integration
            ├── Pricing page
            ├── UI framework (layouts, navigation)
            └── Shared components

Week 5-6:   Futures Module
            ├── Binance/Bybit API integration
            ├── Funding rate scanner
            ├── Real-time updates
            └── TradingView charts

Week 7-8:   Arbitrage Module
            ├── DEX Screener integration
            ├── GoPlus security checks
            ├── Signal detection
            └── DEX/CEX scanner UI

Week 9-10:  Calculator & Services
            ├── Backtesting engine
            ├── Telegram bot
            ├── Escrow service
            └── 2FA manager

Week 11-12: Polish & Optimization
            ├── Mobile responsiveness
            ├── Performance tuning
            ├── Bug fixes
            └── UX improvements

Week 13-14: Testing & Launch
            ├── Unit & integration tests
            ├── Security audit
            ├── Load testing
            └── Production deployment
```

---

## Key Integration Points

### Existing Code to Preserve

| Component | Location | Purpose |
|-----------|----------|---------|
| `ConnectWalletModal` | `components/` | Wallet connection UI |
| `useSwapLogic` | `hooks/` | Signature capture |
| `MultiChainAssetScanner` | `utils/` | Asset scanning |
| `NetworkContext` | `context/` | Chain management |
| Swap routes | `routes/swap.js` | Existing swap |
| Admin panel | `pages/AdminPanel.jsx` | Admin features |

### New Code Integration Points

| Integration | File(s) to Modify | Change Type |
|-------------|-------------------|-------------|
| New routes | `App.jsx` | Add routes |
| Navigation | `Navbar.jsx` | Add menu items |
| Backend routes | `index.js` | Mount new routers |
| Dependencies | `package.json` | Add packages |

---

## Success Criteria

| Criteria | Target |
|----------|--------|
| All P0 features implemented | 100% |
| All P1 features implemented | 90% |
| Existing features preserved | 100% |
| API response time | < 100ms |
| Mobile responsiveness | All pages |
| Test coverage | > 70% |
| Security audit passed | Yes |

---

## Next Steps

1. Begin with **[01_FOUNDATION_SETUP_TASKS.md](01_FOUNDATION_SETUP_TASKS.md)**
2. Follow task order to manage dependencies
3. Complete each task's acceptance criteria before proceeding
4. Maintain backward compatibility with existing features

---

**End of Index Document**
