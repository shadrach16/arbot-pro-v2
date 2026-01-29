# Arbot Pro - Services & Notifications Module Tasks

## Module: Auxiliary Services & Notifications

**Document ID:** 07_SERVICES_NOTIFICATIONS_TASKS.md  
**Phase:** 3 - Tools & Services  
**Priority:** MEDIUM  
**Estimated Effort:** 5 days  
**Dependencies:** 02_AUTH_WALLET_TASKS.md

---

## Overview

This document covers the implementation of auxiliary services (Escrow, 2FA Manager) and the notification system (Telegram bot, email alerts). These features enhance the platform's utility beyond core arbitrage tools.

---

## Reference Documents

- [PRD-ARBOT-PRO.md](../../PRD-ARBOT-PRO.md) - Section 5.5: Auxiliary Services
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Telegraf Documentation](https://telegraf.js.org/)

---

## Task 7.1: Implement Telegram Bot Service

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Backend Developer

### Description

Create a Telegram bot for sending alerts and receiving commands from users.

### Implementation Details

**Bot Framework:** Telegraf (Node.js)

**Bot Commands:**

| Command | Description |
|---------|-------------|
| `/start` | Welcome and connect account |
| `/connect` | Generate connection code |
| `/alerts` | View alert settings |
| `/pause` | Pause notifications |
| `/resume` | Resume notifications |
| `/status` | Show connection status |

**Bot Features:**
- Send funding rate alerts
- Send arbitrage opportunity alerts
- Send price change alerts
- Handle user commands
- Connection with web account

**Connection Flow:**
1. User opens Telegram bot
2. Sends `/connect` command
3. Bot generates unique 6-digit code
4. User enters code in web app
5. Backend links Telegram chat ID to user
6. Confirmation sent to both

**Alert Message Format:**
```
🔔 High Funding Spread Alert!

Asset: BTC
Long: Binance (0.01%)
Short: Bybit (0.08%)
Spread: 0.07%
Est. APY: 255%

Next funding in: 2h 15m
```

**Rate Limiting:**
- Max 30 messages per user per hour
- Batch multiple alerts
- Respect quiet hours

### Acceptance Criteria

- [ ] Bot responds to commands
- [ ] Connection code generation works
- [ ] Account linking works
- [ ] Alerts send correctly
- [ ] Rate limiting prevents spam
- [ ] Error handling in place

---

## Task 7.2: Implement Alert Settings Service

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create service for managing user notification preferences and alert thresholds.

### Implementation Details

**Alert Settings Model:**
```javascript
{
  userId: 'user_123',
  telegramEnabled: true,
  telegramChatId: '123456789',
  emailEnabled: false,
  
  fundingAlerts: {
    enabled: true,
    spreadThreshold: 0.05,  // 0.05%
    notifyBeforeFunding: [5, 15],  // minutes
    exchanges: ['binance', 'bybit']
  },
  
  arbitrageAlerts: {
    enabled: true,
    spreadThreshold: 1.0,  // 1%
    minProfit: 10,  // USD
    networks: ['ethereum', 'bsc']
  },
  
  priceAlerts: {
    enabled: false,
    changeThreshold: 5,  // 5%
    assets: []
  },
  
  quietHours: {
    enabled: true,
    start: '22:00',
    end: '08:00',
    timezone: 'UTC'
  }
}
```

**Service Functions:**

| Function | Description |
|----------|-------------|
| `getSettings(userId)` | Get user's alert settings |
| `updateSettings(userId, data)` | Update settings |
| `shouldNotify(userId, alertType)` | Check if should send |
| `isQuietHours(userId)` | Check quiet hours |

**Quiet Hours Logic:**
- Convert current time to user timezone
- Check if within quiet hours range
- Queue alerts for later if in quiet hours

### Acceptance Criteria

- [ ] Settings stored in database
- [ ] All alert types configurable
- [ ] Quiet hours respected
- [ ] Thresholds enforced
- [ ] Exchange/network filters work

---

## Task 7.3: Implement Alert Dispatcher

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create service that processes detected opportunities and dispatches alerts to users.

### Implementation Details

**Dispatcher Flow:**
1. Receive alert trigger (from scanner jobs)
2. Find users with matching criteria
3. Filter by thresholds
4. Filter by quiet hours
5. Send via appropriate channel
6. Log alert sent

**Alert Types:**

| Type | Trigger | Channels |
|------|---------|----------|
| Funding Spread | High spread detected | Telegram, Email |
| Funding Time | Before funding payment | Telegram |
| Arbitrage Signal | New opportunity | Telegram, Email |
| Price Change | Large price move | Telegram |

**User Matching:**
For each alert:
1. Get all users with alerts enabled
2. Filter by threshold (user threshold <= alert value)
3. Filter by exchanges/networks
4. Filter by quiet hours
5. Group by channel

**Batching:**
- Batch multiple alerts if sent close together
- Max 1 message per 30 seconds per user
- Combine similar alerts

**Logging:**
- Log all alerts sent
- Track delivery status
- Alert history for user

### Acceptance Criteria

- [ ] Alerts trigger on opportunities
- [ ] User matching works
- [ ] Thresholds filter correctly
- [ ] Quiet hours prevent sending
- [ ] Batching reduces spam
- [ ] Logging complete

---

## Task 7.4: Create Telegram Connect Component

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Build UI for connecting Telegram account to Arbot Pro.

### Implementation Details

**Component Structure:**
- `TelegramConnect` - Main container
- `ConnectionStatus` - Current status
- `ConnectFlow` - Step-by-step connection
- `DisconnectButton` - Remove connection

**Connection States:**
1. Not connected
2. Awaiting code entry
3. Connected (show username)

**Connection Flow UI:**
1. Show "Connect Telegram" button
2. Click opens instructions
3. Show bot link (@ArbotProBot)
4. Show code input field
5. User enters code from bot
6. Verify and show success

**Connected State:**
- Show Telegram username
- Show connection date
- Disconnect button
- Test notification button

**Error States:**
- Invalid code
- Code expired
- Already connected to another account

### Acceptance Criteria

- [ ] Connect flow works
- [ ] Code verification works
- [ ] Status shows correctly
- [ ] Disconnect works
- [ ] Test notification sends
- [ ] Errors displayed

---

## Task 7.5: Create Alert Settings Component

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Build UI for configuring notification preferences and alert thresholds.

### Implementation Details

**Component Structure:**
- `AlertSettings` - Main container
- `FundingAlertSettings` - Funding config
- `ArbitrageAlertSettings` - Arbitrage config
- `QuietHoursSettings` - Schedule config
- `AlertChannelSettings` - Channel toggles

**Funding Alert Settings:**
- Enable/disable toggle
- Spread threshold slider
- Before funding time checkboxes
- Exchange multi-select

**Arbitrage Alert Settings:**
- Enable/disable toggle
- Spread threshold slider
- Min profit input
- Network multi-select

**Quiet Hours Settings:**
- Enable/disable toggle
- Start time picker
- End time picker
- Timezone selector

**Save Behavior:**
- Auto-save on change
- Debounce rapid changes
- Success feedback
- Error handling

### Acceptance Criteria

- [ ] All settings render
- [ ] Changes save correctly
- [ ] Sliders work smoothly
- [ ] Multi-selects work
- [ ] Time pickers work
- [ ] Auto-save works

---

## Task 7.6: Implement Escrow Service

**Priority:** P2 - Low  
**Estimated Hours:** 5  
**Assignee:** Backend Developer

### Description

Create a basic escrow service for P2P crypto transactions (simplified/simulated for MVP).

### Implementation Details

**Escrow Flow:**
1. Seller creates escrow with amount
2. Buyer receives escrow link
3. Buyer confirms intent
4. Seller deposits to escrow address
5. Both parties approve release
6. Funds released to buyer
7. Commission deducted

**Escrow Model:**
```javascript
{
  id: 'esc_123',
  sellerId: 'user_abc',
  buyerId: 'user_xyz',
  amount: 1.5,
  currency: 'ETH',
  status: 'pending', // pending, funded, released, disputed, cancelled
  sellerApproved: false,
  buyerApproved: false,
  commission: 0.05, // 5% total
  escrowAddress: '0x...',
  createdAt: Date,
  expiresAt: Date
}
```

**Status Flow:**
- pending → funded (seller deposits)
- funded → released (both approve)
- funded → disputed (either disputes)
- any → cancelled (creator cancels before funded)

**For MVP:**
- Simulated escrow (no real transactions)
- UI demonstrates flow
- Placeholder for future implementation

### Acceptance Criteria

- [ ] Escrow creation works
- [ ] Status transitions correct
- [ ] Both approvals required
- [ ] Expiry handled
- [ ] Commission calculated
- [ ] MVP limitations documented

---

## Task 7.7: Create Escrow UI Component

**Priority:** P2 - Low  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Build UI for creating and managing escrow transactions.

### Implementation Details

**Component Structure:**
- `EscrowService` - Main container
- `CreateEscrow` - Creation form
- `EscrowList` - User's escrows
- `EscrowDetails` - Single escrow view
- `EscrowActions` - Approve/dispute buttons

**Create Escrow Form:**
- Amount input
- Currency selector
- Buyer email/identifier
- Expiry duration
- Terms/notes

**Escrow Status Display:**
- Status badge
- Progress steps
- Action buttons based on role
- Countdown to expiry

**Role-Based Actions:**
- Seller: Fund, Cancel, Approve
- Buyer: Accept, Dispute, Approve

### Acceptance Criteria

- [ ] Creation form works
- [ ] List shows user's escrows
- [ ] Status displays correctly
- [ ] Role-based actions shown
- [ ] Approval flow works

---

## Task 7.8: Implement 2FA Code Manager

**Priority:** P2 - Low  
**Estimated Hours:** 4  
**Assignee:** Backend Developer

### Description

Create a service for storing and managing 2FA TOTP codes (simplified for MVP).

### Implementation Details

**2FA Code Model:**
```javascript
{
  id: 'code_123',
  userId: 'user_abc',
  name: 'Binance',
  category: 'exchange',
  secretEncrypted: 'encrypted...',
  createdAt: Date
}
```

**Security:**
- Secrets encrypted at rest
- User's encryption key derived from password
- Never expose secrets in API responses

**Service Functions:**

| Function | Description |
|----------|-------------|
| `addCode(userId, name, secret)` | Add new 2FA code |
| `getCodes(userId)` | List codes (no secrets) |
| `getCode(userId, codeId)` | Get current TOTP |
| `deleteCode(userId, codeId)` | Remove code |

**TOTP Generation:**
- Use speakeasy or otplib library
- Generate current code on demand
- Show countdown to next code

**For MVP:**
- Basic encryption
- Store in SQLite
- No backup/export (security)

### Acceptance Criteria

- [ ] Codes stored encrypted
- [ ] TOTP generation works
- [ ] List doesn't expose secrets
- [ ] Delete works
- [ ] Security documented

---

## Task 7.9: Create 2FA Manager UI Component

**Priority:** P2 - Low  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Build UI for managing 2FA codes with one-click copy.

### Implementation Details

**Component Structure:**
- `TwoFactorManager` - Main container
- `AddCodeModal` - Add new code
- `CodeCard` - Individual code display
- `CategoryTabs` - Filter by category

**Code Card Display:**
- Name/label
- Current TOTP code (6 digits)
- Countdown ring
- Copy button
- Edit/delete menu

**Add Code Flow:**
- Name input
- Category dropdown (exchange, wallet, other)
- Secret input (manual or QR scan future)
- Save button

**Categories:**
- Exchanges
- Wallets
- Other

**One-Click Copy:**
- Click code copies to clipboard
- Toast confirmation
- Auto-refresh code

### Acceptance Criteria

- [ ] Codes display correctly
- [ ] TOTP updates automatically
- [ ] Copy to clipboard works
- [ ] Add code works
- [ ] Categories filter
- [ ] Delete works

---

## Task 7.10: Create Services Page Layout

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Frontend Developer

### Description

Create the main Services page combining Escrow, 2FA, and other auxiliary services.

### Implementation Details

**Page Structure:**
- Header with description
- Service cards grid
- Active services status
- Quick actions

**Service Cards:**
- Escrow Service
- 2FA Manager
- Telegram Alerts (link to settings)
- Coming Soon: SMS Forwarding

**Card Design:**
- Service icon
- Title and description
- Status indicator
- Launch button

**Layout:**
- Grid on desktop (2-3 columns)
- Stack on mobile
- Feature status for plan level

### Acceptance Criteria

- [ ] All services shown
- [ ] Cards link to features
- [ ] Status indicators work
- [ ] Coming soon marked
- [ ] Responsive layout

---

## Task 7.11: Implement Email Notification Service

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Backend Developer

### Description

Create email notification service for alerts and account notifications.

### Implementation Details

**Email Types:**

| Type | Trigger | Template |
|------|---------|----------|
| Welcome | Registration | welcome |
| Password Reset | Forgot password | reset |
| Subscription | Payment events | subscription |
| Funding Alert | High spread | funding-alert |
| Weekly Summary | Scheduled | weekly-summary |

**Email Provider:**
- Use Nodemailer
- Support SMTP configuration
- Template-based emails

**Template System:**
- HTML email templates
- Plain text fallback
- Variable interpolation
- Consistent branding

**Email Configuration:**
- SMTP host/port
- Authentication
- From address
- Reply-to address

### Acceptance Criteria

- [ ] Email sending works
- [ ] Templates render correctly
- [ ] Variables replaced
- [ ] Plain text fallback
- [ ] Configuration flexible

---

## Summary

| Task | Title | Est. Hours | Priority |
|------|-------|------------|----------|
| 7.1 | Implement Telegram Bot Service | 5 | P0 |
| 7.2 | Implement Alert Settings Service | 4 | P0 |
| 7.3 | Implement Alert Dispatcher | 4 | P0 |
| 7.4 | Create Telegram Connect Component | 4 | P0 |
| 7.5 | Create Alert Settings Component | 5 | P0 |
| 7.6 | Implement Escrow Service | 5 | P2 |
| 7.7 | Create Escrow UI Component | 4 | P2 |
| 7.8 | Implement 2FA Code Manager | 4 | P2 |
| 7.9 | Create 2FA Manager UI Component | 4 | P2 |
| 7.10 | Create Services Page Layout | 3 | P1 |
| 7.11 | Implement Email Notification Service | 3 | P1 |

**Total Estimated Hours:** 45 hours (~5 working days)

---

## Next Phase

Upon completion of all services tasks, proceed to:
- **[08_UI_POLISH_RESPONSIVE_TASKS.md](08_UI_POLISH_RESPONSIVE_TASKS.md)** - UI Polish & Responsive Design
