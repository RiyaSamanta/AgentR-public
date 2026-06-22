# Status Descriptions

## 1. Background Job Status (JobStatus)
Used for tracking the lifecycle of asynchronous background jobs in the `background_jobs` table:
*   `PENDING`: Job is queued and waiting to pick up.
*   `PROCESSING`: Job is currently running.
*   `COMPLETED`: Job finished successfully.
*   `FAILED`: Job failed due to a technical error.
*   `FAILED_NO_CREDITS`: Job failed specifically because the user ran out of credits.
*   `FAILED_ORPHAN`: Job failed because the associated resource (project or paper) was deleted by the user before processing could complete.

## 2. Job Types (JobType)
Categorizes what kind of work the background job is doing:
*   `PROJECT_INIT_INTENT`: Stage 1 - Processing user idea into a problem statement (Intent Decomposition).
*   `PROJECT_INIT_QUERY`: Stage 2 - Generating search queries from the intent.
*   `PAPER_SCORING`: Stage 3 - Analyzing and scoring a specific paper.
*   `SEND_EMAIL`: General utility for sending emails.

## 3. Stage Status (ProcessingStatus)
Used in the `user_projects` table to track the high-level progress of specific stages (Intent and Query Generation), and in the `candidate_papers` table to track paper processing lifecycle:

**For Projects:**
*   `NOT_INITIATED`: Stage hasn't started yet (first attempt).
*   `RE_INITIATED`: Stage is being retried after a previous failure.
*   `UNDER_PROCESSING`: Work is currently in progress.
*   `EVALUATED`: Work completed successfully.
*   `FAILED_INSUFFICIENT_CREDITS`: Failed due to lack of credits.
*   `FAILED_OTHER`: Failed due to other reasons (e.g., API error).

**For Papers:**
*   `NOT_INITIATED`: Paper created, not yet processed by LLM (first attempt).
*   `RE_INITIATED`: Paper processing is being retried after a previous failure.
*   `UNDER_PROCESSING`: LLM analysis in progress.
*   `EVALUATED`: Successfully analyzed and scored by LLM.
*   `FAILED_INSUFFICIENT_CREDITS`: Failed due to lack of credits.
*   `FAILED_OTHER`: Failed due to API error or other technical issues.

---

## 4. Status Lifecycle & Synchronization

This section explains how the three status types work together to track work from start to finish.

### 4.1 Project Processing Lifecycle

When a user creates a project and triggers processing:

#### Stage 1: Intent Decomposition

**Background Job:**
1. Job created: `JobType = PROJECT_INIT_INTENT`, `JobStatus = PENDING`
2. Worker picks up: `JobStatus = PROCESSING`
3. Worker checks: Is project deleted? → If yes: `JobStatus = FAILED_ORPHAN`, exit
4. Worker calls LLM
5. On success: `JobStatus = COMPLETED`
6. On failure: `JobStatus = FAILED` or `FAILED_NO_CREDITS`

**Project Status (synchronized):**
1. Before job starts: `intentProcessedStatus = NOT_INITIATED`
2. When worker starts: `intentProcessedStatus = UNDER_PROCESSING`
3. On success: `intentProcessedStatus = EVALUATED`
4. On failure: `intentProcessedStatus = FAILED_INSUFFICIENT_CREDITS` or `FAILED_OTHER`

**Synchronization Rule:** The worker updates BOTH the background job status AND the project's `intentProcessedStatus` field.

#### Stage 2: Query Generation

Same pattern as Stage 1, but uses:
- `JobType = PROJECT_INIT_QUERY`
- `searchQueryProcessedStatus` field in project

---

### 4.2 Paper Processing Lifecycle

When a user adds a paper and triggers scoring:

**Background Job:**
1. Job created: `JobType = PAPER_SCORING`, `JobStatus = PENDING`
2. Worker picks up: `JobStatus = PROCESSING`
3. Worker checks: Is paper deleted? Is project deleted? → If yes: `JobStatus = FAILED_ORPHAN`, exit
4. Worker calls LLM
5. On success: `JobStatus = COMPLETED`
6. On failure: `JobStatus = FAILED` or `FAILED_NO_CREDITS`

