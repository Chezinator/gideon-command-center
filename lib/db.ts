import { supabase } from './supabase'
import { Task, TaskRow, ChatMessage } from './types'

// Task operations
export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching tasks:', error)
    return []
  }

  return (data || []).map(rowToTask)
}

export async function fetchTaskById(id: string): Promise<Task | null> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching task:', error)
    return null
  }

  return data ? rowToTask(data) : null
}

export async function createTask(task: Omit<Task, 'id' | 'created_at' | 'updated_at'> & { created_by?: string }): Promise<Task | null> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      ...task,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating task:', error)
    return null
  }

  return data ? rowToTask(data) : null
}

export async function updateTask(id: string, updates: Partial<Task> & { updated_by?: string }): Promise<Task | null> {
  const { data, error } = await supabase
    .from('tasks')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating task:', error)
    return null
  }

  return data ? rowToTask(data) : null
}

export async function deleteTask(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting task:', error)
    return false
  }

  return true
}

// Chat operations
export async function fetchTaskMessages(taskId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabase
    .from('agent_chat')
    .select('*')
    .eq('task_id', taskId)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching messages:', error)
    return []
  }

  return data || []
}

export async function createMessage(message: Omit<ChatMessage, 'id' | 'created_at'>): Promise<ChatMessage | null> {
  const { data, error } = await supabase
    .from('agent_chat')
    .insert({
      ...message,
      created_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating message:', error)
    return null
  }

  return data || null
}

// Real-time subscriptions
export function subscribeToTasks(callback: (tasks: Task[]) => void) {
  const subscription = supabase
    .channel('tasks-channel')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'tasks' },
      () => {
        // Re-fetch all tasks on any change
        fetchTasks().then(callback)
      }
    )
    .subscribe()

  return () => {
    subscription.unsubscribe()
  }
}

export function subscribeToTaskMessages(
  taskId: string,
  callback: (messages: ChatMessage[]) => void
): (() => void) {
  // For now, just return a no-op unsubscribe function
  // Real-time subscriptions require proper Supabase API setup
  const unsubscribe = () => {
    // Placeholder
  }

  // Fetch initial messages and optionally set up polling
  fetchTaskMessages(taskId).then(callback)

  return unsubscribe
}

// Helper: Convert database row to Task
function rowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.payload.title,
    description: row.payload.description,
    status: row.status,
    project: row.payload.project,
    assignee: row.assigned_to,
    priority: row.payload.priority || 'medium',
    cost_usd: row.payload.cost_usd || 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
    created_by: row.created_by,
    updated_by: row.updated_by,
  }
}

export function taskToRow(task: Task): Partial<TaskRow> {
  return {
    payload: {
      title: task.title,
      description: task.description,
      project: task.project,
      priority: task.priority,
      cost_usd: task.cost_usd,
    },
    status: task.status,
    assigned_to: task.assignee,
    created_by: task.created_by,
    updated_by: task.updated_by,
  }
}
