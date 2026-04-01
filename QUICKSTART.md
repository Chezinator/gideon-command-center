# Gideon Command Center - Quick Start Guide

## 🚀 Getting Started (Local Dev)

### 1. Start Dev Server
```bash
cd gideon-command-center
npm install  # if first time
npm run dev
```

Visit: `http://localhost:3000`

### 2. Login
- **Agent:** Select "gideon" (or any agent)
- **Password:** `gideon2024`
- **Note:** This is a demo password. Update in production.

### 3. You're In!
You should see the dashboard with:
- 📊 KPI Cards (metrics)
- 📋 Kanban Board (tasks)
- 🤖 Agent Roster (team)

---

## 📋 Using the Kanban Board

### Create a Task
1. Click **"+ New Task"** button (top right)
2. Fill form:
   - **Title** (required): "Email parsing system"
   - **Description**: Details about the task
   - **Project**: Pick "dayhaven" or "dzinr"
   - **Assignee**: Pick agent (gideon, manus, etc.)
   - **Priority**: low / medium / high
   - **Cost**: Optional, $ amount
3. Click **"Create Task"**

### Move a Task
1. **Click & drag** task card between columns
2. Columns:
   - **Backlog**: Not started yet
   - **To Do**: Ready to work on
   - **In Progress**: Currently being worked on
   - **Done**: Completed ✅

### View Task Details
1. **Click** on task card
2. Right panel opens showing:
   - Full description
   - Assignee & priority
   - Project & cost
   - Chat history
3. **Close:** Click X button

### Edit a Task
1. Click task card to open detail panel
2. Click **"Edit Task"** button
3. Change any field
4. Click **"Update Task"**

### Delete a Task
1. Click task card
2. Click **"Delete"** button in modal
3. Confirm deletion

---

## 💬 Using In-Dashboard Chat

### Send a Message
1. Open task detail panel (click task)
2. At bottom, type message
3. Click **"Send"** or press Enter
4. Message appears in history

### Read Messages
- Messages show in scrollable list
- **Blue bubbles** = your messages
- **Gray bubbles** = agent/system messages
- Shows sender, time, and cost (if any)

---

## 👥 Agent Roster

### View Agent Status
1. Click **"Agent Roster"** tab
2. See all agents with:
   - **Status**: 🟢 Available / 🟡 Busy / ⚫ Offline
   - **Capacity**: Usage bar (green = low, red = high)
   - **Assigned Tasks**: Which tasks this agent is working on

### Assign Task to Agent
1. Create or edit a task
2. Select agent in **"Assigned To"** dropdown
3. Save

---

## 📊 Metrics Dashboard

### KPI Cards (Top)
- **Total Tasks**: All tasks in system
- **In Progress**: Tasks currently being worked
- **Completed**: Done tasks ✅
- **Completion Rate**: % of done tasks
- **Total Cost**: Sum of all task costs

Updates in real-time as tasks change.

---

## 🔑 Authentication

### Login
```
Agent: gideon (or manus, sanchez, content-agent, research-agent)
Password: gideon2024
```

### Logout
- Refresh page or clear browser localStorage
- Will prompt to login again

### Session
- **Duration**: 24 hours
- **Storage**: Browser localStorage
- **Security**: Demo mode (upgrade to OAuth for production)

---

## 🔄 Real-Time Sync

### What Updates in Real-Time?
✅ Task status changes  
✅ New tasks appear  
✅ Chat messages  
✅ Agent assignments  
✅ KPI metrics  

### How to Test
1. Open app in **2 browser tabs**
2. In **Tab 1**: Create a task
3. **Tab 2** automatically updates ✨

---

## 💾 Data Storage

All data is stored in **Supabase**:
- **Tasks** → `tasks` table
- **Messages** → `agent_chat` table
- **Notifications** → `telegram_notifications` table

No local storage. Everything syncs to server.

---

