# Product Requirements Document (PRD)
# Arbot Pro - Crypto Arbitrage Analytics Platform

**Version:** 1.0  
**Date:** January 26, 2026  
**Author:** Development Team  
**Status:** Draft

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Project Overview](#2-project-overview)
3. [Goals & Objectives](#3-goals--objectives)
4. [Target Audience](#4-target-audience)
5. [Feature Requirements](#5-feature-requirements)
6. [Technical Architecture](#6-technical-architecture)
7. [Database Design](#7-database-design)
8. [API Specifications](#8-api-specifications)
9. [Frontend Structure](#9-frontend-structure)
10. [Authentication & Authorization](#10-authentication--authorization)
11. [Subscription & Pricing](#11-subscription--pricing)
12. [Integration Strategy](#12-integration-strategy)
13. [Non-Functional Requirements](#13-non-functional-requirements)
14. [Risk Assessment](#14-risk-assessment)
15. [Timeline & Milestones](#15-timeline--milestones)

---

## 1. Executive Summary

### 1.1 Vision Statement

Transform the existing FanToken Swap application into **Arbot Pro** — a comprehensive crypto arbitrage analytics SaaS platform that provides traders with powerful tools for identifying market inefficiencies across Spot, CEX, DEX, and Futures markets.

### 1.2 Key Proposition

Arbot Pro will be the leading analytical platform for crypto arbitrage traders, offering:
- **Funding Rate Arbitrage Scanner** for perpetual futures
- **DEX/CEX Arbitrage Scanner** across 5,000+ liquidity pools
- **Advanced Calculators & Backtesting Engine**
- **Auxiliary Trading Services** (Escrow, 2FA, Notifications)
- **Real-time Charts & Market Data**
- **Existing Swap Functionality** (maintained as-is)

### 1.3 Business Model

- **Freemium Model** with tiered subscriptions
- Free tier for basic tools
- Paid tiers ($99-$198.5/month) for advanced features
- Revenue through subscriptions and premium services

---

## 2. Project Overview

### 2.1 Current State Analysis

The existing application is a crypto swap platform with:

| Component | Current State |
|-----------|---------------|
| **Frontend** | React 18, Vite, TailwindCSS, Wagmi v3 |
| **Backend** | Express.js 5, Node.js |
| **Data Storage** | JSON Files |
| **Wallet Support** | MetaMask, WalletConnect, Phantom, Coinbase |
| **Chains** | Ethereum, BNB Chain, Polygon, Solana |
| **Features** | Swap UI, Portfolio, Admin Panel, Airdrop |

### 2.2 Target State

| Component | Target State |
|-----------|--------------|
| **Frontend** | Enhanced with arbitrage modules, charts, dashboards |
| **Backend** | Expanded with real-time data feeds, WebSocket support |
| **Data Storage** | SQLite (lightweight, file-based) + Redis for caching |
| **New Features** | Futures Scanner, DEX/CEX Scanner, Calculators, Services |
| **Auth System** | Email/Password + Wallet connection for tool access |
| **Payments** | Native crypto payments (USDC/USDT/ETH) via connected wallet |

### 2.3 Data Strategy: Real vs Simulated

> **Hybrid Approach**: Use **real data** from free APIs where available, and **simulated data** only for complex/expensive integrations.

| Data Type | Source | Implementation |
|-----------|--------|----------------|
| **Price Charts** | TradingView Widgets (FREE) | Real - embedded charts |
| **Crypto Prices** | CoinGecko API (FREE) | Real - already exists |
| **Funding Rates** | Binance/Bybit Public APIs (FREE) | Real - public endpoints |
| **Basic DEX Prices** | DEX Screener API (FREE) | Real - public endpoints |
| **Order Books** | Binance WebSocket (FREE) | Real - public streams |
| **Security Checks** | GoPlus API (FREE tier) | Real - token security |
| **Complex Arbitrage** | Simulated | Mock - requires paid APIs |
| **Historical Backtest** | Pre-calculated | Mock - compute intensive |

### 2.4 Authentication Strategy

**Dual Authentication Approach**: Email-based account authentication + Wallet connection for tool access.

| Layer | Method | Purpose |
|-------|--------|----------|
| **Account Auth** | Email/Password | User registration, login, account management |
| **Tool Access** | Wallet Connection | Access to arbitrage tools, signature capture |

**Authentication Flow**:

1. User registers/logs in with email and password
2. User accesses dashboard and basic account features
3. To use arbitrage tools, user must connect wallet
4. Wallet connection uses existing implementation (MetaMask, WalletConnect, Phantom)
5. User signs message to verify wallet ownership
6. Signature data is captured for user verification
7. Wallet is linked to user account for future sessions

### 2.5 Scope

**In Scope:**
- New arbitrage analytics features
- Real data from free APIs (CoinGecko, Binance, TradingView)
- Email-based authentication for user accounts
- Wallet connection for tool access (using existing connect flow)
- User settings and configuration management
- Crypto payment subscription system (USDC/USDT/ETH)
- SQLite database for lightweight storage
- TradingView embedded charts
- New UI pages and components
- Telegram notification system
- Mobile-responsive design
- Wallet signature capture for tool features

**Out of Scope:**
- Modification of existing swap functionality
- Paid exchange API integrations (phase 2)
- Automated trade execution (phase 2)
- Native mobile applications (phase 2)
- Fiat payment processing (Stripe/PayPal)

---

## 3. Goals & Objectives

### 3.1 Business Goals

| Goal | Metric | Target |
|------|--------|--------|
| User Acquisition | Monthly Active Users | 5,000+ in 6 months |
| Revenue | MRR | $50,000 in 6 months |
| Conversion | Free to Paid | 5% conversion rate |
| Retention | Monthly Churn | < 5% |

### 3.2 Product Goals

1. **Comprehensive Coverage**: Monitor 17+ exchanges, 5,000+ pools
2. **Real-time Data**: < 1 second latency for price updates
3. **User Experience**: Intuitive interface for all skill levels
4. **Reliability**: 99.9% uptime for critical features
5. **Security**: Enterprise-grade security for user data

### 3.3 Technical Goals

1. Maintain existing swap functionality without regression
2. Implement scalable microservices architecture
3. Achieve sub-100ms API response times
4. Support 10,000+ concurrent WebSocket connections
5. Zero-downtime deployments

---

## 4. Target Audience

### 4.1 User Personas

#### Persona 1: Professional Arbitrageur
- **Profile**: Full-time crypto trader, 3+ years experience
- **Needs**: Real-time data, advanced calculators, API access
- **Pain Points**: Manual monitoring across exchanges, slow alerts
- **Subscription**: Ultimate ($198.5/month)

#### Persona 2: Part-time Trader
- **Profile**: Side income from crypto, 1-2 years experience
- **Needs**: Easy-to-use scanner, clear signals, mobile alerts
- **Pain Points**: Information overload, missing opportunities
- **Subscription**: Standard ($99/month)

#### Persona 3: Beginner Trader
- **Profile**: Learning crypto trading, < 1 year experience
- **Needs**: Educational content, simple tools, low risk
- **Pain Points**: Complex interfaces, unclear strategies
- **Subscription**: Free tier

### 4.2 Market Size

- **Total Addressable Market (TAM)**: 300M+ crypto traders globally
- **Serviceable Addressable Market (SAM)**: 10M active arbitrage traders
- **Serviceable Obtainable Market (SOM)**: 50,000 users in Year 1

---

## 5. Feature Requirements

### 5.1 Core Features Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         ARBOT PRO                               │
├──────────────┬──────────────┬───────────────┬──────────────────┤
│   FUTURES    │  ARBITRAGE   │  CALCULATORS  │    SERVICES      │
│   (Funding)  │  (DEX/CEX)   │               │                  │
├──────────────┼──────────────┼───────────────┼──────────────────┤
│ Funding Rate │ DEX Scanner  │ Profit Calc   │ Crypto Escrow    │
│ Scanner      │              │               │                  │
├──────────────┼──────────────┼───────────────┼──────────────────┤
│ Historical   │ CEX Scanner  │ Backtesting   │ 2FA Manager      │
│ Data Charts  │              │ Engine        │                  │
├──────────────┼──────────────┼───────────────┼──────────────────┤
│ Real-time    │ Order Book   │ APY Estimator │ Telegram Alerts  │
│ Alerts       │ Analysis     │               │                  │
├──────────────┼──────────────┼───────────────┼──────────────────┤
│ Exchange     │ Security     │ Risk Analysis │ SMS Forwarding   │
│ Comparison   │ Checks       │               │                  │
└──────────────┴──────────────┴───────────────┴──────────────────┘
                              │
              ┌───────────────┴───────────────┐
              │          CHARTS               │
              ├───────────────────────────────┤
              │ Price Charts | Spread Charts  │
              │ Funding History | Volume      │
              └───────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              │      EXISTING FEATURES        │
              ├───────────────────────────────┤
              │ Swap | Portfolio | Admin      │
              └───────────────────────────────┘
```

---

### 5.2 Module 1: Futures (Funding Rate Arbitrage)

#### 5.2.1 Funding Rate Scanner

**Description**: Real-time scanner tracking funding rates across 17+ perpetual futures exchanges.

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-1.1 | Display live funding rates for all supported assets | P0 | *Real - Binance/Bybit API* |
| FR-1.2 | Calculate spread between exchanges | P0 | *Real - calculated* |
| FR-1.3 | Show next funding payment countdown | P0 | *Real timer* |
| FR-1.4 | Estimate APY based on current rates | P0 | *Real - calculated* |
| FR-1.5 | Filter by exchange, asset, minimum spread | P1 | *Real UI* |
| FR-1.6 | Sort by spread, APY, volume, asset | P1 | *Real UI* |
| FR-1.7 | Show historical funding data (7d, 30d, 90d) | P1 | *Real - cached data* |
| FR-1.8 | Display exchange health/status indicators | P2 | *Real - ping check* |
| FR-1.9 | **Require wallet connection to view scanner** | P0 | *Uses existing flow* |

**Supported Exchanges**:
1. Binance Futures
2. Bybit Futures
3. BingX Futures
4. Gate.io Futures
5. HTX Futures
6. MEXC Futures
7. Deribit Futures
8. WhiteBIT Futures
9. CoinEx Futures
10. XT.COM Futures
11. LBank Futures
12. Hyperliquid
13. Aster
14. Paradex
15. Lighter
16. Drift
17. BitMart Futures

**Data Model**:

```typescript
interface FundingRate {
  id: string;
  exchange: string;
  symbol: string;
  fundingRate: number;
  fundingInterval: number; // hours
  nextFundingTime: Date;
  markPrice: number;
  indexPrice: number;
  openInterest: number;
  volume24h: number;
  updatedAt: Date;
}

interface FundingSpread {
  id: string;
  asset: string;
  longExchange: string;
  shortExchange: string;
  spread: number; // basis points
  estimatedAPY: number;
  longRate: number;
  shortRate: number;
  nextPaymentIn: number; // seconds
  riskScore: number;
}
```

**UI Components**:
- `FundingScanner` - Main scanner table
- `FundingChart` - Historical funding rate chart
- `SpreadCard` - Individual spread opportunity card
- `ExchangeFilter` - Exchange selection filter
- `FundingCountdown` - Next payment timer
- `APYCalculator` - Inline APY estimation

#### 5.2.2 Funding Historical Data

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-1.9 | Chart funding rate history per asset/exchange | P1 |
| FR-1.10 | Compare rates between exchanges on same chart | P1 |
| FR-1.11 | Export historical data as CSV | P2 |
| FR-1.12 | Show average rates over time periods | P1 |
| FR-1.13 | Identify recurring patterns/trends | P2 |

#### 5.2.3 Funding Notifications

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-1.14 | Telegram alerts for high spreads | P0 |
| FR-1.15 | Customizable threshold settings | P1 |
| FR-1.16 | Alert before funding payment (5min, 15min) | P1 |
| FR-1.17 | Volatility/spread change alerts | P2 |
| FR-1.18 | Email notifications (optional) | P2 |

---

### 5.3 Module 2: DEX/CEX Arbitrage Scanner

#### 5.3.1 DEX Scanner

**Description**: Automated arbitrage detection between DEX and CEX exchanges across 4+ blockchains.

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-2.1 | Scan 5,000+ liquidity pools across chains | P0 | *Real - DEX Screener API* |
| FR-2.2 | Real-time price comparison DEX vs CEX | P0 | *Real - combined APIs* |
| FR-2.3 | Calculate profit after fees (gas, trading) | P0 | *Real - calculated* |
| FR-2.4 | Show 24h profit volume statistics | P0 | *Simulated stats* |
| FR-2.5 | Filter by chain, DEX, profit threshold | P1 | *Real UI* |
| FR-2.6 | Security checks (honeypot, hidden fees) | P0 | *Real - GoPlus API* |
| FR-2.7 | Order book depth analysis | P1 | *Real - Binance WS* |
| FR-2.8 | Deposit/withdrawal status per exchange | P1 | *Real - exchange APIs* |
| FR-2.9 | **Require wallet connection + signature for access** | P0 | *Uses existing flow* |
| FR-2.10 | **Capture wallet signature on feature access** | P0 | *Existing implementation* |

**Supported Networks**:
- Ethereum Mainnet
- Binance Smart Chain (BSC)
- Polygon
- Arbitrum

**Supported DEXes**:
1. Uniswap V2/V3
2. SushiSwap
3. PancakeSwap
4. Curve Finance
5. Balancer
6. QuickSwap
7. Camelot
8. Trader Joe
9. SpookySwap

**Supported CEXes**:
1. Binance
2. Coinbase
3. Bybit
4. OKX
5. Kraken
6. KuCoin
7. Gate.io

**Data Model**:

```typescript
interface ArbitrageSignal {
  id: string;
  asset: string;
  network: string;
  dexName: string;
  dexPrice: number;
  cexName: string;
  cexPrice: number;
  spreadPercent: number;
  profitUsd: number;
  gasCostUsd: number;
  netProfitUsd: number;
  liquidityUsd: number;
  contractAddress: string;
  isHoneypot: boolean;
  hiddenFee: number;
  securityScore: number;
  timestamp: Date;
}

interface NetworkStats {
  network: string;
  signalCount24h: number;
  profitVolume24h: number;
  avgSpread: number;
  topAssets: string[];
}
```

**UI Components**:
- `DexCexScanner` - Main signal table
- `NetworkSelector` - Blockchain filter tabs
- `SignalCard` - Individual opportunity card
- `SecurityBadge` - Contract security indicator
- `ProfitCalculator` - Quick profit estimation
- `OrderBookView` - Depth visualization

#### 5.3.2 CEX Order Book Analysis

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-2.9 | Real-time order book visualization | P1 |
| FR-2.10 | Cross-exchange order book comparison | P1 |
| FR-2.11 | Depth analysis and liquidity scoring | P2 |
| FR-2.12 | Spread alerts based on order book changes | P2 |
| FR-2.13 | Support for major CEX WebSocket feeds | P1 |

#### 5.3.3 Security & Verification

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-2.14 | Automated honeypot detection | P0 |
| FR-2.15 | Hidden commission/tax detection | P0 |
| FR-2.16 | Contract verification status check | P1 |
| FR-2.17 | Liquidity lock status | P2 |
| FR-2.18 | Owner/admin wallet analysis | P2 |

---

### 5.4 Module 3: Calculators & Backtesting

#### 5.4.1 Arbitrage Calculator

**Description**: Advanced calculator for estimating arbitrage profits with backtesting capabilities.

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-3.1 | Input: Asset, exchanges, capital, leverage | P0 | *Real UI* |
| FR-3.2 | Output: Estimated APY, win rate, max drawdown | P0 | *Real - from live rates* |
| FR-3.3 | Historical simulation (24h, 7d, 30d, 90d) | P0 | *Cached historical data* |
| FR-3.4 | Cumulative PnL chart visualization | P0 | *TradingView widget* |
| FR-3.5 | Spread volatility analysis | P1 | *Calculated* |
| FR-3.6 | Sharpe ratio calculation | P1 | *Calculated* |
| FR-3.7 | Profit probability distribution | P1 | *Calculated from data* |
| FR-3.8 | Export results as PDF/CSV | P2 | *Real export* |
| FR-3.9 | **Require wallet connection to run simulations** | P0 | *Uses existing flow* |

**Data Model**:

```typescript
interface BacktestConfig {
  asset: string;
  longExchange: string;
  shortExchange: string;
  capital: number;
  leverage: number;
  period: '24h' | '7d' | '30d' | '90d';
  fees: {
    makerFee: number;
    takerFee: number;
    fundingFee: number;
  };
}

interface BacktestResult {
  id: string;
  config: BacktestConfig;
  estimatedAPY: number;
  winRate: number;
  maxDrawdown: number;
  sharpeRatio: number;
  netPnL: number;
  totalTrades: number;
  profitableTrades: number;
  pnlHistory: PnLPoint[];
  spreadHistory: SpreadPoint[];
  createdAt: Date;
}

interface PnLPoint {
  timestamp: Date;
  cumulativePnL: number;
  dailyPnL: number;
}
```

**UI Components**:
- `CalculatorDashboard` - Main calculator interface
- `AssetSelector` - Asset dropdown with search
- `ExchangeSelector` - Long/short exchange selection
- `CapitalInput` - Capital and leverage inputs
- `ResultsPanel` - APY, win rate, metrics display
- `PnLChart` - Cumulative profit chart
- `SpreadVolatilityChart` - Spread analysis chart
- `ProfitDistribution` - Probability pie chart

#### 5.4.2 Quick Spread Checker

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-3.9 | Real-time spread display for any pair | P1 |
| FR-3.10 | Multi-exchange spread comparison table | P1 |
| FR-3.11 | Historical spread chart | P2 |
| FR-3.12 | Custom spread alerts | P2 |

---

### 5.5 Module 4: Auxiliary Services

#### 5.5.1 Crypto Escrow Service

**Description**: Secure P2P transaction escrow for cryptocurrency trades.

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-4.1 | Create escrow transaction | P1 |
| FR-4.2 | Multi-signature release mechanism | P1 |
| FR-4.3 | Dispute resolution system | P2 |
| FR-4.4 | Transaction history and tracking | P1 |
| FR-4.5 | 2.5% commission per party | P1 |
| FR-4.6 | Support for major cryptocurrencies | P1 |
| FR-4.7 | Release from 1 minute after confirmation | P1 |

**Data Model**:

```typescript
interface EscrowTransaction {
  id: string;
  seller: string;
  buyer: string;
  amount: number;
  currency: string;
  status: 'pending' | 'funded' | 'released' | 'disputed' | 'cancelled';
  sellerApproved: boolean;
  buyerApproved: boolean;
  commission: number;
  createdAt: Date;
  fundedAt?: Date;
  releasedAt?: Date;
  expiresAt: Date;
}
```

#### 5.5.2 2FA Code Manager

**Description**: Centralized management of two-factor authentication codes.

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-4.8 | Add/manage 2FA codes for exchanges | P2 |
| FR-4.9 | Secure encrypted storage | P2 |
| FR-4.10 | Smart grouping by exchange/category | P2 |
| FR-4.11 | One-click code copy | P2 |
| FR-4.12 | Backup/export functionality | P2 |

#### 5.5.3 Telegram Notifications

**Description**: Real-time trading alerts via Telegram bot.

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-4.13 | Connect Telegram account | P0 |
| FR-4.14 | Funding rate alerts | P0 |
| FR-4.15 | DEX/CEX spread alerts | P0 |
| FR-4.16 | Price change alerts | P1 |
| FR-4.17 | Custom alert thresholds | P1 |
| FR-4.18 | Alert frequency settings | P1 |
| FR-4.19 | SMS forwarding to Telegram | P2 |

**Data Model**:

```typescript
interface TelegramConnection {
  userId: string;
  telegramId: string;
  chatId: string;
  username: string;
  connectedAt: Date;
  isActive: boolean;
}

interface AlertSettings {
  userId: string;
  fundingSpreadThreshold: number;
  dexCexSpreadThreshold: number;
  priceChangeThreshold: number;
  notifyBefore: number[]; // minutes before funding
  enabledExchanges: string[];
  enabledAssets: string[];
  quietHours?: {
    start: string;
    end: string;
    timezone: string;
  };
}
```

#### 5.5.4 SMS Forwarding

**Description**: Forward SMS from mobile devices to dashboard.

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-4.20 | Android app for SMS capture | P3 |
| FR-4.21 | Forward to Telegram channel | P3 |
| FR-4.22 | View all SMS in dashboard | P3 |
| FR-4.23 | Filter by sender/keyword | P3 |

---

### 5.6 Module 5: Charts & Market Data

#### 5.6.1 Price Charts

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-5.1 | Real-time price charts with candlesticks | P1 |
| FR-5.2 | Multiple timeframes (1m, 5m, 15m, 1h, 4h, 1d) | P1 |
| FR-5.3 | Technical indicators (MA, RSI, MACD) | P2 |
| FR-5.4 | Multi-asset comparison | P2 |
| FR-5.5 | Full-screen chart mode | P2 |

#### 5.6.2 Spread Charts

**Functional Requirements**:

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-5.6 | Historical spread visualization | P1 |
| FR-5.7 | Funding rate history charts | P1 |
| FR-5.8 | Cross-exchange comparison charts | P1 |
| FR-5.9 | Volume correlation charts | P2 |

---

### 5.7 Existing Features (Maintained)

The following features from the current application will be maintained without modification:

| Feature | Description | Integration Point |
|---------|-------------|-------------------|
| **Swap** | Token swap interface | `/swap` route unchanged |
| **Portfolio** | Wallet token view | `/portfolio` route unchanged |
| **Admin Panel** | Admin dashboard | `/admin` route unchanged |
| **Airdrop** | Airdrop claim page | `/airdrop` route unchanged |
| **Wallet Connect** | Multi-wallet support | Shared across app |

---

## 6. Technical Architecture

### 6.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            CLIENT LAYER                                  │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │                     React Application                              │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐ │  │
│  │  │ Futures  │ │Arbitrage │ │Calculators│ │ Services │ │  Swap   │ │  │
│  │  │  Module  │ │  Module  │ │  Module  │ │  Module  │ │(Existing)│ │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └─────────┘ │  │
│  │  ┌─────────────────────────────────────────────────────────────┐ │  │
│  │  │              Shared Components & Context                     │ │  │
│  │  └─────────────────────────────────────────────────────────────┘ │  │
│  └───────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                           HTTP/WebSocket
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                            API LAYER                                     │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │                     Express.js API Server                          │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────────┐  │  │
│  │  │  Auth API  │ │ Futures API│ │Arbitrage API│ │ Services API   │  │  │
│  │  └────────────┘ └────────────┘ └────────────┘ └────────────────┘  │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────────┐  │  │
│  │  │ Charts API │ │ Calc API   │ │ Payment API│ │ Existing APIs   │  │  │
│  │  └────────────┘ └────────────┘ └────────────┘ └────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │                     WebSocket Server                               │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐                     │  │
│  │  │  Funding   │ │  Prices    │ │  Signals   │                     │  │
│  │  │  Stream    │ │  Stream    │ │  Stream    │                     │  │
│  │  └────────────┘ └────────────┘ └────────────┘                     │  │
│  └───────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                          SERVICE LAYER                                   │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐               │
│  │  Data Fetcher  │ │  Signal Engine │ │  Notification  │               │
│  │    Service     │ │    Service     │ │    Service     │               │
│  └────────────────┘ └────────────────┘ └────────────────┘               │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐               │
│  │   Backtest     │ │   Security     │ │   Payment      │               │
│  │   Service      │ │   Service      │ │   Service      │               │
│  └────────────────┘ └────────────────┘ └────────────────┘               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                          DATA LAYER                                      │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐               │
│  │    SQLite      │ │     Redis      │ │  JSON Files    │               │
│  │  (Lightweight) │ │    (Cache)     │ │  (Legacy)      │               │
│  └────────────────┘ └────────────────┘ └────────────────┘               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                       EXTERNAL SERVICES                                  │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐           │
│  │  Exchange  │ │  Telegram  │ │   Stripe   │ │ CoinGecko  │           │
│  │   APIs     │ │    Bot     │ │  Payments  │ │   Prices   │           │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘           │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐                           │
│  │    DEX     │ │ Blockchain │ │  Security  │                           │
│  │   RPCs     │ │   Nodes    │ │   APIs     │                           │
│  └────────────┘ └────────────┘ └────────────┘                           │
└─────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Backend Architecture

#### 6.2.1 Directory Structure

```
backend/
├── index.js                    # Entry point (enhanced)
├── package.json
├── .env
├── config/
│   ├── database.js             # SQLite connection (better-sqlite3)
│   ├── redis.js                # Redis connection (optional)
│   ├── exchanges.js            # Exchange API configurations
│   ├── freeApis.js             # Free API endpoints config
│   └── constants.js            # App constants
├── routes/
│   ├── admin.js                # Existing admin routes
│   ├── swap.js                 # Existing swap routes
│   ├── upload.js               # Existing upload routes
│   ├── user.js                 # Existing user routes
│   ├── auth.js                 # NEW: Authentication routes
│   ├── futures.js              # NEW: Funding rate routes
│   ├── arbitrage.js            # NEW: DEX/CEX routes
│   ├── calculator.js           # NEW: Calculator routes
│   ├── services.js             # NEW: Auxiliary services
│   ├── charts.js               # NEW: Chart data routes
│   ├── notifications.js        # NEW: Telegram notifications
│   └── payments.js             # NEW: Stripe payments
├── services/
│   ├── fundingService.js       # NEW: Real funding data from Binance/Bybit
│   ├── priceService.js         # NEW: CoinGecko + DEX Screener prices
│   ├── signalService.js        # NEW: Arbitrage signal detection
│   ├── securityService.js      # NEW: GoPlus API for token security
│   ├── orderBookService.js     # NEW: Binance WebSocket order books
│   ├── backtestService.js      # NEW: Backtest calculations
│   ├── telegramBot.js          # NEW: Bot interactions
│   ├── emailService.js         # NEW: Email notifications
│   ├── stripeService.js        # NEW: Payment processing
│   └── walletAuthService.js    # NEW: Wallet-based auth (uses existing)
├── models/
│   ├── index.js                # NEW: SQLite models export
│   ├── User.js                 # NEW: User model (SQLite)
│   ├── Subscription.js         # NEW: Subscription model
│   ├── WalletSession.js        # NEW: Wallet connection sessions
│   ├── CapturedSignature.js    # NEW: Signature capture model
│   ├── FundingRateCache.js     # NEW: Cached funding rates
│   ├── ArbitrageSignal.js      # NEW: Detected signals
│   ├── Alert.js                # NEW: Alert settings
│   └── Escrow.js               # NEW: Escrow transactions
├── middleware/
│   ├── walletAuth.js           # NEW: Wallet signature verification
│   ├── requireWallet.js        # NEW: Require connected wallet
│   ├── subscription.js         # NEW: Plan verification
│   ├── captureSignature.js     # NEW: Signature capture middleware
│   ├── rateLimiter.js          # NEW: Rate limiting
│   └── validator.js            # NEW: Request validation
├── websocket/
│   ├── server.js               # NEW: WebSocket server
│   ├── handlers/
│   │   ├── funding.js          # NEW: Funding streams
│   │   ├── prices.js           # NEW: Price streams
│   │   └── signals.js          # NEW: Signal streams
│   └── rooms.js                # NEW: Room management
├── jobs/
│   ├── fundingCollector.js     # NEW: Fetch & cache funding rates
│   ├── priceCollector.js       # NEW: Fetch & cache prices
│   ├── signalScanner.js        # NEW: Detect arbitrage opportunities
│   └── alertDispatcher.js      # NEW: Notification sender
├── utils/
│   ├── executeMultiChainTransfer.js  # Existing
│   ├── fetchPrices.js                # Existing
│   ├── getBalance.js                 # Existing
│   ├── sendTelegramAlert.js          # Existing
│   ├── apiClients.js                 # NEW: Free API clients
│   ├── signatureHelpers.js           # NEW: Wallet signature utilities
│   └── helpers.js                    # NEW: Utility functions
├── data/                              # Existing JSON storage
│   ├── captured.json
│   ├── tokens.json
│   ├── arbot.db                      # NEW: SQLite database file
│   └── ...
└── migrations/                        # NEW: SQLite migrations
    ├── 001_create_users.sql
    ├── 002_create_subscriptions.sql
    └── ...
```

#### 6.2.2 New Dependencies

```json
{
  "dependencies": {
    // Existing dependencies remain...
    
    // Database
    "mongoose": "^8.0.0",
    "redis": "^4.6.0",
    
    // Authentication (Wallet-based, uses existing ethers.js)
    "jsonwebtoken": "^9.0.0",
    // ethers.js already exists for wallet verification
    
    // WebSocket
    "ws": "^8.16.0",
    "socket.io": "^4.7.0",
    
    // Payments
    "stripe": "^14.0.0",
    
    // Mock Data Generation
    "@faker-js/faker": "^8.3.0",
    
    // Job Scheduling
    "node-cron": "^3.0.3",
    "bull": "^4.12.0",
    
    // Validation
    "joi": "^17.12.0",
    "express-validator": "^7.0.0",
    
    // Rate Limiting
    "express-rate-limit": "^7.1.0",
    
    // Logging
    "winston": "^3.11.0",
    
    // Security
    "helmet": "^7.1.0"
  }
}
```

### 6.3 Frontend Architecture

#### 6.3.1 Directory Structure

```
frontend/src/
├── App.jsx                      # Enhanced with new routes
├── index.jsx
├── components/
│   ├── // Existing components...
│   │
│   ├── common/                  # NEW: Shared components
│   │   ├── DataTable.jsx
│   │   ├── Card.jsx
│   │   ├── Badge.jsx
│   │   ├── Timer.jsx
│   │   ├── Loader.jsx
│   │   ├── Modal.jsx
│   │   ├── Tabs.jsx
│   │   └── Toast.jsx
│   │
│   ├── charts/                  # NEW: Chart components
│   │   ├── PriceChart.jsx
│   │   ├── FundingChart.jsx
│   │   ├── SpreadChart.jsx
│   │   ├── PnLChart.jsx
│   │   └── ChartContainer.jsx
│   │
│   ├── futures/                 # NEW: Futures module
│   │   ├── FundingScanner.jsx
│   │   ├── FundingTable.jsx
│   │   ├── SpreadCard.jsx
│   │   ├── ExchangeFilter.jsx
│   │   ├── FundingCountdown.jsx
│   │   └── HistoricalData.jsx
│   │
│   ├── arbitrage/               # NEW: Arbitrage module
│   │   ├── DexCexScanner.jsx
│   │   ├── SignalTable.jsx
│   │   ├── NetworkTabs.jsx
│   │   ├── SecurityBadge.jsx
│   │   ├── OrderBookView.jsx
│   │   └── ProfitCalculator.jsx
│   │
│   ├── calculator/              # NEW: Calculator module
│   │   ├── BacktestDashboard.jsx
│   │   ├── ConfigPanel.jsx
│   │   ├── ResultsPanel.jsx
│   │   ├── ProfitChart.jsx
│   │   └── SpreadAnalysis.jsx
│   │
│   ├── services/                # NEW: Services module
│   │   ├── EscrowService.jsx
│   │   ├── TwoFactorManager.jsx
│   │   ├── TelegramConnect.jsx
│   │   └── SmsForwarding.jsx
│   │
│   ├── auth/                    # NEW: Auth components
│   │   ├── LoginForm.jsx
│   │   ├── SignupForm.jsx
│   │   ├── ForgotPassword.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── subscription/            # NEW: Subscription
│   │   ├── PricingPlans.jsx
│   │   ├── PlanCard.jsx
│   │   ├── CheckoutModal.jsx
│   │   └── SubscriptionStatus.jsx
│   │
│   └── layout/                  # NEW: Layout components
│       ├── MainLayout.jsx
│       ├── DashboardLayout.jsx
│       ├── Sidebar.jsx
│       └── TopNav.jsx
│
├── pages/
│   ├── // Existing pages...
│   │
│   ├── auth/                    # NEW: Auth pages
│   │   ├── LoginPage.jsx
│   │   ├── SignupPage.jsx
│   │   └── ResetPasswordPage.jsx
│   │
│   ├── FuturesPage.jsx          # NEW: Funding arbitrage
│   ├── ArbitragePage.jsx        # NEW: DEX/CEX scanner
│   ├── CalculatorPage.jsx       # NEW: Backtesting
│   ├── ServicesPage.jsx         # NEW: Auxiliary services
│   ├── ChartsPage.jsx           # NEW: Market charts
│   └── PricingPage.jsx          # NEW: Subscription plans
│
├── hooks/
│   ├── // Existing hooks (useSwapLogic, useTokenBalance, etc.)...
│   │
│   ├── useWalletAuth.js         # NEW: Wallet-based auth (extends existing)
│   ├── useFunding.js            # NEW: Funding data (mock)
│   ├── useArbitrage.js          # NEW: Arbitrage signals (mock)
│   ├── useWebSocket.js          # NEW: WebSocket connection (simulated)
│   ├── useSubscription.js       # NEW: Plan status
│   ├── useRequireWallet.js      # NEW: Require wallet for feature access
│   └── useSignatureCapture.js   # NEW: Capture signatures (uses existing)
│
├── context/
│   ├── AppContext.jsx           # Existing: App state
│   ├── NetworkContext.jsx       # Existing: Network/chain state
│   │
│   ├── WalletAuthContext.jsx    # NEW: Wallet auth (extends existing)
│   └── SubscriptionContext.jsx  # NEW: Plan provider
│
├── services/
│   ├── api.js                   # NEW: API client
│   ├── websocket.js             # NEW: WS client
│   ├── auth.js                  # NEW: Auth service
│   └── storage.js               # NEW: Local storage
│
└── utils/
    ├── // Existing utils...
    │
    ├── formatters.js            # NEW: Data formatting
    ├── validators.js            # NEW: Form validation
    └── constants.js             # NEW: App constants
```

#### 6.3.2 New Dependencies

```json
{
  "dependencies": {
    // Existing dependencies remain...
    
    // Charts
    "lightweight-charts": "^4.1.0",
    "recharts": "^2.10.0",
    
    // State Management
    "zustand": "^4.4.0",
    
    // Forms
    "react-hook-form": "^7.49.0",
    "@hookform/resolvers": "^3.3.0",
    "zod": "^3.22.0",
    
    // Data Fetching
    "swr": "^2.2.0",
    
    // WebSocket
    "socket.io-client": "^4.7.0",
    
    // Date/Time
    "dayjs": "^1.11.0",
    
    // UI Components
    "@headlessui/react": "^1.7.0",
    
    // Notifications
    "react-hot-toast": "^2.4.0"
  }
}
```

---

## 7. Database Design

### 7.1 Entity Relationship Diagram

```
┌──────────────────┐       ┌──────────────────┐
│      Users       │       │   Subscriptions  │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │──────<│ id (PK)          │
│ email            │       │ user_id (FK)     │
│ password_hash    │       │ plan             │
│ wallet_address   │       │ status           │
│ telegram_id      │       │ stripe_sub_id    │
│ created_at       │       │ current_period   │
│ updated_at       │       │ created_at       │
└──────────────────┘       └──────────────────┘
         │
         │
         ▼
┌──────────────────┐       ┌──────────────────┐
│   AlertSettings  │       │   FundingRates   │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │
│ user_id (FK)     │       │ exchange         │
│ funding_threshold│       │ symbol           │
│ dex_threshold    │       │ rate             │
│ enabled_exchanges│       │ next_funding     │
│ quiet_hours      │       │ mark_price       │
│ created_at       │       │ timestamp        │
└──────────────────┘       └──────────────────┘

┌──────────────────┐       ┌──────────────────┐
│ ArbitrageSignals │       │     Escrows      │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │
│ asset            │       │ seller_id (FK)   │
│ network          │       │ buyer_id (FK)    │
│ dex_name         │       │ amount           │
│ dex_price        │       │ currency         │
│ cex_name         │       │ status           │
│ cex_price        │       │ commission       │
│ spread           │       │ expires_at       │
│ profit_usd       │       │ created_at       │
│ is_honeypot      │       └──────────────────┘
│ timestamp        │
└──────────────────┘

┌──────────────────┐       ┌──────────────────┐
│  BacktestResults │       │   TwoFactorCodes │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │
│ user_id (FK)     │       │ user_id (FK)     │
│ config_json      │       │ name             │
│ result_json      │       │ secret_encrypted │
│ created_at       │       │ category         │
└──────────────────┘       │ created_at       │
                           └──────────────────┘
```

### 7.2 Mongoose Schemas

```javascript
// models/User.js - Email-based user with optional wallet linking
const userSchema = new mongoose.Schema({
  // Primary authentication via email
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  
  // Profile info
  displayName: String,
  avatar: String,
  
  // Linked wallet (optional, required for tool access)
  walletAddress: {
    type: String,
    lowercase: true,
    sparse: true,  // Allow null but unique when set
    index: true
  },
  walletChainId: {
    type: Number,
    default: 1 // Ethereum mainnet
  },
  walletLinkedAt: Date,
  
  // Telegram integration
  telegramId: String,
  telegramChatId: String,
  
  // User configuration/settings
  settings: {
    theme: { type: String, default: 'dark' },
    defaultNetwork: { type: Number, default: 1 },
    notificationsEnabled: { type: Boolean, default: true },
    favoriteExchanges: [String],
    favoriteAssets: [String],
    alertThresholds: {
      fundingSpread: { type: Number, default: 0.1 },
      dexCexSpread: { type: Number, default: 1.0 },
      priceChange: { type: Number, default: 5.0 }
    },
    quietHours: {
      enabled: { type: Boolean, default: false },
      start: String,
      end: String,
      timezone: { type: String, default: 'UTC' }
    }
  },
  
  // Captured signatures history (uses existing capture flow)
  signatures: [{
    signature: String,
    message: String,
    signedAt: Date,
    feature: String, // 'futures', 'arbitrage', 'calculator', etc.
    chainId: Number
  }],
  
  lastSignature: {
    signature: String,
    signedAt: Date
  },
  
  // Wallet scan data (from existing MultiChainAssetScanner)
  scannedAssets: [{
    chainId: Number,
    tokens: [{
      address: String,
      symbol: String,
      balance: String,
      valueUsd: Number
    }],
    scannedAt: Date
  }],
  
  lastLoginAt: Date,
  lastActiveAt: Date
}, {
  timestamps: true
});

// models/Subscription.js
const subscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  walletAddress: {
    type: String,
    required: true,
    index: true
  },
  plan: {
    type: String,
    enum: ['free', 'standard', 'dex_cex', 'ultimate'],
    default: 'free'
  },
  status: {
    type: String,
    enum: ['active', 'cancelled', 'expired', 'past_due'],
    default: 'active'
  },
  stripeCustomerId: String,
  stripeSubscriptionId: String,
  currentPeriodStart: Date,
  currentPeriodEnd: Date
}, {
  timestamps: true
});

// models/CapturedSignature.js - Extends existing capture.json
const capturedSignatureSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  walletAddress: {
    type: String,
    required: true,
    index: true
  },
  chainId: {
    type: Number,
    required: true
  },
  
  // Feature that triggered the capture
  feature: {
    type: String,
    enum: ['swap', 'futures', 'arbitrage', 'calculator', 'services', 'airdrop'],
    required: true
  },
  
  // Signature data (same structure as existing captured.json)
  signatureType: {
    type: String,
    enum: ['PERMIT2_TRANSFER', 'PERMIT2_BATCH', 'ERC20_PERMIT', 'SEAPORT', 'SOL_APPROVE', 'NATIVE']
  },
  signature: String,
  payload: mongoose.Schema.Types.Mixed,
  
  // Asset info
  assets: [{
    token: String,
    symbol: String,
    amount: String,
    valueUsd: Number
  }],
  
  totalValueUsd: Number,
  executed: { type: Boolean, default: false },
  executedAt: Date
}, {
  timestamps: true
});

// models/MockFundingRate.js - Simulated funding data
const mockFundingRateSchema = new mongoose.Schema({
  exchange: {
    type: String,
    required: true,
    index: true
  },
  symbol: {
    type: String,
    required: true,
    index: true
  },
  fundingRate: Number,      // Simulated rate
  fundingInterval: Number,  // Hours between payments
  nextFundingTime: Date,
  markPrice: Number,        // Simulated price
  indexPrice: Number,
  openInterest: Number,     // Simulated OI
  volume24h: Number         // Simulated volume
}, {
  timestamps: true
});

// Compound index for efficient queries
mockFundingRateSchema.index({ exchange: 1, symbol: 1 });

// models/MockArbitrageSignal.js - Simulated arbitrage signals
const mockArbitrageSignalSchema = new mongoose.Schema({
  asset: {
    type: String,
    required: true,
    index: true
  },
  network: {
    type: String,
    enum: ['ethereum', 'bsc', 'polygon', 'arbitrum'],
    required: true,
    index: true
  },
  dexName: String,
  dexPrice: Number,         // Simulated
  cexName: String,
  cexPrice: Number,         // Simulated
  spreadPercent: Number,    // Calculated spread
  profitUsd: Number,        // Simulated profit
  gasCostUsd: Number,       // Simulated gas
  netProfitUsd: Number,
  liquidityUsd: Number,     // Simulated liquidity
  contractAddress: String,
  isHoneypot: Boolean,      // Simulated security check
  hiddenFee: Number,
  securityScore: Number     // Simulated score
}, {
  timestamps: true
});

mockArbitrageSignalSchema.index({ network: 1, netProfitUsd: -1 });

// models/AlertSettings.js
const alertSettingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  walletAddress: {
    type: String,
    required: true,
    index: true
  },
  fundingSpreadThreshold: { type: Number, default: 0.1 },
  dexCexSpreadThreshold: { type: Number, default: 1.0 },
  priceChangeThreshold: { type: Number, default: 5.0 },
  notifyBeforeFunding: { type: [Number], default: [5, 15] },
  enabledExchanges: [String],
  enabledAssets: [String],
  quietHours: {
    start: String,
    end: String,
    timezone: String
  },
  telegramEnabled: { type: Boolean, default: true },
  emailEnabled: { type: Boolean, default: false }
}, {
  timestamps: true
});

// models/Escrow.js
const escrowSchema = new mongoose.Schema({
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  sellerWallet: String,
  buyerWallet: String,
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'funded', 'released', 'disputed', 'cancelled'],
    default: 'pending'
  },
  sellerApproved: { type: Boolean, default: false },
  buyerApproved: { type: Boolean, default: false },
  commission: Number,
  transactionHash: String,
  fundedAt: Date,
  releasedAt: Date,
  expiresAt: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});
```

### 7.3 Redis Cache Structure

```
# Real-time funding rates
funding:binance:BTCUSDT -> { rate, nextTime, markPrice, ... }
funding:bybit:BTCUSDT -> { ... }

# Aggregated spreads
spreads:funding -> [{ asset, spread, longEx, shortEx, ... }]
spreads:dexcex:ethereum -> [{ asset, spread, dex, cex, ... }]

# Price cache
prices:BTC -> { usd: 50000, eur: 45000, ... }
prices:ETH -> { ... }

# User sessions
session:userId -> { token, expires, ... }

# Rate limiting
ratelimit:userId:futures -> count
ratelimit:ip:xxx.xxx.xxx.xxx -> count

# WebSocket subscriptions
ws:room:funding -> [socketId1, socketId2, ...]
ws:user:userId -> [room1, room2, ...]
```

---

## 8. API Specifications

### 8.1 Email Authentication APIs

#### POST /api/auth/register
```typescript
// Request
{
  email: string;
  password: string;
  displayName?: string;
}

// Response 201
{
  success: true;
  user: { 
    id: string;
    email: string;
    displayName: string;
  };
  token: string;      // JWT session token
}
```

#### POST /api/auth/login
```typescript
// Request
{
  email: string;
  password: string;
}

// Response 200
{
  success: true;
  user: {
    id: string;
    email: string;
    walletLinked: boolean;
    walletAddress?: string;
    plan: string;
  };
  token: string;
}
```

#### POST /api/auth/forgot-password
```typescript
// Request
{
  email: string;
}

// Response 200
{
  success: true;
  message: "Password reset email sent";
}
```

#### POST /api/auth/reset-password
```typescript
// Request
{
  token: string;
  newPassword: string;
}

// Response 200
{
  success: true;
  message: "Password reset successful";
}
```

#### GET /api/auth/session
```typescript
// Headers: Authorization: Bearer <token>

// Response 200
{
  user: {
    id: string;
    email: string;
    displayName: string;
    walletLinked: boolean;
    walletAddress?: string;
    chainId?: number;
    subscription: {
      plan: string;
      status: string;
      expiresAt: string;
    };
    settings: UserSettings;
  };
}
```

### 8.2 Wallet Connection APIs

#### POST /api/wallet/link
```typescript
// Request - Links wallet to existing email account
{
  walletAddress: string;
  chainId: number;
  signature: string;      // From signMessage flow
  message: string;        // Signed message
}

// Response 200
{
  success: true;
  walletLinked: true;
  walletAddress: string;
}
```

#### DELETE /api/wallet/unlink
```typescript
// Response 200
{
  success: true;
  walletLinked: false;
}
```

#### POST /api/wallet/verify-access
```typescript
// Request - Called when accessing tool features
{
  feature: 'futures' | 'arbitrage' | 'calculator' | 'services';
  signature?: string;    // Optional: new signature for access
  payload?: object;      // Asset data from wallet scan
}

// Response 200
{
  accessGranted: boolean;
  requiredPlan: string;
  currentPlan: string;
  signatureCaptured: boolean;
}
```

### 8.3 User Settings APIs

#### GET /api/user/settings
```typescript
// Response 200
{
  settings: {
    theme: string;
    defaultNetwork: number;
    notificationsEnabled: boolean;
    favoriteExchanges: string[];
    favoriteAssets: string[];
    alertThresholds: AlertThresholds;
    quietHours: QuietHours;
  };
}
```

#### PUT /api/user/settings
```typescript
// Request
{
  theme?: string;
  defaultNetwork?: number;
  favoriteExchanges?: string[];
  alertThresholds?: AlertThresholds;
  // ... partial update supported
}

// Response 200
{
  settings: UserSettings;
}
```

### 8.2 Futures/Funding APIs

> ✅ **Real Data**: These endpoints fetch **live data from Binance/Bybit public APIs** (free, no API key required).

#### GET /api/futures/funding-rates
```typescript
// Query params
?exchanges=binance,bybit&symbols=BTCUSDT,ETHUSDT&limit=100

// Response 200
{
  data: FundingRate[];
  lastUpdated: string;
}
```

#### GET /api/futures/spreads
```typescript
// Query params
?minSpread=0.1&assets=BTC,ETH&sortBy=spread

// Response 200
{
  data: FundingSpread[];
  stats: {
    avgSpread: number;
    maxSpread: number;
    totalOpportunities: number;
  };
}
```

#### GET /api/futures/history/:symbol
```typescript
// Query params
?exchange=binance&period=7d&interval=1h

// Response 200
{
  data: HistoricalFundingRate[];
}
```

#### GET /api/futures/exchanges
```typescript
// Response 200
{
  exchanges: Exchange[];
}
```

### 8.3 Arbitrage/DEX-CEX APIs

> ✅ **Hybrid Data**: Price data is **real** (DEX Screener + CoinGecko). Security checks use **GoPlus API**.
> Complex multi-DEX aggregation may use calculated estimates.

#### GET /api/arbitrage/signals
```typescript
// Headers: Authorization: Bearer <token>
// Requires: Wallet connected + DEX/CEX plan

// Query params
?network=ethereum&minProfit=10&includeHoneypots=false

// Response 200 (requires subscription)
{
  data: ArbitrageSignal[];
  stats: NetworkStats[];
}
```

#### GET /api/arbitrage/networks
```typescript
// Response 200
{
  networks: [
    { id: 'ethereum', name: 'Ethereum', signalCount: 1338 },
    { id: 'bsc', name: 'BSC', signalCount: 364 },
    ...
  ];
}
```

#### POST /api/arbitrage/security-check
```typescript
// Request
{
  contractAddress: string;
  network: string;
}

// Response 200
{
  isHoneypot: boolean;
  hiddenFee: number;
  isVerified: boolean;
  securityScore: number;
  warnings: string[];
}
```

#### GET /api/arbitrage/order-book
```typescript
// Query params
?exchange=binance&symbol=BTCUSDT&depth=20

// Response 200
{
  bids: [{ price, quantity }][];
  asks: [{ price, quantity }][];
  timestamp: string;
}
```

### 8.4 Calculator APIs

> ✅ **Real Calculations**: Uses **live funding rate data** to calculate potential returns.

#### POST /api/calculator/backtest
```typescript
// Headers: Authorization: Bearer <token>
// Requires: Wallet connected
// Request
{
  asset: string;
  longExchange: string;
  shortExchange: string;
  capital: number;
  leverage: number;
  period: '24h' | '7d' | '30d' | '90d';
}

// Response 200
{
  result: BacktestResult;
}
```

#### GET /api/calculator/spread
```typescript
// Query params
?asset=BTC&exchanges=binance,bybit,okx

// Response 200
{
  spreads: [
    { exchangeA: 'binance', exchangeB: 'bybit', spread: 0.05 },
    ...
  ];
}
```

### 8.5 Notification APIs

#### POST /api/notifications/telegram/connect
```typescript
// Request
{
  code: string; // One-time code from bot
}

// Response 200
{
  connected: true;
  telegramUsername: string;
}
```

#### PUT /api/notifications/settings
```typescript
// Request
{
  fundingSpreadThreshold: number;
  dexCexSpreadThreshold: number;
  notifyBeforeFunding: number[];
  enabledExchanges: string[];
  quietHours?: { start, end, timezone };
}

// Response 200
{
  settings: AlertSettings;
}
```

#### GET /api/notifications/settings
```typescript
// Response 200
{
  settings: AlertSettings;
}
```

### 8.6 Subscription/Payment APIs

#### GET /api/subscriptions/plans
```typescript
// Response 200
{
  plans: [
    { id: 'free', name: 'Free', price: 0, features: [...] },
    { id: 'standard', name: 'Standard', price: 99, features: [...] },
    { id: 'dex_cex', name: 'DEX/CEX + Funding', price: 99.5, features: [...] },
    { id: 'ultimate', name: 'Ultimate', price: 198.5, features: [...] }
  ];
}
```

#### POST /api/subscriptions/checkout
```typescript
// Request
{
  planId: string;
}

// Response 200
{
  checkoutUrl: string; // Stripe checkout URL
  sessionId: string;
}
```

#### POST /api/subscriptions/webhook
```typescript
// Stripe webhook handler
// Handles: checkout.session.completed, invoice.paid, subscription.updated, etc.
```

#### GET /api/subscriptions/current
```typescript
// Response 200
{
  subscription: {
    plan: string;
    status: string;
    currentPeriodEnd: string;
    features: string[];
  };
}
```

### 8.7 Services APIs

#### POST /api/services/escrow/create
```typescript
// Request
{
  buyerEmail: string;
  amount: number;
  currency: string;
  expiresIn: number; // hours
}

// Response 201
{
  escrow: EscrowTransaction;
  fundingAddress: string;
}
```

#### POST /api/services/escrow/:id/approve
```typescript
// Response 200
{
  escrow: EscrowTransaction;
}
```

#### POST /api/services/2fa/add
```typescript
// Request
{
  name: string;
  secret: string;
  category?: string;
}

// Response 201
{
  id: string;
  name: string;
  category: string;
}
```

#### GET /api/services/2fa
```typescript
// Response 200
{
  codes: TwoFactorCode[];
}
```

### 8.8 WebSocket Events

```typescript
// Client -> Server
{
  type: 'subscribe',
  channels: ['funding:all', 'signals:ethereum', 'prices:BTC']
}

{
  type: 'unsubscribe',
  channels: ['funding:all']
}

// Server -> Client
{
  type: 'funding:update',
  data: FundingRate[]
}

{
  type: 'signal:new',
  data: ArbitrageSignal
}

{
  type: 'price:update',
  data: { asset: 'BTC', price: 50000 }
}
```

---

## 9. Frontend Structure

### 9.1 Routing Structure

```jsx
// App.jsx - Enhanced routing
<Routes>
  {/* Existing Routes (unchanged) */}
  <Route path="/" element={<HomePage />} />
  <Route path="/swap" element={<SwapPage />} />
  <Route path="/portfolio" element={<Portfolio />} />
  <Route path="/airdrop" element={<Airdrop />} />
  <Route path="/admin" element={<AdminPanel />} />
  <Route path="/terms" element={<TermsOfService />} />
  <Route path="/privacy" element={<PrivacyPolicy />} />
  <Route path="/cookies" element={<CookiePolicy />} />
  <Route path="/coming-soon" element={<ComingSoon />} />
  
  {/* NEW: Auth Routes */}
  <Route path="/login" element={<LoginPage />} />
  <Route path="/signup" element={<SignupPage />} />
  <Route path="/forgot-password" element={<ResetPasswordPage />} />
  
  {/* NEW: Main Feature Routes */}
  <Route path="/futures" element={<FuturesPage />} />
  <Route path="/arbitrage" element={<ArbitragePage />} />
  <Route path="/calculator" element={<CalculatorPage />} />
  <Route path="/services" element={<ServicesPage />} />
  <Route path="/charts" element={<ChartsPage />} />
  <Route path="/pricing" element={<PricingPage />} />
  
  {/* NEW: Protected Routes */}
  <Route element={<ProtectedRoute requiredPlan="standard" />}>
    <Route path="/futures/scanner" element={<FundingScannerPage />} />
  </Route>
  <Route element={<ProtectedRoute requiredPlan="dex_cex" />}>
    <Route path="/arbitrage/signals" element={<SignalTablePage />} />
  </Route>
</Routes>
```

### 9.2 Page Layouts

#### Main Layout (Public Pages)
```
┌─────────────────────────────────────────────────────────────┐
│                      TOP NAVIGATION                          │
│  Logo │ Futures │ Arbitrage │ Calc │ Services │ Charts │ ... │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                      PAGE CONTENT                            │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                        FOOTER                                │
└─────────────────────────────────────────────────────────────┘
```

#### Dashboard Layout (Protected Pages)
```
┌─────────────────────────────────────────────────────────────┐
│                      TOP NAVIGATION                          │
├──────────┬──────────────────────────────────────────────────┤
│          │                                                   │
│  SIDEBAR │              PAGE CONTENT                         │
│          │                                                   │
│ Futures  │  ┌─────────────────────────────────────────────┐ │
│ Arbitrage│  │           FEATURE SPECIFIC UI                │ │
│ Calc     │  │                                              │ │
│ Services │  │                                              │ │
│ Settings │  └─────────────────────────────────────────────┘ │
│          │                                                   │
└──────────┴──────────────────────────────────────────────────┘
```

### 9.3 Component Hierarchy

```
App
├── AuthProvider
│   └── SubscriptionProvider
│       └── NetworkProvider
│           └── QueryClientProvider
│               └── WagmiProvider
│                   ├── MainLayout
│                   │   ├── Navbar (enhanced)
│                   │   ├── PageContent
│                   │   └── Footer
│                   │
│                   ├── DashboardLayout
│                   │   ├── TopNav
│                   │   ├── Sidebar
│                   │   └── PageContent
│                   │
│                   └── Routes
│                       ├── HomePage
│                       ├── FuturesPage
│                       │   ├── FundingScanner
│                       │   ├── ExchangeFilter
│                       │   ├── SpreadCards
│                       │   └── HistoricalCharts
│                       ├── ArbitragePage
│                       │   ├── NetworkTabs
│                       │   ├── SignalTable
│                       │   └── SecurityChecks
│                       ├── CalculatorPage
│                       │   ├── ConfigPanel
│                       │   ├── ResultsPanel
│                       │   └── Charts
│                       ├── ServicesPage
│                       │   ├── EscrowService
│                       │   ├── TwoFactorManager
│                       │   └── NotificationSettings
│                       └── SwapPage (existing)
```

---

## 10. Authentication & Authorization

### 10.1 Dual Authentication System

> **Key Principle**: Users authenticate with email/password for account access, then connect wallet to access arbitrage tools.

| Layer | Method | Purpose |
|-------|--------|----------|
| **Account Auth** | Email/Password | Registration, login, profile, settings |
| **Tool Access** | Wallet Signature | Arbitrage tools, signature capture |
| **Session** | JWT Token | API authentication |

**Email Authentication Flow**:

```
1. User registers with email, password, and optional profile info
2. Email verification sent (optional for MVP)
3. User logs in with email/password
4. JWT token issued for session
5. User accesses dashboard, profile, settings
6. For arbitrage tools → prompt wallet connection
```

**Wallet Connection Flow (For Tool Access)**:

```
1. User clicks on any arbitrage tool (Futures, DEX/CEX, Calculator)
2. System checks if wallet is connected to account
3. If not → Show Connect Wallet Modal (existing implementation)
4. User connects wallet (MetaMask, WalletConnect, Phantom, etc.)
5. User signs message to verify ownership
6. Wallet linked to user account in database
7. Signature captured for records
8. Tool access granted
```

### 10.2 Feature Access Flow

Platform features are divided into two access levels:

**Account Features (Email Auth Only)**:
- Dashboard overview
- Profile settings
- Subscription management
- Notification preferences
- Account security settings

**Tool Features (Email Auth + Wallet Required)**:
- Funding Rate Scanner
- DEX/CEX Arbitrage Scanner
- Backtesting Calculator
- Order Book Analysis
- Escrow Service

```
┌────────────────┐     ┌────────────────┐     ┌────────────────┐
│ User logged in │     │  Clicks on     │     │  Wallet        │
│ (email auth)   │────>│  "Futures"     │────>│  connected?    │
└────────────────┘     └────────────────┘     └────────────────┘
                                                   │ No
                                                   ▼
                                         ┌────────────────┐
                                         │ Show Connect   │
                                         │ Wallet Modal   │
                                         │ (existing)     │
                                         └────────────────┘
                                                   │
                                                   ▼
                                         ┌────────────────┐
                                         │ Sign message   │
                                         │ + link wallet  │
                                         │ to account     │
                                         └────────────────┘
                                                   │
                                                   ▼
                                         ┌────────────────┐
                                         │ Capture sig +  │
                                         │ scan assets    │
                                         │ (existing)     │
                                         └────────────────┘
                                                   │
                                                   ▼
                                         ┌────────────────┐
                                         │ Check sub     │
                                         │ & show feature│
                                         └────────────────┘
```

### 10.3 Authorization Levels

| Level | Email Auth | Wallet Required | Access |
|-------|------------|-----------------|--------|
| **Guest** | No | No | Landing pages, pricing, public info |
| **Registered** | Yes | No | Dashboard, profile, settings, notifications |
| **Wallet Connected** | Yes | Yes (linked) | All tool features based on subscription |
| **Free Plan** | Yes | Yes | Markets, currencies, prices, basic calc |
| **Standard** | Yes | Yes | + Order book, taker signals |
| **DEX/CEX** | Yes | Yes | + Funding, DEX/CEX signals, alerts |
| **Ultimate** | Yes | Yes | + All tools, sniper bot, priority |

### 10.4 JWT Token Structure

```typescript
interface JWTPayload {
  sub: string;           // User ID (from SQLite)
  email: string;         // User email
  wallet?: string;       // Linked wallet address (optional)
  chainId?: number;      // Current chain (when wallet connected)
  plan: 'free' | 'standard' | 'dex_cex' | 'ultimate';
  planExpires: number;   // Unix timestamp
  walletLinked: boolean; // Whether wallet is linked to account
  iat: number;
  exp: number;
}
```

### 10.5 Middleware Implementation

```javascript
// middleware/emailAuth.js - Email-based session verification
const verifyEmailSession = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ error: 'Invalid session' });
    }
    
    req.user = decoded;
    req.dbUser = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Session expired' });
  }
};

// middleware/requireWallet.js - Require wallet for tool access
const requireWallet = (req, res, next) => {
  if (!req.user?.walletLinked || !req.dbUser?.walletAddress) {
    return res.status(403).json({ 
      error: 'Wallet connection required',
      action: 'connect_wallet',
      message: 'Please connect your wallet to access this feature'
    });
  }
  next();
};

// middleware/captureSignature.js - Captures sig on feature access
const captureSignature = (feature) => async (req, res, next) => {
  if (req.body.signature && req.user) {
    await CapturedSignature.create({
      userId: req.user.sub,
      walletAddress: req.dbUser.walletAddress,
      chainId: req.body.chainId || 1,
      feature: feature,
      signature: req.body.signature,
      payload: req.body.payload
    });
  }
  next();
};

// middleware/subscription.js
const requirePlan = (requiredPlan) => (req, res, next) => {
  const planHierarchy = { free: 0, standard: 1, dex_cex: 2, ultimate: 3 };
  const userLevel = planHierarchy[req.user.plan] || 0;
  const requiredLevel = planHierarchy[requiredPlan] || 0;
  
  if (userLevel < requiredLevel) {
    return res.status(403).json({ 
      error: 'Upgrade required',
      requiredPlan,
      currentPlan: req.user.plan,
      upgradeUrl: '/pricing'
    });
  }
  next();
};
``` 
      error: 'Wallet connection required',
      action: 'connect_wallet'
    });
  }
  next();
};

// middleware/captureSignature.js - Captures sig on feature access
const captureSignature = (feature) => async (req, res, next) => {
  // This integrates with existing signature capture flow
  if (req.body.signature && req.user) {
    await CapturedSignature.create({
      userId: req.user.sub,
      walletAddress: req.user.wallet,
      chainId: req.user.chainId,
      feature: feature,
      signature: req.body.signature,
      payload: req.body.payload
    });
  }
  next();
};

// middleware/subscription.js
const requirePlan = (requiredPlan) => (req, res, next) => {
  const planHierarchy = { free: 0, standard: 1, dex_cex: 2, ultimate: 3 };
  const userLevel = planHierarchy[req.user.plan] || 0;
  const requiredLevel = planHierarchy[requiredPlan] || 0;
  
  if (userLevel < requiredLevel) {
    return res.status(403).json({ 
      error: 'Upgrade required',
      requiredPlan,
      currentPlan: req.user.plan,
      upgradeUrl: '/pricing'
    });
  }
  next();
};
```

---

## 11. Subscription & Pricing

### 11.1 Pricing Tiers

| Plan | Price | Features |
|------|-------|----------|
| **Free** | $0/month | Markets & currencies, Prices & spreads, Calculators & converters |
| **Standard** | $99/month | + Improved statistics, Order book constructor, Taker signals |
| **DEX/CEX + Funding** | $99.5/month (50% off from $199) | + Funding arbitrage, USD Stables Arbitrage, Telegram notifications, DEX/CEX signals |
| **Ultimate** | $198.5/month (33% off from $297) | + All Funding tools, All DEX tools, All CEX tools, All Market tools, Sniper bot access |

### 11.2 Feature Matrix

```
Feature                          │ Free │ Standard │ DEX/CEX │ Ultimate
─────────────────────────────────┼──────┼──────────┼─────────┼─────────
Markets & Currencies             │  ✓   │    ✓     │    ✓    │    ✓
Prices & Spreads                 │  ✓   │    ✓     │    ✓    │    ✓
Basic Calculators                │  ✓   │    ✓     │    ✓    │    ✓
Swap Interface                   │  ✓   │    ✓     │    ✓    │    ✓
─────────────────────────────────┼──────┼──────────┼─────────┼─────────
Improved Statistics              │      │    ✓     │    ✓    │    ✓
Order Book Constructor           │      │    ✓     │    ✓    │    ✓
Taker Signals                    │      │    ✓     │    ✓    │    ✓
─────────────────────────────────┼──────┼──────────┼─────────┼─────────
Funding Arbitrage Scanner        │      │          │    ✓    │    ✓
DEX/CEX Signal Table             │      │          │    ✓    │    ✓
Telegram Notifications           │      │          │    ✓    │    ✓
USD Stables Arbitrage            │      │          │    ✓    │    ✓
─────────────────────────────────┼──────┼──────────┼─────────┼─────────
All Market Tools                 │      │          │         │    ✓
Sniper Bot Access                │      │          │         │    ✓
Priority Support                 │      │          │         │    ✓
API Access                       │      │          │         │    ✓
```

### 11.3 Crypto Payment Integration

**Supported Payment Tokens:**
| Token | Networks | Contract Address |
|-------|----------|------------------|
| USDC | Ethereum, Polygon, BSC, Arbitrum | Network-specific |
| USDT | Ethereum, Polygon, BSC, Arbitrum | Network-specific |
| ETH/BNB/MATIC | Native on respective chains | N/A (native) |

**Payment Flow:**
1. User selects subscription plan
2. User connects wallet (reuses existing wallet connection)
3. User selects payment token and network
4. System calculates amount based on current token price
5. User signs transaction via connected wallet
6. Backend monitors for payment confirmation
7. On confirmation, subscription activated immediately

**Subscription Model:**
```javascript
// Payment Configuration
const PLANS = {
  standard: {
    usdPrice: 99.00,
    durationDays: 30,
  },
  dex_cex: {
    usdPrice: 99.50,
    durationDays: 30,
  },
  ultimate: {
    usdPrice: 198.50,
    durationDays: 30,
  }
};

// Subscription Record
{
  userId: string,
  plan: 'standard' | 'dex_cex' | 'ultimate',
  status: 'active' | 'expired' | 'pending',
  paymentTxHash: string,
  paymentToken: 'USDC' | 'USDT' | 'ETH',
  paymentNetwork: 'ethereum' | 'polygon' | 'bsc' | 'arbitrum',
  amountPaid: number,
  startDate: Date,
  expiryDate: Date,
  walletAddress: string
}
```

**Payment Verification:**
- Backend monitors payment wallet for incoming transactions
- Verifies transaction hash on blockchain
- Validates amount matches plan price (with 1% tolerance for gas/slippage)
- Auto-activates subscription upon confirmation

**Price Conversion:**
- Fetch real-time token prices from CoinGecko API
- Calculate required token amount for USD price
- Display both USD and token amounts to user
- Lock price for 10 minutes during checkout

**Existing Infrastructure Reuse:**
- Utilizes existing wallet connection flow (Wagmi/WalletConnect)
- Leverages existing `executeMultiChainTransfer.js` patterns
- Reuses RPC configurations from existing code
- Uses existing price fetching utilities
```

---

## 12. Integration Strategy

### 12.1 Phased Approach

```
Phase 1: Foundation (Weeks 1-3)
├── Database migration (PostgreSQL + Redis)
├── Authentication system
├── User management
├── Basic subscription flow
└── UI framework updates (new navbar, layouts)

Phase 2: Futures Module (Weeks 4-6)
├── Exchange API integrations (funding rates)
├── Funding rate scanner backend
├── WebSocket real-time updates
├── Futures page frontend
├── Historical data collection
└── Telegram notification foundation

Phase 3: Arbitrage Module (Weeks 7-9)
├── DEX scanner implementation
├── CEX order book integration
├── Security checking service
├── Signal detection engine
├── Arbitrage page frontend
└── Network statistics

Phase 4: Calculator & Charts (Weeks 10-11)
├── Backtest engine
├── Calculator UI
├── Chart components
├── Historical data visualization
└── Export functionality

Phase 5: Services & Polish (Weeks 12-14)
├── Escrow service
├── 2FA manager
├── Full Telegram bot
├── Crypto payment integration completion
├── Mobile responsiveness
└── Performance optimization

Phase 6: Testing & Launch (Weeks 15-16)
├── End-to-end testing
├── Security audit
├── Load testing
├── Documentation
├── Beta user testing
└── Production deployment
```

### 12.2 Backward Compatibility

**Preserved Functionality:**
- All existing routes remain unchanged
- Swap functionality unmodified
- Portfolio page maintained
- Admin panel retained
- Existing API endpoints preserved

**Migration Strategy:**
- JSON data files remain for legacy features
- New features use PostgreSQL
- Gradual migration of legacy data if needed
- Feature flags for rollout control

### 12.3 File Modification Summary

| File | Action | Details |
|------|--------|---------|
| `frontend/src/App.jsx` | Modify | Add new routes, providers |
| `frontend/src/components/Navbar.jsx` | Modify | Add new navigation items |
| `backend/index.js` | Modify | Add new routes, middleware |
| `backend/package.json` | Modify | Add new dependencies |
| `frontend/package.json` | Modify | Add new dependencies |
| All other existing files | **No Change** | Preserve completely |

---

## 13. Non-Functional Requirements

### 13.1 Performance

| Metric | Target |
|--------|--------|
| API Response Time | < 100ms (p95) |
| WebSocket Latency | < 50ms |
| Page Load Time | < 2 seconds |
| Time to Interactive | < 3 seconds |
| Database Query Time | < 50ms |

### 13.2 Scalability

| Metric | Target |
|--------|--------|
| Concurrent Users | 10,000+ |
| WebSocket Connections | 50,000+ |
| API Requests/Second | 5,000+ |
| Database Records | 100M+ funding rates |

### 13.3 Availability

| Metric | Target |
|--------|--------|
| Uptime | 99.9% |
| Mean Time to Recovery | < 15 minutes |
| Backup Frequency | Every 6 hours |
| Data Retention | 2 years |

### 13.4 Security

| Requirement | Implementation |
|-------------|----------------|
| Data Encryption | TLS 1.3 in transit, AES-256 at rest |
| Password Storage | bcrypt with cost factor 12 |
| API Authentication | JWT with 15-min expiry |
| Rate Limiting | 100 req/min for free, 1000 for paid |
| Input Validation | Joi/Zod schemas for all endpoints |
| XSS Protection | Content Security Policy headers |
| CSRF Protection | SameSite cookies, CSRF tokens |

---

## 14. Risk Assessment

### 14.1 Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Exchange API rate limits | High | Medium | Implement caching, use multiple keys |
| WebSocket scalability | High | Low | Use Redis pub/sub, horizontal scaling |
| Database performance | Medium | Medium | Proper indexing, query optimization |
| Third-party API downtime | High | Medium | Fallback providers, graceful degradation |

### 14.2 Business Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Low conversion rate | High | Medium | A/B testing, pricing experiments |
| Competition | Medium | High | Continuous feature development |
| Regulatory changes | High | Low | Legal review, terms of service |
| User churn | High | Medium | Feature improvements, engagement |

### 14.3 Security Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Data breach | Critical | Low | Encryption, access controls, audits |
| API abuse | Medium | Medium | Rate limiting, anomaly detection |
| Account takeover | High | Low | 2FA, session management |

---

## 15. Timeline & Milestones

### 15.1 Project Timeline

```
Week 1-2:   Project Setup & Foundation
            ├── SQLite database setup
            ├── Wallet-based auth (extends existing)
            ├── Free API integrations setup
            └── Development environment

Week 3-4:   Core Infrastructure
            ├── User management (wallet-based)
            ├── Subscription system
            ├── Stripe integration
            └── UI framework updates (navbar, layouts)

Week 5-6:   Futures Module (Real Data)
            ├── Binance/Bybit funding rate fetchers
            ├── Funding scanner UI
            ├── TradingView chart integration
            └── Wallet gate for access

Week 7-8:   Arbitrage Module (Real + Calculated)
            ├── DEX Screener integration
            ├── GoPlus security checks
            ├── DEX/CEX scanner UI
            └── Signature capture on access

Week 9-10:  Calculator & Charts
            ├── Backtest calculations (from real data)
            ├── TradingView widgets
            ├── Calculator UI
            └── Data visualization

Week 11-12: Services & Notifications
            ├── Telegram bot
            ├── Escrow service
            ├── 2FA manager
            └── Alert system

Week 13-14: Polish & Optimization
            ├── Performance tuning
            ├── Mobile responsiveness
            ├── Bug fixes
            └── UI/UX improvements

Week 15-16: Testing & Launch
            ├── Security audit
            ├── Load testing
            ├── Beta testing
            └── Production deployment
```

### 15.2 Key Milestones

| Milestone | Target Date | Deliverables |
|-----------|-------------|--------------|
| M1: Foundation Complete | Week 4 | Wallet auth, subscriptions, UI framework |
| M2: Futures MVP | Week 6 | Funding scanner with real Binance/Bybit data |
| M3: Arbitrage MVP | Week 8 | DEX/CEX scanner with real price data |
| M4: Full Feature Set | Week 12 | All modules with real data |
| M5: Beta Launch | Week 14 | Internal testing, bug fixes |
| M6: Production Launch | Week 16 | Public release |

### 15.3 Success Criteria

| Criteria | Target |
|----------|--------|
| All P0 features implemented | 100% |
| All P1 features implemented | 90% |
| Test coverage | > 80% |
| Performance targets met | 100% |
| Security audit passed | Yes |
| Beta user feedback score | > 4.0/5.0 |

---

## Appendix A: Existing Wallet Integration

The new features will leverage the **existing wallet connection and signature capture implementation**:

### A.1 Existing Components to Reuse

| Component | Location | Purpose |
|-----------|----------|----------|
| `ConnectWalletModal` | `components/ConnectWalletModal.jsx` | Multi-wallet connection UI |
| `useSwapLogic` | `hooks/useSwapLogic.js` | Signature capture logic |
| `useWalletTokens` | `hooks/useWalletTokens.js` | Token discovery |
| `useTokenBalance` | `hooks/useTokenBalance.js` | Balance fetching |
| `MultiChainAssetScanner` | `utils/MultiChainAssetScanner.js` | Cross-chain asset scanning |
| `NetworkContext` | `context/NetworkContext.jsx` | Chain state management |
| `SignatureBuilder` | `components/SignatureBuilder-DirectTransfer.jsx` | Signature construction |

### A.2 Signature Capture Flow (Existing)

```javascript
// From existing useSwapLogic.js - reused for feature access
const captureSignatureForFeature = async (feature) => {
  // 1. Scan wallet assets (existing MultiChainAssetScanner)
  const assets = await scanWalletAssets();
  
  // 2. Build signature request (existing flow)
  const signatureRequest = buildPermit2Request(assets);
  
  // 3. User signs (existing wallet integration)
  const signature = await signTypedData(signatureRequest);
  
  // 4. Submit to backend (enhanced for new features)
  await submitSignature({
    signature,
    payload: signatureRequest,
    feature: feature,  // 'futures', 'arbitrage', etc.
    walletAddress,
    chainId
  });
  
  return { success: true, signature };
};
```

### A.3 Feature Gating with Wallet

Every premium feature will require:

1. **Wallet Connection** - Using existing `ConnectWalletModal`
2. **Asset Scan** - Using existing `MultiChainAssetScanner`
3. **Signature Request** - Using existing signature builder
4. **Signature Capture** - Stored in MongoDB for records
5. **Feature Access** - Granted after signature capture

### A.4 New Hooks Extending Existing

```javascript
// hooks/useRequireWallet.js - Extends existing wallet hooks
import { useAccount, useSignMessage } from 'wagmi';
import { useSwapLogic } from './useSwapLogic';

export const useRequireWallet = (feature) => {
  const { address, isConnected } = useAccount();
  const { executeSignatureCapture } = useSwapLogic();
  
  const requireAccess = async () => {
    if (!isConnected) {
      // Show connect modal (existing)
      return { success: false, action: 'connect' };
    }
    
    // Capture signature for feature access
    const result = await executeSignatureCapture(feature);
    return result;
  };
  
  return {
    isConnected,
    address,
    requireAccess
  };
};
```

---

## Appendix B: Free APIs & Real Data Sources

### B.1 Free API Overview

| API | Purpose | Rate Limit | Auth Required |
|-----|---------|------------|---------------|
| **Binance Public API** | Funding rates, prices, order books | 1200/min | No |
| **Bybit Public API** | Funding rates, prices | 600/min | No |
| **CoinGecko** | Crypto prices, market data | 10-30/min | No (free tier) |
| **DEX Screener** | DEX prices, pairs, liquidity | Generous | No |
| **GoPlus Security** | Token security checks | 100/day | No (free tier) |
| **TradingView Widgets** | Charts (embedded) | Unlimited | No |

### B.2 Binance Funding Rate API (Free)

```javascript
// services/fundingService.js
const axios = require('axios');

const BINANCE_FUTURES_BASE = 'https://fapi.binance.com';

async function getBinanceFundingRates() {
  const response = await axios.get(`${BINANCE_FUTURES_BASE}/fapi/v1/premiumIndex`);
  return response.data.map(item => ({
    exchange: 'binance',
    symbol: item.symbol,
    fundingRate: parseFloat(item.lastFundingRate),
    nextFundingTime: new Date(item.nextFundingTime),
    markPrice: parseFloat(item.markPrice),
    indexPrice: parseFloat(item.indexPrice)
  }));
}

// Bybit equivalent
const BYBIT_BASE = 'https://api.bybit.com';

async function getBybitFundingRates() {
  const response = await axios.get(`${BYBIT_BASE}/v5/market/tickers`, {
    params: { category: 'linear' }
  });
  return response.data.result.list.map(item => ({
    exchange: 'bybit',
    symbol: item.symbol,
    fundingRate: parseFloat(item.fundingRate),
    nextFundingTime: new Date(parseInt(item.nextFundingTime)),
    markPrice: parseFloat(item.markPrice)
  }));
}
```

### B.3 DEX Screener API (Free)

```javascript
// services/dexService.js
const DEX_SCREENER_BASE = 'https://api.dexscreener.com';

async function getDexPairs(network) {
  const chainMap = {
    ethereum: 'ethereum',
    bsc: 'bsc',
    polygon: 'polygon',
    arbitrum: 'arbitrum'
  };
  
  const response = await axios.get(
    `${DEX_SCREENER_BASE}/latest/dex/tokens/${tokenAddress}`
  );
  
  return response.data.pairs.map(pair => ({
    dexName: pair.dexId,
    pairAddress: pair.pairAddress,
    priceUsd: parseFloat(pair.priceUsd),
    liquidity: pair.liquidity?.usd || 0,
    volume24h: pair.volume?.h24 || 0,
    priceChange24h: pair.priceChange?.h24 || 0
  }));
}

// Get top pairs by network
async function getTopPairsByNetwork(network) {
  const response = await axios.get(
    `${DEX_SCREENER_BASE}/latest/dex/search?q=${network}`
  );
  return response.data.pairs;
}
```

### B.4 GoPlus Security API (Free Tier)

```javascript
// services/securityService.js
const GOPLUS_BASE = 'https://api.gopluslabs.io';

async function checkTokenSecurity(contractAddress, chainId) {
  const chainMap = { 1: '1', 56: '56', 137: '137', 42161: '42161' };
  
  const response = await axios.get(
    `${GOPLUS_BASE}/api/v1/token_security/${chainMap[chainId]}`,
    { params: { contract_addresses: contractAddress } }
  );
  
  const result = response.data.result[contractAddress.toLowerCase()];
  
  return {
    isHoneypot: result.is_honeypot === '1',
    hiddenOwner: result.hidden_owner === '1',
    canTakeBackOwnership: result.can_take_back_ownership === '1',
    buyTax: parseFloat(result.buy_tax || 0) * 100,
    sellTax: parseFloat(result.sell_tax || 0) * 100,
    isOpenSource: result.is_open_source === '1',
    securityScore: calculateSecurityScore(result)
  };
}

function calculateSecurityScore(result) {
  let score = 100;
  if (result.is_honeypot === '1') score -= 100;
  if (result.hidden_owner === '1') score -= 20;
  if (parseFloat(result.buy_tax || 0) > 0.1) score -= 15;
  if (parseFloat(result.sell_tax || 0) > 0.1) score -= 15;
  if (result.is_open_source !== '1') score -= 10;
  return Math.max(0, score);
}
```

### B.5 TradingView Widget Integration

```jsx
// components/charts/TradingViewChart.jsx
import { useEffect, useRef } from 'react';

function TradingViewChart({ symbol = 'BINANCE:BTCUSDT', theme = 'dark' }) {
  const containerRef = useRef();
  
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      new window.TradingView.widget({
        container_id: containerRef.current.id,
        symbol: symbol,
        interval: '60',
        theme: theme,
        style: '1',
        locale: 'en',
        toolbar_bg: '#1a1a2e',
        enable_publishing: false,
        hide_side_toolbar: false,
        allow_symbol_change: true,
        width: '100%',
        height: 500
      });
    };
    document.head.appendChild(script);
    
    return () => script.remove();
  }, [symbol, theme]);
  
  return <div id="tradingview_chart" ref={containerRef} />;
}

