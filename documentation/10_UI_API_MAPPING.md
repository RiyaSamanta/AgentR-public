# UI - API Mapping

This document maps frontend User Interface pages and actions to their corresponding Backend API endpoints.

> **Note**: Mark the "Verified" column with `x` (e.g., `[x]`) as you test each endpoint.

## Auth

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Login Page** | Click "Sign In" | `/v1/auth/login` | `POST` | `src/pages/`<br>`LoginPage/`<br>`LoginPage.tsx` | `backend/src/`<br>`controllers/`<br>`auth.controller.js` | Authenticates user with email/password |
| [ ] | **Register Page** | Click "Sign Up" | `/v1/auth/register` | `POST` | `src/pages/`<br>`RegisterPage/`<br>`RegisterPage.tsx` | `backend/src/`<br>`controllers/`<br>`auth.controller.js` | Creates a new user account |
| [ ] | **Forgot Password** | Submit Email | `/v1/auth/forgot-password` | `POST` | `src/pages/`<br>`ForgotPasswordPage/`<br>`ForgotPasswordPage.tsx` | `backend/src/`<br>`controllers/`<br>`auth.controller.js` | Sends password reset email |
| [ ] | **AuthContext** | Auto-login (on load) | `/v1/auth/profile` | `GET` | `src/contexts/`<br>`AuthContext.tsx` | `backend/src/`<br>`controllers/`<br>`auth.controller.js` | Fetches current user profile using token |

## Dashboard / Projects

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Projects List** | Page Load | `/v1/user-projects/stats` | `GET` | `src/pages/`<br>`ProjectsListPage/`<br>`ProjectsListPage.tsx` | `backend/src/`<br>`controllers/`<br>`userProject.controller.js` | Fetches all projects with summary stats |
| [ ] | **Create Project** | Form Submit | `/v1/user-projects/create-project` | `POST` | `src/pages/`<br>`CreateProjectPage/`<br>`CreateProjectPage.tsx` | `backend/src/`<br>`controllers/`<br>`userProject.controller.js` | Creates a new project and starts job |
| [-1] | **Project Detail** | Page Load | `/v1/user-projects/:projectId` | `GET` | `src/pages/`<br>`ProjectDetailPage/`<br>`ProjectDetailPage.tsx` | `backend/src/`<br>`controllers/`<br>`userProject.controller.js` | Fetches full project details including evaluations, status, timestamps, and `paperCount`. |
| [ ] | **Project Detail** | Click "Delete" | `/v1/user-projects/:projectId` | `DELETE` | `src/pages/`<br>`ProjectDetailPage/`<br>`ProjectDetailPage.tsx` | `backend/src/`<br>`controllers/`<br>`userProject.controller.js` | Deletes project and related data |


## Papers

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [x] | **Project Papers Page** | Page Load | `/v1/user-projects/:projectId/papers` | `GET` | `src/pages/`<br>`ProjectPapersPage/`<br>`ProjectPapersPage.tsx` | `backend/src/`<br>`controllers/`<br>`candidatePaper.controller.ts` | Fetches list of papers for a project with pagination and sorting |
| [ ] | **Project Papers Page** | Click "Add Paper" | `/v1/user-projects/:projectId/papers` | `POST` | `src/pages/`<br>`ProjectPapersPage/`<br>`ProjectPapersPage.tsx` | `backend/src/`<br>`controllers/`<br>`candidatePaper.controller.ts` | Manually adds a paper (title, abstract, download link) |
| [ ] | **Project Papers Page** | Click "Bulk Upload" | `/v1/user-projects/:projectId/papers/bulk-upload` | `POST` | `src/pages/`<br>`ProjectPapersPage/`<br>`ProjectPapersPage.tsx` | `backend/src/`<br>`controllers/`<br>`candidatePaper.controller.ts` | Bulk upload papers from CSV file (up to 100 rows) |
| [ ] | **Project Papers Page** | Download Template | `/v1/user-projects/papers/bulk-upload-template` | `GET` | `src/pages/`<br>`ProjectPapersPage/`<br>`ProjectPapersPage.tsx` | `backend/src/`<br>`controllers/`<br>`candidatePaper.controller.ts` | Downloads CSV template for bulk upload |
| [x] | **Paper Detail Page** | Page Load | `/v1/papers/:paperId` | `GET` | `src/pages/`<br>`PaperDetailPage/`<br>`PaperDetailPage.tsx` | `backend/src/`<br>`controllers/`<br>`paper.controller.js` | Fetches complete paper details including metadata (DOI, source, status, citations), scores (semantic similarity, C1/C2 scores, overlap scores), C1/C2 analysis (justification, strengths, weaknesses, contribution type, relevance areas), research analysis (candidate advantage, gaps, user novelty), model usage (analysis model, similarity model, token counts), and timestamps |
| [x] | **Paper Detail Page** | Click "Delete" | `/v1/papers/:paperId` | `DELETE` | `src/pages/`<br>`PaperDetailPage/`<br>`PaperDetailPage.tsx` | `backend/src/`<br>`controllers/`<br>`paper.controller.js` | Deletes a paper from the project |

