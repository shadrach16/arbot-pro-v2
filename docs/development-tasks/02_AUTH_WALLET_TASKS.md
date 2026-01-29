# Arbot Pro - Authentication & Wallet Integration Tasks

## Module: Auth & Wallet

**Document ID:** 02_AUTH_WALLET_TASKS.md  
**Phase:** 1 - Foundation  
**Priority:** CRITICAL  
**Estimated Effort:** 5 days  
**Dependencies:** 01_FOUNDATION_SETUP_TASKS.md (All tasks)

---

## Overview

This document covers the implementation of the dual authentication system: email-based account authentication for user management, and wallet connection for accessing arbitrage tools. This integrates with the existing wallet connection infrastructure.

---

## Reference Documents

- [PRD-ARBOT-PRO.md](../../PRD-ARBOT-PRO.md) - Section 10: Authentication & Authorization
- Existing: `components/ConnectWalletModal.jsx`, `hooks/useSwapLogic.js`

---

## Task 2.1: Implement User Registration API

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create the user registration endpoint that allows new users to create accounts with email and password. Implement proper validation, password hashing, and account creation flow.

### Implementation Details

**Endpoint:** `POST /api/auth/register`

**Request Validation:**
- Email: Valid email format, unique in database
- Password: Minimum 8 characters, at least one number and one letter
- Display Name: Optional, 2-50 characters

**Password Security:**
- Hash passwords using bcryptjs with 12 salt rounds
- Never store plain text passwords
- Never return password hash in responses

**Registration Flow:**
1. Validate request body against schema
2. Check if email already exists
3. Hash password with bcrypt
4. Create user record in database
5. Generate JWT access token
6. Return user data and token

**Response Data:**
- User ID
- Email
- Display name
- Created timestamp
- JWT token

**Error Handling:**
- 400: Invalid input (validation failed)
- 409: Email already registered
- 500: Server error

### Acceptance Criteria

- [ ] Registration endpoint accepts valid email/password
- [ ] Password hashed with bcrypt (12 rounds)
- [ ] Duplicate email returns 409 conflict
- [ ] Invalid input returns 400 with field errors
- [ ] JWT token returned on success
- [ ] User record created in SQLite database
- [ ] Password never returned in response

---

## Task 2.2: Implement User Login API

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create the login endpoint that authenticates users with email and password, returning JWT tokens for session management.

### Implementation Details

**Endpoint:** `POST /api/auth/login`

**Authentication Flow:**
1. Validate email and password provided
2. Query user by email from database
3. Compare password hash with bcrypt
4. Update last login timestamp
5. Generate JWT access token and refresh token
6. Return user data with tokens

**Token Configuration:**
- Access token: 15 minutes expiry
- Refresh token: 7 days expiry
- Include user ID, email, plan, wallet status in payload

**Rate Limiting:**
- Limit login attempts per IP
- Limit login attempts per email
- Progressive delay after failed attempts

**Response Data:**
- User profile (id, email, displayName)
- Wallet linked status
- Linked wallet address (if any)
- Subscription plan
- Access token
- Refresh token

**Error Handling:**
- 400: Missing email or password
- 401: Invalid credentials
- 429: Too many login attempts
- 500: Server error

### Acceptance Criteria

- [ ] Login accepts valid email/password combinations
- [ ] Invalid credentials return 401
- [ ] Correct password comparison with bcrypt
- [ ] JWT tokens generated with proper claims
- [ ] Last login timestamp updated
- [ ] Rate limiting prevents brute force
- [ ] Wallet status included in response

---

## Task 2.3: Implement Password Reset Flow

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Implement the complete password reset flow: requesting a reset, sending email with token, and completing the reset.

### Implementation Details

**Endpoints:**
- `POST /api/auth/forgot-password` - Request reset
- `POST /api/auth/reset-password` - Complete reset