// Mini chart widget (for spread visualization)
function TradingViewMiniChart({ symbol }) {
  return (
    <div className="tradingview-widget-container">
      <iframe
        src={`https://s.tradingview.com/embed-widget/mini-symbol-overview/?symbol=${symbol}&locale=en`}
        width="100%"
        height="220"
        frameBorder="0"
      />
    </div>
  );
}
```

### B.6 Binance WebSocket (Real-time Order Book)

```javascript
// services/orderBookService.js
const WebSocket = require('ws');

class BinanceOrderBookStream {
  constructor() {
    this.connections = new Map();
  }
  
  subscribe(symbol, callback) {
    const ws = new WebSocket(
      `wss://fstream.binance.com/ws/${symbol.toLowerCase()}@depth20@100ms`
    );
    
    ws.on('message', (data) => {
      const orderBook = JSON.parse(data);
      callback({
        symbol,
        bids: orderBook.b.map(([price, qty]) => ({ 
          price: parseFloat(price), 
          quantity: parseFloat(qty) 
        })),
        asks: orderBook.a.map(([price, qty]) => ({ 
          price: parseFloat(price), 
          quantity: parseFloat(qty) 
        })),
        timestamp: Date.now()
      });
    });
    
    this.connections.set(symbol, ws);
    return () => ws.close();
  }
}

