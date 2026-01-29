# Arbot Pro - Foundation & Setup Tasks

## Module: Project Foundation

**Document ID:** 01_FOUNDATION_SETUP_TASKS.md  
**Phase:** 1 - Foundation  
**Priority:** CRITICAL  
**Estimated Effort:** 4 days  
**Dependencies:** None (This is the first module)

---

## Overview

This document covers all foundational tasks required to prepare the existing FanToken Swap codebase for Arbot Pro feature integration. This includes dependency installation, database setup, configuration management, and routing infrastructure.

---

## Reference Documents

- [PRD-ARBOT-PRO.md](../../PRD-ARBOT-PRO.md) - Product Requirements Document
- Existing codebase: `frontend/`, `backend/`

---

## Task 1.1: Install Backend Dependencies

**Priority:** P0 - Critical  
**Estimated Hours:** 2  
**Assignee:** Backend Developer

### Description

Install all new npm dependencies required for Arbot Pro features in the backend. This includes database drivers, authentication libraries, payment processing, real-time communication, and utility libraries.

### Implementation Details

**New Dependencies to Add:**

| Package | Purpose | Category |
|---------|---------|----------|
| `better-sqlite3` | SQLite database driver (sync, fast) | Database |
| `bcryptjs` | Password hashing | Security |
| `jsonwebtoken` | JWT token generation/verification | Auth |
| `socket.io` | WebSocket server for real-time data | Real-time |
| `stripe` | Payment processing | Payments |
| `node-cron` | Scheduled job execution | Jobs |
| `axios` | HTTP client for external APIs | HTTP |
| `joi` | Request validation schemas | Validation |
| `express-rate-limit` | API rate limiting | Security |
| `helmet` | Security headers | Security |
| `winston` | Structured logging | Logging |
| `nodemailer` | Email sending | Notifications |
| `telegraf` | Telegram bot framework | Notifications |

### Acceptance Criteria

- [ ] All dependencies install without errors via `pnpm install`
- [ ] No version conflicts with existing dependencies
- [ ] `package.json` updated with all new dependencies
- [ ] Backend server starts successfully with new dependencies
- [ ] No security vulnerabilities in new packages (run `pnpm audit`)

---

## Task 1.2: Install Frontend Dependencies

**Priority:** P0 - Critical  
**Estimated Hours:** 2  
**Assignee:** Frontend Developer

### Description

Install all new npm dependencies required for Arbot Pro frontend features. This includes state management, form handling, charting libraries, and UI utilities.

### Implementation Details

**New Dependencies to Add:**

| Package | Purpose | Category |
|---------|---------|----------|
| `zustand` | Lightweight state management | State |
| `react-hook-form` | Form state management | Forms |
| `@hookform/resolvers` | Validation resolvers | Forms |
| `zod` | Schema validation | Validation |
| `swr` | Data fetching with caching | Data |
| `socket.io-client` | WebSocket client | Real-time |
| `recharts` | Chart components | Charts |
| `dayjs` | Date/time utilities | Utilities |
| `react-hot-toast` | Toast notifications | UI |
| `@headlessui/react` | Accessible UI primitives | UI |
| `clsx` | Conditional class names | Utilities |
| `lucide-react` | Icon library | UI |

### Acceptance Criteria

- [ ] All dependencies install without errors via `pnpm install`
- [ ] No version conflicts with existing React/Vite setup
- [ ] `package.json` updated with all new dependencies
- [ ] Vite dev server starts successfully
- [ ] No TypeScript/ESLint errors from new packages

---

## Task 1.3: Configure SQLite Database

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Set up SQLite database using `better-sqlite3` for persistent data storage. Create the database file, connection module, and initial schema migrations.

### Implementation Details

**Database Location:** `backend/data/arbot.db`

**Tables to Create:**

