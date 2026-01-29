# Arbot Pro - Subscription & Crypto Payment Tasks

## Module: Subscription & Crypto Payments

**Document ID:** 03_SUBSCRIPTION_PAYMENT_TASKS.md  
**Phase:** 2 - Core Features  
**Priority:** HIGH  
**Estimated Effort:** 5 days  
**Dependencies:** 02_AUTH_WALLET_TASKS.md (All tasks)

---

## Overview

This document covers the implementation of the subscription and crypto payment system. Users pay for subscriptions using cryptocurrency (USDC, USDT, or native tokens) via their connected wallet. This leverages existing wallet infrastructure from the codebase.

---

## Reference Documents

- [PRD-ARBOT-PRO.md](../../PRD-ARBOT-PRO.md) - Section 11: Subscription & Pricing
- Existing codebase: `backend/utils/executeMultiChainTransfer.js`
- Existing codebase: `frontend/src/config/config.js`

---

## Task 3.1: Configure Crypto Payment Infrastructure

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Set up crypto payment configuration including supported tokens, networks, and payment wallet addresses. Reuse existing RPC and chain configurations.

### Implementation Details

**Payment Configuration:**

| Config Item | Purpose |
|-------------|---------|
| Payment Wallet | Wallet to receive subscription payments |
| Supported Tokens | USDC, USDT, ETH/BNB/MATIC |
| Supported Networks | Ethereum, Polygon, BSC, Arbitrum |
| Price Oracle | CoinGecko API for USD conversion |

**Supported Token Addresses:**

| Token | Network | Contract Address |
|-------|---------|------------------|
| USDC | Ethereum | 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 |
| USDC | Polygon | 0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174 |
| USDC | BSC | 0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d |
| USDC | Arbitrum | 0xaf88d065e77c8cC2239327C5EDb3A432268e5831 |
| USDT | Ethereum | 0xdAC17F958D2ee523a2206206994597C13D831ec7 |
| USDT | Polygon | 0xc2132D05D31c914a87C6611C10748AEb04B58e8F |
| USDT | BSC | 0x55d398326f99059fF775485246999027B3197955 |
| Native | All | Native token (ETH/MATIC/BNB) |

**Reuse Existing Infrastructure:**
- RPC URLs from `executeMultiChainTransfer.js`
- Chain configurations from existing config
- ethers.js already installed and configured

**Environment Variables:**
- `PAYMENT_WALLET_ADDRESS` - Wallet to receive payments
- `PAYMENT_WALLET_PRIVATE_KEY` - For automated refunds if needed
- `COINGECKO_API_URL` - Price API endpoint

**Service Module Structure:**
- Token address lookups by network
- Price conversion functions
- Payment verification functions
- Transaction monitoring

### Acceptance Criteria

- [ ] Payment config with all tokens/networks
- [ ] Reuses existing RPC configurations
- [ ] Environment variables documented
- [ ] Token addresses verified on testnets
- [ ] Service exports all needed functions

---

## Task 3.2: Implement Subscription Database Model

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create the SQLite schema and model functions for storing subscription data with crypto payment details.

### Implementation Details

**Subscriptions Table Schema:**

| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER PRIMARY KEY | Auto-increment ID |
| `user_id` | INTEGER | Foreign key to users |
| `plan` | TEXT | Plan identifier |
| `status` | TEXT | Subscription status |
| `payment_tx_hash` | TEXT | Blockchain transaction hash |
| `payment_token` | TEXT | Token used (USDC, USDT, ETH) |
| `payment_network` | TEXT | Network used |
| `amount_usd` | REAL | USD value at payment time |
| `amount_token` | TEXT | Token amount paid |
| `wallet_address` | TEXT | Payer wallet address |
| `start_date` | INTEGER | Subscription start timestamp |
| `expiry_date` | INTEGER | Subscription expiry timestamp |
| `created_at` | INTEGER | Creation timestamp |
| `updated_at` | INTEGER | Last update timestamp |

