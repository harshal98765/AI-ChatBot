'use client'

import { useState, useRef, useEffect } from 'react'
import { Mic, Square } from 'lucide-react'

interface VoiceRecorderProps {
  onTranscript: (text: string) => void
  disabled?: boolean
}

export function VoiceRecorder({ onTranscript, disabled }: VoiceRecorderProps) {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
    if (!SpeechRecognition) {
      setError('Speech recognition not supported')
      return
    }

    recognitionRef.current = new SpeechRecognition()
    recognitionRef.current.continuous = false
    recognitionRef.current.interimResults = true
    recognitionRef.current.lang = 'en-US'

    recognitionRef.current.onstart = () => {
      setError(null)
      setTranscript('')
    }

    recognitionRef.current.onresult = (event: any) => {
      let text = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript
      }
      setTranscript(text)
    }

    recognitionRef.current.onerror = (event: any) => {
      console.error('[v0] Voice error:', event.error)
      if (event.error === 'not-allowed') {
        setError('Microphone permission denied')
      } else if (event.error === 'no-speech') {
        setError('No speech detected')
      } else {
        setError(event.error)
      }
      setIsListening(false)
    }

    recognitionRef.current.onend = () => {
      setIsListening(false)
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.abort()
    }
  }, [])

  const startListening = () => {
    setError(null)
    setTranscript('')
    setIsListening(true)
    if (recognitionRef.current) {
      recognitionRef.current.start()
    }
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsListening(false)
    if (transcript.trim()) {
      onTranscript(transcript.trim())
    }
  }

  return (
    <div className="space-y-2 w-full">
      {error && <div className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</div>}

      {isListening ? (
        <button
          onClick={stopListening}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          <Square size={16} />
          Stop
        </button>
      ) : (
        <button
          onClick={startListening}
          disabled={disabled}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          <Mic size={16} />
          Start Voice
        </button>
      )}

      {transcript && <div className="text-sm text-gray-700 p-2 bg-gray-50 rounded">{transcript}</div>}
    </div>
  )
}