| Table | Purpose |
|-------|---------|
| `users` | User accounts with email authentication |
| `subscriptions` | Subscription status and Stripe data |
| `linked_wallets` | Wallet addresses linked to accounts |
| `captured_signatures` | Signature capture history |
| `user_settings` | User preferences and configurations |
| `alert_settings` | Notification threshold settings |
| `funding_rates_cache` | Cached funding rate data |
| `arbitrage_signals_cache` | Cached arbitrage signals |
| `escrow_transactions` | Escrow service transactions |
| `two_factor_codes` | Encrypted 2FA secrets |

**Configuration Module Structure:**

The database configuration module should:
- Create database file if not exists
- Enable WAL mode for better concurrency
- Configure foreign key constraints
- Provide connection getter function
- Include graceful shutdown handling

**Migration System:**

Implement a simple migration system:
- Store migration state in `_migrations` table
- Run migrations sequentially on startup
- Support both `up` and `down` migrations
- Log migration execution

### Acceptance Criteria

- [ ] Database file created at `backend/data/arbot.db`
- [ ] Connection module exports working database instance
- [ ] All tables created with proper schemas
- [ ] Foreign key constraints enforced
- [ ] Indexes created for frequently queried columns
- [ ] Migration system tracks executed migrations
- [ ] Database operations work in existing route tests
- [ ] WAL mode enabled for concurrency

---

## Task 1.4: Set Up Environment Configuration

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create a comprehensive environment configuration system with validation, defaults, and documentation. Extend existing `.env` setup for new features.

### Implementation Details

**New Environment Variables:**

| Variable | Purpose | Required | Default |
|----------|---------|----------|---------|
| `JWT_SECRET` | JWT signing secret | Yes | - |
| `JWT_EXPIRES_IN` | Token expiration | No | `15m` |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token TTL | No | `7d` |
| `BCRYPT_ROUNDS` | Password hash rounds | No | `12` |
| `STRIPE_SECRET_KEY` | Stripe API key | Yes (prod) | - |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | Yes (prod) | - |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token | No | - |
| `EMAIL_HOST` | SMTP host | No | - |
| `EMAIL_PORT` | SMTP port | No | `587` |
| `EMAIL_USER` | SMTP username | No | - |
| `EMAIL_PASS` | SMTP password | No | - |
| `COINGECKO_API_KEY` | CoinGecko API key | No | - |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | No | `60000` |
| `RATE_LIMIT_MAX` | Max requests per window | No | `100` |

**Configuration Module Structure:**

Create a centralized configuration module that:
- Loads and validates all environment variables
- Provides typed access to configuration values
- Fails fast on missing required variables (in production)
- Logs configuration status on startup (without secrets)
- Supports different environments (development, production)

### Acceptance Criteria

- [ ] `.env.example` created with all variables documented
- [ ] Configuration module validates required variables
- [ ] Server fails to start if required vars missing in production
- [ ] Configuration values accessible throughout application
- [ ] Secrets never logged
- [ ] Environment detection works (dev/prod)

---

## Task 1.5: Create Backend Directory Structure

**Priority:** P0 - Critical  
**Estimated Hours:** 2  
**Assignee:** Backend Developer

### Description

Create the new directory structure for Arbot Pro backend modules. Establish consistent patterns for routes, services, middleware, and models.

### Implementation Details

**New Directories to Create:**

```
backend/
├── config/                     # NEW
│   ├── database.js            # SQLite connection
│   ├── config.js              # Environment config
│   ├── exchanges.js           # Exchange API config
│   └── constants.js           # App constants
├── routes/
│   ├── auth.js                # NEW: Email auth
│   ├── wallet.js              # NEW: Wallet linking
│   ├── futures.js             # NEW: Funding rates
│   ├── arbitrage.js           # NEW: DEX/CEX signals
│   ├── calculator.js          # NEW: Backtesting
│   ├── services.js            # NEW: Escrow, 2FA
│   ├── notifications.js       # NEW: Telegram/alerts
│   └── payments.js            # NEW: Stripe
├── services/                   # NEW
│   ├── authService.js         # Auth business logic
│   ├── fundingService.js      # Binance/Bybit data
│   ├── priceService.js        # Price aggregation
│   ├── securityService.js     # GoPlus integration
│   ├── telegramBot.js         # Telegram bot
│   ├── emailService.js        # Email sending
│   └── stripeService.js       # Payment handling
├── middleware/                 # NEW
│   ├── auth.js                # JWT verification
│   ├── requireWallet.js       # Wallet gate
│   ├── subscription.js        # Plan verification
│   ├── rateLimiter.js         # Rate limiting
│   └── validator.js           # Request validation
├── models/                     # NEW
│   ├── index.js               # Model exports
│   ├── User.js                # User model
│   ├── Subscription.js        # Subscription model
│   └── ...                    # Other models
├── jobs/                       # NEW
│   ├── fundingCollector.js    # Fetch funding rates
│   ├── priceCollector.js      # Fetch prices
│   └── alertDispatcher.js     # Send notifications
└── migrations/                 # NEW
    ├── 001_create_users.sql
    ├── 002_create_subscriptions.sql
    └── ...
```

