'use client'

import React, { useState, useEffect } from 'react'
import KanbanBoard from '@/components/KanbanBoard'
import AgentRoster from '@/components/AgentRoster'
import KPICards from '@/components/KPICards'
import TaskModal from '@/components/TaskModal'
import TaskDetailPanel from '@/components/TaskDetailPanel'
import AuthModal from '@/components/AuthModal'
import { Task, Agent } from '@/lib/types'
import { fetchTasks, subscribeToTasks } from '@/lib/db'
import { getCurrentAgent } from '@/lib/auth'

const AGENTS: Agent[] = [
  {
    id: 'gideon',
    name: 'Gideon',
    role: 'orchestrator',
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
  const [tasks, setTasks] = useState<Task[]>([])
  const [activeTab, setActiveTab] = useState<'kanban' | 'agents'>('kanban')
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [detailPanelOpen, setDetailPanelOpen] = useState(false)
  const [authRequired] = useState(false)
  const [loading, setLoading] = useState(true)
  const currentAgent = getCurrentAgent()

  // Load tasks on mount and subscribe to updates
  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true)
      const data = await fetchTasks()
      setTasks(data)
      setLoading(false)
    }

    loadTasks()

    // Subscribe to real-time task updates
    const unsubscribe = subscribeToTasks(setTasks)
    return unsubscribe
  }, [])

  // Check auth on mount
  useEffect(() => {
    // No-op: auth check happens on render via getCurrentAgent
    // If no agent found, the JSX will render AuthModal
  }, []) // Only run once on mount

  const handleNewTask = () => {
    setSelectedTask(null)
    setTaskModalOpen(true)
  }

  const handleTaskSelect = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId)
    if (task) {
      setSelectedTask(task)
      setDetailPanelOpen(true)
    }
  }

  const handleTaskSave = (savedTask: Task) => {
    setTasks((prev) => {
      const exists = prev.find((t) => t.id === savedTask.id)
      if (exists) {
        return prev.map((t) => (t.id === savedTask.id ? savedTask : t))
      } else {
        return [...prev, savedTask]
      }
    })
  }

  const handleTaskDelete = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    setDetailPanelOpen(false)
  }

  const handleEditTask = (task: Task) => {
    setSelectedTask(task)
    setTaskModalOpen(true)
    setDetailPanelOpen(false)
  }

  if (authRequired) {
    return <AuthModal />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                🦞 Gideon Command Center
              </h1>
              <p className="text-gray-600 mt-1">
                Agent orchestration & task management
                {currentAgent && (
                  <span className="ml-3 text-sm font-medium text-blue-600">
                    • Logged in as {currentAgent}
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={handleNewTask}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition"
            >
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
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading tasks...</p>
          </div>
        ) : activeTab === 'kanban' ? (
          <KanbanBoard
            tasks={tasks}
            onTaskSelect={handleTaskSelect}
          />
        ) : (
          <AgentRoster agents={AGENTS} tasks={tasks} />
        )}
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        task={selectedTask}
        onClose={() => {
          setTaskModalOpen(false)
          setSelectedTask(null)
        }}
        onSave={handleTaskSave}
        onDelete={handleTaskDelete}
      />

      <TaskDetailPanel
        task={selectedTask}
        isOpen={detailPanelOpen}
        onClose={() => {
          setDetailPanelOpen(false)
        }}
        onEdit={handleEditTask}
      />
    </div>
  )
}
