'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { VoiceRecorder } from './VoiceRecorder'
import { Loader2, AlertCircle } from 'lucide-react'

interface LoginFormProps {
  onLoginSuccess: (sessionId: string, patientName: string) => void
}

export function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [phone, setPhone] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<'patient' | 'admin'>('patient')
  const [useVoice, setUseVoice] = useState(false)

  const handleLogin = async () => {
    if (!phone.trim() && mode === 'patient') {
      setError('Please enter your phone number')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: mode === 'patient' ? 'login' : 'admin-login',
          phone: mode === 'patient' ? phone : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Login failed')
        return
      }

      onLoginSuccess(data.sessionId, data.patient?.name || 'Administrator')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An error occurred during login'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceTranscript = (transcript: string) => {
    // Extract phone number from voice input
    // Simple extraction: look for a sequence of 10 digits
    const phoneMatch = transcript.match(/\d{10}/)
    if (phoneMatch) {
      setPhone(phoneMatch[0])
      setUseVoice(false)
      // Auto-submit after getting phone
      setTimeout(() => handleLogin(), 500)
    } else {
      setError('Could not extract phone number from voice. Please try again.')
      setUseVoice(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Medical Portal
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Voice-Powered Patient Records
            </p>
          </div>

          {/* Mode Selection */}
          <div className="flex gap-2 border rounded-lg p-1 bg-gray-100 dark:bg-slate-800">
            <button
              onClick={() => setMode('patient')}
              className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-all ${
                mode === 'patient'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
            >
              Patient
            </button>
            <button
              onClick={() => setMode('admin')}
              className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-all ${
                mode === 'admin'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
            >
              Admin
            </button>
          </div>

          {/* Login Content */}
          {mode === 'patient' ? (
            <div className="space-y-4">
              {!useVoice ? (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full px-4 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Enter your 10-digit phone number
                    </p>
                  </div>

                  <Button
                    onClick={handleLogin}
                    disabled={isLoading || !phone.trim()}
                    className="w-full"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="animate-spin mr-2" size={18} />
                        Logging in...
                      </>
                    ) : (
                      'Login'
                    )}
                  </Button>

                  <Button
                    onClick={() => setUseVoice(true)}
                    variant="outline"
                    className="w-full"
                  >
                    🎤 Voice Login
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm text-gray-600 dark:text-gray-300 text-center mb-4">
                    Say your phone number
                  </p>
                  <VoiceRecorder
                    onTranscript={handleVoiceTranscript}
                    isLoading={isLoading}
                  />
                  <Button
                    onClick={() => setUseVoice(false)}
                    variant="outline"
                    className="w-full"
                  >
                    ✏️ Text Login
                  </Button>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <p className="text-sm text-gray-600 dark:text-gray-300 text-center">
                Administrator access for medical facility staff
              </p>
              <Button
                onClick={handleLogin}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin mr-2" size={18} />
                    Logging in...
                  </>
                ) : (
                  'Access Admin Dashboard'
                )}
              </Button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex gap-3 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
              <AlertCircle className="text-red-600 dark:text-red-400" size={18} />
              <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
            </div>
          )}

          {/* Demo Info */}
          <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-blue-700 dark:text-blue-200">
              <strong>Demo Phone Numbers:</strong> 9876543210, 9876543211, 9876543212, etc.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