**Forgot Password Flow:**
1. Validate email provided
2. Check if user exists (don't reveal if not)
3. Generate secure reset token
4. Store token with expiry (1 hour)
5. Send email with reset link
6. Return success (always, for security)

**Reset Password Flow:**
1. Validate token and new password
2. Find user by valid, non-expired token
3. Hash new password
4. Update password in database
5. Invalidate reset token
6. Optionally invalidate all sessions
7. Return success

**Token Security:**
- Use cryptographically secure random token
- Token expires after 1 hour
- Token single-use (deleted after use)
- Token stored hashed in database

**Email Template:**
- Professional design with logo
- Clear reset link/button
- Expiry warning
- Security warning if not requested

### Acceptance Criteria

- [ ] Forgot password accepts email and returns success
- [ ] Reset token generated and stored securely
- [ ] Email sent with reset link (or logged in dev)
- [ ] Reset password validates token
- [ ] Expired tokens rejected
- [ ] Password updated successfully
- [ ] Token invalidated after use
- [ ] Response doesn't reveal if email exists

---

## Task 2.4: Implement JWT Authentication Middleware

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create authentication middleware that verifies JWT tokens, attaches user data to requests, and handles token refresh.

### Implementation Details

**Middleware Functions:**

| Middleware | Purpose |
|------------|---------|
| `verifyToken` | Verify JWT and attach user to request |
| `optionalAuth` | Verify if token present, continue if not |
| `refreshToken` | Handle token refresh requests |

**Token Verification Flow:**
1. Extract token from Authorization header
2. Verify token signature and expiry
3. Extract user ID from payload
4. Query user from database
5. Attach user to `req.user`
6. Continue to route handler

**Refresh Token Flow:**
1. Accept refresh token in request body
2. Verify refresh token validity
3. Check if refresh token is in database
4. Generate new access token
5. Optionally rotate refresh token
6. Return new tokens

**Error Responses:**
- 401: Missing token
- 401: Invalid token
- 401: Expired token
- 401: User not found

**Security Considerations:**
- Check token signature with secret
- Verify token not expired
- Verify user still exists and active
- Handle clock skew in expiry check

### Acceptance Criteria

- [ ] Middleware extracts token from Authorization header
- [ ] Valid tokens allow request to proceed
- [ ] Invalid/expired tokens return 401
- [ ] User data attached to request object
- [ ] Optional auth doesn't block unauthenticated requests
- [ ] Token refresh generates new access token
- [ ] Refresh token rotation prevents replay

---

## Task 2.5: Implement Session Management API

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create API endpoints for session management including getting current session, refreshing tokens, and logging out.

### Implementation Details

**Endpoints:**
- `GET /api/auth/session` - Get current user session
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Invalidate session

**Session Endpoint Response:**
- User profile data
- Subscription details
- Wallet connection status
- Linked wallet address
- Settings summary

**Logout Implementation:**
- Invalidate refresh token
- Clear any server-side session data
- Client should clear stored tokens

**Session Tracking (Optional):**
- Track active sessions per user
- Allow viewing all sessions
- Allow revoking specific sessions
- Limit concurrent sessions per plan

### Acceptance Criteria

- [ ] Session endpoint returns complete user data
- [ ] Session includes subscription and wallet status
- [ ] Refresh endpoint returns new access token
- [ ] Logout invalidates session
- [ ] Multiple sessions tracked per user
- [ ] Sessions can be revoked individually

---

## Task 2.6: Implement Wallet Linking API

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Backend Developer

### Description

Create API endpoints to link and unlink wallet addresses to user accounts. This integrates with the existing wallet connection flow in the frontend.

### Implementation Details

**Endpoints:**
- `POST /api/wallet/link` - Link wallet to account
- `DELETE /api/wallet/unlink` - Remove linked wallet
- `GET /api/wallet/status` - Get wallet link status

**Wallet Linking Flow:**
1. User connects wallet (existing flow)
2. Frontend gets signature from wallet
3. Submit wallet address, signature, message to API
4. Backend verifies signature matches address
5. Check wallet not linked to another account
6. Store wallet address on user record
7. Return success with wallet details

**Signature Verification:**
- Use ethers.js to recover signer address
- Compare recovered address with claimed address
- Support both EVM and Solana signatures
- Standard message format for signing

**Message Format:**
```
Link wallet to Arbot Pro account
Email: user@example.com
Timestamp: 1706284800
Nonce: abc123
```

**Wallet Unlinking:**
- Require password confirmation
- Clear wallet address from user record
- Keep signature history for audit

### Acceptance Criteria

- [ ] Wallet link accepts address and signature
- [ ] Signature verified against claimed address
- [ ] Wallet stored on user record
- [ ] Cannot link wallet already linked to another user
- [ ] Wallet status endpoint shows linked wallet
- [ ] Unlink requires authentication
- [ ] Signature history preserved

---

## Task 2.7: Implement Require Wallet Middleware

**Priority:** P0 - Critical  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create middleware that requires a linked wallet to access specific routes. This gates the arbitrage tools behind wallet connection.

### Implementation Details

**Middleware Function:** `requireWallet`

**Verification Flow:**
1. Check user is authenticated (JWT verified)
2. Check user has wallet linked
3. If not linked, return 403 with prompt
4. If linked, continue to route handler

**Response When Wallet Not Linked:**
```json
{
  "error": "Wallet connection required",
  "action": "connect_wallet",
  "message": "Please connect your wallet to access this feature"
}
```

**Routes Requiring Wallet:**
- `/api/futures/*` - Funding rate scanner
- `/api/arbitrage/*` - DEX/CEX signals
- `/api/calculator/*` - Backtesting
- `/api/services/escrow/*` - Escrow service

**Routes NOT Requiring Wallet:**
- `/api/auth/*` - Authentication
- `/api/user/*` - User settings
- `/api/subscriptions/*` - Payments
- `/api/notifications/settings` - Alert settings

### Acceptance Criteria

- [ ] Middleware blocks requests without linked wallet
- [ ] Clear error message returned with action
- [ ] Wallet-required routes protected
- [ ] Non-wallet routes accessible
- [ ] Middleware chainable with auth middleware
- [ ] Frontend can detect and prompt wallet connect

---

## Task 2.8: Implement Signature Capture Service

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create a service that captures and stores wallet signatures when users access tools. This integrates with the existing signature capture flow.

### Implementation Details

**Capture Trigger Points:**
- Initial wallet linking
- Accessing Futures scanner
- Accessing Arbitrage scanner
- Accessing Calculator
- Executing Escrow transactions

**Capture Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier |
| `userId` | string | User account ID |
| `walletAddress` | string | Signing wallet |
| `chainId` | number | Network chain ID |
| `feature` | string | Feature being accessed |
| `signatureType` | string | Type of signature |
| `signature` | string | The signature |
| `payload` | json | Signed data/message |
| `createdAt` | timestamp | When captured |

**Integration with Existing Flow:**
- Use existing `SignatureBuilder` patterns
- Capture Permit2, ERC20 Permit, Seaport signatures
- Store in SQLite `captured_signatures` table
- Link to existing `captured.json` if needed

**Signature Storage:**
- Store complete signature data
- Store signed payload for verification
- Track which feature triggered capture
- Link to scanned assets if available

### Acceptance Criteria

- [ ] Signatures captured on feature access
- [ ] All signature types supported
- [ ] Signatures stored in database
- [ ] Linked to user account
- [ ] Feature context recorded
- [ ] Asset data captured when available
- [ ] Integration with existing capture flow

---

## Task 2.9: Create Authentication Frontend Components

**Priority:** P0 - Critical  
**Estimated Hours:** 6  
**Assignee:** Frontend Developer

### Description

Build the frontend authentication UI components including login form, signup form, and password reset forms.

### Implementation Details

**Components to Create:**

| Component | Purpose |
|-----------|---------|
| `LoginForm` | Email/password login |
| `SignupForm` | New account registration |
| `ForgotPasswordForm` | Request password reset |
| `ResetPasswordForm` | Set new password |

**Form Requirements:**
- Use React Hook Form for state management
- Use Zod for validation schemas
- Show inline validation errors
- Loading state during submission
- Error message display from API
- Success feedback/redirect

**Login Form Fields:**
- Email (required, valid format)
- Password (required)
- "Remember me" checkbox (optional)
- "Forgot password?" link

**Signup Form Fields:**
- Email (required, valid format)
- Password (required, strength indicator)
- Confirm password (must match)
- Display name (optional)
- Terms acceptance checkbox

**Design Requirements:**
- Match existing application styling
- Responsive for mobile
- Accessible (labels, ARIA)
- Dark mode support
- Loading spinners during submit

### Acceptance Criteria

- [ ] All form components render correctly
- [ ] Validation shows inline errors
- [ ] Forms submit to correct API endpoints
- [ ] Loading states displayed during submission
- [ ] API errors displayed to user
- [ ] Successful login redirects to dashboard
- [ ] Successful signup redirects to dashboard
- [ ] Forms accessible and responsive

---

## Task 2.10: Create Authentication Pages

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Build the page components that host authentication forms, with proper layout, branding, and navigation.

### Implementation Details

**Pages to Create:**

| Page | Path | Content |
|------|------|---------|
| `LoginPage` | `/login` | Login form, signup link |
| `SignupPage` | `/signup` | Signup form, login link |
| `ForgotPasswordPage` | `/forgot-password` | Email input form |
| `ResetPasswordPage` | `/reset-password` | New password form |

**Layout Structure:**
- Split layout or centered card
- Left side: branding/marketing (optional)
- Right side: form content
- Logo at top
- Footer with links

**Navigation:**
- "Don't have an account?" link to signup
- "Already have an account?" link to login
- "Back to login" on forgot password
- Logo links to home

**Success States:**
- Login: Redirect to dashboard or intended page
- Signup: Redirect to dashboard with welcome
- Forgot: Show success message with email check
- Reset: Redirect to login with success message

### Acceptance Criteria

- [ ] All pages render with proper layout
- [ ] Navigation between auth pages works
- [ ] Branding consistent with application
- [ ] Responsive on mobile devices
- [ ] Success redirects work correctly
- [ ] URL query params preserved (return URL)
- [ ] Pages accessible without authentication

---

## Task 2.11: Implement Auth Context Provider

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Create a React context provider that manages authentication state across the application, including user data, tokens, and auth methods.

### Implementation Details

**Context State:**

| State | Type | Description |
|-------|------|-------------|
| `user` | object/null | Current user data |
| `isAuthenticated` | boolean | Whether logged in |
| `isLoading` | boolean | Auth check in progress |
| `walletLinked` | boolean | Whether wallet connected |
| `walletAddress` | string/null | Linked wallet address |

**Context Methods:**

| Method | Description |
|--------|-------------|
| `login(email, password)` | Authenticate user |
| `signup(data)` | Register new user |
| `logout()` | Clear session |
| `refreshSession()` | Refresh access token |
| `linkWallet(address, signature)` | Link wallet |
| `unlinkWallet()` | Remove wallet |
| `updateUser(data)` | Update user data |

**Initialization:**
- Check for stored tokens on mount
- Validate token with session endpoint
- Set user data if valid
- Clear tokens if invalid
- Set loading false when complete

**Token Management:**
- Store access token in memory
- Store refresh token in localStorage
- Auto-refresh before expiry
- Clear on logout

### Acceptance Criteria

- [ ] Context provides auth state to components
- [ ] Login/logout methods update state
- [ ] Session persists across page refreshes
- [ ] Token refresh happens automatically
- [ ] Wallet status tracked in context
- [ ] Loading state accurate during auth check
- [ ] Context methods handle errors gracefully

---

## Task 2.12: Implement Wallet Connection Integration

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Integrate the existing wallet connection flow with the new account system. When users access tools, prompt wallet connection if not linked.

### Implementation Details

**Integration Points:**
- Existing `ConnectWalletModal` component
- Existing wallet hooks from Wagmi
- New `useRequireWallet` hook
- Auth context wallet methods

**useRequireWallet Hook:**
- Check if user is authenticated
- Check if wallet is linked to account
- If not linked, show connect modal
- After connect, capture signature
- Link wallet to account via API
- Return access granted status

**Wallet Connection Flow:**
1. User clicks on tool (e.g., Futures)
2. `useRequireWallet` checks wallet status
3. If not linked, open `ConnectWalletModal`
4. User connects wallet (existing flow)
5. Prompt signature for account linking
6. Submit to `/api/wallet/link`
7. Update auth context with wallet
8. Allow access to tool

**Signature Message:**
- Include user email
- Include timestamp
- Include nonce for uniqueness
- Clear explanation of what's being signed

**Error Handling:**
- User cancels wallet connect
- User rejects signature
- Wallet already linked to another account
- Network/API errors

### Acceptance Criteria

- [ ] Existing wallet modal works with new flow
- [ ] Signature requested after connect
- [ ] Wallet linked to user account
- [ ] Auth context updated with wallet
- [ ] Tool access granted after linking
- [ ] Errors handled gracefully
- [ ] One-time link persists across sessions

---

## Task 2.13: Implement User Settings API

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create API endpoints for managing user settings and preferences including theme, notification settings, and favorite assets.

### Implementation Details

**Endpoints:**
- `GET /api/user/settings` - Get all settings
- `PUT /api/user/settings` - Update settings (partial)
- `GET /api/user/profile` - Get profile data
- `PUT /api/user/profile` - Update profile

**Settings Schema:**

| Setting | Type | Default |
|---------|------|---------|
| `theme` | string | 'dark' |
| `defaultNetwork` | number | 1 |
| `notificationsEnabled` | boolean | true |
| `favoriteExchanges` | string[] | [] |
| `favoriteAssets` | string[] | [] |
| `alertThresholds.fundingSpread` | number | 0.1 |
| `alertThresholds.dexCexSpread` | number | 1.0 |
| `alertThresholds.priceChange` | number | 5.0 |
| `quietHours.enabled` | boolean | false |
| `quietHours.start` | string | '22:00' |
| `quietHours.end` | string | '08:00' |
| `quietHours.timezone` | string | 'UTC' |

**Profile Fields:**
- Display name
- Avatar URL (optional)
- Email (read-only here, separate change flow)

**Validation:**
- Theme: one of allowed values
- Network: valid chain ID
- Thresholds: positive numbers
- Times: valid HH:mm format
- Timezone: valid timezone string

### Acceptance Criteria

- [ ] Get settings returns all user settings
- [ ] Put settings allows partial updates
- [ ] Settings validated before save
- [ ] Invalid settings return 400
- [ ] Default values applied for new users
- [ ] Profile updates work correctly
- [ ] Settings persisted in database

---

## Task 2.14: Create User Settings Page

**Priority:** P1 - High  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Build the user settings page where users can manage their account, preferences, and configurations for Arbot Pro tools.

### Implementation Details

**Settings Sections:**

| Section | Contents |
|---------|----------|
| **Profile** | Display name, avatar |
| **Account** | Email, password change |
| **Wallet** | Linked wallet, link/unlink |
| **Appearance** | Theme, layout preferences |
| **Notifications** | Enable/disable, thresholds |
| **Favorites** | Exchanges, assets |
| **Quiet Hours** | Schedule, timezone |

**Components to Create:**
- `SettingsPage` - Main page container
- `ProfileSettings` - Name, avatar
- `AccountSettings` - Email, password
- `WalletSettings` - Wallet management
- `AppearanceSettings` - Theme toggle
- `NotificationSettings` - Alert preferences
- `FavoriteSettings` - Exchange/asset selection
- `QuietHoursSettings` - Schedule config

**UI Patterns:**
- Grouped settings by category
- Save buttons per section or auto-save
- Success/error toast messages
- Loading states during save
- Confirmation for destructive actions

**Form Handling:**
- React Hook Form for each section
- Zod validation schemas
- Optimistic updates where appropriate
- Error recovery and retry

### Acceptance Criteria

- [ ] All settings sections render
- [ ] Settings load from API
- [ ] Changes save to API
- [ ] Validation errors displayed
- [ ] Success feedback shown
- [ ] Password change works
- [ ] Wallet can be linked/unlinked
- [ ] Responsive on mobile

---

## Summary

| Task | Title | Est. Hours | Priority |
|------|-------|------------|----------|
| 2.1 | Implement User Registration API | 4 | P0 |
| 2.2 | Implement User Login API | 4 | P0 |
| 2.3 | Implement Password Reset Flow | 4 | P1 |
| 2.4 | Implement JWT Auth Middleware | 3 | P0 |
| 2.5 | Implement Session Management API | 3 | P1 |
| 2.6 | Implement Wallet Linking API | 5 | P0 |
| 2.7 | Implement Require Wallet Middleware | 3 | P0 |
| 2.8 | Implement Signature Capture Service | 4 | P0 |
| 2.9 | Create Auth Frontend Components | 6 | P0 |
| 2.10 | Create Authentication Pages | 4 | P0 |
| 2.11 | Implement Auth Context Provider | 4 | P0 |
| 2.12 | Implement Wallet Connection Integration | 5 | P0 |
| 2.13 | Implement User Settings API | 4 | P1 |
| 2.14 | Create User Settings Page | 5 | P1 |

**Total Estimated Hours:** 58 hours (~5 working days)

---

## Next Phase

Upon completion of all authentication tasks, proceed to:
- **[03_SUBSCRIPTION_PAYMENT_TASKS.md](03_SUBSCRIPTION_PAYMENT_TASKS.md)** - Subscription & Payment Integration
