'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { VoiceRecorder } from './VoiceRecorder'
import { Loader2, AlertCircle } from 'lucide-react'

interface LoginFormProps {
  onLoginSuccess: (sessionId: string, patientName: string) => void
}

/* ------------------ VOICE → NUMBER HELPERS ------------------ */

const wordToDigit: Record<string, string> = {
  zero: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
}

function normalizePhoneText(text: string): string {
  let cleaned = text.toLowerCase()

  Object.entries(wordToDigit).forEach(([word, digit]) => {
    const regex = new RegExp(`\\b${word}\\b`, 'g')
    cleaned = cleaned.replace(regex, digit)
  })

  return cleaned.replace(/\D/g, '')
}

function extractPhoneNumber(text: string): string | null {
  const digits = normalizePhoneText(text)
  const match = digits.match(/\d{10}/)
  return match ? match[0] : null
}

/* ----------------------------------------------------------- */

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
          action: mode === 'patient' ? 'login' : 'admin',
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
      setError(err instanceof Error ? err.message : 'Login error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceTranscript = (transcript: string) => {
    console.log('Voice Transcript:', transcript)

    const phoneNumber = extractPhoneNumber(transcript)

    if (!phoneNumber) {
      setError('Could not extract phone number. Speak slowly and clearly.')
      setUseVoice(false)
      return
    }

    setPhone(phoneNumber)
    setUseVoice(false)

    setTimeout(() => handleLogin(), 500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white shadow-2xl">
        <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">
              Medical Portal
            </h1>
            <p className="text-gray-600">
              Voice Powered Patient Login
            </p>
          </div>

          <div className="flex gap-2 border rounded-lg p-1 bg-gray-100">
            <button
              onClick={() => setMode('patient')}
              className={`flex-1 py-2 px-3 rounded text-sm font-medium ${
                mode === 'patient'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-700 hover:bg-gray-200'
              }`}
            >
              Patient
            </button>
            <button
              onClick={() => setMode('admin')}
              className={`flex-1 py-2 px-3 rounded text-sm font-medium ${
                mode === 'admin'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-700 hover:bg-gray-200'
              }`}
            >
              Admin
            </button>
          </div>

          {mode === 'patient' ? (
            <div className="space-y-4">
              {!useVoice ? (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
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
                  <p className="text-sm text-gray-600 text-center">
                    Speak your phone number clearly
                  </p>

                  <VoiceRecorder onTranscript={handleVoiceTranscript} />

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
            <div className="space-y-4">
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

          {error && (
            <div className="flex gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="text-red-600" size={18} />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
