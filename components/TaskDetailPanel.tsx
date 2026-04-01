'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Task, ChatMessage } from '@/lib/types'
import { fetchTaskMessages, createMessage } from '@/lib/db'
import { subscribeToTaskMessages } from '@/lib/db'
import { getCurrentAgent } from '@/lib/auth'

interface TaskDetailPanelProps {
  task: Task | null
  isOpen: boolean
  onClose: () => void
  onEdit?: (task: Task) => void
}

export default function TaskDetailPanel({ task, isOpen, onClose, onEdit }: TaskDetailPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const currentAgent = getCurrentAgent()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load messages when task changes
  useEffect(() => {
    if (task?.id) {
      setLoading(true)
      fetchTaskMessages(task.id).then((msgs) => {
        setMessages(msgs)
        setLoading(false)
      })

      // Subscribe to real-time updates
      const unsubscribe = subscribeToTaskMessages(task.id, setMessages)
      return unsubscribe
    }
  }, [task?.id])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!task?.id || !newMessage.trim() || !currentAgent) return

    const messageContent = newMessage.trim()
    setNewMessage('')
    setError(null)

    try {
      const message = await createMessage({
        task_id: task.id,
        agent_id: currentAgent,
        sender: 'user',
        message: messageContent,
      })

      if (message) {
        setMessages((prev) => [...prev, message])
      } else {
        throw new Error('Failed to send message')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message')
      setNewMessage(messageContent) // Restore message
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white border-l border-gray-200 shadow-lg z-40 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 truncate">{task?.title || 'Task Details'}</h3>
          <p className="text-xs text-gray-600">
            Status: <span className="font-medium">{task?.status}</span>
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-2xl ml-2 flex-shrink-0"
        >
          ✕
        </button>
      </div>

      {task && (
        <>
          {/* Task Info */}
          <div className="p-4 border-b border-gray-200 bg-gray-50 space-y-3">
            <div>
              <p className="text-xs text-gray-600 font-medium">Description</p>
              <p className="text-sm text-gray-900 mt-1">{task.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-600 font-medium">Assigned To</p>
                <p className="text-sm text-gray-900 font-medium mt-1">{task.assignee}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 font-medium">Priority</p>
                <p className="text-sm text-gray-900 font-medium mt-1">{task.priority}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-600 font-medium">Project</p>
                <p className="text-sm text-gray-900 font-medium mt-1">{task.project}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 font-medium">Cost</p>
                <p className="text-sm text-gray-900 font-medium mt-1">${task.cost_usd.toFixed(2)}</p>
              </div>
            </div>

            {currentAgent === task.assignee && (
              <button
                onClick={() => onEdit?.(task)}
                className="w-full px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
              >
                Edit Task
              </button>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
            {loading && (
              <div className="text-center text-gray-500 text-sm py-8">
                Loading messages...
              </div>
            )}

            {!loading && messages.length === 0 && (
              <div className="text-center text-gray-500 text-sm py-8">
                No messages yet. Start the conversation!
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white'
                      : msg.sender === 'system'
                      ? 'bg-gray-200 text-gray-900'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {msg.sender !== 'user' && (
                    <p className="text-xs font-bold mb-1">{msg.agent_id}</p>
                  )}
                  <p className="text-sm break-words">{msg.message}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(msg.created_at).toLocaleTimeString()}
                  </p>
                  {msg.cost_usd && (
                    <p className="text-xs opacity-70">
                      ${msg.cost_usd.toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="border-t border-gray-200 p-4 bg-white">
            {error && (
              <p className="text-xs text-red-600 mb-2">{error}</p>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                disabled={!currentAgent}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              />
              <button
                type="submit"
                disabled={!newMessage.trim() || !currentAgent}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
              >
                Send
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