**Status Values:**
- `pending` - Payment initiated, awaiting confirmation
- `active` - Subscription is active
- `expired` - Subscription has expired
- `cancelled` - User cancelled (no refund)

**Model Functions:**

| Function | Description |
|----------|-------------|
| `createSubscription(data)` | Create pending subscription |
| `getSubscriptionByUserId(userId)` | Get user's subscription |
| `getSubscriptionByTxHash(txHash)` | Lookup by transaction |
| `activateSubscription(id)` | Mark as active |
| `updateSubscription(id, data)` | Update subscription |
| `getExpiredSubscriptions()` | Find expired for cleanup |

**Indexes:**
- Index on `user_id` for lookups
- Index on `payment_tx_hash` for verification
- Index on `expiry_date` for status checks
- Index on `status` for filtering

### Acceptance Criteria

- [ ] Subscriptions table created in SQLite
- [ ] Foreign key to users table
- [ ] All status values supported
- [ ] Model functions work correctly
- [ ] Indexes created for performance
- [ ] Transaction hash stored correctly

---

## Task 3.3: Implement Price Conversion Service

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create service to convert USD subscription prices to token amounts using real-time price data.

### Implementation Details

**Price Service Functions:**

| Function | Description |
|----------|-------------|
| `getTokenPrice(token)` | Get current USD price |
| `convertUsdToToken(usd, token)` | Convert USD to token amount |
| `getPlanPriceInToken(plan, token)` | Get plan price in token |
| `lockPrice(userId, plan, token)` | Lock price for checkout |
| `validateLockedPrice(userId, price)` | Verify price still valid |

**Price Sources:**
- Primary: CoinGecko API (free tier)
- Fallback: Existing `fetchPrices.js` utility
- Cache: 60-second TTL to reduce API calls

**CoinGecko API Integration:**
```
GET https://api.coingecko.com/api/v3/simple/price
?ids=ethereum,usd-coin,tether,matic-network,binancecoin
&vs_currencies=usd
```

**Price Locking:**
- Generate unique checkout session ID
- Store: userId, plan, token, tokenPrice, usdAmount, tokenAmount, expiresAt
- Valid for 10 minutes
- Prevents price manipulation during checkout

**Tolerance:**
- Accept payments within 1% of expected amount
- Accounts for gas, slippage, rounding

### Acceptance Criteria

- [ ] Token prices fetched from CoinGecko
- [ ] USD to token conversion works
- [ ] Price caching reduces API calls
- [ ] Price locking prevents manipulation
- [ ] Tolerance handles minor variances
- [ ] Fallback when API fails

---

## Task 3.4: Implement Payment Initiation API

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create API endpoint to initiate crypto payment checkout, returning payment details for the frontend.

### Implementation Details

**Endpoint:** `POST /api/subscriptions/checkout`

**Request Body:**
```json
{
  "planId": "standard",
  "paymentToken": "USDC",
  "paymentNetwork": "polygon"
}
```

**Checkout Flow:**
1. Validate user is authenticated with linked wallet
2. Check user doesn't have active subscription
3. Validate plan, token, and network
4. Get current token price
5. Calculate required token amount
6. Lock price for 10 minutes
7. Create pending subscription record
8. Return payment instructions

**Response:**
```json
{
  "checkoutId": "chk_abc123",
  "paymentAddress": "0x...",
  "tokenAmount": "99.50",
  "tokenSymbol": "USDC",
  "tokenAddress": "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
  "network": "polygon",
  "chainId": 137,
  "usdAmount": 99.00,
  "expiresAt": "2026-01-26T12:10:00Z",
  "plan": "standard"
}
```

**Validation:**
- User must have wallet linked
- Plan must be valid
- Token/network combination must be supported
- No existing active subscription

**Error Handling:**
- 400: Invalid plan/token/network
- 400: Already has active subscription
- 400: Wallet not linked
- 401: Not authenticated
- 500: Price service error

### Acceptance Criteria

