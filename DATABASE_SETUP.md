# OpenVerb Demo - Database Setup

This document explains how to set up the Neon PostgreSQL database to track demo executions.

## Prerequisites

- A Neon PostgreSQL database (free tier works)
- Database connection string from your Neon dashboard

## Setup Instructions

### 1. Set Environment Variable

**For local development:**

1. Copy the example env file:
   \`\`\`bash
   cp .env.example .env.local
   \`\`\`

2. Edit `.env.local` and add your Neon database URL:
   \`\`\`env
   DEMO_DATABASE_URL="your_neon_connection_string_here"
   \`\`\`

**For production (Vercel):**

Add the environment variable in your Vercel project:
- Go to Settings → Environment Variables
- Add `DEMO_DATABASE_URL` with your Neon connection string
- Deploy the app

> Note: This is separate from your main website's `DATABASE_URL` to keep demo data isolated from production.

### 2. Run Database Migration

The SQL script `scripts/create-demo-executions-table.sql` creates the necessary table and indexes.

You can run this script directly in the Neon SQL Editor, or use the v0 script runner.

The script creates:
- `demo_executions` table to store all AI action executions
- Indexes for efficient querying by session, date, provider, and status
- `demo_execution_stats` view for analytics

### 3. Table Schema

**demo_executions table:**
- `id` - Unique identifier for each execution
- `session_id` - Groups executions from the same user session
- `user_command` - The natural language command from the user
- `provider` - AI provider used (openai, anthropic, grok)
- `actions` - The OpenVerb actions generated (JSONB)
- `execution_results` - Results from executing the actions (JSONB)
- `status` - 'success' or 'error'
- `error` - Error message if status is 'error'
- `execution_time_ms` - Time taken to process the request
- `created_at` - Timestamp of execution
- `user_agent` - Browser/client information
- `ip_address` - Client IP address

## What Gets Logged

Every time a user sends a command in the demo app:
1. The command text is logged
2. The AI provider used is recorded
3. The generated OpenVerb actions are stored as JSON
4. Success/failure status is tracked
5. Execution time is measured
6. Session is tracked to group related commands

## Analytics View

Use the `demo_execution_stats` view to see aggregated statistics:

\`\`\`sql
SELECT * FROM demo_execution_stats;
\`\`\`

This shows:
- Daily execution counts by provider
- Average execution times
- Success/error rates

## Privacy Note

IP addresses and user agents are collected for basic analytics. No personally identifiable information is stored. Each session is identified by a random session ID generated in the browser.

## Querying Examples

Get all executions from today:
\`\`\`sql
SELECT * FROM demo_executions 
WHERE created_at > CURRENT_DATE 
ORDER BY created_at DESC;
\`\`\`

Get most popular commands:
\`\`\`sql
SELECT user_command, COUNT(*) as count 
FROM demo_executions 
GROUP BY user_command 
ORDER BY count DESC 
LIMIT 10;
\`\`\`

Get average execution time by provider:
\`\`\`sql
SELECT provider, AVG(execution_time_ms) as avg_time_ms 
FROM demo_executions 
WHERE status = 'success' 
GROUP BY provider;
