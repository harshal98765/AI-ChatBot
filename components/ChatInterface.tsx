'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { VoiceRecorder } from './VoiceRecorder'
import { Send, LogOut, Loader2 } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

interface ChatInterfaceProps {
  sessionId: string
  patientName: string
  onLogout: () => void
}

export function ChatInterface({
  sessionId,
  patientName,
  onLogout,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const addMessage = (content: string, role: 'user' | 'assistant') => {
    const newMessage: Message = {
      id: `${Date.now()}-${Math.random()}`,
      role,
      content,
      timestamp: Date.now(),
    }
    setMessages((prev) => [...prev, newMessage])
  }

  const sendMessage = async (text: string) => {
    if (!text.trim()) return

    // Add user message to UI immediately
    addMessage(text, 'user')
    setInput('')
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: text,
        }),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`)
      }

      // Handle response (could be streaming or regular JSON)
      const contentType = response.headers.get('content-type')
      
      if (contentType?.includes('application/json')) {
        // Regular JSON response
        const data = await response.json()
        const assistantMessage = data.response || data.message || 'No response from AI'
        addMessage(assistantMessage, 'assistant')
      } else {
        // Try to handle as text/streaming response
        const text = await response.text()
        if (text.trim()) {
          addMessage(text, 'assistant')
        } else {
          throw new Error('Empty response from API')
        }
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to send message'
      setError(errorMessage)
      console.error('Chat error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceTranscript = (transcript: string) => {
  setInput(transcript)      // Put text in input box
}


  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-blue-50 to-white dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-900 dark:to-blue-800 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Voice Patient Portal</h1>
            <p className="text-blue-100 mt-1">Welcome, {patientName}</p>
          </div>
          <Button
            onClick={onLogout}
            variant="outline"
            className="gap-2 bg-white/20 hover:bg-white/30 text-white border-white/30"
          >
            <LogOut size={18} />
            Logout
          </Button>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                👋 Start by asking about your medical records using voice or text
              </p>
              <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
                Try: "What is my latest HbA1c?" or "Show my medical history"
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <Card
                  className={`max-w-2xl p-4 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-3xl rounded-tr-none'
                      : 'bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-white rounded-3xl rounded-tl-none'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap break-words">
                    {msg.content}
                  </p>
                  <p
                    className={`text-xs mt-2 ${
                      msg.role === 'user'
                        ? 'text-blue-100'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </Card>
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex justify-start">
              <Card className="bg-gray-100 dark:bg-slate-800 p-4 rounded-3xl rounded-tl-none">
                <div className="flex gap-2 items-center">
                  <Loader2 className="animate-spin" size={18} />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Processing your query...
                  </span>
                </div>
              </Card>
            </div>
          )}

          {error && (
            <div className="flex justify-center">
              <Card className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 p-4">
                <p className="text-sm text-red-700 dark:text-red-200">
                  Error: {error}
                </p>
              </Card>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t bg-white dark:bg-slate-900 p-6 shadow-lg">
        <div className="max-w-4xl mx-auto space-y-4">
          <VoiceRecorder
            onTranscript={handleVoiceTranscript}
            isLoading={isLoading}
          />

          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendMessage(input)
                }
              }}
              placeholder="Type your message here..."
              disabled={isLoading}
              className="flex-1 px-4 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="gap-2"
            >
              <Send size={18} />
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