- [ ] Checkout session created
- [ ] Correct token amount calculated
- [ ] Payment address returned
- [ ] Price locked for duration
- [ ] Pending subscription created
- [ ] Error handling works

---

## Task 3.5: Implement Payment Verification Service

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Backend Developer

### Description

Create service to verify crypto payments by monitoring the blockchain for incoming transactions.

### Implementation Details

**Verification Methods:**

| Method | Description |
|--------|-------------|
| Manual Verify | User submits tx hash after payment |
| Polling | Backend polls for expected payments |
| Webhook (future) | Alchemy/Moralis webhooks |

**Manual Verification Endpoint:** `POST /api/subscriptions/verify`

**Request:**
```json
{
  "checkoutId": "chk_abc123",
  "txHash": "0x..."
}
```

**Verification Flow:**
1. Get checkout session by ID
2. Verify not expired
3. Fetch transaction from blockchain (using existing RPC)
4. Verify: recipient matches payment wallet
5. Verify: token address matches expected
6. Verify: amount within tolerance
7. Verify: transaction confirmed (min 3 blocks)
8. Activate subscription
9. Return success

**Blockchain Verification (Reuse Existing):**
```javascript
// Leverage existing ethers.js setup from executeMultiChainTransfer.js
const provider = new ethers.JsonRpcProvider(RPC_URLS[network]);
const tx = await provider.getTransaction(txHash);
const receipt = await provider.getTransactionReceipt(txHash);
```

**Token Transfer Verification:**
- For ERC20: Parse transfer event logs
- For Native: Check tx.value
- Verify to address is payment wallet
- Verify amount matches expected

**Status Updates:**
- pending → active (on verification)
- pending → expired (if not verified in time)

### Acceptance Criteria

- [ ] Transaction fetched from blockchain
- [ ] Token transfer verified correctly
- [ ] Native payment verified correctly
- [ ] Amount tolerance applied
- [ ] Confirmations checked
- [ ] Subscription activated on success
- [ ] Expired checkouts handled

---

## Task 3.6: Implement Subscription Status API

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create API endpoints for checking subscription status and managing existing subscriptions.

### Implementation Details

**Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/subscriptions/current` | Get current subscription |
| GET | `/api/subscriptions/history` | Get payment history |
| POST | `/api/subscriptions/renew` | Initiate renewal |

**Current Subscription Response:**
```json
{
  "subscription": {
    "plan": "standard",
    "status": "active",
    "expiryDate": "2026-02-26T00:00:00Z",
    "daysRemaining": 30,
    "features": ["order_book", "taker_signals"],
    "paymentDetails": {
      "token": "USDC",
      "network": "polygon",
      "txHash": "0x...",
      "amount": "99.50"
    }
  }
}
```

**Renewal Flow:**
1. User initiates renewal before expiry
2. Same checkout flow as new subscription
3. New subscription starts from current expiry date
4. Seamless transition

**Expiry Handling:**
- Cron job checks for expiring subscriptions
- Send reminder at 7 days, 3 days, 1 day
- Auto-expire when past expiry date
- Grace period of 3 days (optional)

**Feature Mapping:**
Return features available for each plan level.

### Acceptance Criteria

- [ ] Current subscription returns correct data
- [ ] Features list matches plan level
- [ ] Expiry date calculated correctly
- [ ] Payment history available
- [ ] Renewal initiates checkout

---

## Task 3.7: Implement Subscription Middleware

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create middleware to check subscription plan level and gate features based on the user's plan.

### Implementation Details

**Middleware Function:** `requirePlan(planLevel)`

**Plan Hierarchy:**
1. `free` - Basic access (default)
2. `standard` - Standard features
3. `dex_cex` - DEX/CEX + Funding
4. `ultimate` - All features

**Verification Flow:**
1. Get user from request (requires auth first)
2. Look up user's subscription
3. Check subscription is active and not expired
4. Check if plan meets or exceeds required level
5. If not, return 403 with upgrade prompt
6. If yes, continue to route handler

**Response When Plan Insufficient:**
```json
{
  "error": "Plan upgrade required",
  "requiredPlan": "dex_cex",
  "currentPlan": "standard",
  "upgradeUrl": "/pricing",
  "message": "Upgrade to DEX/CEX plan to access this feature"
}
```

**Feature-Plan Mapping:**

| Feature | Required Plan |
|---------|---------------|
| Order Book | standard |
| Taker Signals | standard |
| Funding Scanner | dex_cex |
| DEX/CEX Signals | dex_cex |
| Telegram Alerts | dex_cex |
| All Tools | ultimate |
| Sniper Bot | ultimate |
| API Access | ultimate |

**Expiry Check:**
- Middleware checks expiry date
- If expired, treat as free tier
- Show renewal prompt

### Acceptance Criteria

- [ ] Middleware checks plan level
- [ ] Insufficient plan returns 403
- [ ] Expired subscription detected
- [ ] Upgrade message includes URL
- [ ] Plan hierarchy enforced correctly
- [ ] Works with auth middleware

---

## Task 3.8: Create Pricing Page

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Build the pricing page that displays all subscription plans with crypto payment options.

### Implementation Details

**Page Components:**
- `PricingPage` - Main container
- `PricingHeader` - Title, description
- `PlanCard` - Individual plan display
- `FeatureList` - Plan features checklist
- `PaymentTokenSelector` - Token/network picker

**Plan Display:**

| Plan | Price | CTA |
|------|-------|-----|
| Free | $0/mo | Current Plan / Get Started |
| Standard | $99/mo | Pay with Crypto |
| DEX/CEX + Funding | $99.50/mo (50% off) | Pay with Crypto |
| Ultimate | $198.50/mo (33% off) | Pay with Crypto |

**Payment Options:**
- Token selector: USDC, USDT, ETH/BNB/MATIC
- Network selector: Ethereum, Polygon, BSC, Arbitrum
- Show gas estimate for selected network
- Recommend lowest gas network

**Plan Card Design:**
- Plan name and USD price
- Token price (updates on selection)
- Billing period (monthly)
- Discount badge if applicable
- Feature list with icons
- CTA button
- "Most Popular" badge on recommended plan

**Checkout Flow:**
1. User clicks "Pay with Crypto" on plan
2. If not logged in, redirect to login with return URL
3. If wallet not linked, prompt to connect
4. Select payment token and network
5. Call checkout API
6. Show payment instructions modal
7. User sends payment from wallet
8. User submits tx hash (or system detects)
9. On verification, redirect to dashboard

### Acceptance Criteria

- [ ] All plans displayed correctly
- [ ] Token/network selector works
- [ ] Token prices update in real-time
- [ ] Subscribe buttons work
- [ ] Wallet connection required
- [ ] Checkout modal shows payment details
- [ ] Current plan highlighted
- [ ] Responsive on mobile

---

## Task 3.9: Create Crypto Checkout Modal

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Build the checkout modal that guides users through the crypto payment process.

### Implementation Details

**Modal Components:**
- `CryptoCheckoutModal` - Main container
- `PaymentSummary` - Plan and price details
- `PaymentInstructions` - How to pay
- `AddressCopy` - Payment address with copy
- `TxHashInput` - Transaction hash submission
- `VerificationStatus` - Payment status

**Modal Stages:**

| Stage | Content |
|-------|---------|
| 1. Summary | Plan, token amount, expiry countdown |
| 2. Instructions | Send X tokens to address |
| 3. Awaiting | Waiting for payment |
| 4. Verifying | Checking blockchain |
| 5. Success | Subscription activated |
| 6. Error | Payment issue, retry options |

**Payment Instructions:**
- Clear amount to send
- Payment address with copy button
- QR code (optional)
- Network/chain reminder
- Countdown timer (10 min)

**Integration with Wallet:**
- Option to pay directly via connected wallet
- Use existing wallet connection (Wagmi)
- Pre-fill transaction details
- User approves in wallet

**Direct Pay Flow (Using Connected Wallet):**
1. User clicks "Pay with Connected Wallet"
2. System prepares transaction
3. Wallet popup for approval
4. User confirms in wallet
5. Transaction submitted
6. Auto-verification starts

**Manual Pay Flow:**
1. User copies payment address
2. Sends from any wallet/exchange
3. Pastes tx hash in input
4. Clicks "Verify Payment"
5. System verifies on blockchain

### Acceptance Criteria

- [ ] Modal shows all stages
- [ ] Payment address copyable
- [ ] Countdown timer works
- [ ] Direct wallet payment works
- [ ] Manual tx hash submission works
- [ ] Verification status updates
- [ ] Success redirects to dashboard
- [ ] Error handling with retry

---

## Task 3.10: Implement Subscription Context

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Frontend Developer

### Description

Create React context provider for subscription state, making plan information available throughout the application.

### Implementation Details

**Context State:**

| State | Type | Description |
|-------|------|-------------|
| `plan` | string | Current plan ID |
| `status` | string | Subscription status |
| `expiryDate` | Date | Subscription expiry |
| `daysRemaining` | number | Days until expiry |
| `features` | string[] | Available features |
| `isLoading` | boolean | Loading status |

**Context Methods:**

| Method | Description |
|--------|-------------|
| `refreshSubscription()` | Reload from API |
| `hasFeature(feature)` | Check feature access |
| `canAccessPlan(plan)` | Check plan level |
| `isExpired()` | Check if expired |
| `needsRenewal()` | Check if expiring soon |

**Initialization:**
- Load on auth context ready
- Fetch from `/api/subscriptions/current`
- Update when subscription changes
- Handle free tier (no subscription)

**Expiry Warnings:**
- Show banner if expiring in 7 days
- More urgent at 3 days
- Critical at 1 day

### Acceptance Criteria

- [ ] Context provides subscription state
- [ ] Features array based on plan
- [ ] hasFeature method works
- [ ] canAccessPlan checks hierarchy
- [ ] Expiry warnings trigger
- [ ] Handles no subscription (free tier)

---

## Task 3.11: Create Subscription Management UI

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Build UI components for managing existing subscriptions including viewing status, renewal, and history.

### Implementation Details

**Components:**
- `SubscriptionStatus` - Current plan display
- `SubscriptionCard` - Detailed subscription info
- `RenewalPrompt` - Renewal CTA
- `PaymentHistory` - Past payments

**Subscription Status Display:**
- Current plan name
- Status badge (active, expiring, expired)
- Expiry date with countdown
- Included features
- Renew/Upgrade buttons

**Status Badges:**

| Status | Badge Color | Text |
|--------|-------------|------|
| active | green | Active |
| expiring | yellow | Expires in X days |
| expired | red | Expired |
| pending | blue | Payment Pending |

**Renewal Flow:**
1. User clicks Renew
2. Opens checkout modal
3. Same flow as new subscription
4. New period extends from current expiry

**Payment History:**
- List of past payments
- Date, amount, token, network
- Transaction hash (linked to explorer)
- Status (confirmed, pending)

### Acceptance Criteria

- [ ] Current subscription displayed
- [ ] Status badges show correctly
- [ ] Expiry countdown shown
- [ ] Renewal flow works
- [ ] Payment history shows
- [ ] Tx links to explorer

---

## Task 3.12: Implement Frontend Feature Gating

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Implement feature gating throughout the application to show/hide or enable/disable features based on subscription level.

### Implementation Details

**Gating Components:**
- `FeatureGate` - Wrapper component
- `PlanBadge` - Show required plan
- `UpgradePrompt` - Inline upgrade message
- `LockedFeature` - Locked overlay

**FeatureGate Usage:**
```jsx
<FeatureGate feature="funding_scanner" fallback={<UpgradePrompt plan="dex_cex" />}>
  <FundingScanner />