**File Template Standards:**

Establish templates for:
- Route files (express router pattern)
- Service files (class or function exports)
- Model files (SQLite query functions)
- Middleware files (express middleware pattern)

### Acceptance Criteria

- [ ] All directories created with proper structure
- [ ] Placeholder `index.js` files where needed
- [ ] README.md in each new directory explaining purpose
- [ ] Consistent naming conventions applied
- [ ] ESLint passes on new files

---

## Task 1.6: Create Frontend Directory Structure

**Priority:** P0 - Critical  
**Estimated Hours:** 2  
**Assignee:** Frontend Developer

### Description

Create the new directory structure for Arbot Pro frontend modules. Organize components, pages, hooks, and utilities following React best practices.

### Implementation Details

**New Directories to Create:**

```
frontend/src/
├── components/
│   ├── auth/                  # NEW: Auth components
│   │   ├── LoginForm.jsx
│   │   ├── SignupForm.jsx
│   │   └── ForgotPasswordForm.jsx
│   ├── common/                # NEW: Shared components
│   │   ├── DataTable.jsx
│   │   ├── Card.jsx
│   │   ├── Badge.jsx
│   │   ├── Timer.jsx
│   │   ├── Modal.jsx
│   │   └── Loader.jsx
│   ├── charts/                # NEW: Chart components
│   │   ├── TradingViewChart.jsx
│   │   ├── FundingChart.jsx
│   │   └── SpreadChart.jsx
│   ├── futures/               # NEW: Futures module
│   │   ├── FundingScanner.jsx
│   │   ├── SpreadCard.jsx
│   │   └── ExchangeFilter.jsx
│   ├── arbitrage/             # NEW: Arbitrage module
│   │   ├── SignalTable.jsx
│   │   ├── SecurityBadge.jsx
│   │   └── NetworkTabs.jsx
│   ├── calculator/            # NEW: Calculator module
│   │   ├── BacktestForm.jsx
│   │   └── ResultsPanel.jsx
│   ├── services/              # NEW: Services module
│   │   ├── EscrowForm.jsx
│   │   ├── TwoFactorManager.jsx
│   │   └── TelegramConnect.jsx
│   ├── subscription/          # NEW: Subscription
│   │   ├── PricingCard.jsx
│   │   └── CheckoutModal.jsx
│   └── layout/                # NEW: Layout components
│       ├── DashboardLayout.jsx
│       ├── Sidebar.jsx
│       └── TopNav.jsx
├── pages/
│   ├── auth/                  # NEW: Auth pages
│   │   ├── LoginPage.jsx
│   │   ├── SignupPage.jsx
│   │   └── ForgotPasswordPage.jsx
│   ├── FuturesPage.jsx        # NEW
│   ├── ArbitragePage.jsx      # NEW
│   ├── CalculatorPage.jsx     # NEW
│   ├── ServicesPage.jsx       # NEW
│   ├── SettingsPage.jsx       # NEW
│   └── PricingPage.jsx        # NEW
├── hooks/
│   ├── useAuth.js             # NEW: Auth hook
│   ├── useRequireWallet.js    # NEW: Wallet gate
│   ├── useFunding.js          # NEW: Funding data
│   ├── useArbitrage.js        # NEW: Signals
│   └── useSubscription.js     # NEW: Plan status
├── context/
│   ├── AuthContext.jsx        # NEW: Auth provider
│   └── SubscriptionContext.jsx # NEW: Plan provider
├── services/
│   ├── api.js                 # NEW: API client
│   ├── auth.js                # NEW: Auth service
│   └── storage.js             # NEW: Local storage
└── utils/
    ├── formatters.js          # NEW: Data formatting
    ├── validators.js          # NEW: Form validation
    └── constants.js           # NEW: App constants
```

