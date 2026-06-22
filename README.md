# AgentR — LLM-Driven Literature Review System

[![License: BSL 1.1](https://img.shields.io/badge/License-BSL%201.1-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-blue)](https://www.postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-6%2B-red)](https://redis.io)

An intelligent full-stack platform for automated literature review and research gap discovery powered by **Large Language Models (LLMs)**. AgentR processes research ideas through a three-stage pipeline — intent decomposition, query generation, and paper scoring — to help researchers identify gaps, analyze competitors, and discover supporting work.

---

## 🌟 Features

### Core Capabilities
- **Three-Stage LLM Pipeline**: Intent decomposition → Query generation → Paper scoring (C1/C2 analysis)
- **Asynchronous Processing**: Background workers for long-running LLM operations via BullMQ + Redis
- **AI Credits System**: Transparent USD-to-credits billing with per-call usage tracking
- **Dual Paper Categorization**: C1 (competitor analysis) and C2 (supporting work) classification
- **Research Gap Discovery**: Automated gap identification and novelty assessment
- **Bulk Operations**: CSV upload for up to 100 papers with parallel processing

### User Management
- **Secure Authentication**: JWT-based auth with access/refresh token rotation
- **Email Verification**: Mandatory email verification workflow
- **Password Recovery**: Secure password reset via email
- **Admin Controls**: Credit management, system config, LLM pricing administration

### Data & Infrastructure
- **PostgreSQL Database**: 12 tables with Type 2 SCD for pricing history
- **Redis + BullMQ**: Durable job queues with retry logic
- **Background Workers**: 3 dedicated workers (Project, Paper, Email)
- **RESTful API**: 50+ endpoints with comprehensive documentation
- **Excel Export**: Project reports with multiple sheets

---

## 🏗️ Architecture

```
User Research Idea
        │
        ▼
┌──────────────────┐
│  Stage 1: Intent  │  LLM decomposes idea into:
│  Decomposition    │  problem statement, methodologies,
│                   │  domains, constraints, keywords
└────────┬──────────┘
         │
         ▼
┌──────────────────┐
│  Stage 2: Query   │  LLM generates Boolean queries,
│  Generation       │  expanded keywords, and
│                   │  structured search queries
└────────┬──────────┘
         │
         ▼
┌──────────────────┐
│  Stage 3: Paper   │  LLM scores each paper on:
│  Scoring          │  • C1 — Competitor analysis
│  (C1 + C2)        │  • C2 — Supporting work
│                   │  • Research gap identification
└──────────────────┘
```

All stages run asynchronously via BullMQ job queues. Results are served by the REST API as they become available, with the React frontend providing real-time status via polling.

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Node.js 18+ + TypeScript | Runtime & type safety |
| Express | REST API framework |
| PostgreSQL 14+ + Prisma ORM | Primary database (12 tables) |
| Redis 6+ + BullMQ | Job queue & background workers |
| JWT + bcrypt | Authentication & password hashing |
| Zod | Request/response validation |
| OpenAI API | LLM provider (GPT-4o, GPT-4o-mini, text-embedding-3-small) |
| Nodemailer | Email delivery (SMTP) |
| Pino | Structured JSON logging |
| ExcelJS | Excel report generation |

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + TypeScript | UI framework |
| Vite | Build tool & dev server |
| React Router v6 | Client-side routing |
| React Context + Hooks | State management |
| React Hook Form + Zod | Form handling & validation |
| CSS Modules | Scoped component styling |
| Axios | HTTP client |

---

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 14+
- **Redis** 6+ (required for background jobs)
- **OpenAI API Key** — [Get one here](https://platform.openai.com/api-keys)
- **SMTP Email Service** — Gmail, SendGrid, or AWS SES

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd literature-review-backend
npm install
cp .env.example .env
# Edit .env with your database URL, API keys, and SMTP credentials

# Set up database
createdb literature_review_db
npx prisma generate
npx prisma migrate deploy

# Seed mandatory data (credits, pricing, multiplier)
npx tsx scripts/seed-mandatory-data.ts

# Start backend (API + 3 workers)
npm run dev
```

This starts the Express API (port 5000) plus Project, Paper, and Email workers.

### 2. Frontend Setup

```bash
cd literature-review-frontend
npm install
cp .env.example .env
# Set VITE_API_BASE_URL=http://localhost:5000/v1
npm run dev
```

### 3. Access

| Service | URL |
|---|---|
| Frontend | `http://localhost:3000` |
| API | `http://localhost:5000` |
| Health Check | `http://localhost:5000/v1/health` |

---

## ⚙️ Environment Variables

### Backend (`literature-review-backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `OPENAI_API_KEY` | OpenAI API key |
| `LLM_MODEL` | Model to use (e.g. `gpt-4-turbo-preview`) |
| `EMBEDDINGS_MODEL` | Embedding model (e.g. `text-embedding-3-small`) |
| `JWT_ACCESS_SECRET` | JWT signing secret |
| `JWT_REFRESH_SECRET` | JWT refresh secret |
| `SMTP_HOST` | SMTP server host |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP username |
| `SMTP_PASSWORD` | SMTP password or app password |
| `EMAIL_FROM` | Sender email address |
| `FRONTEND_URL` | Frontend URL for email links |
| `REDIS_HOST` | Redis host |
| `REDIS_PORT` | Redis port |
| `ADMIN_EMAILS` | Comma-separated admin emails |

Generate JWT secrets:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend (`literature-review-frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API URL |

---

## 🐳 Docker

A `docker-compose.yml` is provided for PostgreSQL and Redis:

```bash
cd literature-review-backend
docker-compose up -d
```

---

## 📁 Project Structure

```
AgentR/
├── README.md
├── LICENSE                     ← BSL 1.1
├── rules.md                    ← Coding standards
├── render.yaml                 ← Render.com deploy config
├── RENDER_DEPLOYMENT.md
│
├── literature-review-backend/  ← Backend API + Workers
│   ├── src/
│   │   ├── services/          ← Business logic (auth, intent, queries, scoring)
│   │   ├── controllers/       ← Request handlers (10 controllers)
│   │   ├── routes/            ← Route definitions (13 route files)
│   │   ├── middlewares/       ← Auth, validation, rate limiting
│   │   ├── workers/           ← BullMQ workers (3 workers)
│   │   ├── queues/            ← Queue setup
│   │   ├── prompts/           ← LLM prompts (3 stages)
│   │   ├── config/            ← DB, Redis, Email config
│   │   └── types/             ← TypeScript types
│   ├── prisma/
│   │   ├── schema.prisma      ← 12 tables
│   │   └── migrations/
│   ├── scripts/               ← Seed, backup, maintenance
│   ├── .env.example
│   ├── docker-compose.yml
│   └── package.json
│
├── literature-review-frontend/ ← React Frontend
│   ├── src/
│   │   ├── pages/             ← Page components (user + admin)
│   │   ├── components/        ← Reusable UI & feature components
│   │   ├── contexts/          ← React Context providers
│   │   └── hooks/             ← Custom hooks
│   ├── public/
│   └── package.json
│
├── documentation/              ← Full project documentation
│   ├── 00_PROJECT_OVERVIEW.md
│   ├── 01_ARCHITECTURE.md
│   ├── 02_DECISIONS.md
│   ├── 03_API_OVERVIEW.md     ← 50+ endpoints
│   ├── 04_DATABASE.md         ← 12 tables
│   ├── 05_DEPLOYMENT.md
│   ├── 06_SETUP.md
│   ├── 07_TROUBLESHOOTING.md
│   ├── api-resources/         ← OpenAPI spec, Postman collections
│   └── diagrams/              ← PlantUML sequence & activity diagrams
│
└── frontend-architecture/     ← Design system & component guide
```

---

## 🎯 API Endpoints (50+)

### Auth (Public)
```
POST   /v1/auth/register      POST /v1/auth/login
GET    /v1/auth/verify-email   POST /v1/auth/refresh
POST   /v1/auth/forgot-password  POST /v1/auth/reset-password
POST   /v1/auth/logout         POST /v1/auth/change-password
```

### Projects
```
POST   /v1/user-projects              GET /v1/user-projects/:id
GET    /v1/user-projects/user/:userId  PATCH /v1/user-projects/:id
DELETE /v1/user-projects/:id          GET /v1/user-projects/:projectId/export
```

### Papers
```
POST   /v1/user-projects/:projectId/papers
POST   /v1/user-projects/:projectId/papers/bulk-upload
GET    /v1/user-projects/:projectId/papers
GET    /v1/papers/:paperId
PATCH  /v1/papers/:paperId
DELETE /v1/papers/:paperId
```

### Credits & Usage
```
GET    /v1/credits/my-balance
GET    /v1/llm-usage/my-usage
GET    /v1/llm-usage/project/:projectId
```

### Admin
```
POST   /v1/admin/credits/recharge     POST /v1/admin/credits/deduct
POST   /v1/admin/model-pricing        GET  /v1/admin/model-pricing
GET    /v1/admin/system-config
```

Full API docs: `documentation/03_API_OVERVIEW.md`

---

## 📊 Status

- ✅ Stage 1: Intent Decomposition (LLM)
- ✅ Stage 2: Query Generation (LLM)
- ✅ Stage 3: Paper Scoring — C1 + C2 + Gap Analysis (LLM)
- ✅ Auth: Registration, login, email verification, password reset
- ✅ Project/Paper CRUD + bulk CSV upload
- ✅ AI Credits + USD billing + usage tracking
- ✅ BullMQ workers (Project, Paper, Email)
- ✅ Admin: credits, pricing, system config
- ✅ 12 PostgreSQL tables + Type 2 SCD
- ✅ 50+ documented endpoints, 36 diagrams, OpenAPI spec

---

## 📚 Documentation

Full docs in `documentation/`:

- **[Project Overview](documentation/00_PROJECT_OVERVIEW.md)**
- **[Architecture](documentation/01_ARCHITECTURE.md)**
- **[API Overview](documentation/03_API_OVERVIEW.md)** — 50+ endpoints
- **[Database](documentation/04_DATABASE.md)** — 12 tables
- **[Deployment](documentation/05_DEPLOYMENT.md)**
- **[Setup](documentation/06_SETUP.md)**
- **[Troubleshooting](documentation/07_TROUBLESHOOTING.md)**
- **OpenAPI Spec**: `documentation/api-resources/openapi-complete.yaml`
- **Postman**: `documentation/api-resources/postman-collection-complete.json`

---

## 🤝 Contributing

Read [`rules.md`](rules.md) for coding standards. Key rules:
- Semantic naming conventions
- API documentation with schemas
- ER diagram updated with schema changes

---

## 📝 License

**Business Source License 1.1** — see [LICENSE](LICENSE).

- ✅ **Free**: Development, evaluation, academic research, personal use, education
- ✅ **Production**: Allowed unless offering a competing SaaS
- 🔓 **Converts to MIT** on 2030-06-22
- 💼 **Commercial SaaS**: Contact us for a license

---

**Built by the AgentR Team**
