'use client'

import React, { useState } from 'react'
import { createSession, verifyPassword, AGENTS } from '@/lib/auth'
import { AgentId } from '@/lib/types'

export default function AuthModal() {
  const [selectedAgent, setSelectedAgent] = useState<AgentId>('gideon')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!verifyPassword(password)) {
      setError('Invalid password')
      return
    }

    setIsLoading(true)
    try {
      createSession(selectedAgent)
      // Reload page to update auth state
      window.location.reload()
    } catch {
      setError('Failed to create session')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🦞</div>
          <h1 className="text-3xl font-bold text-gray-900">Gideon</h1>
          <p className="text-gray-600 mt-2">Command Center</p>
          <p className="text-sm text-gray-500 mt-4">Agent Access Portal</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800 text-sm">
              {error}
            </div>
          )}

          {/* Agent Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Agent
            </label>
            <div className="space-y-2">
              {(Object.entries(AGENTS) as [AgentId, string][]).map(([id, name]) => (
                <label key={id} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-blue-50 transition">
                  <input
                    type="radio"
                    name="agent"
                    value={id}
                    checked={selectedAgent === id}
                    onChange={(e) => setSelectedAgent(e.target.value as AgentId)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="ml-3 font-medium text-gray-900">{name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-2">
              Demo password: <code className="bg-gray-100 px-2 py-1 rounded text-gray-700">gideon2024</code>
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!password || isLoading}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
          >
            {isLoading ? 'Authenticating...' : 'Access as ' + (AGENTS[selectedAgent] || '')}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            For demo purposes only. Use shared password.
          </p>
        </div>
      </div>
    </div>
  )
}
