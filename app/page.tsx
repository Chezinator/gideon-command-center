'use client'

import React, { useState } from 'react'
import KanbanBoard from '@/components/KanbanBoard'
import AgentRoster from '@/components/AgentRoster'
import KPICards from '@/components/KPICards'
import { Task, Agent } from '@/lib/types'

// Sample data
const SAMPLE_TASKS: Task[] = [
  {
    id: '1',
    title: 'Setup iMessage monitoring',
    description: 'Create system to track appointment confirmations from parents',
    status: 'in_progress',
    project: 'dayhaven',
    assignee: 'gideon',
    priority: 'high',
    cost_usd: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Email parsing system',
    description: 'Finish email forwarding to avoid Google CASA costs',
    status: 'todo',
    project: 'dayhaven',
    assignee: 'manus',
    priority: 'high',
    cost_usd: 45.23,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'DZINR marketing push',
    description: 'Prepare for 4/20 launch with social media content',
    status: 'backlog',
    project: 'dzinr',
    assignee: 'content-agent',
    priority: 'high',
    cost_usd: 128.50,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Dayhaven soft launch',
    description: 'Release to 10-15 Lake Whitney families',
    status: 'backlog',
    project: 'dayhaven',
    assignee: 'manus',
    priority: 'high',
    cost_usd: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'Market research',
    description: 'Analyze competitor positioning for restaurant consulting',
    status: 'done',
    project: 'dayhaven',
    assignee: 'research-agent',
    priority: 'medium',
    cost_usd: 12.75,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

const SAMPLE_AGENTS: Agent[] = [
  {
    id: 'gideon',
    name: 'Gideon',
    role: 'research',
    status: 'available',
    capacity: 10,
    current_load: 3,
  },
  {
    id: 'manus',
    name: 'Manus',
    role: 'build',
    status: 'busy',
    capacity: 5,
    current_load: 4,
  },
  {
    id: 'content-agent',
    name: 'Content Agent',
    role: 'content',
    status: 'available',
    capacity: 4,
    current_load: 1,
  },
  {
    id: 'research-agent',
    name: 'Research Agent',
    role: 'research',
    status: 'available',
    capacity: 6,
    current_load: 2,
  },
]

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS)
  const [activeTab, setActiveTab] = useState<'kanban' | 'agents'>('kanban')

  const handleTaskUpdate = (taskId: string, newStatus: string) => {
    setTasks(
      tasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus as any } : t
      )
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">🦞 Gideon Command Center</h1>
              <p className="text-gray-600 mt-1">Agent orchestration & task management</p>
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition">
              + New Task
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* KPI Cards */}
        <div className="mb-8">
          <KPICards tasks={tasks} />
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('kanban')}
            className={`px-4 py-3 font-medium border-b-2 transition ${
              activeTab === 'kanban'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            📋 Kanban Board
          </button>
          <button
            onClick={() => setActiveTab('agents')}
            className={`px-4 py-3 font-medium border-b-2 transition ${
              activeTab === 'agents'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            🤖 Agent Roster
          </button>
        </div>

        {/* Content */}
        {activeTab === 'kanban' ? (
          <KanbanBoard tasks={tasks} onTaskUpdate={handleTaskUpdate} />
        ) : (
          <AgentRoster agents={SAMPLE_AGENTS} />
        )}
      </div>
    </div>
  )
}
