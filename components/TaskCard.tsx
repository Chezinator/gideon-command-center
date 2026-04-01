'use client'

import React from 'react'
import { Task } from '@/lib/types'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface TaskCardProps {
  task: Task
}

const priorityColors: Record<string, string> = {
  low: 'bg-blue-100 text-blue-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
}

const assigneeColors: Record<string, string> = {
  gideon: 'bg-purple-500',
  manus: 'bg-blue-500',
  sanchez: 'bg-green-500',
  'content-agent': 'bg-pink-500',
  'research-agent': 'bg-indigo-500',
}

const projectEmoji: Record<string, string> = {
  dayhaven: '🏰',
  dzinr: '🎭',
}

export default function TaskCard({ task }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition cursor-grab active:cursor-grabbing ${
        isDragging ? 'shadow-lg ring-2 ring-blue-500' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-semibold text-sm text-gray-900 flex-1 pr-2 line-clamp-2">
          {projectEmoji[task.project as keyof typeof projectEmoji]} {task.title}
        </h4>
        <span className={`text-xs font-semibold px-2 py-1 rounded whitespace-nowrap flex-shrink-0 ${
          priorityColors[task.priority]
        }`}>
          {task.priority}
        </span>
      </div>

      <p className="text-xs text-gray-600 mb-3 line-clamp-2">
        {task.description}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`w-6 h-6 rounded-full ${
              assigneeColors[task.assignee as keyof typeof assigneeColors]
            } flex items-center justify-center text-white text-xs font-bold`}
            title={task.assignee}
          >
            {task.assignee.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs text-gray-500">{task.project}</span>
        </div>
        {task.cost_usd > 0 && (
          <span className="text-xs font-medium text-gray-700">
            ${task.cost_usd.toFixed(2)}
          </span>
        )}
      </div>

      {task.updated_by && (
        <div className="mt-2 pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Updated by {task.updated_by}
          </p>
        </div>
      )}
    </div>
  )
}
