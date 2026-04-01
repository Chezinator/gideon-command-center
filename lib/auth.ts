import { AgentId } from './types'

const SESSION_KEY = 'gideon_session'
const SESSION_AGENT_KEY = 'gideon_agent'
const PASSWORD_HASH = 'gideon2024' // Simple hash for demo

export type SessionData = {
  agent: AgentId
  token: string
  expiresAt: number
}

export function createSession(agent: AgentId): SessionData {
  const token = generateToken()
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  const session: SessionData = { agent, token, expiresAt }

  if (typeof window !== 'undefined') {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    localStorage.setItem(SESSION_AGENT_KEY, agent)
  }

  return session
}

export function getSession(): SessionData | null {
  if (typeof window === 'undefined') return null

  const stored = localStorage.getItem(SESSION_KEY)
  if (!stored) return null

  const session = JSON.parse(stored) as SessionData
  if (session.expiresAt < Date.now()) {
    clearSession()
    return null
  }

  return session
}

export function getCurrentAgent(): AgentId | null {
  if (typeof window === 'undefined') return null
  return (localStorage.getItem(SESSION_AGENT_KEY) as AgentId) || null
}

export function clearSession(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(SESSION_AGENT_KEY)
}

export function verifyPassword(password: string): boolean {
  return password === PASSWORD_HASH
}

function generateToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export const AGENTS: Record<AgentId, string> = {
  gideon: 'Gideon',
  manus: 'Manus',
  sanchez: 'Sanchez',
  'content-agent': 'Content Agent',
  'research-agent': 'Research Agent',
}