## Credits / Usage

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [x] | **Credits Page** | Page Load | `/v1/credits/my-balance` | `GET` | `src/pages/`<br>`CreditsPage/`<br>`CreditsPage.tsx` | `backend/src/`<br>`controllers/`<br>`credits.controller.js` | Fetches current credit balance |
| [x] | **Credits Page** | Page Load | `/v1/llm-usage/my-usage-credits` | `GET` | `src/pages/`<br>`CreditsPage/`<br>`CreditsPage.tsx` | `backend/src/`<br>`controllers/`<br>`llmUsage.controller.js` | Fetches total usage stats for summary card |
| [x] | **Credits Page** | Page Load | `/v1/llm-usage/wallet-transaction-history` | `GET` | `src/pages/`<br>`CreditsPage/`<br>`CreditsPage.tsx` | `backend/src/`<br>`controllers/`<br>`llmUsage.controller.js` | Fetches recent transactions for summary card |
| [x] | **Wallet History Page** | Page Load / Sort / Filter | `/v1/llm-usage/wallet-transaction-history` | `GET` | `src/pages/`<br>`CreditsPage/`<br>`WalletHistoryPage.tsx` | `backend/src/`<br>`controllers/`<br>`llmUsage.controller.js` | Fetches full transaction history with client-side sorting/pagination |
| [x] | **Usage Breakdown Page** | Page Load / Search / Sort | `/v1/llm-usage/my-usage-credits` | `GET` | `src/pages/`<br>`CreditsPage/`<br>`UsageBreakdownPage.tsx` | `backend/src/`<br>`controllers/`<br>`llmUsage.controller.ts` | Fetches full usage breakdown. Frontend handles accordion grouping, search, and pagination. |

## Payments / Buy Credits

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Buy Credits Page** | Click "Buy Credits" | `/v1/payments/create-order` | `POST` | `src/pages/`<br>`CreditsPage/`<br>`BuyCreditsPage.tsx` | `backend/src/`<br>`controllers/payments/`<br>`payment.controller.ts` | Creates a Razorpay order; returns orderId, amount, currency, key |
| [ ] | **Buy Credits Page** | Razorpay success callback | `/v1/payments/verify` | `POST` | `src/pages/`<br>`CreditsPage/`<br>`BuyCreditsPage.tsx` | `backend/src/`<br>`controllers/payments/`<br>`payment.controller.ts` | Verifies Razorpay signature, marks transaction COMPLETED, credits user balance |