### Acceptance Criteria

- [ ] All directories created with proper structure
- [ ] Placeholder `index.js` barrel exports where needed
- [ ] Consistent file naming conventions (PascalCase for components)
- [ ] ESLint/Prettier configuration works with new files
- [ ] Vite resolves imports correctly

---

## Task 1.7: Configure React Router for New Routes

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Frontend Developer

### Description

Extend the existing React Router configuration to include new Arbot Pro routes. Implement protected routes, lazy loading, and route organization.

### Implementation Details

**New Routes to Add:**

| Path | Component | Auth Required | Wallet Required |
|------|-----------|---------------|-----------------|
| `/login` | `LoginPage` | No | No |
| `/signup` | `SignupPage` | No | No |
| `/forgot-password` | `ForgotPasswordPage` | No | No |
| `/dashboard` | `DashboardPage` | Yes | No |
| `/futures` | `FuturesPage` | Yes | Yes |
| `/arbitrage` | `ArbitragePage` | Yes | Yes |
| `/calculator` | `CalculatorPage` | Yes | Yes |
| `/services` | `ServicesPage` | Yes | Yes |
| `/settings` | `SettingsPage` | Yes | No |
| `/pricing` | `PricingPage` | No | No |

**Protected Route Logic:**

Implement a `ProtectedRoute` wrapper component that:
- Checks if user is authenticated (from AuthContext)
- Redirects to `/login` if not authenticated
- Optionally checks if wallet is connected
- Redirects to wallet connect modal if wallet required
- Optionally checks subscription plan level
- Shows upgrade prompt if plan insufficient

**Route Organization:**

- Group routes by access level
- Use React.lazy() for code splitting on larger pages
- Implement Suspense fallback with loading state
- Preserve all existing routes unchanged

### Acceptance Criteria

- [ ] All new routes accessible and rendering placeholder content
- [ ] Protected routes redirect unauthenticated users to login
- [ ] Wallet-required routes prompt wallet connection
- [ ] Existing routes (swap, portfolio, admin, etc.) work unchanged
- [ ] Browser navigation (back/forward) works correctly
- [ ] 404 page displays for unknown routes
- [ ] Route transitions are smooth

---

## Task 1.8: Set Up API Client

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Frontend Developer

### Description

Create a centralized API client for making authenticated HTTP requests to the backend. Handle token management, error handling, and request/response interceptors.

### Implementation Details

**API Client Features:**

| Feature | Description |
|---------|-------------|
| Base URL configuration | Use environment variable for API base URL |
| Token management | Automatically attach JWT to requests |
| Token refresh | Refresh expired tokens automatically |
| Error handling | Standardized error response handling |
| Request interceptors | Add auth headers, logging |
| Response interceptors | Handle 401s, format errors |
| Retry logic | Retry failed requests with backoff |

**Error Handling Strategy:**

- 401 Unauthorized: Redirect to login, clear tokens
- 403 Forbidden: Show upgrade prompt or wallet connect
- 404 Not Found: Show appropriate message
- 429 Too Many Requests: Show rate limit message
- 500 Server Error: Show generic error, log details

**Token Storage:**

- Store access token in memory (not localStorage)
- Store refresh token in httpOnly cookie (preferred) or localStorage
- Clear all tokens on logout
- Refresh token before it expires

### Acceptance Criteria

