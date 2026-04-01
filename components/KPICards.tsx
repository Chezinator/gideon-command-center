'use client'

import React from 'react'
import { Task } from '@/lib/types'

interface KPICardsProps {
  tasks: Task[]
}

export default function KPICards({ tasks }: KPICardsProps) {
  const totalTasks = tasks.length
  const completedTasks = tasks.filter((t) => t.status === 'done').length
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length
  const totalCost = tasks.reduce((sum, t) => sum + t.cost_usd, 0)

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const kpis = [
    {
      label: 'Total Tasks',
      value: totalTasks,
      icon: '📋',
      color: 'bg-blue-50 border-blue-200',
    },
    {
      label: 'In Progress',
      value: inProgressTasks,
      icon: '⏳',
      color: 'bg-yellow-50 border-yellow-200',
    },
    {
      label: 'Completed',
      value: completedTasks,
      icon: '✅',
      color: 'bg-green-50 border-green-200',
    },
    {
      label: 'Completion Rate',
      value: `${completionRate}%`,
      icon: '📊',
      color: 'bg-purple-50 border-purple-200',
    },
    {
      label: 'Total Cost',
      value: `$${totalCost.toFixed(2)}`,
      icon: '💰',
      color: 'bg-orange-50 border-orange-200',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className={`${kpi.color} border rounded-lg p-4 transition hover:shadow-md`}
        >
          <div className="text-2xl mb-2">{kpi.icon}</div>
          <p className="text-xs text-gray-600 font-medium">{kpi.label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{kpi.value}</p>
        </div>
      ))}
    </div>
  )
}
