'use client'

import React from 'react'
import { Agent, Task } from '@/lib/types'

interface AgentRosterProps {
  agents: Agent[]
  tasks?: Task[]
}

const agentEmoji: Record<string, string> = {
  orchestrator: '🎭',
  research: '🔍',
  outreach: '📞',
  content: '✍️',
  build: '🔨',
}

const statusColors: Record<string, string> = {
  available: 'bg-green-100 text-green-800',
  busy: 'bg-yellow-100 text-yellow-800',
  offline: 'bg-gray-100 text-gray-800',
}

export default function AgentRoster({ agents, tasks = [] }: AgentRosterProps) {
  const getAgentTasks = (agentId: string) => {
    return tasks.filter((t) => t.assignee === agentId)
  }

  const getCapacityPercentage = (agent: Agent) => {
    return Math.round((agent.current_load / agent.capacity) * 100)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {agents.map((agent) => {
        const agentTasks = getAgentTasks(agent.id)
        const capacity = getCapacityPercentage(agent)

        return (
          <div
            key={agent.id}
            className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="text-3xl">
                  {agentEmoji[agent.role] || '🤖'}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900">
                    {agent.name}
                  </h3>
                  <p className="text-sm text-gray-600 capitalize">
                    {agent.role}
                  </p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  statusColors[agent.status]
                }`}
              >
                {agent.status}
              </span>
            </div>

            {/* Capacity Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  Capacity
                </label>
                <span className="text-sm font-bold text-gray-900">
                  {agent.current_load}/{agent.capacity}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition ${
                    capacity >= 80
                      ? 'bg-red-500'
                      : capacity >= 50
                      ? 'bg-yellow-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(capacity, 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {capacity}% utilization
              </p>
            </div>

            {/* Assigned Tasks */}
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-3">
                Assigned Tasks ({agentTasks.length})
              </h4>
              {agentTasks.length === 0 ? (
                <p className="text-sm text-gray-500 italic">
                  No tasks assigned
                </p>
              ) : (
                <ul className="space-y-2">
                  {agentTasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-start gap-2 p-2 bg-gray-50 rounded-lg"
                    >
                      <span className="text-xs font-bold text-gray-400 flex-shrink-0 mt-1">
                        {task.status === 'done' ? '✓' : '○'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {task.title}
                        </p>
                        <p className="text-xs text-gray-600">
                          {task.project} • {task.priority}
                        </p>
                      </div>
                      {task.cost_usd > 0 && (
                        <span className="text-xs font-medium text-gray-700 flex-shrink-0">
                          ${task.cost_usd.toFixed(2)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
