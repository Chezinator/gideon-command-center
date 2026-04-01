// Task types
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'
export type ProjectType = 'dayhaven' | 'dzinr'
export type AgentId = 'gideon' | 'manus' | 'sanchez' | 'content-agent' | 'research-agent'

export type Task = {
  id: string
  title: string
  description: string
  status: TaskStatus
  project: ProjectType
  assignee: AgentId
  priority: TaskPriority
  cost_usd: number
  created_at: string
  updated_at: string
  created_by?: AgentId
  updated_by?: AgentId
}

export interface TaskPayload {
  title: string
  description: string
  project: ProjectType
  priority: TaskPriority
  cost_usd: number
}

export type TaskRow = {
  id: string
  source: string
  type: string
  payload: TaskPayload
  status: TaskStatus
  assigned_to: AgentId
  result?: Record<string, unknown> | null
  created_at: string
  updated_at: string
  created_by?: AgentId
  updated_by?: AgentId
}

export type Agent = {
  id: AgentId
  name: string
  role: 'research' | 'outreach' | 'content' | 'build' | 'orchestrator'
  status: 'available' | 'busy' | 'offline'
  capacity: number
  current_load: number
  avatar?: string
}

export type CostEntry = {
  id: string
  task_id: string
  agent_id: AgentId
  project: ProjectType
  model: string
  cost_usd: number
  created_at: string
}

export type ChatMessage = {
  id: string
  task_id: string
  agent_id: AgentId
  sender: 'agent' | 'user' | 'system'
  message: string
  cost_usd?: number
  created_at: string
}

export type AuthSession = {
  user_id: string
  session_token: string
  expires_at: string
}
