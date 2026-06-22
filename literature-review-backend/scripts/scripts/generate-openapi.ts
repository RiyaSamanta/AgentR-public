/**
 * OpenAPI Spec Generator
 *
 * Generates documentation/api-resources/openapi-complete.yaml from
 * the actual Zod schemas used by the API.
 *
 * Run:  npm run docs:generate
 */

import { extendZodWithOpenApi, OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import * as YAML from 'yaml';
import * as fs from 'fs';
import * as path from 'path';

// Must be called before any .openapi() usage
extendZodWithOpenApi(z);

// ─── Import existing Zod schemas ────────────────────────────────────────────
import {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    resendVerificationSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    changePasswordSchema,
    refreshTokenSchema,
    logoutSchema,
} from '../src/services/auth/auth.schema';

import {
    createCandidatePaperSchema,
    updateCandidatePaperSchema,
} from '../src/services/candidatePaper/candidatePaper.schema';

import {
    createProjectSchema,
    updateProjectSchema,
} from '../src/services/projects/userProject.schema';

import {
    createModelPricingSchema,
    updateModelPricingSchema,
    listModelPricingQuerySchema,
} from '../src/services/modelPricing/modelPricing.schema';

import { categorizeRequestSchema } from '../src/services/categorize/categorize.schema';
import { intentRequestSchema } from '../src/services/intent/intent.schema';
import { queriesRequestSchema } from '../src/services/queries/queries.schema';

// ─── Registry setup ──────────────────────────────────────────────────────────
const registry = new OpenAPIRegistry();

registry.registerComponent('securitySchemes', 'bearerAuth', {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
});

// ─── Reusable inline response schemas ───────────────────────────────────────
const bearer = [{ bearerAuth: [] as string[] }];

const errorBody = {
    content: {
        'application/json': {
            schema: z.object({
                success: z.literal(false),
                error: z.object({
                    code: z.string(),
                    message: z.string(),
                    details: z.any().optional(),
                }),
            }),
        },
    },
};

const commonErrors = {
    400: { description: 'Validation error', ...errorBody },
    401: { description: 'Unauthorized — missing or invalid JWT', ...errorBody },
    404: { description: 'Not found', ...errorBody },
    500: { description: 'Internal server error', ...errorBody },
};

const adminErrors = {
    ...commonErrors,
    403: { description: 'Forbidden — admin role required', ...errorBody },
};

function ok(schema: z.ZodTypeAny) {
    return {
        description: 'Success',
        content: {
            'application/json': {
                schema: z.object({ success: z.literal(true), data: schema }),
            },
        },
    };
}

// ─── PATH PARAM SCHEMAS ──────────────────────────────────────────────────────
const projectIdParam = z.string().uuid().openapi({ example: 'proj_550e8400-e29b-41d4-a716-446655440000' });
const paperIdParam   = z.string().uuid().openapi({ example: 'paper_550e8400-e29b-41d4-a716-446655440000' });
const userIdParam    = z.string().uuid().openapi({ example: 'user_550e8400-e29b-41d4-a716-446655440000' });
const pricingIdParam = z.string().uuid().openapi({ example: 'pricing_550e8400-e29b-41d4-a716-446655440000' });
const jobIdParam     = z.string().uuid().openapi({ example: 'job_550e8400-e29b-41d4-a716-446655440000' });

// ─── INLINE REQUEST SCHEMAS (for endpoints without dedicated schema files) ───
const adminRechargeSchema = z.object({
    userId: z.string().uuid(),
    amount: z.number().positive('Amount must be positive'),
    reason: z.string().min(1, 'Reason is required').max(500),
});

const adminDeductSchema = z.object({
    userId: z.string().uuid(),
    amount: z.number().positive('Amount must be positive'),
    reason: z.string().min(1, 'Reason is required').max(500),
});

const createOrderSchema = z.object({
    amount: z.number().positive('Amount must be positive (in paise)'),
    currency: z.string().default('INR').openapi({ example: 'INR' }),
});

const verifyPaymentSchema = z.object({
    razorpay_order_id: z.string().min(1),
    razorpay_payment_id: z.string().min(1),
    razorpay_signature: z.string().min(1),
});

const creditsMultiplierSchema = z.object({
    multiplier: z.number().positive('Multiplier must be positive'),
});

const defaultCreditsSchema = z.object({
    defaultCredits: z.number().positive('Default credits must be positive'),
});

const dateRangeQuery = z.object({
    startDate: z.string().datetime().optional().openapi({ example: '2025-01-01T00:00:00.000Z' }),
    endDate: z.string().datetime().optional().openapi({ example: '2025-12-31T23:59:59.999Z' }),
});

const monthRangeQuery = z.object({
    fromMonth: z.string().regex(/^\d+$/).optional().openapi({ example: '1' }),
    fromYear: z.string().regex(/^\d+$/).optional().openapi({ example: '2025' }),
    toMonth: z.string().regex(/^\d+$/).optional().openapi({ example: '12' }),
    toYear: z.string().regex(/^\d+$/).optional().openapi({ example: '2025' }),
});

// ─── HEALTH ──────────────────────────────────────────────────────────────────
registry.registerPath({
    method: 'get',
    path: '/v1/health',
    summary: 'Health check',
    tags: ['Health'],
    responses: {
        200: ok(z.object({ status: z.string(), db: z.string(), redis: z.string(), uptime: z.number() })),
        503: { description: 'Service unavailable', ...errorBody },
    },
});

// ─── AUTH ────────────────────────────────────────────────────────────────────
registry.registerPath({
    method: 'post',
    path: '/v1/auth/register',
    summary: 'Register a new user',
    tags: ['Auth'],
    request: { body: { content: { 'application/json': { schema: registerSchema } } } },
    responses: {
        201: ok(z.object({ user: z.object({ id: z.string(), email: z.string() }) })),
        400: commonErrors[400],
        409: { description: 'Email already exists', ...errorBody },
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/auth/login',
    summary: 'Login and receive tokens',
    tags: ['Auth'],
    request: { body: { content: { 'application/json': { schema: loginSchema } } } },
    responses: {
        200: ok(z.object({
            accessToken: z.string(),
            refreshToken: z.string(),
            user: z.object({ id: z.string(), email: z.string(), role: z.string() }),
        })),
        400: commonErrors[400],
        401: { description: 'Invalid credentials', ...errorBody },
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/auth/verify-email',
    summary: 'Verify email with token',
    tags: ['Auth'],
    request: { body: { content: { 'application/json': { schema: verifyEmailSchema } } } },
    responses: {
        200: ok(z.object({ message: z.string() })),
        400: commonErrors[400],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/auth/resend-verification',
    summary: 'Resend verification email',
    tags: ['Auth'],
    request: { body: { content: { 'application/json': { schema: resendVerificationSchema } } } },
    responses: {
        200: ok(z.object({ message: z.string() })),
        400: commonErrors[400],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/auth/forgot-password',
    summary: 'Request password reset email',
    tags: ['Auth'],
    request: { body: { content: { 'application/json': { schema: forgotPasswordSchema } } } },
    responses: {
        200: ok(z.object({ message: z.string() })),
        400: commonErrors[400],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/auth/reset-password',
    summary: 'Reset password using token',
    tags: ['Auth'],
    request: { body: { content: { 'application/json': { schema: resetPasswordSchema } } } },
    responses: {
        200: ok(z.object({ message: z.string() })),
        400: commonErrors[400],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/auth/refresh',
    summary: 'Refresh access token',
    tags: ['Auth'],
    request: { body: { content: { 'application/json': { schema: refreshTokenSchema } } } },
    responses: {
        200: ok(z.object({ accessToken: z.string(), refreshToken: z.string() })),
        400: commonErrors[400],
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/auth/profile',
    summary: 'Get current user profile',
    tags: ['Auth'],
    security: bearer,
    responses: {
        200: ok(z.object({ user: z.record(z.any()) })),
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/auth/change-password',
    summary: 'Change password (authenticated)',
    tags: ['Auth'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: changePasswordSchema } } } },
    responses: {
        200: ok(z.object({ message: z.string() })),
        400: commonErrors[400],
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/auth/logout',
    summary: 'Logout and invalidate refresh token',
    tags: ['Auth'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: logoutSchema } } } },
    responses: {
        200: ok(z.object({ message: z.string() })),
        400: commonErrors[400],
        401: commonErrors[401],
    },
});

// ─── USER PROJECTS ────────────────────────────────────────────────────────────
registry.registerPath({
    method: 'post',
    path: '/v1/user-projects/create-project',
    summary: 'Create a new research project',
    tags: ['Projects'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: createProjectSchema } } } },
    responses: {
        202: { description: 'Project creation accepted, background job started', content: { 'application/json': { schema: z.object({ success: z.literal(true), data: z.object({ projectId: z.string(), jobId: z.string() }) }) } } },
        400: commonErrors[400],
        401: commonErrors[401],
        402: { description: 'Insufficient credits', ...errorBody },
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/user-projects/my-projects',
    summary: 'Get all projects for current user',
    tags: ['Projects'],
    security: bearer,
    responses: {
        200: ok(z.object({ projects: z.array(z.record(z.any())) })),
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/user-projects/stats',
    summary: 'Get project statistics for current user',
    tags: ['Projects'],
    security: bearer,
    responses: {
        200: ok(z.object({ stats: z.record(z.any()) })),
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/user-projects/user/{userId}',
    summary: 'Get projects by user ID (admin)',
    tags: ['Projects'],
    security: bearer,
    request: { params: z.object({ userId: userIdParam }) },
    responses: {
        200: ok(z.object({ projects: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/user-projects/{projectId}',
    summary: 'Get a single project by ID',
    tags: ['Projects'],
    security: bearer,
    request: { params: z.object({ projectId: projectIdParam }) },
    responses: {
        200: ok(z.object({ project: z.record(z.any()) })),
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'put',
    path: '/v1/user-projects/{projectId}',
    summary: 'Update a project',
    tags: ['Projects'],
    security: bearer,
    request: {
        params: z.object({ projectId: projectIdParam }),
        body: { content: { 'application/json': { schema: updateProjectSchema } } },
    },
    responses: {
        200: ok(z.object({ project: z.record(z.any()) })),
        400: commonErrors[400],
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'delete',
    path: '/v1/user-projects/{projectId}',
    summary: 'Soft-delete a project',
    tags: ['Projects'],
    security: bearer,
    request: { params: z.object({ projectId: projectIdParam }) },
    responses: {
        200: ok(z.object({ message: z.string() })),
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/user-projects/{projectId}/export',
    summary: 'Export project as Excel/CSV',
    tags: ['Projects'],
    security: bearer,
    request: { params: z.object({ projectId: projectIdParam }) },
    responses: {
        200: { description: 'Excel file download' },
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

// ─── CANDIDATE PAPERS ─────────────────────────────────────────────────────────
registry.registerPath({
    method: 'get',
    path: '/v1/user-projects/papers/bulk-upload-template',
    summary: 'Download bulk upload CSV template',
    tags: ['Papers'],
    security: bearer,
    responses: {
        200: { description: 'CSV file download (text/csv)' },
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/user-projects/{projectId}/papers/bulk-upload',
    summary: 'Bulk upload papers via CSV file',
    tags: ['Papers'],
    security: bearer,
    request: {
        params: z.object({ projectId: projectIdParam }),
        body: { content: { 'multipart/form-data': { schema: z.object({ file: z.any().openapi({ type: 'string', format: 'binary' }) }) } } },
    },
    responses: {
        200: ok(z.object({ imported: z.number(), failed: z.number(), errors: z.array(z.string()) })),
        400: commonErrors[400],
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/user-projects/{projectId}/papers',
    summary: 'Add a single paper to a project',
    tags: ['Papers'],
    security: bearer,
    request: {
        params: z.object({ projectId: projectIdParam }),
        body: { content: { 'application/json': { schema: createCandidatePaperSchema } } },
    },
    responses: {
        201: ok(z.object({ paper: z.record(z.any()) })),
        400: commonErrors[400],
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/user-projects/{projectId}/papers',
    summary: 'List all papers in a project',
    tags: ['Papers'],
    security: bearer,
    request: { params: z.object({ projectId: projectIdParam }) },
    responses: {
        200: ok(z.object({ papers: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/user-projects/{projectId}/papers/{paperId}',
    summary: 'Get a paper within a project context',
    tags: ['Papers'],
    security: bearer,
    request: { params: z.object({ projectId: projectIdParam, paperId: paperIdParam }) },
    responses: {
        200: ok(z.object({ paper: z.record(z.any()) })),
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/papers/{paperId}',
    summary: 'Get a paper directly by ID',
    tags: ['Papers'],
    security: bearer,
    request: { params: z.object({ paperId: paperIdParam }) },
    responses: {
        200: ok(z.object({ paper: z.record(z.any()) })),
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'patch',
    path: '/v1/papers/{paperId}',
    summary: 'Update a paper',
    tags: ['Papers'],
    security: bearer,
    request: {
        params: z.object({ paperId: paperIdParam }),
        body: { content: { 'application/json': { schema: updateCandidatePaperSchema } } },
    },
    responses: {
        200: ok(z.object({ paper: z.record(z.any()) })),
        400: commonErrors[400],
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'delete',
    path: '/v1/papers/{paperId}',
    summary: 'Soft-delete a paper',
    tags: ['Papers'],
    security: bearer,
    request: { params: z.object({ paperId: paperIdParam }) },
    responses: {
        200: ok(z.object({ message: z.string() })),
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/papers/{paperId}/reprocess',
    summary: 'Reprocess a paper through LLM Stage 3',
    tags: ['Papers'],
    security: bearer,
    request: { params: z.object({ paperId: paperIdParam }) },
    responses: {
        202: { description: 'Reprocess job accepted', content: { 'application/json': { schema: z.object({ success: z.literal(true), data: z.object({ jobId: z.string() }) }) } } },
        401: commonErrors[401],
        402: { description: 'Insufficient credits', ...errorBody },
        404: commonErrors[404],
    },
});

// ─── LLM STAGES ──────────────────────────────────────────────────────────────
registry.registerPath({
    method: 'post',
    path: '/v1/stages/intent',
    summary: 'Run Stage 1 — Intent decomposition (GPT-4o)',
    tags: ['LLM Stages'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: intentRequestSchema } } } },
    responses: {
        200: ok(z.record(z.any())),
        400: commonErrors[400],
        401: commonErrors[401],
        402: { description: 'Insufficient credits', ...errorBody },
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/stages/queries',
    summary: 'Run Stage 2 — Query generation (GPT-4o)',
    tags: ['LLM Stages'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: queriesRequestSchema } } } },
    responses: {
        200: ok(z.record(z.any())),
        400: commonErrors[400],
        401: commonErrors[401],
        402: { description: 'Insufficient credits', ...errorBody },
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/stages/score',
    summary: 'Run Stage 3 — Paper scoring (GPT-4o-mini)',
    tags: ['LLM Stages'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: categorizeRequestSchema } } } },
    responses: {
        200: ok(z.record(z.any())),
        400: commonErrors[400],
        401: commonErrors[401],
        402: { description: 'Insufficient credits', ...errorBody },
    },
});

// ─── BACKGROUND JOBS ──────────────────────────────────────────────────────────
registry.registerPath({
    method: 'get',
    path: '/v1/jobs',
    summary: 'Get background jobs for current user',
    tags: ['Jobs'],
    security: bearer,
    responses: {
        200: ok(z.object({ jobs: z.array(z.record(z.any())) })),
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/jobs/{jobId}/resume',
    summary: 'Resume a single failed job',
    tags: ['Jobs'],
    security: bearer,
    request: { params: z.object({ jobId: jobIdParam }) },
    responses: {
        200: ok(z.object({ message: z.string() })),
        401: commonErrors[401],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/jobs/resume-all',
    summary: 'Resume all failed jobs for current user',
    tags: ['Jobs'],
    security: bearer,
    responses: {
        200: ok(z.object({ resumedCount: z.number() })),
        401: commonErrors[401],
    },
});

// ─── LLM USAGE (User) ────────────────────────────────────────────────────────
registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/my-usage',
    summary: 'Get my LLM usage in USD',
    tags: ['LLM Usage'],
    security: bearer,
    request: { query: dateRangeQuery },
    responses: {
        200: ok(z.object({ usage: z.array(z.record(z.any())), totalCostUsd: z.number() })),
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/my-usage-credits',
    summary: 'Get my LLM usage in AI Credits',
    tags: ['LLM Usage'],
    security: bearer,
    request: { query: dateRangeQuery },
    responses: {
        200: ok(z.object({ usage: z.array(z.record(z.any())), totalCredits: z.number() })),
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/wallet-transaction-history',
    summary: 'Get wallet transaction history for current user',
    tags: ['LLM Usage'],
    security: bearer,
    responses: {
        200: ok(z.object({ transactions: z.array(z.record(z.any())) })),
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/project/{projectId}',
    summary: 'Get LLM usage for a project in USD',
    tags: ['LLM Usage'],
    security: bearer,
    request: {
        params: z.object({ projectId: projectIdParam }),
        query: dateRangeQuery,
    },
    responses: {
        200: ok(z.object({ usage: z.array(z.record(z.any())), totalCostUsd: z.number() })),
        401: commonErrors[401],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/project-credits/{projectId}',
    summary: 'Get LLM usage for a project in AI Credits',
    tags: ['LLM Usage'],
    security: bearer,
    request: { params: z.object({ projectId: projectIdParam }) },
    responses: {
        200: ok(z.object({ usage: z.array(z.record(z.any())), totalCredits: z.number() })),
        401: commonErrors[401],
    },
});

// ─── LLM USAGE (Admin) ────────────────────────────────────────────────────────
registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/admin/dashboard',
    summary: 'Admin dashboard — KPIs, trends, top users, stage breakdown',
    tags: ['LLM Usage Admin'],
    security: bearer,
    responses: {
        200: ok(z.object({
            activeUsers: z.number(),
            trend: z.array(z.record(z.any())),
            top5Users: z.array(z.record(z.any())),
            stageBreakdown: z.record(z.any()),
        })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/admin/all-users',
    summary: 'All users billing summary in USD (admin)',
    tags: ['LLM Usage Admin'],
    security: bearer,
    request: { query: dateRangeQuery },
    responses: {
        200: ok(z.object({ users: z.array(z.record(z.any())), totalCostUsd: z.number() })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/admin/users-aggregate',
    summary: 'Usage per user aggregated for a month range (admin)',
    tags: ['LLM Usage Admin'],
    security: bearer,
    request: { query: monthRangeQuery },
    responses: {
        200: ok(z.object({ users: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/admin/monthly',
    summary: 'Monthly LLM usage for all users (admin)',
    tags: ['LLM Usage Admin'],
    security: bearer,
    responses: {
        200: ok(z.object({ rows: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/llm-usage/admin/monthly/{userId}',
    summary: 'Monthly LLM usage for a specific user (admin)',
    tags: ['LLM Usage Admin'],
    security: bearer,
    request: { params: z.object({ userId: userIdParam }) },
    responses: {
        200: ok(z.object({ rows: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

// ─── CREDITS ─────────────────────────────────────────────────────────────────
registry.registerPath({
    method: 'get',
    path: '/v1/credits/my-balance',
    summary: 'Get current user AI credits balance',
    tags: ['Credits'],
    security: bearer,
    responses: {
        200: ok(z.object({ balance: z.number() })),
        401: commonErrors[401],
    },
});

// ─── PAYMENTS ─────────────────────────────────────────────────────────────────
registry.registerPath({
    method: 'post',
    path: '/v1/payments/create-order',
    summary: 'Create a Razorpay payment order',
    tags: ['Payments'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: createOrderSchema } } } },
    responses: {
        200: ok(z.object({ orderId: z.string(), amount: z.number(), currency: z.string(), key: z.string() })),
        400: commonErrors[400],
        401: commonErrors[401],
        502: { description: 'Payment gateway error', ...errorBody },
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/payments/verify',
    summary: 'Verify Razorpay payment and credit wallet',
    tags: ['Payments'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: verifyPaymentSchema } } } },
    responses: {
        200: ok(z.object({ newBalance: z.number(), creditsAdded: z.number() })),
        400: { description: 'Invalid payment signature or validation error', ...errorBody },
        401: commonErrors[401],
        404: commonErrors[404],
        409: { description: 'Transaction already processed', ...errorBody },
    },
});

// ─── ADMIN — MODEL PRICING ────────────────────────────────────────────────────
registry.registerPath({
    method: 'post',
    path: '/v1/admin/model-pricing',
    summary: 'Create a new LLM model pricing entry (admin)',
    tags: ['Admin - Model Pricing'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: createModelPricingSchema } } } },
    responses: {
        201: ok(z.object({ pricing: z.record(z.any()) })),
        400: commonErrors[400],
        401: commonErrors[401],
        403: adminErrors[403],
        409: { description: 'Model already has active pricing', ...errorBody },
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/admin/model-pricing',
    summary: 'List all LLM model pricing entries (admin)',
    tags: ['Admin - Model Pricing'],
    security: bearer,
    request: { query: listModelPricingQuerySchema },
    responses: {
        200: ok(z.object({ pricing: z.array(z.record(z.any())), pagination: z.record(z.any()) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'patch',
    path: '/v1/admin/model-pricing/{id}',
    summary: 'Update model pricing (Type 2 SCD — creates new row)',
    tags: ['Admin - Model Pricing'],
    security: bearer,
    request: {
        params: z.object({ id: pricingIdParam }),
        body: { content: { 'application/json': { schema: updateModelPricingSchema } } },
    },
    responses: {
        200: ok(z.object({ pricing: z.record(z.any()) })),
        400: commonErrors[400],
        401: commonErrors[401],
        403: adminErrors[403],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'delete',
    path: '/v1/admin/model-pricing/{id}',
    summary: 'Delete a model pricing entry (admin)',
    tags: ['Admin - Model Pricing'],
    security: bearer,
    request: { params: z.object({ id: pricingIdParam }) },
    responses: {
        200: ok(z.object({ message: z.string() })),
        401: commonErrors[401],
        403: adminErrors[403],
        404: commonErrors[404],
    },
});

// ─── ADMIN — SYSTEM CONFIG ────────────────────────────────────────────────────
registry.registerPath({
    method: 'get',
    path: '/v1/admin/system-config',
    summary: 'Get all system config values (admin)',
    tags: ['Admin - System Config'],
    security: bearer,
    responses: {
        200: ok(z.record(z.any())),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/admin/system-config/credits-multiplier',
    summary: 'Update credits multiplier (Type 2 SCD)',
    tags: ['Admin - System Config'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: creditsMultiplierSchema } } } },
    responses: {
        200: ok(z.object({ multiplier: z.number() })),
        400: commonErrors[400],
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/admin/system-config/credits-multiplier/history',
    summary: 'Get credits multiplier history (admin)',
    tags: ['Admin - System Config'],
    security: bearer,
    responses: {
        200: ok(z.object({ history: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/admin/system-config/default-credits',
    summary: 'Update default credits for new users (Type 2 SCD)',
    tags: ['Admin - System Config'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: defaultCreditsSchema } } } },
    responses: {
        200: ok(z.object({ defaultCredits: z.number() })),
        400: commonErrors[400],
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/admin/system-config/default-credits/history',
    summary: 'Get default credits history (admin)',
    tags: ['Admin - System Config'],
    security: bearer,
    responses: {
        200: ok(z.object({ history: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

// ─── ADMIN — CREDITS MANAGEMENT ───────────────────────────────────────────────
registry.registerPath({
    method: 'post',
    path: '/v1/admin/credits/recharge',
    summary: 'Manually recharge credits for a user (admin)',
    tags: ['Admin - Credits'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: adminRechargeSchema } } } },
    responses: {
        200: ok(z.object({ newBalance: z.number() })),
        400: commonErrors[400],
        401: commonErrors[401],
        403: adminErrors[403],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'post',
    path: '/v1/admin/credits/deduct',
    summary: 'Manually deduct credits from a user (admin)',
    tags: ['Admin - Credits'],
    security: bearer,
    request: { body: { content: { 'application/json': { schema: adminDeductSchema } } } },
    responses: {
        200: ok(z.object({ newBalance: z.number() })),
        400: commonErrors[400],
        401: commonErrors[401],
        403: adminErrors[403],
        404: commonErrors[404],
        422: { description: 'Insufficient user balance', ...errorBody },
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/admin/credits/user/{userId}',
    summary: 'Get credits balance for a specific user (admin)',
    tags: ['Admin - Credits'],
    security: bearer,
    request: { params: z.object({ userId: userIdParam }) },
    responses: {
        200: ok(z.object({ balance: z.number() })),
        401: commonErrors[401],
        403: adminErrors[403],
        404: commonErrors[404],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/admin/credits/user/{userId}/wallet-transaction-history',
    summary: 'Get wallet history for a specific user (admin)',
    tags: ['Admin - Credits'],
    security: bearer,
    request: { params: z.object({ userId: userIdParam }) },
    responses: {
        200: ok(z.object({ transactions: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/admin/credits/wallet-transaction-history',
    summary: 'Get all wallet transactions across all users (admin)',
    tags: ['Admin - Credits'],
    security: bearer,
    responses: {
        200: ok(z.object({ transactions: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

// ─── ADMIN — USERS ────────────────────────────────────────────────────────────
registry.registerPath({
    method: 'get',
    path: '/v1/admin/users',
    summary: 'List all users (admin)',
    tags: ['Admin - Users'],
    security: bearer,
    responses: {
        200: ok(z.object({ users: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

registry.registerPath({
    method: 'get',
    path: '/v1/admin/user-projects/{userId}',
    summary: 'Get all projects for a specific user (admin)',
    tags: ['Admin - Users'],
    security: bearer,
    request: { params: z.object({ userId: userIdParam }) },
    responses: {
        200: ok(z.object({ projects: z.array(z.record(z.any())) })),
        401: commonErrors[401],
        403: adminErrors[403],
    },
});

// ─── GENERATE SPEC ────────────────────────────────────────────────────────────
const generator = new OpenApiGeneratorV3(registry.definitions);

const spec = generator.generateDocument({
    openapi: '3.0.0',
    info: {
        title: 'Literature Review API',
        version: '1.0.0',
        description: 'LLM-Driven Literature Review and Research Gap Discovery System',
        contact: {
            name: 'API Support',
        },
    },
    servers: [
        { url: 'http://localhost:5000', description: 'Local development' },
    ],
});

// ─── WRITE OUTPUT ─────────────────────────────────────────────────────────────
const outputPath = path.resolve(__dirname, '../../documentation/api-resources/openapi-complete.yaml');
fs.writeFileSync(outputPath, YAML.stringify(spec, { indent: 2 }));
console.log(`✓ OpenAPI spec written to: ${outputPath}`);
console.log(`  Paths: ${Object.keys(spec.paths ?? {}).length}`);