**Paper Status (synchronized):**
1. When paper created: `processingStatus = NOT_INITIATED`
2. When worker starts: `processingStatus = UNDER_PROCESSING`
3. On success: `processingStatus = EVALUATED`
4. On failure: `processingStatus = FAILED_INSUFFICIENT_CREDITS` or `FAILED_OTHER`

**Synchronization Rule:** The worker updates BOTH the background job status AND the paper's `processingStatus` field.

---

### 4.3 Status Mapping Table

| Background Job Status | Project/Paper Status | Meaning |
|----------------------|---------------------|---------|
| `PENDING` | `NOT_INITIATED` or `UNDER_PROCESSING` | Job queued, waiting to start |
| `PROCESSING` | `UNDER_PROCESSING` | Worker is actively processing |
| `COMPLETED` | `EVALUATED` | Successfully completed |
| `FAILED_NO_CREDITS` | `FAILED_INSUFFICIENT_CREDITS` | Failed due to insufficient credits |
| `FAILED` | `FAILED_OTHER` | Failed due to technical error |
| `FAILED_ORPHAN` | (unchanged) | Resource was deleted, no status update |

---

### 4.4 Key Synchronization Rules

1. **Background Job is the source of truth for job execution**
   - Tracks whether the job is running, completed, or failed
   - Used for job recovery and monitoring

2. **ProcessingStatus is the source of truth for resource state**
   - Tracks whether the project/paper has been processed
   - Used for UI display and business logic

3. **Both are updated atomically**
   - Worker updates both in the same transaction
   - Ensures consistency between job tracking and resource state

4. **Orphan Detection**
   - Worker checks `isDeleted` flag before processing
   - If deleted: Job marked as `FAILED_ORPHAN`, resource status unchanged
   - Prevents wasted LLM API calls

---

### 4.5 Example: Complete Paper Processing Flow

```
User Action: Add paper to project
↓
System: Create paper record
  - processingStatus = NOT_INITIATED
↓
System: Create background job
  - JobType = PAPER_SCORING
  - JobStatus = PENDING
↓
Worker: Pick up job
  - Update: JobStatus = PROCESSING
↓
Worker: Check orphan status
  - Is paper.isDeleted = true? → Yes: JobStatus = FAILED_ORPHAN, EXIT
  - Is project.isDeleted = true? → Yes: JobStatus = FAILED_ORPHAN, EXIT
  - No: Continue
↓
Worker: Update paper status
  - Update: processingStatus = UNDER_PROCESSING
↓
Worker: Call LLM API
  - Success? → Continue
  - No credits? → JobStatus = FAILED_NO_CREDITS, processingStatus = FAILED_INSUFFICIENT_CREDITS, EXIT
  - Error? → JobStatus = FAILED, processingStatus = FAILED_OTHER, EXIT
↓
Worker: Save results to paper
  - Update: processingStatus = EVALUATED
  - Update: JobStatus = COMPLETED
↓
Done: Paper is now scored and ready for user
```

---

### 4.6 Troubleshooting

**Q: Background job shows COMPLETED but project status is NOT_INITIATED?**
- A: Worker failed to update project status. Check worker logs.

**Q: Paper status is UNDER_PROCESSING but no background job exists?**
- A: Job was deleted or system crashed. Create new job or reset paper status.

**Q: Background job is FAILED_ORPHAN but resource still exists?**
- A: Resource was deleted and then restored. This is expected behavior.

**Q: Multiple background jobs for same resource?**
- A: System allows retries. Check `attempts` field. Latest job is the active one.

---

### 4.8 Retry & Reinitiation Rules

This section explains which states allow reprocessing and how to retry failed jobs.

