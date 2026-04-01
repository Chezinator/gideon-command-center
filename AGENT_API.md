# Gideon Command Center - Agent Integration API

This document describes how external agents (Manus, Gideon, etc.) can integrate with the Command Center via REST API and Supabase real-time subscriptions.

## Architecture Overview

The Command Center has three main integration points:

1. **REST API (tRPC)** - For creating, updating, and deleting tasks programmatically
2. **Supabase Real-Time** - For subscribing to task and message updates in real-time
3. **Telegram Notifications** - For notifying Sanchez of important events

## REST API Endpoints

All endpoints are exposed through tRPC at `/api/trpc/[procedure]`

### Create Task

**Endpoint:** `POST /api/trpc/task.create`

**Body:**
```json
{
  "title": "Task title",
  "description": "Detailed description",
  "project": "dayhaven" | "dzinr",
  "assignee": "gideon" | "manus" | "sanchez" | "content-agent" | "research-agent",
  "priority": "low" | "medium" | "high",
  "cost_usd": 0.00
}
```

**Response:**
```json
{
  "id": "uuid",
  "title": "Task title",
  "description": "Detailed description",
  "status": "backlog",
  "project": "dayhaven",
  "assignee": "manus",
  "priority": "high",
  "cost_usd": 0.00,
  "created_at": "2026-04-01T13:52:00Z",
  "updated_at": "2026-04-01T13:52:00Z",
  "created_by": "gideon"
}
```

### Update Task

**Endpoint:** `POST /api/trpc/task.update`

**Body:**
```json
{
  "id": "uuid",
  "status": "todo" | "in_progress" | "done" | "backlog" (optional),
  "assignee": "manus" (optional),
  "priority": "high" (optional),
  "cost_usd": 150.50 (optional)
}
```

**Response:** Updated task object (same schema as Create)

### Delete Task

**Endpoint:** `POST /api/trpc/task.delete`

**Body:**
```json
{
  "id": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "deleted_id": "uuid"
}
```

### List Tasks

**Endpoint:** `GET /api/trpc/task.list`

**Query Parameters:**
- `project` (optional): Filter by project ("dayhaven" or "dzinr")
- `status` (optional): Filter by status

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "...",
    // ... full task object
  }
]
```

## Supabase Real-Time Integration

### Subscribe to Task Changes

```typescript
import { supabase } from '@supabase/supabase-js'

const client = supabase.createClient(
  'https://iutjaqdczinobmndqatj.supabase.co',
  'sb_publishable_CFkVnm0svWIa8ziFwxAczA_NP7f5WUY'
)

const subscription = client
  .from('tasks')
  .on('*', (payload) => {
    console.log('Task changed:', payload.new)
  })
  .subscribe()

// Cleanup
subscription.unsubscribe()
```

### Database Schema

**tasks table:**
```sql
id: UUID (primary key)
source: TEXT (default: 'dashboard')
type: TEXT (default: 'task')
payload: JSONB {
  title: string,
  description: string,
  project: 'dayhaven' | 'dzinr',
  priority: 'low' | 'medium' | 'high',
  cost_usd: number
}
status: TEXT ('backlog' | 'todo' | 'in_progress' | 'done')
assigned_to: TEXT ('gideon' | 'manus' | 'sanchez' | 'content-agent' | 'research-agent')
result: JSONB (optional, for task results/output)
created_at: TIMESTAMP
updated_at: TIMESTAMP
created_by: TEXT
updated_by: TEXT
```

**agent_chat table:** (already exists)
```sql
id: UUID
task_id: UUID (foreign key to tasks)
agent_id: TEXT
sender: TEXT ('agent' | 'user' | 'system')
message: TEXT
cost_usd: NUMERIC (optional)
created_at: TIMESTAMP
```

## Manus Integration Example

Manus can schedule automated task creation and status updates:

```python
import requests
import json
import os

