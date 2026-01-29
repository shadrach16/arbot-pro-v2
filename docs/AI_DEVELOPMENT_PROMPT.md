# Arbot Pro - AI Development Prompt

Use this prompt when asking AI to implement features from the development tasks.

---

```
You are implementing features for Arbot Pro, a cryptocurrency arbitrage analytics SaaS platform.
The codebase uses React 18 + Vite for frontend, Express.js for backend, and SQLite via better-sqlite3.

## Tasks to Implement
Implement the following tasks in parallel where dependencies allow:

```
# Arbot Pro - UI Polish & Responsive Design Tasks

## Module: UI/UX Polish & Mobile Responsiveness

**Document ID:** 08_UI_POLISH_RESPONSIVE_TASKS.md  
**Phase:** 4 - Polish & Launch  
**Priority:** HIGH  
**Estimated Effort:** 4 days  
**Dependencies:** All feature modules (04-07)

---

## Overview

This document covers UI polish, responsive design implementation, animations, and overall user experience improvements. These tasks ensure the application is professional, accessible, and works well on all device sizes.

---

## Reference Documents

- [PRD-ARBOT-PRO.md](../../PRD-ARBOT-PRO.md) - Section 13: Non-Functional Requirements
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Framer Motion Documentation](https://www.framer.com/motion/)

---

## Task 8.1: Implement Dashboard Layout

**Priority:** P0 - Critical  
**Estimated Hours:** 5  
**Assignee:** Frontend Developer

### Description

Create the main dashboard layout with sidebar navigation, top bar, and responsive behavior.

### Implementation Details

**Layout Structure:**
- Collapsible sidebar (left)
- Top navigation bar
- Main content area
- Footer (optional)

**Sidebar Content:**
- Logo/brand
- Navigation items with icons
- Active state indicator
- Collapse toggle
- User menu at bottom

**Navigation Items:**
- Dashboard (overview)
- Futures
- Arbitrage
- Calculator
- Charts
- Services
- Settings
- Pricing (external link style)

**Top Bar Content:**
- Hamburger menu (mobile)
- Breadcrumbs or page title
- Search (optional)
- Notifications bell
- User avatar/menu
- Wallet status indicator

**Responsive Behavior:**
- Desktop (>1024px): Fixed sidebar, full content
- Tablet (768-1024px): Collapsed sidebar icons only
- Mobile (<768px): Hidden sidebar, hamburger menu

### Acceptance Criteria

- [ ] Layout renders correctly
- [ ] Sidebar collapses on tablet
- [ ] Mobile menu works
- [ ] Active states shown
- [ ] Smooth transitions
- [ ] Content area scrolls independently

---

## Task 8.2: Create Shared UI Components

**Priority:** P0 - Critical  
**Estimated Hours:** 6  
**Assignee:** Frontend Developer

### Description

Build a library of reusable UI components with consistent styling.

### Implementation Details

**Components to Create:**

| Component | Purpose |
|-----------|---------|
| `Card` | Container with shadow/border |
| `Badge` | Status indicators |
| `Button` | Action buttons (variants) |
| `Input` | Form inputs (variants) |
| `Select` | Dropdown selects |
| `Modal` | Dialog overlays |
| `Toast` | Notification popups |
| `Tooltip` | Hover information |
| `Loader` | Loading spinners |
| `Skeleton` | Loading placeholders |
| `DataTable` | Styled tables |
| `Tabs` | Tab navigation |
| `Accordion` | Collapsible sections |

**Button Variants:**
- Primary (brand color)
- Secondary (outlined)
- Ghost (text only)
- Danger (destructive)
- Sizes: sm, md, lg

**Badge Variants:**
- Success (green)
- Warning (yellow)
- Danger (red)
- Info (blue)
- Neutral (gray)

**Design Tokens:**
- Use Tailwind config colors
- Consistent spacing scale
- Typography scale
- Border radius
- Shadow levels

### Acceptance Criteria

- [ ] All components created
- [ ] Variants work correctly
- [ ] Dark mode support
- [ ] Consistent styling
- [ ] Proper prop interfaces
- [ ] Accessible (ARIA)

---

## Task 8.3: Implement Mobile Navigation

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Create mobile-friendly navigation with slide-out menu and bottom bar options.

### Implementation Details

**Mobile Menu (Slide-out):**
- Opens from hamburger icon
- Full-height overlay
- Navigation items
- Close on item click
- Close on backdrop click
- Smooth slide animation

**Bottom Navigation Bar (Alternative):**
- Fixed at bottom
- 4-5 main items
- Icon + label
- Active indicator

**Considerations:**
- Touch-friendly tap targets (44px min)
- Gesture support (swipe to close)
- Fast open/close animations
- Prevent body scroll when open

**Items for Bottom Bar:**
- Dashboard
- Futures
- Arbitrage
- Calculator
- More (opens menu)

### Acceptance Criteria

- [ ] Slide-out menu works
- [ ] Animations smooth
- [ ] Touch targets adequate
- [ ] Backdrop closes menu
- [ ] Bottom bar renders (if used)
- [ ] Navigation works on mobile

---

## Task 8.4: Implement Responsive Tables

**Priority:** P0 - Critical  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Make data tables responsive for mobile devices with appropriate display patterns.

### Implementation Details

**Responsive Patterns:**

| Pattern | Use Case |
|---------|----------|
| Horizontal scroll | Wide tables, few rows |
| Card stack | Few columns, many rows |
| Column priority | Hide less important cols |
| Expandable rows | All data, on demand |

**Funding Table (Horizontal Scroll):**
- Fixed first column (asset)
- Horizontal scroll for rest
- Scroll indicator
- Touch-friendly

**Signal Table (Card Stack on Mobile):**
- Each row becomes card
- Key info visible
- Expand for details
- Touch-friendly spacing

**Column Priority System:**
- Mark columns with priority (1-3)
- Hide priority 3 on tablet
- Hide priority 2-3 on mobile
- Always show priority 1

### Acceptance Criteria

- [ ] Tables scroll horizontally
- [ ] Card view on mobile
- [ ] Column hiding works
- [ ] Expand details work
- [ ] Touch scrolling smooth
- [ ] No horizontal body scroll

---

## Task 8.5: Implement Loading States

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Frontend Developer

### Description

Create consistent loading states across the application using skeletons and spinners.

### Implementation Details

**Loading Patterns:**

| Location | Pattern |
|----------|---------|
| Page load | Full page skeleton |
| Data fetch | Skeleton in container |
| Actions | Button spinner |
| Infinite scroll | Spinner at bottom |

**Skeleton Components:**
- `SkeletonText` - Line of text
- `SkeletonCard` - Card placeholder
- `SkeletonTable` - Table rows
- `SkeletonChart` - Chart area

**Skeleton Animation:**
- Pulse or shimmer effect
- Consistent timing
- Subtle animation

**Button Loading:**
- Spinner replaces icon
- Text dims or changes
- Button disabled
- Prevent double-click

**Best Practices:**
- Show skeleton immediately
- Keep layout stable (no jump)
- Progressive loading where possible

### Acceptance Criteria

- [ ] Skeletons match final layout
- [ ] Animation is subtle
- [ ] Buttons show loading
- [ ] No layout shift
- [ ] Consistent across app

---

## Task 8.6: Implement Error States

**Priority:** P1 - High  
**Estimated Hours:** 3  
**Assignee:** Frontend Developer

### Description

Create consistent error handling UI for network errors, API errors, and empty states.

### Implementation Details

**Error Components:**
- `ErrorBoundary` - Catch React errors
- `NetworkError` - Connection issues
- `APIError` - Server errors
- `EmptyState` - No data
- `NotFound` - 404 page

**Error Display:**
- Icon (warning, error, info)
- Title
- Description
- Action button (retry, go back)

**Toast Errors:**
- For non-blocking errors
- Auto-dismiss (5 seconds)
- Manual dismiss
- Error details (expandable)

**Empty States:**
- Friendly illustration or icon
- Helpful message
- Call-to-action if applicable

**Retry Logic:**
- Retry button on errors
- Auto-retry for network (with backoff)
- Clear feedback during retry

### Acceptance Criteria

- [ ] Error boundary catches errors
- [ ] Network errors shown
- [ ] API errors displayed
- [ ] Empty states friendly
- [ ] Retry works
- [ ] Toast errors work

---

## Task 8.7: Implement Animations

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Add subtle animations to improve user experience and provide feedback.

### Implementation Details

**Animation Library:** Framer Motion or CSS transitions

**Page Transitions:**
- Fade in on route change
- Slide for nested routes
- Keep subtle (200-300ms)

**Component Animations:**
- Modal: fade + scale
- Dropdown: fade + slide
- Toast: slide from side
- Cards: fade in on load
- Hover: subtle lift/scale

**Micro-interactions:**
- Button press feedback
- Toggle switches
- Checkbox animations
- Input focus states

**Data Updates:**
- Highlight changed values
- Fade in new items
- Fade out removed items

**Performance:**
- Use transform and opacity
- Avoid layout animations
- Reduce motion option

### Acceptance Criteria

- [ ] Page transitions work
- [ ] Modal animations smooth
- [ ] Hover states animate
- [ ] Data changes highlighted
- [ ] Performance acceptable
- [ ] Reduced motion respected

---

## Task 8.8: Implement Dark Mode

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Ensure complete dark mode support with proper contrast and styling.

### Implementation Details

**Dark Mode Strategy:**
- System preference detection
- User toggle override
- Persist preference
- Tailwind dark: classes

**Color Adjustments:**
- Background: dark grays
- Text: light grays/white
- Borders: darker gray
- Cards: slightly lighter bg
- Shadows: reduced or removed

**Component Updates:**
- All components support dark
- TradingView dark theme
- Charts dark palette
- Forms dark styling

**Toggle Implementation:**
- Theme context/store
- Toggle in settings
- Toggle in top bar
- System sync option

**Testing:**
- Check all pages
- Check all components
- Check contrast ratios
- Check charts/graphs

### Acceptance Criteria

- [ ] Dark mode complete
- [ ] System preference detected
- [ ] User can toggle
- [ ] Preference persisted
- [ ] All components styled
- [ ] Contrast accessible

---

## Task 8.9: Accessibility Improvements

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Ensure the application meets WCAG 2.1 AA accessibility standards.

### Implementation Details

**Focus Areas:**

| Area | Implementation |
|------|----------------|
| Keyboard Navigation | Tab order, focus visible |
| Screen Readers | ARIA labels, roles |
| Color Contrast | 4.5:1 minimum ratio |
| Motion | Reduced motion support |
| Forms | Labels, error messages |

**Keyboard Navigation:**
- All interactive elements focusable
- Focus order logical
- Focus visible (outline)
- Skip links (optional)
- Modal focus trap

**ARIA Implementation:**
- aria-label for icons
- aria-describedby for errors
- role for custom elements
- aria-live for updates
- aria-expanded for toggles

**Color Contrast:**
- Check all text
- Check buttons
- Check links
- Check form inputs
- Check errors/warnings

**Reduced Motion:**
- Detect prefers-reduced-motion
- Reduce/remove animations
- Keep essential feedback

### Acceptance Criteria

- [ ] Keyboard navigation works
- [ ] Screen reader tested
- [ ] Contrast ratios pass
- [ ] Reduced motion supported
- [ ] Forms accessible
- [ ] No accessibility errors

---

## Task 8.10: Performance Optimization

**Priority:** P1 - High  
**Estimated Hours:** 4  
**Assignee:** Frontend Developer

### Description

Optimize frontend performance for fast loading and smooth interaction.

### Implementation Details

**Optimization Areas:**

| Area | Technique |
|------|-----------|
| Bundle Size | Code splitting, tree shaking |
| Images | Lazy loading, optimization |
| Rendering | Memo, virtualization |
| Network | Caching, prefetching |

**Code Splitting:**
- Route-based splitting (React.lazy)
- Dynamic imports for heavy libs
- Analyze bundle with visualizer

**Lazy Loading:**
- Images below fold
- Heavy components
- Chart libraries

**Memoization:**
- React.memo for lists
- useMemo for calculations
- useCallback for handlers

**Virtualization:**
- Long lists (100+ items)
- Use react-window
- Fixed row heights

**Caching:**
- SWR/Query caching
- Service worker (PWA)
- Static assets

**Metrics to Target:**
- LCP < 2.5s
- FID < 100ms
- CLS < 0.1

### Acceptance Criteria

- [ ] Bundle size reduced
- [ ] Images lazy load
- [ ] Long lists virtualized
- [ ] LCP under 2.5s
- [ ] No jank during scroll
- [ ] Lighthouse score > 80

---

## Summary

| Task | Title | Est. Hours | Priority |
|------|-------|------------|----------|
| 8.1 | Implement Dashboard Layout | 5 | P0 |
| 8.2 | Create Shared UI Components | 6 | P0 |
| 8.3 | Implement Mobile Navigation | 4 | P0 |
| 8.4 | Implement Responsive Tables | 4 | P0 |
| 8.5 | Implement Loading States | 3 | P1 |
| 8.6 | Implement Error States | 3 | P1 |
| 8.7 | Implement Animations | 4 | P1 |
| 8.8 | Implement Dark Mode | 4 | P1 |
| 8.9 | Accessibility Improvements | 4 | P1 |
| 8.10 | Performance Optimization | 4 | P1 |

**Total Estimated Hours:** 41 hours (~4 working days)

---

## Next Phase

Upon completion of all UI polish tasks, proceed to:
- **[09_TESTING_DEPLOYMENT_TASKS.md](09_TESTING_DEPLOYMENT_TASKS.md)** - Testing & Deployment




```

## Technical Requirements

### Project Standards
- Package manager: `pnpm`
- Frontend: React 18, Vite 5.x, TailwindCSS 3.x
- Backend: Express.js 5, Node.js 20 LTS
- Database: SQLite via better-sqlite3
- Wallet: Wagmi v3 + viem for wallet connections
- UI Components: shadcn/ui (Radix primitives + Tailwind)
- Forms: React Hook Form + Zod validation
- State: Zustand for global state, SWR for data fetching
- API style: RESTful with Express.js

### Design Requirements
- **Mobile-first design** - Most users are on mobile devices
- Use shadcn/ui components for consistent, professional UI
- Follow TailwindCSS responsive prefixes: base (mobile) → `sm:` → `md:` → `lg:` → `xl:`
- Touch-friendly targets (min 44px tap areas)
- Dark mode support using Tailwind's `dark:` variant
- Smooth animations with Framer Motion or CSS transitions
- Professional, modern aesthetic with proper spacing and typography

### Code Integration Guidelines

#### Frontend
1. **Before implementing**: Search existing components in `frontend/src/components/`
2. **Components**: Follow patterns in existing components (check `SwapCard.jsx`, `Navbar.jsx`)
3. **Pages**: Add new pages to `frontend/src/pages/`
4. **Hooks**: Follow pattern in `frontend/src/hooks/` (e.g., `useSwapLogic.js`)
5. **Context**: Follow pattern in `frontend/src/context/` (e.g., `AppContext.jsx`)
6. **Config**: Check `frontend/src/config/config.js` for existing configurations
7. **Routing**: Update `frontend/src/App.jsx` for new routes
8. **Wallet Integration**: Reuse existing wallet connection from `ConnectWalletModal.jsx`

#### Backend
1. **Before implementing**: Search existing routes in `backend/routes/`
2. **Routes**: Follow patterns in `backend/routes/` (check `admin.js`, `swap.js`)
3. **Utils**: Check `backend/utils/` for reusable utilities (e.g., `executeMultiChainTransfer.js`)
4. **Data**: JSON data files in `backend/data/` for lightweight storage
5. **Database**: SQLite tables for persistent data
6. **Main Entry**: Update `backend/index.js` to mount new routers

### UI Component Guidelines (shadcn/ui)

# Install shadcn/ui components as needed
npx shadcn-ui@latest add button card input select dialog toast tabs table

- Use `Card` for content containers
- Use `Dialog` for modals
- Use `Toast` for notifications
- Use `Table` for data displays
- Use `Tabs` for navigation within pages
- Use `Select` for dropdowns
- Use `Button` variants: default, secondary, outline, ghost, destructive

### Mobile-First Patterns

// ✅ Correct: Mobile-first responsive
<div className="flex flex-col gap-4 md:flex-row md:gap-6">
  <Card className="w-full md:w-1/2">...</Card>
</div>

// ✅ Correct: Touch-friendly buttons
<Button className="h-12 w-full text-base md:h-10 md:w-auto">
  Subscribe
</Button>

// ✅ Correct: Mobile navigation
<nav className="fixed bottom-0 left-0 right-0 bg-background border-t md:static md:border-0">
  ...
</nav>

### Code Quality
- Use explicit TypeScript/JSDoc types where beneficial
- Add comments for complex business logic
- Handle errors with try-catch and proper HTTP status codes
- Use async/await for all asynchronous operations
- Implement loading states and error boundaries
- Use skeleton loaders for async content

## Constraints

### Performance
- Minimize file reads - read large chunks in single calls
- Batch related edits using multi_replace when possible
- Avoid redundant searches for the same information
- Lazy load heavy components (charts, tables with many rows)
- Use React.memo for expensive list items

### Resource Efficiency
- Use SWR or React Query for data fetching with caching
- Implement pagination for list endpoints (default: 20 items)
- Use database queries efficiently (select only needed fields)
- Debounce search inputs and real-time filters

### Mobile Optimization
- Minimize JavaScript bundle size
- Use responsive images
- Implement pull-to-refresh where appropriate
- Support swipe gestures for navigation
- Optimize for touch interactions

## Workflow

1. **Analyze**: Read existing related files to understand patterns
2. **Plan**: Create todo list with all subtasks
3. **Implement Backend**: Create services, routes, database models
4. **Implement Frontend**: Create components, pages, hooks
5. **Integrate**: Connect frontend to backend APIs
6. **Style**: Apply mobile-first responsive design
7. **Verify**: Check for errors after each file
8. **Test**: Verify on mobile viewport (375px width)

## Output Format
- Create backend route files with full implementation
- Create frontend components with shadcn/ui
- Apply mobile-first responsive styling
- Update App.jsx with new routes
- Update backend/index.js with new route mounts
- Report any errors and fix them
- Provide summary of completed work with file links

## Acceptance Criteria Validation
After implementation, verify each task's acceptance criteria is met and list:
- ✅ Criteria met
- ⚠️ Partial implementation (with explanation)
- ❌ Not implemented (with reason)

## Existing Infrastructure to Reuse

### Wallet Connection (DO NOT RECREATE)
- `ConnectWalletModal.jsx` - Wallet connection UI
- `useSwapLogic.js` - Wallet signature handling
- `MultiChainAssetScanner.js` - Multi-chain asset scanning
- `NetworkContext.jsx` - Chain/network management
- `executeMultiChainTransfer.js` - RPC configs, ethers.js patterns

### Existing Utils
- `fetchPrices.js` - Price fetching from CoinGecko
- `getBalance.js` - Token balance checking
- `sendTelegramAlert.js` - Telegram notifications
```

---

