/*
  Warnings:

  - You are about to drop the column `is_processed_by_llm` on the `candidate_papers` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "ProcessingStatus" AS ENUM ('not_initiated', 're_initiated', 'evaluated', 'under_processing', 'failed_non_credit_left', 'failed_other_reason');

-- CreateEnum
CREATE TYPE "JobType" AS ENUM ('PROJECT_INIT_INTENT', 'PROJECT_INIT_QUERY', 'PAPER_SCORING', 'SEND_EMAIL');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'FAILED_NO_CREDITS', 'FAILED_ORPHAN');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

-- DropIndex
DROP INDEX "candidate_papers_is_processed_by_llm_idx";

-- AlterTable
ALTER TABLE "candidate_papers" DROP COLUMN "is_processed_by_llm",
ADD COLUMN     "c2_strengths" TEXT,
ADD COLUMN     "c2_weaknesses" TEXT,
ADD COLUMN     "candidate_advantage" TEXT,
ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "method_overlap" TEXT,
ADD COLUMN     "processing_status" "ProcessingStatus" NOT NULL DEFAULT 'not_initiated';

-- AlterTable
ALTER TABLE "llm_usage_logs" ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "paper_title" TEXT,
ADD COLUMN     "project_name" TEXT;

-- AlterTable
ALTER TABLE "user_projects" ADD COLUMN     "application_domains" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "boolean_query" TEXT,
ADD COLUMN     "constraints" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "contribution_types" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "expanded_keywords" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "intent_processed_status" "ProcessingStatus" NOT NULL DEFAULT 'not_initiated',
ADD COLUMN     "is_deleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "keywords_seed" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "methodologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "problem_statement" TEXT,
ADD COLUMN     "search_queries" JSONB,
ADD COLUMN     "search_query_processing_status" "ProcessingStatus" NOT NULL DEFAULT 'not_initiated';

-- CreateTable
CREATE TABLE "background_jobs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "project_id" TEXT,
    "paper_id" TEXT,
    "job_type" "JobType" NOT NULL,
    "bull_job_id" TEXT,
    "status" "JobStatus" NOT NULL DEFAULT 'PENDING',
    "failure_reason" TEXT,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "background_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "money_transactions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'INR',
    "credits_amount" DECIMAL(10,4) NOT NULL,
    "provider" VARCHAR(20) NOT NULL DEFAULT 'RAZORPAY',
    "provider_transaction_id" TEXT,
    "provider_payment_id" TEXT,
    "status" "TransactionStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "money_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "background_jobs_user_id_idx" ON "background_jobs"("user_id");

-- CreateIndex
CREATE INDEX "background_jobs_project_id_idx" ON "background_jobs"("project_id");

-- CreateIndex
CREATE INDEX "background_jobs_user_id_status_idx" ON "background_jobs"("user_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "money_transactions_provider_transaction_id_key" ON "money_transactions"("provider_transaction_id");

-- CreateIndex
CREATE INDEX "money_transactions_user_id_idx" ON "money_transactions"("user_id");

-- CreateIndex
CREATE INDEX "money_transactions_provider_transaction_id_idx" ON "money_transactions"("provider_transaction_id");

-- CreateIndex
CREATE INDEX "money_transactions_status_idx" ON "money_transactions"("status");

-- AddForeignKey
ALTER TABLE "money_transactions" ADD CONSTRAINT "money_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
