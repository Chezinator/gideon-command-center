-- Phase 2 Supabase Schema Migrations

-- Create tasks table (main task tracking)
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT DEFAULT 'dashboard',
  type TEXT DEFAULT 'task',
  payload JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'backlog' CHECK (status IN ('backlog', 'todo', 'in_progress', 'done')),
  assigned_to TEXT NOT NULL DEFAULT 'gideon' CHECK (assigned_to IN ('gideon', 'manus', 'sanchez', 'content-agent', 'research-agent')),
  result JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
  created_by TEXT,
  updated_by TEXT
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS tasks_status_idx ON tasks(status);
CREATE INDEX IF NOT EXISTS tasks_assigned_to_idx ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS tasks_created_at_idx ON tasks(created_at DESC);
CREATE INDEX IF NOT EXISTS tasks_updated_at_idx ON tasks(updated_at DESC);

-- Enable realtime for tasks
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;

-- Create telegram_notifications table for audit trail
CREATE TABLE IF NOT EXISTS telegram_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id TEXT NOT NULL,
  message TEXT NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
  status TEXT DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'pending')),
  error_message TEXT
);

-- Create index for recipient tracking
CREATE INDEX IF NOT EXISTS telegram_notifications_recipient_idx ON telegram_notifications(recipient_id);

-- Add trigger to update updated_at on tasks
CREATE OR REPLACE FUNCTION update_tasks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tasks_update_trigger ON tasks;
CREATE TRIGGER tasks_update_trigger
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION update_tasks_updated_at();

-- Ensure realtime is enabled
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (allow all for now, secure later)
DROP POLICY IF EXISTS "Enable read access for all" ON tasks;
CREATE POLICY "Enable read access for all" ON tasks FOR SELECT USING (true);

DROP POLICY IF EXISTS "Enable insert for all" ON tasks;
CREATE POLICY "Enable insert for all" ON tasks FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Enable update for all" ON tasks;
CREATE POLICY "Enable update for all" ON tasks FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Enable delete for all" ON tasks;
CREATE POLICY "Enable delete for all" ON tasks FOR DELETE USING (true);

-- Ensure existing tables have realtime enabled
ALTER PUBLICATION supabase_realtime ADD TABLE agent_chat;
ALTER PUBLICATION supabase_realtime ADD TABLE cost_ledger;

-- Grant permissions
GRANT ALL PRIVILEGES ON tasks TO authenticated;
GRANT ALL PRIVILEGES ON tasks TO anon;
GRANT ALL PRIVILEGES ON telegram_notifications TO authenticated;
GRANT ALL PRIVILEGES ON telegram_notifications TO anon;
