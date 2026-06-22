# Scripts Directory

Utility scripts for database management and seeding.

---

## 📁 Available Scripts

### 1. `seed-mandatory-data.ts` ⭐ **REQUIRED**

**Purpose**: Seeds essential configuration data required for the system to function.

**What it seeds**:
- LLM model pricing (gpt-5-mini)
- Credits multiplier (1 USD = 100 Credits)
- Default signup credits (50 credits)

**When to run**:
- ✅ **MANDATORY** after initial database migration
- ✅ After resetting the database
- ✅ Before starting the application for the first time

**How to run**:
```bash
cd literature-review-backend
tsx scripts/seed-mandatory-data.ts
```

**Expected output**:
```
🌱 Starting mandatory data seeding...
🔌 Connecting to DB: ...

🧹 Clearing existing configuration data...
✅ Cleared: llm_model_pricing, credits_multiplier_history, default_credits_history

Pricing Seeding:
✅ Pricing added for gpt-5-mini

Multiplier Config:
✅ Created active Multiplier (100.0)

Default Credits Config:
✅ Created active Default Credits (50.0)

🎉 Seeding completed successfully!
```

**⚠️ WARNING**: This script **CLEARS** existing configuration data before seeding!

---

### 2. `manage-db.ts`

**Purpose**: Database backup and restore utility.

**Features**:
- Create timestamped JSON backups of entire database
- Restore database from backup files
- List all available backups

**When to use**:
- ✅ Before making risky database changes
- ✅ Before running migrations
- ✅ Regular backups (recommended: daily)
- ✅ Before deploying to production

**How to run**:

#### Create a Backup
```bash
cd literature-review-backend
tsx scripts/manage-db.ts backup
```

**Output**: Creates `backups/backup-YYYY-MM-DDTHH-MM-SS.json`

#### List All Backups
```bash
tsx scripts/manage-db.ts list
```

#### Restore from Backup
```bash
tsx scripts/manage-db.ts restore backups/backup-2026-01-12T05-37-23.json
```

**⚠️ WARNING**: Restore will **OVERWRITE** all existing data!

**What gets backed up**:
- All 12 database tables
- Configuration (pricing, credits multiplier, default credits)
- User data (users, tokens, projects, papers)
- Usage logs and transactions

---

## 🚀 Quick Start Guide

### First-Time Setup

After running database migrations, you **MUST** seed mandatory data:

```bash
# 1. Run migrations
npx prisma migrate deploy

# 2. Seed mandatory data (REQUIRED)
tsx scripts/seed-mandatory-data.ts

# 3. (Optional) Create initial backup
tsx scripts/manage-db.ts backup
```

---

## 📋 Common Workflows

### Before Making Database Changes
```bash
# Create backup
tsx scripts/manage-db.ts backup

# Make your changes...

# If something goes wrong, restore
tsx scripts/manage-db.ts restore backups/backup-YYYY-MM-DD.json
```

### Resetting Database to Fresh State
```bash
# 1. Reset database
npx prisma migrate reset

# 2. Re-seed mandatory data
tsx scripts/seed-mandatory-data.ts
```

### Regular Maintenance
```bash
# Weekly: Create backup
tsx scripts/manage-db.ts backup

# Monthly: Clean up old backups manually
# (Keep last 4-5 backups, delete older ones)
```

---

## 🔧 Troubleshooting

### "Cannot find module" errors
```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate
```

### "Database connection failed"
- Check `.env` file has correct `DATABASE_URL`
- Ensure PostgreSQL is running
- Verify database exists

### "Seeding failed"
- Ensure database migrations are up to date: `npx prisma migrate deploy`
- Check database is empty or run with `--force` flag

---

## 📝 Notes

- **Backup files** are stored in `literature-review-backend/backups/`
- **Backup format**: JSON (human-readable)
- **Backup size**: Depends on data volume (typically 10KB - 10MB)
- **Restore is transactional**: All-or-nothing (safe)

---

## ⚠️ Important Warnings

1. **seed-mandatory-data.ts** clears existing configuration data
2. **manage-db.ts restore** overwrites ALL database data
3. Always create a backup before destructive operations
4. Test restore process periodically to ensure backups work

---

## 🆘 Need Help?

See main documentation:
- [Setup Guide](../documentation/06_SETUP.md)
- [Database Documentation](../documentation/04_DATABASE.md)
- [Troubleshooting](../documentation/07_TROUBLESHOOTING.md)
