# Qolhuman QA Test Automation Plan

This document outlines the testing strategy, scenarios, scopes, and quality gates for the Qolhuman platform, in accordance with the Phase 1 requirements of the QA plan.

---

## 1. Test Scope

### 1.1 In-Scope for Testing
* **Authentication**: Authentication via Email & Password, Google OAuth, and GitHub OAuth; Session management, token persistence, and route protection.
* **Core Humanizer Flow**: Paste text, select adjustments (Tone and Level), validate word counts against plan restrictions, call Gemini 2.5 Flash, log the output transformation, deduct credits.
* **Usage & Credits**: Real-time word tracking, sliding window rate-limiting calculations, monthly usage resets based on reset dates.
* **History Management**: Fetching, filtering (by Tone, Level, or query), paginating previous transformations.
* **Stripe Billing & Subscriptions**: Integration checkout creation, webhook events validation (`checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`), plan transitions.
* **Security & Vulnerabilities**: Cross-Site Scripting (XSS) in humanization inputs, authorization bypasses (accessing other users' history), database SQL injection checks, CSRF and session integrity.
* **Performance & Hydration**: API latencies, client-side hydration, and database index verification under simulated concurrent loads.

### 1.2 Out-of-Scope for Testing
* Testing external production OAuth providers' UI/servers (Google and GitHub auth pages). These will be mocked.
* Testing actual Stripe payment network/gateway processing (Stripe Test Mode APIs and Mock Stripe signatures will be utilized).
* Testing live Gemini API performance outside of API/E2E test layers (will be stubbed/mocked during unit/integration tests to manage API quotas and network reliability).

---

## 2. Assumptions
* **Database State**: A local PostgreSQL instance (Docker-based) is running and accessible during integration tests, and can be easily re-seeded between test suites.
* **Environment Configuration**: A separate `.env.test` file is configured containing mocked credentials for Stripe, Better Auth, and Gemini API keys.
* **Testing Libraries**: 
  - `Vitest` is used for Unit, Service Integration, and API testing.
  - `Playwright` is used for E2E testing.
* **Test Isolation**: Each test runs in an isolated context where database transactions are rolled back or database tables are cleaned before/after runs to prevent cross-contamination.

---

## 3. Risks & Mitigations

| Risk | Impact | Likelihood | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Gemini API Cost & Limits** | High | Medium | Mock AI SDK calls during Unit and Integration testing. For E2E testing, use a small set of predefined text inputs to limit external request frequency. |
| **Stripe Webhook Flakiness** | Medium | Medium | Test webhooks locally by forging valid signed payloads using Stripe's CLI webhook forwarder or signed payload utilities in mock requests. |
| **Flaky E2E Browser Tests** | Medium | High | Utilize Playwright's auto-wait mechanisms, robust test IDs (e.g. `data-testid`), and isolate local database seeds to guarantee repeatable page states. |
| **OAuth Identity Provider UI Changes** | Low | Low | Bypass third-party login pages during Playwright E2E tests by directly creating user sessions in the test database and injecting session cookies into the browser context. |

---

## 4. Specific Test Plans

### 4.1 Functional Test Plan

#### F-1: Authentication Journeys
* **F-1.1 Email & Password Sign Up**: Register a new user with valid fields, verify user creation in db, and verify automatic redirect to the dashboard.
* **F-1.2 Email & Password Log In**: Log in with correct credentials, confirm session cookie set, and check redirection. Test invalid password/email combinations and verify error messages.
* **F-1.3 OAuth Integration**: Verify redirection to provider endpoints (Google/GitHub mocks) and user redirection/creation upon callback return.
* **F-1.4 Log Out**: Click logout, verify session is invalidated in the database, and verify immediate redirect to login.

#### F-2: Dashboard UI
* **F-2.1 Usage Widget**: Verify that user's plan, words used, total monthly words, and remaining words are displayed dynamically and accurately based on the current database state.
* **F-2.2 Progress Bar**: Verify visual progress indicator moves and changes color/attributes as usage approaches limits.
* **F-2.3 History List**: Check that previous transformations are listed, showing tone badges, word counts, and timestamps.

#### F-3: Humanizer Form & Tool
* **F-3.1 Input Validation**: Verify submitting empty text or whitespace triggers validation error before sending.
* **F-3.2 Option Selectors**: Select various combinations of Tones (Casual, Professional, Academic, Conversational) and Levels (Light, Medium, Heavy) and verify request payload matches.
* **F-3.3 Word Count Indicator**: Verify live client-side word count updates in real-time as text is typed.
* **F-3.4 Success State**: Verify humanized text output renders correctly and remaining words credit drops.

#### F-4: Upgrade & Billing Journeys
* **F-4.1 Plan Upgrade Request**: Click upgrade on Starter/Pro plans, check redirect to Stripe Checkout, confirm successful subscription activation updates dashboard plan details instantly.
* **F-4.2 Usage Quota Cap**: Simulate reaching credit limit, check that humanizer input gets disabled, and upgrade modal presents the required plans.

---

### 4.2 API Test Plan

#### `POST /api/humanize`
* **API-H.1 Success (200)**: Valid authenticated payload. Response includes success status, humanized output, word count, and remaining words. Word credits deducted in database.
* **API-H.2 Invalid Input (400)**: Empty text or unsupported tone/level. Returns appropriate validation error message.
* **API-H.3 Unauthorized (401)**: Missing session headers or cookie. Returns unauthorized error.
* **API-H.4 Limit Exceeded (403)**: Request exceeds user's monthly remaining words limit. Returns insufficient credits message.
* **API-H.5 Request Limit Exceeded (400)**: Word count in request exceeds plan's single-request limits (e.g. Free > 1000 words).
* **API-H.6 Rate Limiting (429)**: Exceeds request limit per minute. Returns rate limit retry error.
* **API-H.7 Upstream AI Failure (500)**: Gemini API returns error or fails. API responds with graceful error message.

#### `GET /api/history`
* **API-HI.1 Success (200)**: Fetch history for authenticated user. Returns JSON array of transformations.
* **API-HI.2 Pagination (200)**: Test `page` and `limit` query parameters. Returns correct total, page numbers, and subset of records.
* **API-HI.3 Search & Filters (200)**: Query parameters `query` (text search), `tone`, and `level`. Confirm only matching database records are returned.
* **API-HI.4 Unauthorized (401)**: Verify request fails for unauthenticated requests.

#### `POST /api/stripe/checkout`
* **API-ST.1 Success (200)**: Authenticated user requests valid paid plan. Returns Stripe Checkout URL.
* **API-ST.2 Invalid Request (400)**: Requesting Plan.FREE or an unknown plan. Returns error.
* **API-ST.3 Unauthorized (401)**: Check checkout fails without valid session.

#### `POST /api/stripe/webhook`
* **API-WH.1 Checkout Session Completed**: Simulate webhook payload. Verify user's database plan changes, reset date is set, and subscription record is created.
* **API-WH.2 Subscription Updated (Active/Past Due)**: Verify plan updates to correct Tier on renewal or status switches to `PAST_DUE`.
* **API-WH.3 Subscription Deleted**: Verify user is downgraded to `FREE` plan, and word limit drops back to 2,000.
* **API-WH.4 Signature Verification Failed (400)**: Webhook request with invalid signature header. Verification fails and rejects.

#### `GET /api/user/usage`
* **API-US.1 Success (200)**: Returns current usage metrics and reset dates.
* **API-US.2 Automatic Monthly Reset**: Access endpoint when current time is past `resetDate`. Verify that `wordsUsed` resets to 0 and `resetDate` is advanced by 1 month.

---

### 4.3 Security Test Plan

#### SEC-1: Authentication & Sessions
* **SEC-1.1 Session Hijacking**: Attempt to access routes using expired, fake, or corrupted session tokens. Verify rejection.
* **SEC-1.2 CSRF Protection**: Verify that POST endpoints require valid request headers matching Better Auth CSRF parameters.

#### SEC-2: Authorization Boundaries (Multi-Tenancy)
* **SEC-2.1 History Isolation**: Verify User A cannot access User B's history by attempting to request routes or passing User B's ID parameters.
* **SEC-2.2 Session Scoping**: Confirm all database mutations (updating usage, saving history) retrieve user identity directly from the verified session object, not request payloads.

#### SEC-3: Input Sanitization & Abuse
* **SEC-3.1 XSS Prevention**: Submit text containing JavaScript payloads (e.g. `<script>alert('xss')</script>`). Verify `<script>` tags are sanitized and not saved or executed on the dashboard.
* **SEC-3.2 SQL Injection Prevention**: Test query parameters and inputs with SQL escape sequences. Verify queries are safely handled by Prisma parameterization.
* **SEC-3.3 Rate Limiting Limits**: Send rapid parallel requests. Confirm sliding window block blocks requests and logs appropriate `429` status.

---

### 4.4 Performance Test Plan

#### PER-1: Humanizer Latency & Scaling
* **PER-1.1 Gemini Latency Limit**: Verify average humanizer model response completes in under 3.0 seconds under normal loads.
* **PER-1.2 Concurrent Load scaling**: Simulate 10, 50, 100, and 500 virtual concurrent users hitting `/api/humanize`. Measure throughput (req/sec) and record error rates.

#### PER-2: Database Indexing Efficiency
* **PER-2.1 Query Execution Speed**: Verify that database fetches on tables with millions of records (e.g. `Transformation`, `Usage`) take less than 50ms.
* **PER-2.2 Index Hits**: Check that index scans, not sequential scans, are used for queries targeting `userId` and `createdAt` keys.

#### PER-3: Client-side Performance
* **PER-3.1 Core Web Vitals**: Measure dashboard page First Contentful Paint (FCP) and Hydration delay. hydration delay must remain below 100ms.

---

### 4.5 Regression Test Plan

#### REG-1: CI/CD Build & Pre-Push Pipeline
* **REG-1.1 Unit Test Coverage**: Auto-run Unit tests on every code push; fail if coverage drops below 95%.
* **REG-1.2 TypeScript Compilation**: Verify full type safety checks (`tsc --noEmit`) pass before merges.
* **REG-1.3 Critical Path E2E Smoke Tests**: Run E2E tests covering the complete funnel (Register -> Login -> Humanize Text -> Verify Credit deduction -> Upgrade subscription -> Verify Upgrade success).

---

## 5. Coverage Matrix

| Component / Feature | Unit Tests | Integration Tests | API Endpoint Tests | Playwright E2E Tests | Target Coverage |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **Better Auth Sign Up & Login** | | Yes (Auth flow) | Yes (Session API) | Yes (Journey flow) | 100% Pass |
| **User Profile Management** | Yes (`createUser`, `updateUser`) | Yes (DB linkage) | | | 95%+ Lines |
| **Word Counting Logic** | Yes (`countWords` patterns) | | Yes (`POST /api/humanize`) | Yes (UI text inputs) | 100% Lines |
| **Usage Limit Calculations** | Yes (`updateUsage`, `resetUsage`) | Yes (Deduction flow) | Yes (403, 429 status checks) | Yes (Upgrade modal check) | 95%+ Lines |
| **Gemini Integration & Prompts** | Yes (Prompt formatting) | Yes (AI mock responses) | Yes (500 status checks) | | 95%+ Lines |
| **Stripe Webhooks & Checkout**| Yes (Checkout creation) | Yes (Webhook handlers) | Yes (Signature and payload validation) | Yes (Redirect flows) | 95%+ Lines |
| **Transformation History** | Yes (`getTransformations`) | Yes (Filters & Search) | Yes (GET history query checks) | Yes (History tables UI) | 95%+ Lines |
| **Input Sanitization & Sec** | Yes (`sanitizeInputText`) | | Yes (XSS Payload blocks) | | 100% Pass |