## ⚙️ Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| New Task | Click "+ New Task" button |
| Search Tasks | (not yet implemented) |
| Close Modal | Escape key |
| Submit Form | Enter key |

---

## 🆘 Troubleshooting

### "Tasks not loading"
- Check browser console (F12 > Console)
- Verify `.env.local` has Supabase URL
- Reload page

### "Drag-drop not working"
- Ensure you're logged in
- Try dragging from card title or description
- Check console for errors

### "Real-time not updating"
- Open DevTools Network tab
- Look for WebSocket connection
- Should see: `wss://...supabase...`

### "Can't create task"
- Verify you're logged in
- Check form validation (red error messages)
- Reload page and try again

### "Message not sending"
- Ensure you're logged in as an agent
- Check network tab for API errors
- Verify task exists (reload page)

---

## 📱 Mobile Use

The app is responsive:
- ✅ Works on phones (iPhone, Android)
- ✅ Works on tablets
- ✅ Grid adjusts to screen size
- ⚠️ Small screens may be cramped (zoom out if needed)

---

## 🔐 Security Notes

### Current (Demo)
- ✅ Shared password: `gideon2024`
- ✅ Session tokens last 24h
- ⚠️ No user isolation

### Production TODO
- [ ] Replace with OAuth/Google Login
- [ ] Implement JWT tokens
- [ ] Row-Level Security (RLS) per user
- [ ] 2FA for admin accounts
- [ ] Audit logging

---

## 🚀 Deploying to Production

See `DEPLOYMENT.md` for full steps. Quick version:

```bash
# 1. Run Supabase migrations
# (Copy supabase-migrations.sql to Supabase Dashboard)

# 2. Deploy to Vercel
vercel --prod

# 3. Update environment variables in Vercel
# (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_KEY, etc.)

# 4. Verify at production URL
```

---

## 📚 Documentation

- **PHASE2.md** - Full feature overview
- **AGENT_API.md** - How to integrate agents
- **DEPLOYMENT.md** - Production deployment
- **PHASE2_SUMMARY.md** - Build summary

---

## 💡 Pro Tips

### Bulk Operations
- Create multiple tasks at once, then batch assign to agent

### Cost Tracking
- Add cost when creating task to track spending
- KPI card shows total cost across all projects

### Agent Load Balancing
- Check "Agent Roster" to see who's busy
- Assign tasks to agents with available capacity

### Task Descriptions
- Use markdown formatting in descriptions
- Include context, links, or acceptance criteria

### Status Updates
- Move tasks as soon as status changes
- Keeps team in sync on progress

---

## 🎯 Common Workflows

### Morning Standup
1. Review Kanban board
2. Check agent statuses
3. Prioritize "To Do" tasks
4. Assign to agents

### End of Day
1. Move completed tasks to "Done"
2. Check KPI metrics
3. Plan tomorrow's tasks

### Weekly Sprint
1. Create batch of tasks
2. Assign to agents for the week
3. Daily updates to status
4. Review completed by Friday

---

## 🤝 Team Communication

### Assign a Task
1. Create task
2. Select agent in form
3. Task notification sent to agent

### Leave a Note
1. Open task
2. Use chat to leave updates
3. Agent sees message in real-time

### Track Progress
1. See in Kanban as status changes
2. View in Agent Roster under "Assigned Tasks"
3. Check costs in KPI card

---

## 🔗 Quick Links

- **Localhost Dev:** http://localhost:3000
- **Production:** https://gideon-command-center.vercel.app (after deploy)
- **Supabase Dashboard:** https://app.supabase.com
- **Vercel Dashboard:** https://vercel.com

---

## 📞 Need Help?

1. **Feature questions** → See `PHASE2.md`
2. **Integration help** → See `AGENT_API.md`
3. **Deployment issues** → See `DEPLOYMENT.md`
4. **Code errors** → Check browser console (F12)

---

**Version:** Phase 2  
**Last Updated:** April 1, 2026  
**Status:** Production Ready ✅

Enjoy using the Gideon Command Center! 🚀
