'use client'

import { useState, useEffect } from 'react'
import { LoginForm } from '@/components/LoginForm'
import { ChatInterface } from '@/components/ChatInterface'
import { PatientDataDisplay } from '@/components/PatientDataDisplay'

export default function Home() {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [patientName, setPatientName] = useState<string>('')
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    // Check for existing session in localStorage
    const savedSessionId = localStorage.getItem('sessionId')
    const savedPatientName = localStorage.getItem('patientName')

    if (savedSessionId && savedPatientName) {
      // Verify session is still valid
      fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'get',
          sessionId: savedSessionId,
        }),
      })
        .then((res) => {
          if (res.ok) {
            setSessionId(savedSessionId)
            setPatientName(savedPatientName)
          } else {
            localStorage.removeItem('sessionId')
            localStorage.removeItem('patientName')
          }
        })
        .catch(() => {
          localStorage.removeItem('sessionId')
          localStorage.removeItem('patientName')
        })
    }
  }, [])

  const handleLoginSuccess = (id: string, name: string) => {
    setSessionId(id)
    setPatientName(name)
    localStorage.setItem('sessionId', id)
    localStorage.setItem('patientName', name)
  }

  const handleLogout = async () => {
    if (sessionId) {
      try {
        await fetch('/api/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'logout',
            sessionId,
          }),
        })
      } catch (error) {
        console.error('Logout error:', error)
      }
    }

    setSessionId(null)
    setPatientName('')
    localStorage.removeItem('sessionId')
    localStorage.removeItem('patientName')
  }

  if (!isMounted) {
    return null // Prevent hydration mismatch
  }

  if (!sessionId) {
    return <LoginForm onLoginSuccess={handleLoginSuccess} />
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950">
      {/* Side Panel with Patient Data */}
      <div className="w-80 border-r bg-white dark:bg-slate-900 overflow-y-auto hidden lg:block shadow-lg">
        <div className="p-6 space-y-4">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-900 dark:to-blue-800 text-white p-4 rounded-lg">
            <p className="text-sm text-blue-100">Session Active</p>
            <p className="font-semibold text-lg">{patientName}</p>
          </div>
          <PatientDataDisplay sessionId={sessionId} />
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1">
        <ChatInterface
          sessionId={sessionId}
          patientName={patientName}
          onLogout={handleLogout}
        />
      </div>
    </div>
  )
}