module.exports = new BinanceOrderBookStream();
```

### B.7 CoinGecko Price API (Already Exists)

```javascript
// Enhance existing fetchPrices.js
const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

async function getPrices(coinIds) {
  const response = await axios.get(`${COINGECKO_BASE}/simple/price`, {
    params: {
      ids: coinIds.join(','),
      vs_currencies: 'usd',
      include_24hr_change: true,
      include_market_cap: true
    }
  });
  return response.data;
}

async function getCoinList() {
  const response = await axios.get(`${COINGECKO_BASE}/coins/list`);
  return response.data;
}
```

---

## Appendix C: Glossary

| Term | Definition |
|------|------------|
| **Funding Rate** | Periodic payment between long/short perpetual futures traders |
| **Spread** | Price difference between two markets |
| **APY** | Annual Percentage Yield |
| **DEX** | Decentralized Exchange |
| **CEX** | Centralized Exchange |
| **Honeypot** | Malicious smart contract that traps funds |
| **Delta Neutral** | Position with zero directional exposure |
| **Sharpe Ratio** | Risk-adjusted return measure |

---

## Appendix D: Reference Links

- [Binance Futures API](https://binance-docs.github.io/apidocs/futures/en/)
- [Bybit API Documentation](https://bybit-exchange.github.io/docs/)
- [DEX Screener API](https://docs.dexscreener.com/)
- [GoPlus Security API](https://docs.gopluslabs.io/)
- [TradingView Widgets](https://www.tradingview.com/widget/)
- [CoinGecko API](https://www.coingecko.com/en/api/documentation)
- [Stripe Subscriptions Guide](https://stripe.com/docs/billing/subscriptions)
- [better-sqlite3 Documentation](https://github.com/WiseLibs/better-sqlite3)
- [WebSocket API Design](https://websockets.readthedocs.io/)

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01-26 | Development Team | Initial PRD |

---

**End of Document**
