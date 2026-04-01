'use client'

import React, { useState, useEffect } from 'react'
import {
  DndContext,
  DragEndEvent,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Task } from '@/lib/types'
import TaskCard from './TaskCard'
import { updateTask } from '@/lib/db'
import { notifyTaskStatusChanged } from '@/lib/telegram'

const COLUMNS = [
  { id: 'backlog', title: 'Backlog', color: 'bg-gray-100' },
  { id: 'todo', title: 'To Do', color: 'bg-blue-50' },
  { id: 'in_progress', title: 'In Progress', color: 'bg-yellow-50' },
  { id: 'done', title: 'Done', color: 'bg-green-50' },
]

interface KanbanBoardProps {
  tasks: Task[]
  onTaskUpdate?: (taskId: string, status: string) => void
  onTaskSelect?: (taskId: string) => void
}

export default function KanbanBoard({ tasks, onTaskUpdate, onTaskSelect }: KanbanBoardProps) {
  const [localTasks, setLocalTasks] = useState(tasks)

  useEffect(() => {
    setLocalTasks(tasks)
  }, [tasks])

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const tasksByStatus = {
    backlog: localTasks.filter((t) => t.status === 'backlog'),
    todo: localTasks.filter((t) => t.status === 'todo'),
    in_progress: localTasks.filter((t) => t.status === 'in_progress'),
    done: localTasks.filter((t) => t.status === 'done'),
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (!over || active.id === over.id) return

    const activeTask = localTasks.find((t) => t.id === String(active.id))
    if (!activeTask) return

    // Extract status from drop target (format: "column-taskid" or "column")
    const overId = String(over.id)
    const newStatus = overId.startsWith('column-')
      ? overId.replace('column-', '').split('-')[0]
      : overId

    const validStatuses = ['backlog', 'todo', 'in_progress', 'done']
    if (!validStatuses.includes(newStatus)) return

    const oldStatus = activeTask.status

    // Optimistic update
    setLocalTasks((prev) =>
      prev.map((t) =>
        t.id === activeTask.id ? { ...t, status: newStatus as 'backlog' | 'todo' | 'in_progress' | 'done' } : t
      )
    )

    // Sync to Supabase
    const updated = await updateTask(activeTask.id, {
      status: newStatus as 'backlog' | 'todo' | 'in_progress' | 'done',
      updated_by: 'gideon',
    })

    if (updated) {
      onTaskUpdate?.(activeTask.id, newStatus)
      await notifyTaskStatusChanged(updated, oldStatus)
    } else {
      // Revert on error
      setLocalTasks((prev) =>
        prev.map((t) =>
          t.id === activeTask.id ? { ...t, status: oldStatus } : t
        )
      )
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-4 gap-6 overflow-x-auto pb-8">
        {COLUMNS.map((column) => (
          <div
            key={column.id}
            className={`${column.color} rounded-lg p-4 min-h-[600px] flex-shrink-0 w-full`}
          >
            <div className="flex items-center justify-between mb-4 sticky top-0">
              <h3 className="font-semibold text-lg text-gray-900">{column.title}</h3>
              <span className="bg-gray-300 text-gray-700 text-xs font-bold px-2 py-1 rounded">
                {
                  tasksByStatus[column.id as keyof typeof tasksByStatus]
                    ?.length || 0
                }
              </span>
            </div>

            <SortableContext
              items={
                (tasksByStatus[column.id as keyof typeof tasksByStatus] || []).map(
                  (t: Task) => t.id
                )
              }
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {(tasksByStatus[column.id as keyof typeof tasksByStatus] || []).map(
                  (task: Task) => (
                    <div
                      key={task.id}
                      onClick={() => onTaskSelect?.(task.id)}
                      className="cursor-pointer"
                    >
                      <TaskCard task={task} />
                    </div>
                  )
                )}
              </div>
            </SortableContext>
          </div>
        ))}
      </div>
    </DndContext>
  )
}