TRPC_BASE = "http://localhost:3000/api/trpc"

def create_task(title, description, project, assignee, priority='medium'):
    """Create a new task via tRPC"""
    response = requests.post(
        f"{TRPC_BASE}/task.create",
        json={
            "title": title,
            "description": description,
            "project": project,
            "assignee": assignee,
            "priority": priority,
            "cost_usd": 0
        }
    )
    return response.json()

def update_task_status(task_id, new_status):
    """Update task status"""
    response = requests.post(
        f"{TRPC_BASE}/task.update",
        json={
            "id": task_id,
            "status": new_status,
            "updated_by": "manus"
        }
    )
    return response.json()

# Example: Create a task
task = create_task(
    title="Email parsing system",
    description="Implement system to parse incoming emails",
    project="dayhaven",
    assignee="manus",
    priority="high"
)
task_id = task["id"]

# Example: Update status when task is done
update_task_status(task_id, "done")
```

## Gideon Integration Example

Gideon can monitor tasks and read from Supabase directly:

```typescript
import { supabase } from '@supabase/supabase-js'

// Connect to Supabase
const client = supabase.createClient(
  'https://iutjaqdczinobmndqatj.supabase.co',
  'sb_secret_rEV0jxzMfqxTaMt_DsJpA_uqsLFVSf'
)

// Subscribe to all task changes
client
  .from('tasks')
  .on('INSERT', (payload) => {
    console.log('New task assigned:', payload.new)
    // Process new task...
  })
  .on('UPDATE', (payload) => {
    console.log('Task updated:', payload.new)
    // Handle status change...
  })
  .subscribe()

// Query tasks programmatically
const { data: tasks } = await client
  .from('tasks')
  .select('*')
  .eq('assigned_to', 'gideon')
  .eq('status', 'todo')
```

## Telegram Notifications

When tasks are created, assigned, or status changes occur, automatic notifications are sent to Sanchez (7968439876):

```
📝 New task: "Email parsing system"
Project: dayhaven
Priority: high
Assigned to: manus

👤 Task "Email parsing system" assigned to manus

⏳ Task "Email parsing system" moved to in_progress
(was: todo)

✅ Task "Email parsing system" moved to done
(was: in_progress)
```

## Authentication & Security

Currently using simple session-based auth with a shared password:

- **Password:** `gideon2024` (for demo)
- **Session Storage:** localStorage with 24-hour expiry
- **Production:** Implement proper OAuth/JWT

For production deployment, update `lib/auth.ts` with proper authentication.

## Rate Limiting & Quotas

- No rate limiting currently implemented
- Production deployment should add rate limiting
- Supabase free tier includes:
  - 50,000 rows storage
  - 1GB bandwidth
  - Realtime connections

## Troubleshooting

### Tasks not appearing in dashboard
- Check Supabase connection: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Verify RLS policies allow read access
- Check browser console for errors

### Real-time updates not working
- Ensure realtime is enabled in Supabase: `ALTER PUBLICATION supabase_realtime ADD TABLE tasks`
- Check WebSocket connection in browser Network tab
- Verify table has realtime enabled

### Telegram notifications not sent
- Check `telegram_notifications` table for error logs
- Verify recipient ID is correct: `7968439876`
- Implement actual Telegram API integration (currently logs only)

## Future Enhancements

1. **Email Integration** - Create tasks from incoming emails (via Gmail/Outlook API)
2. **Slack Integration** - Notify team in Slack instead of/in addition to Telegram
3. **Webhooks** - External systems can POST to a webhook URL
4. **Activity Log** - Track all changes with audit trail
5. **Permissions** - Role-based access control (RBAC)
6. **Multi-workspace** - Support multiple isolated workspaces
7. **Custom Fields** - Extensible task schema
8. **Task Dependencies** - Link related tasks
9. **Templates** - Reusable task templates
10. **Zapier Integration** - Connect to 5000+ apps via Zapier