</FeatureGate>
```

**Gating Strategies:**

| Strategy | Use Case |
|----------|----------|
| Hide completely | Navigation items |
| Show locked overlay | Feature previews |
| Show upgrade prompt | Inline in page |
| Disable button | Action buttons |

**Features to Gate:**

| Feature | Location | Gate Type |
|---------|----------|-----------|
| Funding Scanner | Futures page | Locked overlay |
| DEX/CEX Signals | Arbitrage page | Locked overlay |
| Order Book | Arbitrage page | Locked overlay |
| Telegram Alerts | Settings | Upgrade prompt |
| Calculator Advanced | Calculator | Disabled inputs |

**Upgrade Prompt Design:**
- Clear message about required plan
- Link to pricing page
- Visual lock/upgrade icon
- Show crypto payment option

### Acceptance Criteria

- [ ] FeatureGate component works
- [ ] Fallback renders for locked features
- [ ] Navigation hides unavailable items
- [ ] Locked overlays show upgrade path
- [ ] Plan badges indicate requirements
- [ ] Works with subscription context

---

## Task 3.13: Implement Payment Monitoring Cron

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create background job to monitor for pending payments and expire stale checkouts.

### Implementation Details

**Cron Jobs:**

| Job | Frequency | Purpose |
|-----|-----------|---------|
| Check Pending | Every 1 min | Verify pending payments |
| Expire Checkouts | Every 5 min | Expire old checkouts |
| Expire Subscriptions | Every 1 hour | Expire past-due subscriptions |
| Renewal Reminders | Daily | Send expiry reminders |

**Check Pending Payments:**
1. Get all pending subscriptions
2. For each, check if payment detected
3. Verify transaction on blockchain
4. Activate if verified

**Expire Stale Checkouts:**
1. Get checkouts older than 10 minutes
2. Mark as expired
3. Delete pending subscription records

**Subscription Expiry:**
1. Get subscriptions past expiry date
2. Update status to expired
3. Update user's plan to free

**Renewal Reminders:**
1. Get subscriptions expiring in 7, 3, 1 days
2. Send email/notification
3. Mark reminder sent

### Acceptance Criteria

- [ ] Pending payments auto-verified
- [ ] Stale checkouts expire
- [ ] Subscriptions expire on time
- [ ] Reminders sent correctly
- [ ] Jobs run on schedule

---

## Summary

| Task | Title | Est. Hours | Priority |
|------|-------|------------|----------|
| 3.1 | Configure Crypto Payment Infrastructure | 4 | P0 |
| 3.2 | Implement Subscription Database Model | 3 | P0 |
| 3.3 | Implement Price Conversion Service | 3 | P0 |
| 3.4 | Implement Payment Initiation API | 4 | P0 |
| 3.5 | Implement Payment Verification Service | 5 | P0 |
| 3.6 | Implement Subscription Status API | 3 | P0 |
| 3.7 | Implement Subscription Middleware | 3 | P0 |
| 3.8 | Create Pricing Page | 5 | P0 |
| 3.9 | Create Crypto Checkout Modal | 5 | P0 |
| 3.10 | Implement Subscription Context | 3 | P0 |
| 3.11 | Create Subscription Management UI | 4 | P1 |
| 3.12 | Implement Frontend Feature Gating | 4 | P0 |
| 3.13 | Implement Payment Monitoring Cron | 3 | P1 |

**Total Estimated Hours:** 49 hours (~5 working days)

---

## Existing Code Reuse Summary

| Existing File | Reused For |
|---------------|------------|
| `executeMultiChainTransfer.js` | RPC configs, ethers.js patterns |
| `fetchPrices.js` | Price fallback logic |
| `getBalance.js` | Token balance verification patterns |
| Wallet connection (Wagmi) | Direct wallet payment |
| Frontend config | Chain/network configurations |

---

## Next Phase

Upon completion of all subscription tasks, proceed to:
- **[04_FUTURES_MODULE_TASKS.md](04_FUTURES_MODULE_TASKS.md)** - Futures/Funding Rate Module