- [ ] API client makes authenticated requests successfully
- [ ] Tokens automatically attached to requests
- [ ] 401 responses trigger redirect to login
- [ ] Error responses properly formatted
- [ ] Network errors handled gracefully
- [ ] Request cancellation supported
- [ ] TypeScript types for request/response (if using TS)

---

## Task 1.9: Mount New Backend Routes

**Priority:** P0 - Critical  
**Estimated Hours:** 2  
**Assignee:** Backend Developer

### Description

Integrate new route files into the existing Express application. Maintain backward compatibility while adding new API endpoints.

### Implementation Details

**Route Mounting Order:**

Routes should be mounted with proper prefixes:
- `/api/auth/*` - Authentication routes
- `/api/wallet/*` - Wallet linking routes  
- `/api/user/*` - User settings routes
- `/api/futures/*` - Funding rate routes
- `/api/arbitrage/*` - DEX/CEX signal routes
- `/api/calculator/*` - Backtest routes
- `/api/services/*` - Escrow, 2FA routes
- `/api/notifications/*` - Telegram routes
- `/api/subscriptions/*` - Payment routes

**Middleware Application:**

Apply middleware in correct order:
1. Security middleware (helmet, cors)
2. Rate limiting (global)
3. Body parsing
4. Authentication (route-level)
5. Wallet verification (route-level)
6. Subscription verification (route-level)

**Health Check:**

Add a health check endpoint at `/api/health` that returns:
- Server status
- Database connection status
- External API status (optional)

### Acceptance Criteria

- [ ] All new routes mounted and responding
- [ ] Existing routes continue to work
- [ ] Middleware applied in correct order
- [ ] Health check endpoint works
- [ ] API responds with proper CORS headers
- [ ] Rate limiting active on sensitive endpoints

---

## Task 1.10: Configure Logging System

**Priority:** P1 - High  
**Estimated Hours:** 2  
**Assignee:** Backend Developer

### Description

Set up structured logging using Winston for better debugging, monitoring, and error tracking.

### Implementation Details

**Logging Configuration:**

| Log Level | Usage |
|-----------|-------|
| `error` | Errors that need immediate attention |
| `warn` | Warnings that may indicate problems |
| `info` | General operational information |
| `debug` | Detailed debugging information |

**Log Format:**

Use JSON format in production for log aggregation:
- Timestamp
- Level
- Message
- Request ID (for tracing)
- User ID (if authenticated)
- Additional context

Use pretty format in development for readability.

**Log Destinations:**

- Console output (always)
- File output (production)
- Error-specific file (errors only)

**Request Logging:**

Log all API requests with:
- Method and URL
- Response status code
- Response time
- User ID (if authenticated)
- Request ID

**Sensitive Data:**

Never log:
- Passwords
- JWT tokens
- API keys
- Wallet private data

### Acceptance Criteria

- [ ] Winston configured with appropriate transports
- [ ] Request logging middleware active
- [ ] Errors logged with stack traces
- [ ] Sensitive data excluded from logs
- [ ] Log files rotate to prevent disk fill
- [ ] Request ID passed through for tracing
- [ ] Different log levels work correctly

---

## Summary

| Task | Title | Est. Hours | Priority |
|------|-------|------------|----------|
| 1.1 | Install Backend Dependencies | 2 | P0 |
| 1.2 | Install Frontend Dependencies | 2 | P0 |
| 1.3 | Configure SQLite Database | 4 | P0 |
| 1.4 | Set Up Environment Configuration | 3 | P0 |
| 1.5 | Create Backend Directory Structure | 2 | P0 |
| 1.6 | Create Frontend Directory Structure | 2 | P0 |
| 1.7 | Configure React Router | 3 | P0 |
| 1.8 | Set Up API Client | 3 | P1 |
| 1.9 | Mount New Backend Routes | 2 | P0 |
| 1.10 | Configure Logging System | 2 | P1 |

**Total Estimated Hours:** 25 hours (~4 working days)

---

## Next Phase

Upon completion of all foundation tasks, proceed to:
- **[02_AUTH_WALLET_TASKS.md](02_AUTH_WALLET_TASKS.md)** - Authentication & Wallet Integration
