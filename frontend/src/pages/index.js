/**
 * Pages Barrel Export
 */

// Auth pages
export { LoginPage, SignupPage, ForgotPasswordPage } from './auth';

// Main pages
export { default as DashboardPage } from './DashboardPage';
export { default as FuturesPage } from './FuturesPage';
export { default as ArbitragePage } from './ArbitragePage';
export { default as CalculatorPage } from './CalculatorPage';
export { default as SettingsPage } from './SettingsPage';
export { default as PricingPage } from './PricingPage';

// Existing pages (re-exports)
export { default as AdminPanel } from './AdminPanel';
export { default as Airdrop } from './Airdrop';
export { default as ComingSoon } from './ComingSoon';
export { default as CookiePolicy } from './CookiePolicy';
export { default as Portfolio } from './Portfolio';
export { default as PrivacyPolicy } from './PrivacyPolicy';
export { default as TermsOfService } from './TermsOfService';