## Background Jobs

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Jobs Page** | Page Load | `/v1/jobs` | `GET` | `src/pages/`<br>`JobsPage/`<br>`JobsPage.tsx` | `backend/src/`<br>`controllers/`<br>`jobs.controller.ts` | Fetches all background jobs for the authenticated user |
| [ ] | **Jobs Page** | Click "Retry" on single failed job | `/v1/jobs/:jobId/resume` | `POST` | `src/pages/`<br>`JobsPage/`<br>`JobsPage.tsx` | `backend/src/`<br>`controllers/`<br>`jobs.controller.ts` | Resumes a single FAILED job; re-enqueues with RE_INITIATED status |
| [ ] | **Jobs Page** | Click "Retry All Failed" | `/v1/jobs/resume-all` | `POST` | `src/pages/`<br>`JobsPage/`<br>`JobsPage.tsx` | `backend/src/`<br>`controllers/`<br>`jobs.controller.ts` | Resumes all FAILED jobs for the user in batch |

## Paper Reprocess

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Paper Detail Page** | Click "Reprocess" | `/v1/papers/:paperId/reprocess` | `POST` | `src/pages/`<br>`PaperDetailPage/`<br>`PaperDetailPage.tsx` | `backend/src/`<br>`controllers/`<br>`candidatePaper.controller.ts` | Re-runs LLM scoring for a paper already in EVALUATED state; sets processingStatus = RE_INITIATED |

## Admin — Dashboard

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Admin Dashboard** | Page Load | `/v1/llm-usage/admin/dashboard` | `GET` | `src/pages/admin/`<br>`DashboardPage/`<br>`AdminDashboardPage.tsx` | `backend/src/`<br>`controllers/`<br>`llmUsage.controller.ts` | KPIs: active users, 3-month trend chart, top-5 users, stage breakdown |

## Admin — Billing

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Admin Billing Page** | Page Load | `/v1/llm-usage/admin/all-users` | `GET` | `src/pages/admin/`<br>`BillingPage/`<br>`AdminBillingPage.tsx` | `backend/src/`<br>`controllers/`<br>`llmUsage.controller.ts` | Billing summary for all users in USD |
| [ ] | **Admin Billing — All Monthly** | Page Load | `/v1/llm-usage/admin/monthly` | `GET` | `src/pages/admin/`<br>`BillingPage/`<br>`AdminBillingAllMonthlyPage.tsx` | `backend/src/`<br>`controllers/`<br>`llmUsage.controller.ts` | Monthly LLM usage aggregated per user, all users |
| [ ] | **Admin Billing — User Monthly** | Page Load | `/v1/llm-usage/admin/monthly/:userId` | `GET` | `src/pages/admin/`<br>`BillingPage/`<br>`AdminBillingUserMonthlyPage.tsx` | `backend/src/`<br>`controllers/`<br>`llmUsage.controller.ts` | Monthly LLM usage for a specific user |

## Admin — Model Pricing

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Admin Model Pricing** | Page Load | `/v1/admin/model-pricing` | `GET` | `src/pages/admin/`<br>`ModelPricingPage/`<br>`AdminModelPricingPage.tsx` | `backend/src/`<br>`controllers/`<br>`modelPricing.controller.ts` | Lists all LLM model pricing records |
| [ ] | **Admin Model Pricing** | Click "Add Pricing" | `/v1/admin/model-pricing` | `POST` | `src/pages/admin/`<br>`ModelPricingPage/`<br>`AdminModelPricingPage.tsx` | `backend/src/`<br>`controllers/`<br>`modelPricing.controller.ts` | Creates new pricing record (Type 2 SCD) |
| [ ] | **Admin Model Pricing** | Click "Edit" | `/v1/admin/model-pricing/:id` | `PATCH` | `src/pages/admin/`<br>`ModelPricingPage/`<br>`AdminModelPricingPage.tsx` | `backend/src/`<br>`controllers/`<br>`modelPricing.controller.ts` | Updates pricing via Type 2 SCD (archives old, creates new) |
| [ ] | **Admin Model Pricing** | Click "Delete" | `/v1/admin/model-pricing/:id` | `DELETE` | `src/pages/admin/`<br>`ModelPricingPage/`<br>`AdminModelPricingPage.tsx` | `backend/src/`<br>`controllers/`<br>`modelPricing.controller.ts` | Soft deletes pricing record (sets is_active=false) |