> **🎯 CRITICAL DESIGN DECISION:**
> 
> **All resume/retry operations use FRESH TRIGGER approach:**
> - ✅ Create NEW background job (don't reuse old job from job list)
> - ✅ Set resource status to RE_INITIATED (not NOT_INITIATED)
> - ✅ Worker processes from scratch (no partial resume)
> - ✅ Applies to ALL stages: Intent, Queries, Paper Scoring
> 
> **Why not resume from job DB?**
> - Simpler logic and clearer status flow
> - Each attempt is independent and idempotent
> - No ambiguous "partially completed" states
> - Easier debugging and error handling
> - LLM calls are stateless (no benefit from resume)

#### States That Allow Reinitiation

> **⚠️ RESUME POLICY:**
> 
> **Resume/Retry is ONLY allowed from FAILED states:**
> - ✅ `FAILED_INSUFFICIENT_CREDITS` - User can add credits and retry
> - ✅ `FAILED_OTHER` - User can retry after technical error
> 
> **Resume is NOT allowed from:**
> - ❌ `NOT_INITIATED` - Use normal trigger (not resume)
> - ❌ `RE_INITIATED` - Already being retried, wait for completion
> - ❌ `UNDER_PROCESSING` - Job is running, wait for completion
> - ❌ `EVALUATED` - Use "Reprocess" (different from resume)

| ProcessingStatus | Can Resume? | Action | Notes |
|------------------|-------------|--------|-------|
| `NOT_INITIATED` | ❌ No | Use normal trigger | Not a resume, just start processing |
| `RE_INITIATED` | ❌ No | Wait for completion | Retry already in progress |
| `UNDER_PROCESSING` | ❌ No | Wait for completion | Job currently running |
| `EVALUATED` | ❌ No | Use "Reprocess" instead | Different action, not resume |
| `FAILED_INSUFFICIENT_CREDITS` | ✅ **Yes** | Add credits → Resume | **Valid resume case** |
| `FAILED_OTHER` | ✅ **Yes** | Click Resume button | **Valid resume case** |

#### Background Job States That Allow Retry

| JobStatus | Can Retry? | How to Retry | Notes |
|-----------|------------|--------------|-------|
| `PENDING` | ⚠️ No | Job will run automatically | Already queued |
| `PROCESSING` | ⚠️ No | Wait for completion | Currently running |
| `COMPLETED` | ✅ Yes | Create new job | Can reprocess if needed |
| `FAILED` | ✅ Yes | Create new job | Safe to retry |
| `FAILED_NO_CREDITS` | ✅ Yes | Add credits, create new job | User must add credits first |
| `FAILED_ORPHAN` | ❌ No | Resource was deleted | Cannot retry deleted resources |

---

#### Reinitiation Workflows

**For Projects (Intent or Query Stage):**

```
Current State: FAILED_INSUFFICIENT_CREDITS
↓
User Action: Add credits to account
↓
System Action: Create new background job
  - JobType = PROJECT_INIT_INTENT (or PROJECT_INIT_QUERY)
  - JobStatus = PENDING
↓
System: Set project status to RE_INITIATED
  - intentProcessedStatus = RE_INITIATED (or searchQueryProcessedStatus)
↓
Worker: Process normally
```

**For Papers:**

```
Current State: FAILED_OTHER
↓
User Action: Click "Retry" button
↓
System Action: Create new background job
  - JobType = PAPER_SCORING
  - JobStatus = PENDING
↓
System: Set paper status to RE_INITIATED
  - processingStatus = RE_INITIATED
↓
Worker: Process normally
```

**Reprocessing Completed Work:**

```
Current State: EVALUATED
↓
User Action: Click "Reprocess" button
↓
System Action: Create new background job
  - JobType = (appropriate type)
  - JobStatus = PENDING
↓
System: Set status to RE_INITIATED
  - processingStatus = RE_INITIATED
↓
Worker: Process normally (overwrites previous results)
```

---

#### Special Cases

**1. Job Stuck in PROCESSING:**
- **Cause:** Worker crashed or system restarted
- **Detection:** Job has been PROCESSING for > 10 minutes
- **Solution:** 
  - Mark old job as FAILED
  - Reset resource status to NOT_INITIATED
  - Create new background job

**2. Job Stuck in PENDING:**
- **Cause:** Worker queue is full or worker is down
- **Detection:** Job has been PENDING for > 5 minutes
- **Solution:**
  - Check worker status
  - If worker is running: Wait (job will process)
  - If worker is down: Restart worker

**3. Multiple Jobs for Same Resource:**
- **Cause:** User clicked retry multiple times
- **Detection:** Multiple PENDING jobs for same resource
- **Solution:**
  - Cancel all but the latest job
  - Let latest job process

**4. FAILED_ORPHAN Jobs:**
- **Cause:** Resource was deleted while job was pending
- **Detection:** JobStatus = FAILED_ORPHAN
- **Solution:**
  - Cannot retry (resource is deleted)
  - If resource was restored: Create new job manually

---

#### API Endpoints for Retry

**Resume Failed Job (STRICT VALIDATION):**
```http
POST /v1/jobs/:jobId/resume
```
**Validation Rules:**
- ✅ Only works for `FAILED_INSUFFICIENT_CREDITS` and `FAILED_OTHER` states
- ❌ Returns 400 error for any other state
- ✅ Creates new job with same parameters
- ✅ Sets resource status to RE_INITIATED

**Error Response for Invalid State:**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_STATE_FOR_RESUME",
    "message": "Resume is only allowed from FAILED states",
    "details": {
      "currentStatus": "EVALUATED",
      "allowedStatuses": ["FAILED_INSUFFICIENT_CREDITS", "FAILED_OTHER"]
    }
  }
}
```

**Cancel Stuck Job:**
```http
POST /v1/jobs/:jobId/cancel
```
- Only works for PENDING, PROCESSING states
- Marks job as FAILED
- Resets resource status to NOT_INITIATED

**Reprocess Completed Resource (Different from Resume):**
```http
POST /v1/user-projects/:projectId/reprocess-intent
POST /v1/user-projects/:projectId/reprocess-queries
POST /v1/papers/:paperId/reprocess
```
- Works for EVALUATED status only
- Creates new background job
- Sets status to RE_INITIATED
- Overwrites previous results

---

#### Business Rules for Retry

1. **Credit Check Before Retry:**
   - System checks user credits before creating new job
   - If insufficient: Return error immediately
   - Don't create job that will fail

2. **Rate Limiting:**
   - Maximum 3 retries per resource per hour
   - Prevents abuse and infinite retry loops

3. **Automatic Retry (Worker Level):**
   - Worker retries FAILED jobs automatically (up to 3 attempts)
   - Exponential backoff: 1min, 5min, 15min
   - After 3 attempts: Job stays FAILED, user must manually retry

4. **Status Reset on Retry (Fresh Trigger Approach):**
   - Always create NEW background job (never reuse old job)
   - Set ProcessingStatus to RE_INITIATED (not NOT_INITIATED)
   - Clears previous error messages and results
   - Worker processes from scratch (no partial resume)
   - Ensures clean slate for new attempt
   - Applies to ALL stages and job types
   - RE_INITIATED helps track retry attempts and improves UX

5. **Orphan Jobs Cannot Be Retried:**
   - FAILED_ORPHAN is a terminal state
   - Resource must be recreated to retry
   - Prevents confusion and data inconsistency

6. **Strict Resume Policy (CRITICAL):**
   - Resume is ONLY allowed from FAILED states
   - Valid resume states: FAILED_INSUFFICIENT_CREDITS, FAILED_OTHER
   - NOT_INITIATED: Use normal trigger (not resume)
   - UNDER_PROCESSING/RE_INITIATED: Wait for completion
   - EVALUATED: Use "Reprocess" action (different from resume)
   - Backend MUST validate state before allowing resume
   - Frontend MUST only show "Resume" button for FAILED states
