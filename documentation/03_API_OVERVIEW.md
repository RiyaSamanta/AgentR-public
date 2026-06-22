# API Documentation

> **Last synced**: 2026-03-22 via /doc-sync

Complete API reference for the Literature Review System.

**Base URL**: `http://localhost:5000/v1` (development)  
**Production URL**: TBD

---

## Table of Contents

### Authentication (Public)
1. [POST /v1/auth/register](#post-v1authregister) - User registration
2. [POST /v1/auth/login](#post-v1authlogin) - User login
3. [GET /v1/auth/verify-email](#get-v1authverify-email) - Email verification
4. [POST /v1/auth/resend-verification](#post-v1authresend-verification) - Resend verification
5. [POST /v1/auth/forgot-password](#post-v1authforgot-password) - Request password reset
6. [POST /v1/auth/reset-password](#post-v1authreset-password) - Reset password
7. [POST /v1/auth/refresh](#post-v1authrefresh) - Refresh access token

### Authentication (Protected)
8. [GET /v1/auth/profile](#get-v1authprofile) - Get user profile
9. [POST /v1/auth/change-password](#post-v1authchange-password) - Change password
10. [POST /v1/auth/logout](#post-v1authlogout) - Logout

### User Projects (Protected)
11. [POST /v1/user-projects/create-project](#post-v1user-projectscreate-project) - Create project
12. [GET /v1/user-projects/my-projects](#get-v1user-projectsmy-projects) - Get my projects
13. [GET /v1/user-projects/stats](#get-v1user-projectsstats) - Get my projects with stats
14. [GET /v1/user-projects/user/:userId](#get-v1user-projectsuseruserid) - Get projects by user ID { ************ move this to admin control }
15. [GET /v1/user-projects/:projectId](#get-v1user-projectsprojectid) - Get project by ID
16. [PUT /v1/user-projects/:projectId](#put-v1user-projectsprojectid) - Update project
17. [DELETE /v1/user-projects/:id](#delete-v1user-projectsid) - Delete project
18. [GET /v1/user-projects/:projectId/export](#get-v1user-projectsprojectidexport) - Export project report (Excel)


### Candidate Papers (Protected)
19. [POST /v1/user-projects/:projectId/papers](#post-v1user-projectsprojectidpapers) - Add paper to project
20. [POST /v1/user-projects/:projectId/papers/bulk-upload](#post-v1user-projectsprojectidpapersbulk-upload) - Bulk upload papers (CSV)
21. [GET /v1/user-projects/papers/bulk-upload-template](#get-v1user-projectspapersbulk-upload-template) - Download CSV template
22. [GET /v1/user-projects/:projectId/papers](#get-v1user-projectsprojectidpapers-1) - Get all papers for project
23. [GET /v1/papers/:paperId](#get-v1paperspaperid) - Get single paper
24. [PATCH /v1/papers/:paperId](#patch-v1paperspaperid) - Update paper
25. [DELETE /v1/user-projects/:projectId/papers/:paperId](#delete-v1user-projectsprojectidpaperspaperid) - Delete paper
26. [DELETE /v1/papers/:paperId](#delete-v1paperspaperid) - Delete paper (direct)
27. [POST /v1/papers/:paperId/reprocess](#post-v1paperspaperidreprocess) - Reprocess paper (re-queue for LLM scoring)

### Background Jobs (Protected)
26. [GET /v1/jobs](#get-v1jobs) - Get user jobs
27. [POST /v1/jobs/:jobId/resume](#post-v1jobsjobidresume) - Resume failed job
28. [POST /v1/jobs/resume-all](#post-v1jobsresume-all) - Resume all failed jobs

### LLM Pipeline (Protected)
29. [POST /v1/stages/intent](#post-v1stagesintent) - Stage 1: Intent decomposition
30. [POST /v1/stages/queries](#post-v1stagesqueries) - Stage 2: Query generation
31. [POST /v1/stages/score](#post-v1stagesscore) - Paper scoring

### LLM Usage Tracking - USD (Protected)
32. [GET /v1/llm-usage/my-usage](#get-v1llm-usagemy-usage) - Get my LLM usage (USD)
33. [GET /v1/llm-usage/project/:projectId](#get-v1llm-usageprojectprojectid) - Get project LLM usage (USD)

### LLM Usage Management (Admin Only)
34. [GET /v1/llm-usage/admin/dashboard](#get-v1llm-usageadmindashboard) - Get admin dashboard stats (KPIs, trends, top 5, stage breakdown)
35. [GET /v1/llm-usage/admin/all-users](#get-v1llm-usageadminall-users) - Get all users billing summary (USD)
36. [GET /v1/llm-usage/admin/users-aggregate](#get-v1llm-usageadminusers-aggregate) - Get usage aggregated per user for a month range
37. [GET /v1/llm-usage/admin/monthly](#get-v1llm-usageadminmonthly) - Get monthly usage per user, all users
38. [GET /v1/llm-usage/admin/monthly/:userId](#get-v1llm-usageadminmonthlyuserid) - Get monthly usage for specific user

### LLM Usage Tracking - AI Credits (Protected)
38. [GET /v1/llm-usage/my-usage-credits](#get-v1llm-usagemy-usage-credits) - Get my LLM usage (Credits)
39. [GET /v1/llm-usage/project-credits/:projectId](#get-v1llm-usageproject-creditsprojectid) - Get project LLM usage (Credits)
40. [GET /v1/llm-usage/wallet-transaction-history](#get-v1llm-usagewallet-transaction-history) - Wallet transaction history
41. [GET /v1/credits/my-balance](#get-v1creditsmy-balance) - Get my credits balance

### Payments (Protected)
39. [POST /v1/payments/create-order](#post-v1paymentscreate-order) - Create Razorpay order
40. [POST /v1/payments/verify](#post-v1paymentsverify) - Verify payment signature

### Model Pricing Management (Admin Only)
41. [POST /v1/admin/model-pricing](#post-v1adminmodel-pricing) - Create model pricing
42. [GET /v1/admin/model-pricing](#get-v1adminmodel-pricing-1) - List model pricing
43. [PATCH /v1/admin/model-pricing/:id](#patch-v1adminmodel-pricingid) - Update model pricing
44. [DELETE /v1/admin/model-pricing/:id](#delete-v1adminmodel-pricingid) - Delete model pricing

### Health Check (Public)
43b. [GET /v1/health](#get-v1health) - Health check

### Admin Users (Admin Only)
54. [GET /v1/admin/users](#get-v1adminusers) - Get all active users with credit balance

### Admin Projects (Admin Only)
55. [GET /v1/admin/user-projects/:userId](#get-v1adminuser-projectsuserid) - Get all projects for a specific user (admin)

### System Configuration (Admin Only)
44. [GET /v1/admin/system-config](#get-v1adminsystem-config) - Get system configuration
45. [POST /v1/admin/system-config/credits-multiplier](#post-v1adminsystem-configcredits-multiplier) - Update AI Credits multiplier
46. [GET /v1/admin/system-config/credits-multiplier/history](#get-v1adminsystem-configcredits-multiplierhistory) - Get multiplier history
47. [POST /v1/admin/system-config/default-credits](#post-v1adminsystem-configdefault-credits) - Update default credits
48. [GET /v1/admin/system-config/default-credits/history](#get-v1adminsystem-configdefault-creditshistory) - Get default credits history

### Credits Management (Admin Only)
49. [POST /v1/admin/credits/recharge](#post-v1admincreditsrecharge) - Recharge user credits
50. [POST /v1/admin/credits/deduct](#post-v1admincreditsdeduct) - Deduct user credits
51. [GET /v1/admin/credits/user/:userId](#get-v1admincreditsuseruserid) - Get user credits balance
52. [GET /v1/admin/credits/user/:userId/wallet-transaction-history](#get-v1admincreditsuseruseridwallet-transaction-history) - Wallet transaction history
53. [GET /v1/admin/credits/wallet-transaction-history](#get-v1admincreditswallet-transaction-history) - Global wallet transaction history

---

## Authentication Endpoints

### POST /v1/auth/register

**Description**: Register a new user account with email verification.

**Authentication**: None (Public)  
**Roles**: Public

---

#### Input Structure

**Request Body**:
```typescript
{
  email: string;           // Valid email address
  password: string;        // Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
  firstName?: string;      // Optional first name
  lastName?: string;       // Optional last name
}
```

**Query Parameters**: None  
**Path Parameters**: None

---

#### Output Structure

**Success Response** (201 Created):
```typescript
{
  success: true;
  data: {
    user: {
      id: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
      isVerified: boolean;
      createdAt: string;      // ISO 8601 timestamp
    };
    message: string;
  };
}
```

---

#### Sample Request

```bash
POST /v1/auth/register
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

---

#### Sample Response

**Success (201 Created)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "isVerified": false,
      "createdAt": "2025-12-31T12:00:00.000Z"
    },
    "message": "Registration successful. Please check your email to verify your account."
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input data | Email format invalid |
| 409 | `EMAIL_EXISTS` | Email already registered | User with this email exists |
| 500 | `INTERNAL_ERROR` | Server error | Database connection failed |

**Sample Error Response**:
```json
{
  "success": false,
  "error": {
    "code": "EMAIL_EXISTS",
    "message": "An account with this email already exists",
    "details": {
      "field": "email",
      "value": "john.doe@example.com"
    }
  }
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | users | Inserts new user record |
| WRITE | email_verification_tokens | Creates verification token |
| QUEUE | email-queue | Sends verification email (SEND_EMAIL job) |

---

#### Diagrams

**Diagrams**: Not required (simple CRUD operation with email sending)

---

#### Business Logic Notes

- Password is hashed using bcrypt (cost factor: 12)
- Email verification token expires after 24 hours
- Verification email is sent asynchronously
- User account is created but `isVerified` is false until email verified

---

### POST /v1/auth/login

**Description**: Authenticate user and receive JWT tokens.

**Authentication**: None (Public)  
**Roles**: Public

---

#### Input Structure

**Request Body**:
```typescript
{
  email: string;           // Registered email address
  password: string;        // User password
}
```

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    user: {
      id: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
      isVerified: boolean;
    };
    tokens: {
      accessToken: string;   // JWT, expires in 15 minutes
      refreshToken: string;  // JWT, expires in 7 days
    };
  };
}
```

---

#### Sample Request

```bash
POST /v1/auth/login
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "password": "SecurePass123!"
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "isVerified": true
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Missing email or password |
| 401 | `INVALID_CREDENTIALS` | Wrong email/password | Incorrect password |
| 403 | `EMAIL_NOT_VERIFIED` | Email not verified | User must verify email first |
| 403 | `ACCOUNT_INACTIVE` | Account deactivated | User account is inactive |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Lookup by email + verify password |
| WRITE | refresh_tokens | Stores new refresh token |
| WRITE | users | Updates last_login timestamp |

---

#### Diagrams

**Diagrams**: Not required (simple authentication operation)

---

#### Business Logic Notes

- Password is compared using bcrypt
- Access token expires in 15 minutes
- Refresh token expires in 7 days
- Last login timestamp is updated
- Refresh token is stored in database for tracking

---

### GET /v1/auth/verify-email

**Description**: Verify user email address using token from verification email.

**Authentication**: None (Public)  
**Roles**: Public

---

#### Input Structure

**Query Parameters**:
- `token` (string, required) — Email verification token from email

**Path Parameters**: None  
**Request Body**: None

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string;
  };
}
```

---

#### Sample Request

```bash
GET /v1/auth/verify-email?token=abc123xyz789
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Email verified successfully. You can now log in."
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `INVALID_TOKEN` | Token is invalid | Token format incorrect |
| 400 | `TOKEN_EXPIRED` | Token has expired | Token older than 24 hours |
| 400 | `TOKEN_ALREADY_USED` | Token already used | Email already verified |
| 404 | `USER_NOT_FOUND` | User not found | User was deleted |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | email_verification_tokens | Validates token |
| WRITE | email_verification_tokens | Sets used_at timestamp |
| WRITE | users | Sets is_verified = true |

---

#### Diagrams

**Diagrams**: Not required (simple token verification)

---

#### Business Logic Notes

    // Token is marked as used with timestamp
    // - User's isVerified flag is set to true
    
    // - Token is single-use only
    // - Token expires after 24 hours
    // - User's `isVerified` flag is set to true
    // - Token is marked as used with timestamp
    
    // The previous content ended at line 379. I will rewrite the Business Logic Notes for verify-email correctly and then append the new sections.

- Token is single-use only
- Token expires after 24 hours
- User's `isVerified` flag is set to true
- Token is marked as used with timestamp

---

### POST /v1/auth/resend-verification

**Description**: Resend the email verification link to the user.

**Authentication**: None (Public)  
**Roles**: Public

---

#### Input Structure

**Request Body**:
```typescript
{
  email: string;           // User email address
}
```

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string;
  };
}
```

---

#### Sample Request

```bash
POST /v1/auth/resend-verification
Content-Type: application/json

{
  "email": "john.doe@example.com"
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Verification email sent"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Invalid email format |
| 400 | `RESEND_FAILED` | Processing error | Email already active |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

**Sample Error Response**:
```json
{
  "success": false,
  "error": {
    "code": "RESEND_FAILED",
    "message": "Email is already verified"
  }
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Lookup by email |
| WRITE | email_verification_tokens | Creates new verification token |
| QUEUE | email-queue | Re-sends verification email |

---

#### Diagrams

**Diagrams**: Not required (simple email trigger)

---

#### Business Logic Notes

- Rate limited (10 requests per hour)
- If email is already verified, returns error
- If email doesn't exist, returns success message to prevent user enumeration
- Invalidates any previous unused verification tokens

---

### POST /v1/auth/forgot-password

**Description**: Request a password reset link to be sent to email.

**Authentication**: None (Public)  
**Roles**: Public

---

#### Input Structure

**Request Body**:
```typescript
{
  email: string;           // User email address
}
```

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string;
  };
}
```

---

#### Sample Request

```bash
POST /v1/auth/forgot-password
Content-Type: application/json

{
  "email": "john.doe@example.com"
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Password reset email sent"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Invalid email format |
| 400 | `FORGOT_PASSWORD_FAILED` | User not found | User with this email does not exist |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Lookup by email |
| WRITE | password_reset_tokens | Creates reset token |
| QUEUE | email-queue | Sends reset email |

---

#### Diagrams

**Activity Diagram**: [`diagrams/activities/auth/forgot-password-activity.puml`](../diagrams/activities/auth/forgot-password-activity.puml)
**Sequence Diagram**: [`diagrams/sequences/auth/forgot-password-sequence.puml`](../diagrams/sequences/auth/forgot-password-sequence.puml)

---

#### Business Logic Notes

- Rate limited (3 requests per hour)
- If email doesn't exist, returns success message to prevent user enumeration
- Invalidates any previous unused reset tokens
- Token expires in 1 hour

---

### POST /v1/auth/reset-password

**Description**: Reset user password using a valid reset token.

**Authentication**: None (Public)  
**Roles**: Public

---

#### Input Structure

**Request Body**:
```typescript
{
  token: string;           // Reset token from email
  newPassword: string;     // New password (min 8 chars, strong)
}
```

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string;
  };
}
```

---

#### Sample Request

```bash
POST /v1/auth/reset-password
Content-Type: application/json

{
  "token": "abc123xyz789...",
  "newPassword": "NewSecurePass123!"
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Password reset successfully"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Password too weak |
| 400 | `RESET_PASSWORD_FAILED` | Reset failed | Invalid or expired token |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | password_reset_tokens | Validates token |
| WRITE | users | Updates password_hash |
| WRITE | password_reset_tokens | Sets used_at timestamp |
| WRITE | refresh_tokens | Revokes all user refresh tokens |

---

#### Diagrams

**Activity Diagram**: [`diagrams/activities/auth/forgot-password-activity.puml`](../diagrams/activities/auth/forgot-password-activity.puml)
**Sequence Diagram**: [`diagrams/sequences/auth/forgot-password-sequence.puml`](../diagrams/sequences/auth/forgot-password-sequence.puml)

**Note**: Reset password is part of the forgot password flow. See diagrams above for complete workflow.

---

#### Business Logic Notes

- Rate limited (3 requests per hour)
- Token is single-use
- Revokes all existing user sessions (refresh tokens) upon success for security

---

### POST /v1/auth/refresh

**Description**: Refresh access token using a valid refresh token.

**Authentication**: None (Public - requires refresh token in body)  
**Roles**: Public

---

#### Input Structure

**Request Body**:
```typescript
{
  refreshToken: string;    // Valid refresh token
}
```

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    tokens: {
      accessToken: string;
      refreshToken: string;
      accessTokenExpiresIn: string;
      refreshTokenExpiresIn: string;
    };
    message: string;
  };
}
```

---

#### Sample Request

```bash
POST /v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "accessTokenExpiresIn": "15m",
      "refreshTokenExpiresIn": "7d"
    },
    "message": "Tokens refreshed successfully"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Missing token |
| 401 | `REFRESH_FAILED` | Refresh failed | Invalid/Expired token |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | refresh_tokens | Validates existing token |
| WRITE | refresh_tokens | Revokes old token, inserts new token (rotation) |

---

#### Diagrams

**Diagrams**: Not required (token exchange)

---

#### Business Logic Notes

- Rate limited (5 requests per 15 mins)
- Replaces the old refresh token with a new one (Rotation)
- Returns new short-lived access token

---

### GET /v1/auth/profile

**Description**: Get the authenticated user's profile information.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User

---

#### Input Structure

**Request Body**: None

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    user: {
      id: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
      isVerified: boolean;
      aiCreditsBalance: number;
      createdAt: string;
    };
  };
}
```

---

#### Sample Request

```bash
GET /v1/auth/profile
Authorization: Bearer <token>
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "isVerified": true,
      "aiCreditsBalance": 150.50,
      "createdAt": "2025-12-31T12:00:00.000Z"
    }
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Authentication failed | Missing/invalid token |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Returns current user data |

---

#### Diagrams

**Diagrams**: Not required (simple read operation)

---

#### Business Logic Notes

- Returns current user information based on JWT token
- Includes AI Credits balance for display in UI
- Does not expose sensitive information (password hash, tokens)

---

### POST /v1/auth/change-password

**Description**: Change password for a logged-in user.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User

---

#### Input Structure

**Request Body**:
```typescript
{
  currentPassword: string; // Current password
  newPassword: string;     // New password
}
```

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string;
  };
}
```

---

#### Sample Request

```bash
POST /v1/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword123!"
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Password changed successfully. Please log in again."
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Weak password |
| 400 | `CHANGE_PASSWORD_FAILED` | Change failed | Wrong current password |
| 401 | `UNAUTHORIZED` | Authentication failed | Missing/invalid token |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Verifies current password |
| WRITE | users | Updates password_hash |
| WRITE | refresh_tokens | Revokes all user refresh tokens |

---

#### Diagrams

**Diagrams**: Not required (simple update)

---

#### Business Logic Notes

- Rate limited (5 requests per 15 mins)
- Revokes all existing sessions (refresh tokens) for security

---

### POST /v1/auth/logout

**Description**: Logout user by revoking the refresh token.

**Authentication**: None (Public - requires refresh token)  
**Roles**: Public

---

#### Input Structure

**Request Body**:
```typescript
{
  refreshToken: string;    // Token to revoke
}
```

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string;
  };
}
```

---

#### Sample Request

```bash
POST /v1/auth/logout
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Missing token |
| 200 | `OK` | Logout success | Even if token invalid (idempotent) |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | refresh_tokens | Sets revoked_at on the provided token |

---

#### Diagrams

**Diagrams**: Not required (simple revocation)

---

#### Business Logic Notes

- Rate limited (5 requests per 15 mins)
- Always returns 200 OK even if token is invalid (security/ux)
- Permanently revokes the refresh token

---

## User Projects Endpoints

### POST /v1/user-projects/create-project

**Description**: Create a new research project and initiate background analysis (Intent Decomposition & Query Generation).

**Authentication**: Required (JWT)  
**Roles**: Authenticated User

---

#### Input Structure

**Request Body**:
```typescript
{
  projectName: string;     // Project name (1-255 characters)
  userIdea: string;        // Research idea/abstract (unlimited length)
}
```

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (202 Accepted):
```typescript
{
  success: true;
  data: {
    project: {
       id: string;
       userId: string;
       projectName: string;
       userIdea: string;
       createdAt: string;
       updatedAt: string;
    };
    jobId: string;       // Background Job UUID
    status: string;      // e.g., "processing_started"
  };
  message: string;
}
```

---

#### Sample Request

```bash
POST /v1/user-projects/create-project
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "projectName": "AI-Powered Literature Review",
  "userIdea": "This research explores the use of large language models for automated literature review and research gap discovery in academic research."
}
```

---

#### Sample Response

**Success (202 Accepted)**:
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "proj_550e8400-e29b-41d4-a716-446655440000",
      "userId": "user_123e4567-e89b-12d3-a456-426614174000",
      "projectName": "AI-Powered Literature Review",
      "userIdea": "This research explores the use of large language models for automated literature review and research gap discovery in academic research.",
      "createdAt": "2025-12-31T12:00:00.000Z",
      "updatedAt": "2025-12-31T12:00:00.000Z"
    },
    "jobId": "job_999e8400-e29b-41d4-a716-446655449999",
    "status": "processing_started"
  },
  "message": "Project created and processing started in background"
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Project name too long |
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 500 | `INTERNAL_ERROR` | Server error | Database connection failed |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Credit balance check |
| READ | credits_multiplier_history | Gets current USD→Credits rate |
| WRITE | user_projects | Inserts new project (NOT_INITIATED status) |
| WRITE | background_jobs | Creates PENDING job (PROJECT_INIT_INTENT) |
| QUEUE | project-init-queue | Enqueues intent decomposition job |

---

#### Diagrams

**Activity Diagram**: `docs/diagrams/project-creation-activity.puml`
**Sequence Diagram**: `docs/diagrams/project-creation-sequence.puml`

---

#### Business Logic Notes

- **Asynchronous Workflow**: Project creation triggers `PROJECT_INIT_INTENT` background job.
- **Stage 1 & 2 Execution**: Job sequentially runs Intent Analysis and Search Query Generation.
- **Credit Check**: Credits are checked and deducted asynchronously during processing.
- **Notifications**: User receives email upon completion.

---

### GET /v1/user-projects/my-projects

**Description**: Get all projects for the authenticated user.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User

---

#### Input Structure

**Path Parameters**: None

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    projects: Array<{
      id: string;
      userId: string;
      projectName: string;
      userIdea: string;
      intentProcessedStatus: string;
      searchQueryProcessedStatus: string;
      createdAt: string;
      updatedAt: string;
    }>;
    count: number;
  };
}
```

---

#### Sample Request

```bash
GET /v1/user-projects/my-projects
Authorization: Bearer <token>
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "proj_550e8400-e29b-41d4-a716-446655440000",
        "userId": "user_123e4567-e89b-12d3-a456-426614174000",
        "projectName": "AI-Powered Literature Review",
        "userIdea": "This research explores...",
        "intentProcessedStatus": "EVALUATED",
        "searchQueryProcessedStatus": "EVALUATED",
        "createdAt": "2025-12-31T12:00:00.000Z",
        "updatedAt": "2025-12-31T12:05:00.000Z"
      }
    ],
    "count": 1
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_projects | Filters by user_id WHERE is_deleted = false |

---

#### Diagrams

**Diagrams**: Not required (simple read operation)

---

#### Business Logic Notes

- Returns all projects owned by the authenticated user
- Projects are ordered by `createdAt` descending (newest first)
- Includes processing status for both Intent and Query stages

---

### GET /v1/user-projects/stats

**Description**: Get all projects for the authenticated user with detailed statistics (credits used, items processed).

**Authentication**: Required (JWT)  
**Roles**: Authenticated User

---

#### Input Structure

**Query Parameters**: None  
**Path Parameters**: None

---

#### Output Structure

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "userId": "uuid",
    "projects": [
      {
        "projectId": "uuid",
        "projectName": "Name",
        "description": "Desc",
        "paperCount": 5,
        "creditsUsed": 150.5,
        "lastUpdated": "2025-01-01T...",
        "status": "COMPLETED",
        "paperStatus": {
          "total": 5,
          "processed": 5,
          "failed": 0,
          "processing": 0
        },
        "llmFinished": true
      }
    ],
    "total": 1
  }
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_projects | Project list with is_deleted = false |
| READ | candidate_papers | Paper counts per project |
| READ | llm_usage_logs | Credits/USD spent per project |

---

### GET /v1/user-projects/:projectId

**Description**: Get a specific project by ID.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own the project)

---

#### Input Structure

**Path Parameters**:
- `:id` (string, required) — Project UUID

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    id: string;
    userId: string;
    projectName: string;
    userIdea: string;
    createdAt: string;
    updatedAt: string;
  };
}
```

---

#### Sample Request

```bash
GET /v1/user-projects/proj_550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "proj_550e8400-e29b-41d4-a716-446655440000",
    "userId": "user_123e4567-e89b-12d3-a456-426614174000",
    "projectName": "AI-Powered Literature Review",
    "userIdea": "This research explores...",
    "createdAt": "2025-12-31T12:00:00.000Z",
    "updatedAt": "2025-12-31T12:00:00.000Z"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not project owner | User doesn't own this project |
| 404 | `NOT_FOUND` | Project not found | Invalid project ID |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_projects | Single project lookup |

---

#### Diagrams

**Diagrams**: Not required (simple CRUD operation)

---

#### Business Logic Notes

- User can only access their own projects
- Authorization check ensures project belongs to authenticated user

---

### GET /v1/user-projects/user/:userId

**Description**: Get all projects belonging to a specific user.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must match userId)

---

#### Input Structure

**Path Parameters**:
- `:userId` (string, required) — User UUID

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

**Query Parameters**:
- `startDate` (string, optional) - Filter start date (ISO 8601, e.g. `2024-01-01`)
- `endDate` (string, optional) - Filter end date (ISO 8601, e.g. `2024-01-31`)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    totalCost: number;     // Total USD cost consumed by user in period
    projectCosts: Array<{
      projectId: string;
      projectName: string;
      totalCost: number;   // Cost for this project in period
    }>;
    paperCosts: Array<{
      paperId: string;
      paperTitle: string;
      projectId: string;
      totalCost: number;   // Cost for this paper in period
    }>;
  };
}
```

---

#### Sample Request

```bash
GET /v1/user-projects/user/user_123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "proj_550e8400-e29b-41d4-a716-446655440000",
        "userId": "user_123e4567-e89b-12d3-a456-426614174000",
        "projectName": "AI Research",
        "userIdea": "Investigating AI agents...",
        "createdAt": "2025-12-31T12:00:00.000Z",
        "updatedAt": "2025-12-31T12:00:00.000Z"
      }
    ],
    "count": 1
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Access denied | Accessing other user's projects |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_projects | Filters by user_id (admin planned, currently public) |

---

#### Diagrams

**Diagrams**: Not required (simple CRUD operation)

---

#### Business Logic Notes

- Users can only list their own projects
- Requesting another user's projects returns 403 Forbidden

---

### PUT /v1/user-projects/:projectId

**Description**: Update an existing project details.

**Authentication**: Required (JWT)
**Roles**: Authenticated User (must own the project)

---

#### Input Structure

**Path Parameters**:
- `:projectId` (string, required) — Project UUID

**Request Body**:
```typescript
{
  projectName?: string;  // Optional: max 100 chars
  userIdea?: string;     // Optional: max text length
}
```

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    project: UserProject;
  };
}
```

---

#### Sample Request

```bash
PUT /v1/user-projects/proj_550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "projectName": "Updated AI Research"
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "proj_550e8400-e29b-41d4-a716-446655440000",
      "userId": "user_123e4567-e89b-12d3-a456-426614174000",
      "projectName": "Updated AI Research",
      "userIdea": "Investigating AI agents...",
      "createdAt": "2025-12-31T12:00:00.000Z",
      "updatedAt": "2025-12-31T13:00:00.000Z"
    }
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Project name too long |
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not project owner | User doesn't own this project |
| 404 | `NOT_FOUND` | Project not found | Invalid project ID |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | user_projects | Updates project_name, user_idea |

---

#### Diagrams

**Diagrams**: Not required (simple CRUD operation)

---

#### Business Logic Notes

- Only provided fields are updated
- `updatedAt` is automatically refreshed
- User must own the project

---

### DELETE /v1/user-projects/:id

**Description**: Delete a project and all associated papers.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own the project)

---

#### Input Structure

**Path Parameters**:
- `:id` (string, required) — Project UUID

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string;
  };
}
```

---

#### Sample Request

```bash
DELETE /v1/user-projects/proj_550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Project deleted successfully"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not project owner | User doesn't own this project |
| 404 | `NOT_FOUND` | Project not found | Invalid project ID |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | user_projects | Soft delete (is_deleted=true, deleted_at=NOW()) |
| WRITE | candidate_papers | Cascade soft delete all papers |
| WRITE | llm_usage_logs | Sets is_deleted=true on related logs |

---

#### Diagrams

**Diagrams**: Not required (simple CRUD operation)

---

#### Business Logic Notes

- Permanently deletes valid project
- **CASCADE DELETE**: All candidate papers associated with this project are also deleted
- Cannot be undone

---


---

### GET /v1/user-projects/:projectId/export

**Description**: Export project report as an Excel file. Contains two sheets: "Project Overview" and "Scored Papers".

**Authentication**: Required  
**Roles**: Project Owner

---

#### Input Structure

**Path Parameters**:
- `:projectId` (string, required) — Project ID

---

#### Output Structure

**Success Response** (200 OK):
- **Content-Type**: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- **Content-Disposition**: `attachment; filename="Project_Report_<ID>.xlsx"`
- **Body**: Binary Excel file.

**Excel Structure**:
1.  **Sheet 1: Project Overview**
    - Project Name, User Idea
    - Intent Analysis (Methodologies, Domains, etc.)
    - Generated Queries
2.  **Sheet 2: Scored Papers**
    - Title, Abstract, URL
    - Scores (C1, C2, Similarity)
    - C2 Details (Contribution, Relevance, Strengths, Weaknesses)
    - Analysis (Justification, Gaps, Novelty, Candidate Advantage)
    - (Markdown stripped to plain text)

---

#### Sample Request

```bash
GET /v1/user-projects/proj_123/export
Authorization: Bearer <token>
```

---

#### Business Logic Notes

- **Formatting**: Removes Markdown symbols (*, #, `) for readability.
- **Privacy**: Excludes internal IDs and credit usage data.
- **Sheets**: logical separation of Project vs. Papers.

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_projects | Project data |
| READ | candidate_papers | All papers for project |

---

## Candidate Papers Endpoints

### POST /v1/user-projects/:projectId/papers

**Description**: Add a new candidate paper to a research project for analysis.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own the project)

---

#### Input Structure

**Path Parameters**:
- `:projectId` (string, required) — Project UUID

**Request Body**:
```typescript
{
  paperTitle: string;          // Paper title (1-500 characters)
  paperAbstract: string;       // Paper abstract (1-10000 characters)
  paperDownloadLink?: string;  // Optional download link (URL)
}
```

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (202 Accepted):
```typescript
{
  success: true;
  data: {
    paper: CandidatePaper; // The created paper object
    message: string;       // "Paper added and scoring started in background"
  };
}
```

---

#### Sample Request

```bash
POST /v1/user-projects/proj_550e8400-e29b-41d4-a716-446655440000/papers
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "paperTitle": "Attention Is All You Need",
  "paperAbstract": "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks that include an encoder and a decoder. The best performing models also connect the encoder and decoder through an attention mechanism. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.",
  "paperDownloadLink": "https://arxiv.org/pdf/1706.03762"
}
```

---

#### Sample Response

**Success (202 Accepted)**:
```json
{
  "success": true,
  "data": {
    "paper": {
      "id": "paper_123e4567-e89b-12d3-a456-426614174000",
      "projectId": "proj_550e8400-e29b-41d4-a716-446655440000",
      "paperTitle": "Attention Is All You Need",
      "paperAbstract": "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks...",
      "paperDownloadLink": "https://arxiv.org/pdf/1706.03762",
      "isProcessedByLlm": false,
      "semanticSimilarity": null,
      "similarityModelName": null,
      "problemOverlap": null,
      "domainOverlap": null,
      "constraintOverlap": null,
      "c1Score": null,
      "c1Justification": null,
      "c1Strengths": null,
      "c1Weaknesses": null,
      "c2Score": null,
      "c2Justification": null,
      "c2ContributionType": null,
      "c2RelevanceAreas": null,
      "researchGaps": null,
      "userNovelty": null,
      "modelUsed": null,
      "inputTokensUsed": null,
      "outputTokensUsed": null,
      "processedAt": null,
      "createdAt": "2025-12-31T15:00:00.000Z",
      "updatedAt": "2025-12-31T15:00:00.000Z"
    },
    "message": "Paper added and scoring started in background"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input data | Title too long |
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not project owner | User doesn't own this project |
| 404 | `NOT_FOUND` | Project not found | Invalid project ID |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

**Sample Error Response**:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Paper title must be between 1 and 500 characters",
    "details": {
      "field": "paperTitle",
      "constraint": "maxLength",
      "value": 500
    }
  }
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_projects | Validates project exists and belongs to user |
| WRITE | candidate_papers | Inserts paper with NOT_INITIATED status |

---

#### Diagrams

**Activity/Sequence Diagram**: Required (Async Paper Scoring)

---

#### Business Logic Notes

- Paper is created with basic info only.
- **Background Scoring**: Creation automatically triggers `PAPER_SCORING` background job.
- **Scoring Logic**: Worker uses Project's User Abstract vs Candidate Paper Abstract.
- **Credit Check**: Credits are checked and deducted asynchronously.
- **Notifications**: Email sent when ALL papers in project are processed.
- `isProcessedByLlm` remains false until background job completes.

---


---

### POST /v1/user-projects/:projectId/papers/bulk-upload

**Description**: Bulk upload candidate papers via CSV file. Triggers background scoring for each valid paper.

**Authentication**: Required  
**Roles**: User

---

### Input Structure

**Body** (multipart/form-data):
- `file`: CSV file (required)

**CSV Format**:
- Headers: `title`, `abstract`, `url` (optional)
- Rows: One paper per row

**Example CSV**:
```csv
title,abstract,url
"Paper 1 Title","Abstract content 1","http://link1.com"
"Paper 2 Title","Abstract content 2",
```

**Path Parameters**:
- `:projectId` (string, required) — User Project ID

---

### Output Structure

**Success Response** (202 Accepted):
```typescript
{
  success: true;
  data: {
    processedCount: number;  // Number of papers successfully queued
    failedCount: number;     // Number of rows that failed validation
    message: string;         // e.g., "Queued 10 papers for scoring"
    errors?: Array<{ row: number; reason: string }>; // Optional details on failures
  };
}
```

---

### Sample Request

```bash
POST /v1/user-projects/proj_123/papers/bulk-upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

form-data:
  file: [papers.csv]
```

---

### Business Logic Notes

- **CSV Parsing**: Parses the file and validates each row.
- **Batch Processing**: Valid papers are created in `candidate_papers` table.
- **Async Scoring**: Each created paper triggers a `PAPER_SCORING` background job.
- **Error Handling**: Skips invalid rows and reports them in the response (partial success).
- **Credit Check**: Credits are checked per paper in the worker.

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_projects | Validates project exists |
| WRITE | candidate_papers | Batch insert papers from CSV (up to 100) |

---


---

### GET /v1/user-projects/papers/bulk-upload-template

**Description**: Download a blank CSV template for bulk paper uploading.

**Authentication**: Required  
**Roles**: User

---

### Output Structure

**Success Response** (200 OK):
- **Content-Type**: `text/csv`
- **Content-Disposition**: `attachment; filename="papers_template.csv"`
- **Body**:
  ```csv
  title,abstract,url
  ```

---

### Sample Request

```bash
GET /v1/user-projects/papers/bulk-upload-template
Authorization: Bearer <token>
```

---

### Sample Response

The response body will be a CSV file with headers only:
```csv
title,abstract,url
```

#### DB Tables Affected

No DB access — returns static CSV template.

---

### GET /v1/user-projects/:projectId/papers

**Description**: Get all candidate papers for a specific project.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own the project)

---

#### Input Structure

**Path Parameters**:
- `:projectId` (string, required) — Project UUID

**Query Parameters**: None

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    papers: Array<CandidatePaper>;  // Array of paper objects
    count: number;                   // Total number of papers
  };
}
```

---

#### Sample Request

```bash
GET /v1/user-projects/proj_550e8400-e29b-41d4-a716-446655440000/papers
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "papers": [
      {
        "id": "paper_123e4567-e89b-12d3-a456-426614174000",
        "projectId": "proj_550e8400-e29b-41d4-a716-446655440000",
        "paperTitle": "Attention Is All You Need",
        "paperAbstract": "The dominant sequence transduction models...",
        "paperDownloadLink": "https://arxiv.org/pdf/1706.03762",
        "isProcessedByLlm": false,
        "semanticSimilarity": null,
        "createdAt": "2025-12-31T15:00:00.000Z",
        "updatedAt": "2025-12-31T15:00:00.000Z"
      },
      {
        "id": "paper_987f6543-e21c-34b5-d678-537825285111",
        "projectId": "proj_550e8400-e29b-41d4-a716-446655440000",
        "paperTitle": "BERT: Pre-training of Deep Bidirectional Transformers",
        "paperAbstract": "We introduce a new language representation model...",
        "paperDownloadLink": "https://arxiv.org/pdf/1810.04805",
                "searchQueries": [
                    "\"TinyLLM\" AND \"energy efficient\" AND \"IoT\"",
                    "\"edge AI\" AND \"resource constrained\""
                ],
                "paperCount": 12,
                "createdAt": "2024-03-20T10:00:00Z",
                "updatedAt": "2024-03-20T10:05:00Z"
      }
    ],
    "count": 2
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not project owner | User doesn't own this project |
| 404 | `NOT_FOUND` | Project not found | Invalid project ID |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | candidate_papers | Filters by project_id WHERE is_deleted = false |

---

#### Diagrams

**Diagrams**: Not required (simple CRUD operation)

---

#### Business Logic Notes

- Returns all papers for the project, ordered by creation date (newest first)
- Includes both processed and unprocessed papers
- User must own the project to view papers
- Empty array returned if project has no papers

---

### GET /v1/papers/:paperId

**Description**: Get a specific candidate paper by its ID (Simplified direct access).

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own the project containing the paper)

---

#### Input Structure

**Path Parameters**:
- `:paperId` (string, required) — Paper UUID

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    paper: CandidatePaper;  // Full paper object with all fields
  };
}
```

---

#### Sample Request

```bash
GET /v1/papers/paper_123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "paper": {
      "id": "paper_123e4567-e89b-12d3-a456-426614174000",
      "projectId": "proj_550e8400-e29b-41d4-a716-446655440000",
      "paperTitle": "Attention Is All You Need",
      "paperAbstract": "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks...",
      "paperDownloadLink": "https://arxiv.org/pdf/1706.03762",
      "isProcessedByLlm": true,
      "semanticSimilarity": 0.8547,
      "similarityModelName": "text-embedding-ada-002",
      "problemOverlap": "high",
      "domainOverlap": "high",
      "constraintOverlap": "medium",
      "c1Score": 75.50,
      "c1Justification": "This paper presents a competing approach to sequence modeling...",
      "c1Strengths": "Novel architecture, strong empirical results, widely adopted",
      "c1Weaknesses": "Limited to sequence tasks, high computational cost",
      "c2Score": 85.25,
      "c2Justification": "Provides foundational techniques applicable to our research...",
      "c2ContributionType": "Methodological foundation",
      "c2RelevanceAreas": "Attention mechanisms, transformer architecture",
      "researchGaps": "Does not address multi-modal inputs, limited interpretability",
      "userNovelty": "Our work extends this to multi-modal scenarios with interpretability",
      "modelUsed": "gpt-4o-mini",
      "inputTokensUsed": 1250,
      "outputTokensUsed": 850,
      "processedAt": "2025-12-31T15:30:00.000Z",
      "createdAt": "2025-12-31T15:00:00.000Z",
      "updatedAt": "2025-12-31T15:30:00.000Z"
    }
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not project owner | User doesn't own this project |
| 404 | `NOT_FOUND` | Paper or project not found | Invalid paper ID |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | candidate_papers | Single paper lookup by paper ID only |

---

#### Diagrams

**Diagrams**: Not required (simple CRUD operation)

---

#### Business Logic Notes

- This is a convenience alias for `GET /v1/user-projects/:projectId/papers/:paperId`
- It does not require `projectId` in the URL
- It automatically verifies that the logged-in user owns the project associated with this paper

---

### PATCH /v1/papers/:paperId

**Description**: Update a candidate paper by its ID (Simplified direct access).

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own the project containing the paper)

---

#### Input Structure

**Path Parameters**:
- `:paperId` (string, required) — Paper UUID

**Request Body**:
```typescript
{
  // Basic fields
  paperTitle?: string;          // Optional: 1-500 characters
  paperAbstract?: string;       // Optional: 1-10000 characters
  paperDownloadLink?: string;   // Optional: valid URL or empty string

  // LLM analysis fields (can be updated manually or via LLM processing)
  isProcessedByLlm?: boolean;
  semanticSimilarity?: number;
  similarityModelName?: string;
  
  problemOverlap?: string;
  domainOverlap?: string;
  constraintOverlap?: string;
  
  c1Score?: number;
  c1Justification?: string;
  c1Strengths?: string | string[];    // Accepts string or array
  c1Weaknesses?: string | string[];
  
  c2Score?: number;
  c2Justification?: string;
  c2ContributionType?: string;
  c2RelevanceAreas?: string | string[];
  
  researchGaps?: string | string[];
  userNovelty?: string;
  
  modelUsed?: string;
  inputTokensUsed?: number;
  outputTokensUsed?: number;
}
```

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    paper: CandidatePaper;  // Updated paper object
  };
}
```

---

#### Sample Request

```bash
PATCH /v1/papers/paper_123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "paperTitle": "Updated Title",
  "c1Score": 8.5,
  "researchGaps": [
    "Gap 1: Missing multi-modal support",
    "Gap 2: Limited interpretability"
  ]
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "paper": {
      "id": "paper_123e4567-e89b-12d3-a456-426614174000",
      "projectId": "proj_550e8400-e29b-41d4-a716-446655440000",
      "paperTitle": "Updated Title",
      "paperAbstract": "The dominant sequence transduction models...",
      "paperDownloadLink": "https://arxiv.org/pdf/1706.03762",
      "isProcessedByLlm": true,
      "c1Score": 8.5,
      "researchGaps": "[\"Gap 1: Missing multi-modal support\",\"Gap 2: Limited interpretability\"]",
      "createdAt": "2025-12-31T15:00:00.000Z",
      "updatedAt": "2025-12-31T16:00:00.000Z"
    }
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input data | Title too long |
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not paper owner | User doesn't own the parent project |
| 404 | `NOT_FOUND` | Paper not found | Invalid paper ID |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | candidate_papers | Updates paper fields |

---

#### Diagrams

**Diagrams**: Not required (simple CRUD operation)

---

#### Business Logic Notes

- This is a convenience alias for `PATCH /v1/user-projects/:projectId/papers/:paperId`
- It does not require `projectId` in the URL
- It automatically verifies that the logged-in user owns the project associated with this paper
- Array fields (like `researchGaps`, `c1Strengths`) are automatically converted to JSON strings for storage
- Only provided fields are updated; omitted fields remain unchanged
- `updatedAt` timestamp is automatically refreshed

---

### PATCH /v1/user-projects/:projectId/papers/:paperId

**Description**: Update basic information for a candidate paper (title, abstract, download link).

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own the project)

---

#### Input Structure

**Path Parameters**:
- `:projectId` (string, required) — Project UUID
- `:paperId` (string, required) — Paper UUID

**Request Body** (all fields optional):
```typescript
{
  paperTitle?: string;          // Updated paper title (1-500 characters)
  paperAbstract?: string;       // Updated paper abstract (1-10000 characters)
  paperDownloadLink?: string;   // Updated download link (URL or empty string to remove)
}
```

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    paper: CandidatePaper;  // Updated paper object with all fields
  };
}
```

---

# 4. Background Jobs

---

## Background Jobs Endpoints

### GET /v1/jobs

**Description**: Get background jobs for the authenticated user, with optional filtering.

**Authentication**: Required  
**Roles**: User

---

### Input Structure

**Query Parameters**:
- `status` (string, optional) — Comma-separated list of statuses (e.g., `PENDING,FAILED`)
- `limit` (number, optional) — Number of records to return (default: 20)
- `offset` (number, optional) — Pagination offset (default: 0)

---

### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    jobs: Array<{
      id: string;
      userId: string;
      projectId: string | null;
      paperId: string | null;
      jobType: string;
      status: string;
      bullJobId: string | null;
      failureReason: string | null;
      attempts: number;
      createdAt: string;
      updatedAt: string;
    }>;
    pagination: {
      total: number;
      limit: number;
      offset: number;
      hasMore: boolean;
    };
  };
}
```

---

### Sample Request

```bash
GET /v1/jobs?status=PENDING,FAILED&limit=10
Authorization: Bearer <token>
```

---

### Business Logic Notes

- Filters by `userId` (authenticated user) automatically.
- `failureReason` provides details if the job failed.
- Returns jobs ordered by `createdAt` descending (newest first).

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | background_jobs | Filters by user_id, optional status filter |

---

### POST /v1/jobs/:jobId/resume

**Description**: Resume a failed background job (e.g., after credit recharge).

**Authentication**: Required  
**Roles**: User (owner of job)

---

### Input Structure

**Path Parameters**:
- `:jobId` (string, required) — Background Job ID

---

### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string; // "Job resumed successfully"
  };
}
```

---

### Sample Request

```bash
POST /v1/jobs/job_12345/resume
Authorization: Bearer <token>
```

### Business Logic Notes

- **Validation**: Checks if job exists and belongs to user.
- **Orphan Check**: Verifies that the parent project (if applicable) still exists. Returns 404 if project was deleted.
- **Credit Check**: Verifies user has positive AI Credit balance. Returns 402 if insufficient.
- **Fail Check**: Only jobs with status `FAILED` or `FAILED_NO_CREDITS` can be resumed.
- **Queue Logic**: Re-adds the job to the appropriate BullMQ queue.
- **Resilience / Recovery**:
  - If the original job data expired from Redis (or Redis was down), the system **reconstructs** the payload using database records (`projectId`, `paperId`).
  - This ensures jobs are never lost even if the queue is flushed.
- **Status Update**: Updates DB status to `PENDING`.

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | background_jobs | Validates job status is FAILED_* |
| READ | user_projects or candidate_papers | Verifies parent resource exists |
| READ | users | Credit balance check |
| WRITE | background_jobs | Creates new PENDING job |
| WRITE | user_projects or candidate_papers | Sets processingStatus = RE_INITIATED |
| QUEUE | project-init-queue or paper-scoring-queue | Enqueues appropriate job |

---

### POST /v1/jobs/resume-all

**Description**: Resume ALL failed background jobs for the authenticated user (Batch Operation).

**Authentication**: Required  
**Roles**: User

---

### Input Structure

**Request Body**: None

---

### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string;      // "Successfully resumed X jobs"
    count: number;        // Number of jobs resumed
    totalFailedFound: number;
  };
}
```

---

### Sample Request

```bash
POST /v1/jobs/resume-all
Authorization: Bearer <token>
```

### Business Logic Notes

- **Batch Resume**: Finds all jobs for the user with status `FAILED` or `FAILED_NO_CREDITS`.
- **Pre-Validation**: Checks user global credit balance once before processing.
- **Iteration**: Iterates through each job and applies Orphan Check and Resilience logic.
- **Orphan Handling**: If a job's project has been deleted:
  - The job CANNOT be resumed.
  - The job status is updated to `FAILED` with reason "Project deleted (Orphaned)".
  - These jobs are skipped in the success count.
- **Error Handling**: Partial failures are logged, but the overall request returns success with the count of successfully resumed jobs.

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | background_jobs | Finds all FAILED jobs for user |
| READ | users | Credit balance check |
| WRITE | background_jobs | Creates new PENDING jobs for each failed job |
| WRITE | user_projects and/or candidate_papers | Sets processingStatus = RE_INITIATED |
| QUEUE | project-init-queue and/or paper-scoring-queue | Enqueues jobs |

---

# 5. LLM Services (Stages)

---

### POST /v1/stages/queries

**Description**: Stage 2 - Generate optimized search queries based on Stage 1 analysis.

**Authentication**: Required (JWT)
**Roles**: Authenticated User

---

#### Input Structure

**Request Body**:
```typescript
{
  abstract: string;
  problem: string;
  methodologies: string[];
  applicationDomains: string[];
  constraints: string[];
  contributionTypes: string[];
  keywords_seed: string[];
  projectId?: string; // Optional: logs usage to project
  paperId?: string;   // Optional: logs usage to paper
}
```

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    stage: "queries",
    version: "1.0",
    generatedAt: string; // ISO 8601 timestamp
    output: {
      abstract: string;
      booleanQuery: string;        // Master Boolean query
      expandedKeywords: string[];  // 10-15 expanded terms
      searchQueries: string[];     // Exactly 10 distinct optimized search query combinations
    };
    usage: {
      modelName: string;
      inputTokens: number;
      outputTokens: number;
      totalTokens: number;
      totalCostUsd: number;
    };
  };
}
```

---

#### Sample Request

```bash
POST /v1/stages/queries
Authorization: Bearer <token>
Content-Type: application/json

{
  "abstract": "This research...",
  "problem": "Manual literature review...",
  "methodologies": ["Deep Learning", "LLMs"],
  "applicationDomains": ["Academic Research"],
  "constraints": ["Low cost", "High accuracy"],
  "contributionTypes": ["System", "Methodology"],
  "keywords_seed": ["literature review", "NLP"]
}
```

---

#### Sample Response

```json
{
  "success": true,
  "data": {
    "stage": "queries",
    "output": {
      "booleanQuery": "(\"literature review\" OR \"systematic review\") AND (\"LLM\" OR \"transformers\")",
      "expandedKeywords": ["bibliometrics", "citation analysis", "GPT-3"],
      "searchQueries": [
        "LLM based automated literature review system",
        "Deep learning for academic paper screening",
        "NLP techniques for systematic review automation",
        "Cost-effective large language models for text analysis",
        "High accuracy automated citation screening tools",
        "Transformer models in academic search information retrieval",
        "Generative AI for summarization of scientific literature",
        "Automation of systematic reviews using GPT models",
        "Semantic search algorithms for academic databases",
        "Optimization of literature review workflows with AI"
      ]
    }
  }
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_projects | Gets intent results for Stage 2 |
| READ | llm_model_pricing | Gets current pricing (is_latest=true) |
| READ | users | Credit balance check |
| WRITE | user_projects | Updates Stage 2 output fields + searchQueryProcessedStatus |
| WRITE | llm_usage_logs | Records token usage and USD cost |
| WRITE | users | Deducts ai_credits_balance |
| EXTERNAL | OpenAI API | GPT-4o call for query generation |

---


---

### POST /v1/stages/score

**Description**: Perform comprehensive scoring of a candidate paper against the user's research (Stage 5+6+7 merged).

**Authentication**: Required (JWT)
**Roles**: Authenticated User

---

#### Input Structure

**Request Body**:
```typescript
{
  userAbstract: string;       // User's research abstract
  candidateAbstract: string;  // Candidate paper abstract to evaluate
  projectId?: string;         // Optional: for tracking LLM usage per project
  paperId?: string;           // Optional: for tracking LLM usage per paper
}
```

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    stage: "score",
    version: "1.0",
    generatedAt: string; // ISO 8601 timestamp
    output: {
        // Similarity Metrics
        semantic_similarity: number;  // 0.0 to 1.0
        problem_overlap: string;      // 'none', 'low', 'medium', 'high'
        method_overlap: string;       // 'none', 'low', 'medium', 'high'
        domain_overlap: string;       // 'none', 'low', 'medium', 'high'
        constraint_overlap: string;   // 'none', 'low', 'medium', 'high'

        // Category 1: Direct Competitor
        c1_score: number;             // 0-10
        c1_justification: string;
        c1_strengths: string[];
        c1_weaknesses: string[];

        // Category 2: Supporting Work
        c2_score: number;             // 0-10
        c2_justification: string;
        c2_contribution_type: string;
        c2_relevance_areas: string[];
        c2_strengths: string[];
        c2_weaknesses: string[];

        // Gap Analysis
        research_gaps: string[];
        user_novelty: string;
        candidate_advantage: string;  // distinct advantages of candidate paper
    };
    usage: {
      modelName: string;
      inputTokens: number;
      outputTokens: number;
      totalTokens: number;
      totalCostUsd: number;
    };
  };
}
```

---

#### Sample Request

```bash
POST /v1/stages/score
Authorization: Bearer <token>
Content-Type: application/json

{
  "userAbstract": "We propose a new transformer-based architecture for...",
  "candidateAbstract": "This paper introduces a recurrent neural network method...",
  "projectId": "proj_123",
  "paperId": "paper_456"
}
```

---

#### Sample Response

```json
{
  "success": true,
  "data": {
    "stage": "score",
    "output": {
      "semantic_similarity": 0.85,
      "problem_overlap": "high",
      "method_overlap": "low",
      "domain_overlap": "high",
      "constraint_overlap": "medium",
      "c1_score": 6.5,
      "c1_justification": "Addresses same problem but uses different method",
      "c1_strengths": ["Robust evaluation"],
      "c1_weaknesses": ["High computational cost"],
      "c2_score": 8.0,
      "c2_justification": "Provides essential theoretical foundation",
      "c2_contribution_type": "theoretical_foundation",
      "c2_relevance_areas": ["Attention mechanisms"],
      "c2_strengths": ["Clear definitions", "Strong axioms"],
      "c2_weaknesses": ["Limited experimental validation"],
      "research_gaps": ["Does not address latency constraints"],
      "user_novelty": "Our approach optimizes for low-latency edge deployment",
      "candidate_advantage": "Higher accuracy on unbounded resources"
    }
  }
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | candidate_papers | Gets paper data |
| READ | user_projects | Gets project context |
| READ | llm_model_pricing | Gets current pricing (is_latest=true) |
| READ | users | Credit balance check |
| WRITE | candidate_papers | Updates all scoring fields + processingStatus |
| WRITE | llm_usage_logs | Records token usage and USD cost |
| WRITE | users | Deducts ai_credits_balance |
| EXTERNAL | OpenAI API | GPT-4o-mini call for paper scoring |

---

#### Diagrams

**Diagrams**: Not required (simple CRUD operation)

---

#### Business Logic Notes

- Only basic paper information can be updated (title, abstract, link)
- **LLM analysis fields CANNOT be updated manually** - they are set via `/process` endpoint
- All fields in request body are optional - only provided fields are updated
- To remove download link, send empty string: `"paperDownloadLink": ""`
- User must own the project to update papers
- Paper must belong to the specified project
- `updatedAt` timestamp is automatically updated

---

### DELETE /v1/papers/:paperId

**Description**: Delete a candidate paper from a project.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own the project)

---

#### Input Structure

**Path Parameters**:
- `:projectId` (string, required) — Project UUID
- `:paperId` (string, required) — Paper UUID

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    message: string;  // "Paper deleted successfully"
  };
}
```

---

#### Sample Request

```bash
DELETE /v1/user-projects/proj_550e8400-e29b-41d4-a716-446655440000/papers/paper_123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Paper deleted successfully"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not project owner | User doesn't own this project |
| 404 | `NOT_FOUND` | Paper or project not found | Invalid paper ID |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | candidate_papers | Soft delete (is_deleted=true, deleted_at=NOW()) |
| WRITE | llm_usage_logs | Sets is_deleted=true on related logs |

---

### POST /v1/papers/:paperId/reprocess

**Description**: Reset a candidate paper's processing status and re-queue it for LLM scoring. Use this when the paper has previously been scored (EVALUATED) and you want fresh analysis, or to retry after a failure.

**Authentication**: Bearer JWT
**Roles**: Authenticated user (must own the paper's project)

---

#### Input Structure

**Path Parameters**:
- `:paperId` (string, required) — Paper UUID

**Request Body**: None

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (202 Accepted):
```json
{
  "success": true,
  "data": {
    "paper": { "id": "uuid", "processingStatus": "RE_INITIATED" },
    "jobId": "uuid",
    "message": "Paper reprocessing has been queued"
  }
}
```

---

#### Sample Request

```bash
POST /v1/papers/paper_123e4567-e89b-12d3-a456-426614174000/reprocess
Authorization: Bearer <token>
```

---

#### Sample Response

**Success (202 Accepted)**:
```json
{
  "success": true,
  "data": {
    "paper": {
      "id": "paper_123e4567-e89b-12d3-a456-426614174000",
      "processingStatus": "RE_INITIATED"
    },
    "jobId": "job_abc123",
    "message": "Paper reprocessing has been queued"
  }
}
```

---

#### Error Cases

| Status | Error Code | Description |
|--------|------------|-------------|
| 404 | `PAPER_NOT_FOUND` | Paper does not exist or does not belong to user |
| 409 | `PAPER_ALREADY_PROCESSING` | Paper is currently UNDER_PROCESSING or RE_INITIATED |
| 402 | `INSUFFICIENT_CREDITS` | User has insufficient credits |
| 500 | `INTERNAL_ERROR` | Server error |

#### DB Tables Affected

| Operation | Tables | Notes |
|-----------|--------|-------|
| READ | candidate_papers, users | Ownership validation + credits check |
| WRITE | candidate_papers | processing_status = RE_INITIATED |
| WRITE | background_jobs | New PAPER_SCORING job, status = PENDING |
| QUEUE | paper-scoring-queue | PAPER_SCORING job type |

---

#### Business Logic Notes

- Paper must belong to the authenticated user's project
- Cannot reprocess a paper that is currently being processed (UNDER_PROCESSING or RE_INITIATED)
- Credits are checked before queuing; insufficient credits returns 402
- The previous scoring results remain on the paper until the new job completes

---


## LLM Pipeline Endpoints

### POST /v1/stages/intent

**Description**: Stage 1 - Decompose research abstract into structured intent components.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User

---

#### Input Structure

**Request Body**:
```typescript
{
  abstract: string;        // Research abstract (max 5000 characters)
}
```

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    output: {
      abstract: string;
      problemStatement: string;
      proposedSolution: string;
      methodology: string;
      expectedContributions: string;
    };
  };
}
```

---

#### Sample Request

```bash
POST /v1/stages/intent
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "abstract": "This research proposes a novel approach to automated literature review using large language models. We aim to reduce the time researchers spend on manual paper screening by 80%."
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "output": {
      "abstract": "This research proposes a novel approach to automated literature review using large language models...",
      "problemStatement": "Researchers spend excessive time on manual paper screening and literature review",
      "proposedSolution": "Automated literature review system using large language models",
      "methodology": "LLM-based paper analysis and categorization",
      "expectedContributions": "80% reduction in literature review time"
    }
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 400 | `VALIDATION_ERROR` | Invalid input | Abstract too long |
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 500 | `OPENAI_ERROR` | OpenAI API error | API rate limit exceeded |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_projects | Gets project data |
| READ | llm_model_pricing | Gets current pricing (is_latest=true) |
| READ | users | Credit balance check |
| WRITE | user_projects | Updates Stage 1 output fields + intentProcessedStatus |
| WRITE | llm_usage_logs | Records token usage and USD cost |
| WRITE | users | Deducts ai_credits_balance (atomically with log) |
| EXTERNAL | OpenAI API | GPT-4o call for intent decomposition |

---

#### Diagrams

**Activity Diagram**: `documentation/diagrams/intent-decomposition-activity.puml`
**Sequence Diagram**: `documentation/diagrams/intent-decomposition-sequence.puml`

These diagrams show:
- Complete workflow from user input to structured output
- OpenAI API integration
- Error handling paths (validation, rate limiting, API errors)
- Authentication flow

---

#### Business Logic Notes

- Uses OpenAI GPT-4o-mini model
- Structured prompt engineering for consistent output
- Response is cached for performance (TODO)
- Costs approximately $0.0001 per request


---

## LLM Usage Tracking Endpoints

### GET /v1/llm-usage/my-usage

**Description**: Get current user's LLM usage statistics and costs **in USD** for billing purposes.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User

---

#### Input Structure

**Query Parameters**:
- `startDate` (string, optional) — ISO 8601 date string (e.g., "2025-01-01")
- `endDate` (string, optional) — ISO 8601 date string (e.g., "2025-01-31")

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    totalCostUsd: number;     // Total USD cost
    projectCosts: Array<{
      projectId: string;
      projectName: string;
      totalCostUsd: number;
    }>;
    paperCosts: Array<{
      paperId: string;
      paperTitle: string;
      projectId: string;
      totalCostUsd: number;
    }>;
  };
}
```

---

#### Sample Request

```bash
GET /v1/llm-usage/my-usage?startDate=2025-01-01&endDate=2025-01-31
Authorization: Bearer <token>
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "totalCostUsd": 0.45,
    "projectCosts": [
      {
        "projectId": "proj_123",
        "projectName": "My Research",
        "totalCostUsd": 0.30
      }
    ],
    "paperCosts": [
      {
        "paperId": "paper_xyz",
        "paperTitle": "Attention is All You Need",
        "projectId": "proj_123",
        "totalCostUsd": 0.15
      }
    ]
  }
}
```


---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_usage_logs | Filters by user_id + date range |

---

#### Diagrams

**Diagrams**: Not required (simple query operation)

---

#### Business Logic Notes

- **Date Filtering**:
  - If `startDate` is missing: No lower bound (includes usage from the beginning).
  - If `endDate` is missing: No upper bound (includes usage until now).
  - If both are missing: Returns lifetime total usage.
- Aggregates all historic usage for the user
- `totalCost` includes usage that may not be linked to any project (global usage)
- Returns all projects and papers, even if cost is 0
- Deleted projects/papers are excluded from the specific breakdown lists but included in `totalCost` if usage logs persist
- Useful for user billing dashboards

---

### GET /v1/llm-usage/project/:projectId

**Description**: Get LLM usage statistics for a specific project **in USD**.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own the project)

---

#### Input Structure

**Path Parameters**:
- `:projectId` (string, required) — Project UUID

**Query Parameters**:
- `startDate` (string, optional) — ISO 8601 date string
- `endDate` (string, optional) — ISO 8601 date string

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    logs: Array<LlmUsageLog>;
    summary: {
      totalCalls: number;
      totalTokens: number;
      totalCostUsd: number;     // Total USD cost
    };
  };
}
```

---

#### Sample Request

```bash
GET /v1/llm-usage/project/proj_550e8400-e29b-41d4-a716-446655440000?startDate=2025-01-01
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalCalls": 75,
      "totalTokens": 22500,
      "totalCostUsd": 0.62
    },
    "logs": [...]
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not project owner | User doesn't own this project |
| 404 | `NOT_FOUND` | Project not found | Invalid project ID |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_usage_logs | Filters by project_id + date range |

---

#### Diagrams

**Diagrams**: Not required (simple query operation)

---

#### Business Logic Notes

- Returns LLM usage for a specific project only
- Useful for tracking costs per research project
- Can help identify which projects are most expensive
- **USD only** - for Credits, use `/v1/llm-usage/project-credits/:projectId`

---

## LLM Usage Management (Admin Only)

### GET /v1/llm-usage/admin/dashboard

**Description**: Returns all data needed for the admin dashboard in a single call — active user count, 3-month cost/calls trend, top 5 users by cost this month, and LLM stage cost breakdown this month.

**Authentication**: Required (JWT)
**Roles**: Admin

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    totalActiveUsers: number;
    currentMonth: {
      label: string;       // e.g. "Mar 2026"
      month: number;
      year: number;
      totalCostUsd: number;
      totalCalls: number;
    };
    monthlyTrend: Array<{  // last 3 months including current, oldest first
      label: string;
      month: number;
      year: number;
      totalCostUsd: number;
      totalCalls: number;
    }>;
    top5Users: Array<{
      userId: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
      totalCostUsd: number;
    }>;
    stageBreakdown: Array<{
      stage: string;        // "score" | "intent" | "queries"
      totalCostUsd: number;
    }>;
  };
}
```

#### Business Logic Notes

- All month-specific data is scoped to the **current calendar month**
- `monthlyTrend` always returns exactly 3 entries; missing months are filled with zeros
- `top5Users` is capped at 5, ordered by `totalCostUsd` descending
- `stageBreakdown` only includes stages with at least one log entry this month

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_usage_logs | Aggregations: active users, 3-month trend, stage breakdown |
| READ | users | Top 5 users by usage |

---

### GET /v1/llm-usage/admin/all-users

**Description**: Get billing summary for all users **in USD** (admin only).

**Authentication**: Required (JWT)  
**Roles**: Admin

---

#### Input Structure

**Query Parameters**:
- `startDate` (string, optional) — ISO 8601 date string
- `endDate` (string, optional) — ISO 8601 date string

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    users: Array<{
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
      };
      totalCalls: number;
      totalTokens: number;
      totalCostUsd: number;     // Total USD cost for this user
    }>;
    totalUsers: number;
    grandTotalCostUsd: number;     // Sum of all users' USD costs
  };
}
```

---

#### Sample Request

```bash
GET /v1/llm-usage/admin/all-users?startDate=2025-01-01&endDate=2025-01-31
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "user": {
          "id": "user_123",
          "email": "john@example.com",
          "firstName": "John",
          "lastName": "Doe"
        },
        "totalCalls": 200,
        "totalTokens": 60000,
        "totalCostUsd": 1.80
      },
      {
        "user": {
          "id": "user_456",
          "email": "jane@example.com",
          "firstName": "Jane",
          "lastName": "Smith"
        },
        "totalCalls": 125,
        "totalTokens": 37500,
        "totalCostUsd": 1.25
      }
    ],
    "totalUsers": 2,
    "grandTotalCostUsd": 3.05
  }
}
```

---

#### Error Cases

| Status | Error Code | Description | Example |
|--------|------------|-------------|---------|
| 401 | `UNAUTHORIZED` | Missing/invalid token | Token expired |
| 403 | `FORBIDDEN` | Not admin | User is not an admin |
| 500 | `INTERNAL_ERROR` | Server error | Database error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_usage_logs | Aggregated across all users |
| READ | users | For user email/name lookup |

---

#### Diagrams

**Diagrams**: Not required (simple query operation)

---

#### Business Logic Notes

- **Admin only** - requires admin role (TODO: implement admin middleware)
- Returns aggregated billing data for all users
- Useful for platform-wide cost monitoring
- Can be used to generate invoices or billing reports
- Helps identify high-usage users
- **USD only** - for Credits, use `/v1/llm-usage/admin/all-users-credits`

---

### GET /v1/llm-usage/admin/users-aggregate

**Description**: Get LLM usage cost aggregated **per user** for a specified month range. Returns one row per user (no month breakdown), ordered by cost descending. Used by the "All Users Monthly" admin billing page.

**Authentication**: Required (JWT)
**Roles**: Admin

---

#### Input Structure

**Query Parameters**:
- `fromMonth` (integer, 1–12, defaults to current month)
- `fromYear` (integer, e.g. 2025, defaults to current year)
- `toMonth` (integer, 1–12, defaults to current month)
- `toYear` (integer, e.g. 2025, defaults to current year)

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: Array<{
    userId: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    totalCostUsd: number;   // sum across the entire month range
  }>;
  meta: {
    total: number;
  };
}
```

---

#### Sample Request

```bash
GET /v1/llm-usage/admin/users-aggregate?fromMonth=1&fromYear=2025&toMonth=3&toYear=2025
Authorization: Bearer <admin_token>
```

#### Sample Response

```json
{
  "success": true,
  "data": [
    {
      "userId": "user_abc123",
      "email": "alice@example.com",
      "firstName": "Alice",
      "lastName": "Smith",
      "totalCostUsd": 0.3057
    },
    {
      "userId": "user_def456",
      "email": "bob@example.com",
      "firstName": "Bob",
      "lastName": null,
      "totalCostUsd": 0.0812
    }
  ],
  "meta": { "total": 2 }
}
```

#### Error Responses

| Status | Code | Message |
|--------|------|---------|
| 400 | BAD_REQUEST | fromMonth, fromYear, toMonth, toYear must be valid integers |
| 401 | UNAUTHORIZED | Authentication required |
| 403 | FORBIDDEN | Admin access required |
| 500 | INTERNAL_ERROR | Server error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_usage_logs | Aggregated by user for given month range |
| READ | users | User email/name |

#### Business Logic Notes

- Month range uses ordinal math (`year * 12 + month`) so cross-year ranges (e.g. Nov 2024 – Feb 2025) work correctly
- Returns only users who have at least one LLM usage log in the period
- Results are sorted by `totalCostUsd` descending (highest spender first)

---

### GET /v1/llm-usage/admin/monthly

**Description**: Get monthly LLM usage aggregated per user across all users. Returns one row per user per calendar month, ordered by year/month descending.

**Authentication**: Required (JWT)
**Roles**: Admin

---

#### Input Structure

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

No query parameters.

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: Array<{
    userId: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    month: number;        // 1–12
    year: number;         // e.g. 2025
    totalCostUsd: number; // sum of total_cost_usd for that user/month
  }>;
  meta: {
    total: number;        // total rows returned
  };
}
```

---

#### Sample Request

```bash
GET /v1/llm-usage/admin/monthly
Authorization: Bearer <admin_token>
```

#### Sample Response

```json
{
  "success": true,
  "data": [
    {
      "userId": "user_abc123",
      "email": "alice@example.com",
      "firstName": "Alice",
      "lastName": "Smith",
      "month": 3,
      "year": 2025,
      "totalCostUsd": 0.1245
    },
    {
      "userId": "user_abc123",
      "email": "alice@example.com",
      "firstName": "Alice",
      "lastName": "Smith",
      "month": 2,
      "year": 2025,
      "totalCostUsd": 0.0812
    }
  ],
  "meta": { "total": 2 }
}
```

#### Error Responses

| Status | Code | Message |
|--------|------|---------|
| 401 | UNAUTHORIZED | Authentication required |
| 403 | FORBIDDEN | Admin access required |
| 500 | INTERNAL_ERROR | Server error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_usage_logs | Monthly aggregation, all users |

---

### GET /v1/llm-usage/admin/monthly/:userId

**Description**: Get monthly LLM usage aggregated for a specific user. Returns one row per calendar month, ordered by year/month descending.

**Authentication**: Required (JWT)
**Roles**: Admin

---

#### Input Structure

**Path Parameters**:
- `userId` (string, required) — UUID of the target user

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: Array<{
    month: number;        // 1–12
    year: number;         // e.g. 2025
    totalCostUsd: number; // sum of total_cost_usd for that month
  }>;
  meta: {
    total: number;        // total rows returned
  };
}
```

---

#### Sample Request

```bash
GET /v1/llm-usage/admin/monthly/user_abc123
Authorization: Bearer <admin_token>
```

#### Sample Response

```json
{
  "success": true,
  "data": [
    { "month": 3, "year": 2025, "totalCostUsd": 0.1245 },
    { "month": 2, "year": 2025, "totalCostUsd": 0.0812 },
    { "month": 1, "year": 2025, "totalCostUsd": 0.0530 }
  ],
  "meta": { "total": 3 }
}
```

#### Error Responses

| Status | Code | Message |
|--------|------|---------|
| 400 | BAD_REQUEST | userId is required |
| 401 | UNAUTHORIZED | Authentication required |
| 403 | FORBIDDEN | Admin access required |
| 500 | INTERNAL_ERROR | Server error |

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_usage_logs | Monthly aggregation for specific user |
| READ | users | User info lookup |

---

## LLM Usage Tracking - AI Credits (Protected)

### GET /v1/llm-usage/my-usage-credits

**Description**: Get current user's LLM usage statistics and costs **in AI Credits**.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    totalUsedCredits: number;
    projectUsedCredits: Array<{
      projectId: string;
      projectName: string;
      totalCostCredits: number;
    }>;
    paperUsedCredits: Array<{
      paperId: string;
      paperTitle: string;
      projectId: string;
      totalCostCredits: number;
    }>;
  }
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_usage_logs | Filters by user_id + date range |
| READ | credits_multiplier_history | Gets rate for credit conversion |

---

### GET /v1/llm-usage/project-credits/:projectId

**Description**: Get LLM usage statistics for a specific project **in AI Credits**.

**Authentication**: Required (JWT)  
**Roles**: Authenticated User (must own project)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    summary: {
      totalCalls: number;
      totalTokens: number;
      totalCostCredits: number;
    };
  }
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_usage_logs | Filters by project_id |
| READ | credits_multiplier_history | Gets rate for credit conversion |

---

    };
  }
}
```

---



### GET /v1/llm-usage/wallet-transaction-history

**Description**: Wallet transaction history.

**Authentication**: Required (JWT)  
**Roles**: User

---

#### Input Structure

**Query Parameters**:
- `limit` (number, optional) — Max records to return (default: 50)
- `startDate` (string, optional) — Filter start date (ISO 8601)
- `endDate` (string, optional) — Filter end date (ISO 8601)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: Array<{
    id: string;
    transactionType: string;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    reason: string | null;
    description: string | null;
    createdAt: string;
  }>;
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_credits_transactions | Filters by user_id |

---

### GET /v1/credits/my-balance

**Description**: Get current logged-in user's credit balance.

**Authentication**: Required (JWT)  
**Roles**: User

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    balance: number;
  };
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Returns ai_credits_balance |

---

## Model Pricing Management (Admin Only)

### POST /v1/admin/model-pricing

**Description**: Create a new pricing configuration for an LLM model. Automatically marks the previous "latest" entry for the same model/provider/tier as no longer latest. The `createdBy` field is set to the authenticated admin user's ID.

**Authentication**: Required (JWT)
**Roles**: Admin

---

#### Input Structure

**Request Body**:
```typescript
{
  modelName: string;       // e.g., "gpt-4o"
  provider: string;        // e.g., "openai" (default)
  pricingTier: string;     // "standard" | "batch" | "flex" | "priority" (default: "standard")
  inputUsdPricePerMillionTokens: number;
  outputUsdPricePerMillionTokens: number;
  cachedInputUsdPricePerMillionTokens?: number | null;
  description?: string;
  notes?: string | null;
  effectiveFrom?: string;  // ISO 8601 datetime; defaults to now
}
```

**Response** (201):
```typescript
{
  id: string;
  modelName: string;
  provider: string;
  pricingTier: string;
  inputUsdPricePerMillionTokens: number;
  outputUsdPricePerMillionTokens: number;
  cachedInputUsdPricePerMillionTokens: number | null;
  isActive: boolean;
  isLatest: boolean;
  description: string | null;
  notes: string | null;
  effectiveFrom: string;   // ISO 8601
  effectiveTo: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;       // Admin user ID or "system-seed"
  lastUpdatedBy: string | null;   // Admin user ID who last modified
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | llm_model_pricing | Inserts new pricing record (Type 2 SCD: sets previous is_latest=false) |

---

### GET /v1/admin/model-pricing

**Description**: List all model pricing configurations with optional filters and pagination.

**Authentication**: Required (JWT)
**Roles**: Admin

**Query Parameters**:
```
provider?     string   Filter by provider
modelName?    string   Filter by model name
pricingTier?  string   "batch" | "flex" | "standard" | "priority"
isActive?     "true" | "false"
isLatest?     "true" | "false"
page?         number   (default: 1)
limit?        number   (default: 50)
```

**Notes**: LLM cost calculations always use records where `isActive=true` AND `isLatest=true`.

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_model_pricing | Lists all pricing records (or active-only by query param) |

---

### PATCH /v1/admin/model-pricing/:id

**Description**: Update an existing pricing configuration. The `lastUpdatedBy` field is automatically set to the authenticated admin user's ID.

**Authentication**: Required (JWT)
**Roles**: Admin

**Request Body** (all fields optional):
```typescript
{
  inputUsdPricePerMillionTokens?: number;
  outputUsdPricePerMillionTokens?: number;
  cachedInputUsdPricePerMillionTokens?: number | null;
  description?: string;
  notes?: string | null;
  isActive?: boolean;
  isLatest?: boolean;
  effectiveTo?: string | null;  // ISO 8601
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | llm_model_pricing | Gets existing record |
| WRITE | llm_model_pricing | Type 2 SCD: sets old record is_active=false, effective_to=NOW(); inserts new record |

---

### DELETE /v1/admin/model-pricing/:id

**Description**: Soft-deletes a pricing configuration by setting `isActive=false` and `isLatest=false`. The record is preserved in the database for audit history. The `lastUpdatedBy` field is set to the authenticated admin user's ID.

**Authentication**: Required (JWT)
**Roles**: Admin

**Response** (200):
```json
{ "message": "Model pricing deleted successfully" }
```

**Note**: Hard delete is not supported. Deleted entries are excluded from all LLM cost calculations.

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | llm_model_pricing | Soft delete: sets is_active=false, is_latest=false |

---

## Health Check

### GET /v1/health

**Description**: Check if the API server is running and healthy.

**Authentication**: None (Public)  
**Roles**: Public

---

#### Input Structure

**Query Parameters**: None  
**Path Parameters**: None  
**Request Body**: None

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    status: string;        // "ok"
    timestamp: string;     // ISO 8601 timestamp
    environment: string;   // "development" | "production"
    version: string;       // API version
  };
}
```

---

#### Sample Request

```bash
GET /v1/health
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2025-12-31T12:00:00.000Z",
    "environment": "development",
    "version": "1.0.0"
  }
}
```

---

#### Error Cases

None - If server is down, no response will be received.

#### DB Tables Affected

No DB access — returns server status only.

---

#### Diagrams

**Diagrams**: Not required (simple health check)

---

## System Configuration (Admin Only)

### GET /v1/admin/system-config

**Description**: Get current system configuration including the active multiplier and default credits.

**Authentication**: Required (JWT)  
**Roles**: Admin

---

#### Input Structure

**Query Parameters**: None  
**Path Parameters**: None  
**Request Body**: None

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    usdToCreditsMultiplier: number;     // Active 1 USD = X Credits
    defaultCreditsForNewUsers: number;  // Active default signup credits
  };
}
```

---

#### Sample Request

```bash
GET /v1/admin/system-config
Authorization: Bearer <admin-token>
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "usdToCreditsMultiplier": 100.0,
    "defaultCreditsForNewUsers": 1000.0
  }
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | credits_multiplier_history | Gets active multiplier |
| READ | default_credits_history | Gets active default credits |

---

### POST /v1/admin/system-config/credits-multiplier

**Description**: Update the global USD to AI Credits multiplier (creates new history entry).

**Authentication**: Required (JWT)  
**Roles**: Admin

---

#### Input Structure

**Request Body**:
```typescript
{
  multiplier: number;      // Required: Must be > 0
  description?: string;    // Optional: Reason/Description
}
```

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    id: string;
    usdToCreditsMultiplier: number;
    description: string;
    updatedBy: string;
    effectiveFrom: string;
    isActive: true;
  };
  message: string;
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | credits_multiplier_history | Type 2 SCD: deactivates current, inserts new |

---

### GET /v1/admin/system-config/credits-multiplier/history

**Description**: Get history of all multiplier changes.

**Authentication**: Required (JWT)  
**Roles**: Admin

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    current: number;
    history: Array<{
      id: string;
      usdToCreditsMultiplier: number;
      effectiveFrom: string;
      effectiveTo: string | null;
      isActive: boolean;
      updatedBy: string;
      description: string;
    }>;
  };
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | credits_multiplier_history | Returns all records ordered by effectiveFrom DESC |

---

### POST /v1/admin/system-config/default-credits

**Description**: Update default credits for new users (creates new history entry).

**Authentication**: Required (JWT)  
**Roles**: Admin

---

#### Input Structure

**Request Body**:
```typescript
{
  credits: number;         // Required: Must be >= 0
  description?: string;    // Optional
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| WRITE | default_credits_history | Type 2 SCD: deactivates current, inserts new |

---

### GET /v1/admin/system-config/default-credits/history

**Description**: Get history of default credits changes.

**Authentication**: Required (JWT)
**Roles**: Admin

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | default_credits_history | Returns all records ordered by effectiveFrom DESC |

---

## Credits Management (Admin Only)

### POST /v1/admin/credits/recharge

**Description**: Recharge specific user's credit balance.

**Authentication**: Required (JWT)  
**Roles**: Admin

---

#### Input Structure

**Request Body**:
```typescript
{
  userId: string;          // Required
  amount: number;          // Required: Positive number
  reason?: string;         // Optional note
}
```

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    aiCreditsBalance: number;
    createdAt: string;
  };
  message: string;
}
```

---

#### Sample Request

```bash
POST /v1/admin/credits/recharge
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "userId": "user_123",
  "amount": 500,
  "reason": "Customer loyalty bonus"
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "aiCreditsBalance": 1500.0,
    "createdAt": "2026-01-01T10:00:00.000Z"
  },
  "message": "Recharged 500 credits successfully"
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Validates user exists |
| WRITE | users | Adds credits to ai_credits_balance |
| WRITE | user_credits_transactions | Records ADMIN_RECHARGE transaction |

---

### POST /v1/admin/credits/deduct

**Description**: Deduct credits from specific user's balance.

**Authentication**: Required (JWT)  
**Roles**: Admin

---

#### Input Structure

**Request Body**:
```typescript
{
  userId: string;
  amount: number;          // Positive number (will be deducted)
  reason?: string;
}
```

---

#### Sample Request

```bash
POST /v1/admin/credits/deduct
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "userId": "user_123",
  "amount": 100,
  "reason": "Refund reversed"
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Validates user and checks balance |
| WRITE | users | Deducts ai_credits_balance |
| WRITE | user_credits_transactions | Records ADMIN_DEDUCT transaction |

---

### GET /v1/admin/credits/user/:userId

**Description**: Get a specific user's current credit balance.

**Authentication**: Required (JWT)
**Roles**: Admin

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Returns ai_credits_balance |

---

### GET /v1/admin/credits/user/:userId/wallet-transaction-history

**Description**: Wallet transaction history (user).

**Authentication**: Required (JWT)  
**Roles**: Admin

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: Array<{
    id: string;
    transactionType: 'SIGNUP_DEFAULT' | 'ADMIN_RECHARGE' | 'ADMIN_DEDUCT' | 'ADMIN_ADJUSTMENT';
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    reason: string | null;
    description: string | null;
    adminId: string | null;
    createdAt: string;
  }>;
}
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "id": "tx_2",
      "transactionType": "ADMIN_RECHARGE",
      "amount": 500,
      "balanceBefore": 1000,
      "balanceAfter": 1500,
      "reason": "Bonus",
      "description": "Admin recharge: +500 credits",
      "adminId": "admin_1",
      "createdAt": "2026-01-03T14:00:00.000Z"
    },
    {
      "id": "tx_1",
      "transactionType": "SIGNUP_DEFAULT",
      "amount": 1000,
      "balanceBefore": 0,
      "balanceAfter": 1000,
      "createdAt": "2026-01-01T10:00:00.000Z"
    }
  ]
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_credits_transactions | Filters by user_id |

---

### GET /v1/admin/credits/wallet-transaction-history

**Description**: Wallet transaction history (global).

**Authentication**: Required (JWT)  
**Roles**: Admin

---

#### Input Structure

**Query Parameters**:
- `limit` (number, optional) — Max records to return (default: 50)
- `startDate` (string, optional) — Filter start date (ISO 8601)
- `endDate` (string, optional) — Filter end date (ISO 8601)

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: Array<{
    id: string;
    transactionType: string;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    reason: string | null;
    description: string | null;
    adminId: string | null;
    createdAt: string;
    user: {
      id: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
    };
  }>;
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | user_credits_transactions | All transactions (global) |
| READ | users | User details for each transaction |

---





## Common Error Response Format

All error responses follow this structure:

```typescript
{
  success: false;
  error: {
    code: string;          // Machine-readable error code
    message: string;       // Human-readable error message
    details?: object;      // Optional additional context
  };
}
```

---

## Rate Limiting

- **Rate Limit**: 100 requests per 15 minutes per IP
- **Headers**:
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Requests remaining
  - `X-RateLimit-Reset`: Time when limit resets (Unix timestamp)

**Rate Limit Exceeded Response** (429):
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again later.",
    "details": {
      "retryAfter": 900
    }
  }
}
```

---

## Authentication

### JWT Token Format

**Access Token** (Header):
```
Authorization: Bearer <accessToken>
```

**Token Payload**:
```typescript
{
  userId: string;
  email: string;
  iat: number;           // Issued at (Unix timestamp)
  exp: number;           // Expires at (Unix timestamp)
}
```

### Token Expiration

- **Access Token**: 15 minutes
- **Refresh Token**: 7 days
- **Email Verification Token**: 24 hours
- **Password Reset Token**: 1 hour

---

## Versioning

Current API version: **v1**

All endpoints are prefixed with `/v1/`

Future versions will use `/v2/`, `/v3/`, etc.

---

## CORS

Allowed origins (development):
- `http://localhost:3000`
- `http://localhost:5173`

Allowed methods:
- GET, POST, PATCH, DELETE, OPTIONS

Allowed headers:
- Content-Type, Authorization

---

## Additional Resources

- **Database Schema**: See [04_DATABASE.md](./04_DATABASE.md)
- **ER Diagram**: See [diagrams/database-er-diagram.puml](./diagrams/database-er-diagram.puml)
- **Testing Guide**: See [08_TESTING.md](./08_TESTING.md)
- **Troubleshooting**: See [07_TROUBLESHOOTING.md](./07_TROUBLESHOOTING.md)

---

**For endpoint implementation details, see the source code in `literature-review-backend/src/`**

---

## Payments Endpoints

### POST /v1/payments/create-order

**Description**: Create a Razorpay payment order for purchasing AI credits.

**Authentication**: Required (JWT)
**Roles**: Authenticated User

---

#### Input Structure

**Request Body**:
```typescript
{
  amount: number;          // Amount in INR (e.g., 10, 20, 50, 100)
}
```

---

#### Output Structure

**Success Response** (201 Created):
```typescript
{
  status: "success";
  message: string;
  data: {
    id: string;            // Razorpay Order ID
    entity: "order";
    amount: number;        // Amount in paise
    amount_paid: number;
    amount_due: number;
    currency: "INR";
    receipt: string;
    status: "created";
    attempts: number;
    notes: {
      userId: string;
    };
    created_at: number;
  };
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Validates user exists |
| READ | credits_multiplier_history | Gets current USD→Credits rate |
| WRITE | money_transactions | Creates PENDING transaction record |
| EXTERNAL | Razorpay API | Creates payment order |

---

### POST /v1/payments/verify

**Description**: Verify Razorpay payment signature and credit tokens to user account.

**Authentication**: Required (JWT)
**Roles**: Authenticated User

---

#### Input Structure

**Request Body**:
```typescript
{
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
```

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  status: "success";
  message: string;
  data: {
    success: boolean;
    newBalance: number;
  };
}
```

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | money_transactions | Looks up PENDING transaction by provider_transaction_id |
| WRITE | money_transactions | Updates status to COMPLETED/FAILED |
| WRITE | users | Adds credits to ai_credits_balance (on success) |
| WRITE | user_credits_transactions | Records RAZORPAY_PURCHASE credit transaction |
| EXTERNAL | Razorpay API | Verifies payment signature |

---

### GET /v1/admin/users

**Description**: Returns all active users with their current AI Credits balance. Used by admin UI for user search and selection in credit management operations.

**Authentication**: Bearer token (Admin only)
**Roles**: Admin

---

#### Input Structure

**Request Body**: None
**Query Parameters**: None
**Path Parameters**: None

---

#### Output Structure

**Success Response** (200 OK):
```typescript
{
  success: true;
  data: Array<{
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    isVerified: boolean;
    aiCreditsBalance: number;
    createdAt: string; // ISO datetime
  }>;
  meta: {
    total: number;
  };
}
```

**Sample Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-1",
      "email": "alice@example.com",
      "firstName": "Alice",
      "lastName": "Smith",
      "isVerified": true,
      "aiCreditsBalance": 1250.0,
      "createdAt": "2025-01-15T10:30:00.000Z"
    }
  ],
  "meta": { "total": 1 }
}
```

**Error Responses**:
- `401 Unauthorized` — missing or invalid token
- `403 Forbidden` — user is not an admin

#### DB Tables Affected

| Operation | Table | Notes |
|-----------|-------|-------|
| READ | users | Returns active users (is_active=true, is_verified=true) with credit balance |

---

## Admin Projects Endpoints

### GET /v1/admin/user-projects/:userId

**Description**: Admin endpoint to get all projects for a specific user with detailed statistics (paper counts, credit usage).

**Authentication**: Bearer JWT
**Roles**: Admin only

---

#### Input Structure

**Path Parameters**:
- `:userId` (string, required) — UUID of the target user

**Query Parameters**: None

**Headers**:
- `Authorization: Bearer <accessToken>` (required)

---

#### Output Structure

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "uuid",
        "projectName": "string",
        "userIdea": "string",
        "intentProcessedStatus": "EVALUATED",
        "searchQueryProcessedStatus": "EVALUATED",
        "paperCount": 5,
        "evaluatedPaperCount": 3,
        "totalCreditsCost": 45.5,
        "createdAt": "ISO8601",
        "updatedAt": "ISO8601"
      }
    ],
    "total": 3
  }
}
```

---

#### Sample Request

```bash
GET /v1/admin/user-projects/user_123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer <admin_token>
```

---

#### Sample Response

**Success (200 OK)**:
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "proj_abc123",
        "projectName": "AI Research Project",
        "userIdea": "Investigating transformer architectures...",
        "intentProcessedStatus": "EVALUATED",
        "searchQueryProcessedStatus": "EVALUATED",
        "paperCount": 5,
        "evaluatedPaperCount": 3,
        "totalCreditsCost": 45.5,
        "createdAt": "2026-01-01T10:00:00.000Z",
        "updatedAt": "2026-01-02T15:00:00.000Z"
      }
    ],
    "total": 1
  }
}
```

---

#### Error Cases

| Status | Error Code | Description |
|--------|------------|-------------|
| 401 | `UNAUTHORIZED` | Not authenticated |
| 403 | `FORBIDDEN` | Not an admin |
| 404 | `USER_NOT_FOUND` | User does not exist |
| 500 | `INTERNAL_ERROR` | Server error |

#### DB Tables Affected

| Operation | Tables | Notes |
|-----------|--------|-------|
| READ | user_projects | WHERE user_id=:userId, is_deleted=false |
| READ | candidate_papers | Count per project |
| READ | llm_usage_logs | SUM credits per project |

---

#### Business Logic Notes

- Admin only — requires admin role middleware
- Returns all non-deleted projects for the specified user
- `paperCount` includes all papers (any status); `evaluatedPaperCount` includes only EVALUATED status
- `totalCreditsCost` is the sum of AI credits consumed by LLM calls for each project

---