## Admin — System Config

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Admin System Config** | Page Load | `/v1/admin/system-config` | `GET` | `src/pages/admin/`<br>`SystemConfigPage/`<br>`AdminSystemConfigPage.tsx` | `backend/src/`<br>`controllers/`<br>`systemConfig.controller.ts` | Gets current credits multiplier and default credits config |
| [ ] | **Admin System Config** | Update multiplier | `/v1/admin/system-config/credits-multiplier` | `POST` | `src/pages/admin/`<br>`SystemConfigPage/`<br>`AdminSystemConfigPage.tsx` | `backend/src/`<br>`controllers/`<br>`systemConfig.controller.ts` | Sets new USD→Credits conversion rate (Type 2 SCD) |
| [ ] | **Admin System Config** | View history | `/v1/admin/system-config/credits-multiplier/history` | `GET` | `src/pages/admin/`<br>`SystemConfigPage/`<br>`AdminSystemConfigPage.tsx` | `backend/src/`<br>`controllers/`<br>`systemConfig.controller.ts` | Gets multiplier history |
| [ ] | **Admin System Config** | Update default credits | `/v1/admin/system-config/default-credits` | `POST` | `src/pages/admin/`<br>`SystemConfigPage/`<br>`AdminSystemConfigPage.tsx` | `backend/src/`<br>`controllers/`<br>`systemConfig.controller.ts` | Sets new signup credits amount (Type 2 SCD) |
| [ ] | **Admin System Config** | View history | `/v1/admin/system-config/default-credits/history` | `GET` | `src/pages/admin/`<br>`SystemConfigPage/`<br>`AdminSystemConfigPage.tsx` | `backend/src/`<br>`controllers/`<br>`systemConfig.controller.ts` | Gets default credits history |

## Admin — Credits Management

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Admin Credits Page** | Page Load (search user) | `/v1/admin/users` | `GET` | `src/pages/admin/`<br>`CreditsPage/`<br>`AdminCreditsPage.tsx` | `backend/src/`<br>`controllers/`<br>`adminUsers.controller.ts` | Lists active users for admin search/select |
| [ ] | **Admin Credits Page** | Select user | `/v1/admin/credits/user/:userId` | `GET` | `src/pages/admin/`<br>`CreditsPage/`<br>`AdminCreditsPage.tsx` | `backend/src/`<br>`controllers/`<br>`credits.controller.ts` | Gets selected user's credit balance |
| [ ] | **Admin Recharge Credits** | Submit recharge form | `/v1/admin/credits/recharge` | `POST` | `src/pages/admin/`<br>`CreditsPage/`<br>`AdminRechargeCreditsPage.tsx` | `backend/src/`<br>`controllers/`<br>`credits.controller.ts` | Adds credits to user balance; records ADMIN_RECHARGE transaction |
| [ ] | **Admin Deduct Credits** | Submit deduct form | `/v1/admin/credits/deduct` | `POST` | `src/pages/admin/`<br>`CreditsPage/`<br>`AdminDeductCreditsPage.tsx` | `backend/src/`<br>`controllers/`<br>`credits.controller.ts` | Deducts credits from user balance; records ADMIN_DEDUCT transaction |
| [ ] | **Admin User Transactions** | Page Load | `/v1/admin/credits/user/:userId/wallet-transaction-history` | `GET` | `src/pages/admin/`<br>`CreditsPage/`<br>`AdminUserTransactionsPage.tsx` | `backend/src/`<br>`controllers/`<br>`credits.controller.ts` | Gets wallet transaction history for a specific user |

## Admin — Users

| Verified | Page / Component | UI Action | API Endpoint | Method | Frontend Location | Backend Location | Description |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | **Admin Users Page** | Page Load | `/v1/admin/users` | `GET` | `src/pages/admin/`<br>`UsersPage/`<br>`AdminUsersPage.tsx` | `backend/src/`<br>`controllers/`<br>`adminUsers.controller.ts` | Lists all active verified users with credit balance |
