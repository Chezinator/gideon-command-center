import { Task, ChatMessage } from './types'

const SANCHEZ_TELEGRAM_ID = '7968439876'

export async function sendTelegramNotification(
  message: string,
  userId: string = SANCHEZ_TELEGRAM_ID
): Promise<boolean> {
  try {
    // In production, this would call an actual Telegram API or webhook
    // For now, we'll log it and store in a notification queue
    console.log(`[Telegram] To ${userId}: ${message}`)

    // Store in Supabase for audit trail
    const { supabase } = await import('./supabase')
    const { error } = await supabase
      .from('telegram_notifications')
      .insert({
        recipient_id: userId,
        message,
        sent_at: new Date().toISOString(),
        status: 'sent',
      })
    
    if (error) {
      console.error('Failed to store notification:', error)
    }

    return true
  } catch (error) {
    console.error('Telegram notification error:', error)
    return false
  }
}

export async function notifyTaskCreated(task: Task): Promise<void> {
  const message = `📝 New task: "${task.title}"\nProject: ${task.project}\nPriority: ${task.priority}\nAssigned to: ${task.assignee}`
  await sendTelegramNotification(message)
}

export async function notifyTaskAssigned(task: Task, previousAssignee?: string): Promise<void> {
  const message = `👤 Task "${task.title}" assigned to ${task.assignee}${
    previousAssignee ? ` (was: ${previousAssignee})` : ''
  }`
  await sendTelegramNotification(message)
}

export async function notifyTaskStatusChanged(task: Task, previousStatus: string): Promise<void> {
  const statusEmoji: Record<string, string> = {
    backlog: '📋',
    todo: '📝',
    in_progress: '⏳',
    done: '✅',
  }
  const message = `${statusEmoji[task.status] || '→'} Task "${task.title}" moved to ${task.status}\n(was: ${previousStatus})`
  await sendTelegramNotification(message)
}

export async function notifyAgentMessage(message: ChatMessage): Promise<void> {
  const msg = `💬 Agent ${message.agent_id} on task: ${message.message.substring(0, 100)}${
    message.message.length > 100 ? '...' : ''
  }`
  await sendTelegramNotification(msg)
}
