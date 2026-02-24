'use client'

import { useState, useRef, useEffect } from 'react'
import { Mic, Square } from 'lucide-react'

interface VoiceRecorderProps {
  onTranscript: (text: string) => void
  disabled?: boolean
}

export function VoiceRecorder({ onTranscript, disabled }: VoiceRecorderProps) {
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      setError('Speech recognition not supported')
      return
    }

    recognitionRef.current = new SpeechRecognition()
    recognitionRef.current.lang = 'en-IN'
    recognitionRef.current.continuous = false
    recognitionRef.current.interimResults = false

    recognitionRef.current.onerror = (event: any) => {
      if (event.error !== 'aborted') {
        setError(event.error)
      }
      setIsListening(false)
    }

    recognitionRef.current.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current.onresult = (event: any) => {
      let text = ''
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript
      }
      onTranscript(text.trim())
    }

    return () => {
      recognitionRef.current?.abort()
    }
  }, [onTranscript])

  const startListening = () => {
    setError(null)
    setIsListening(true)
    recognitionRef.current?.start()
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  return (
    <div className="space-y-2">
      {error && (
        <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
          {error}
        </div>
      )}

      {isListening ? (
        <button
          onClick={stopListening}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded"
        >
          <Square size={16} />
          Stop
        </button>
      ) : (
        <button
          onClick={startListening}
          disabled={disabled}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded"
        >
          <Mic size={16} />
          Start Voice
        </button>
      )}
    </div>
  )
}
