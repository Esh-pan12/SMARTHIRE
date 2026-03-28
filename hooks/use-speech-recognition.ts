"use client"

import { useState, useEffect, useCallback, useRef } from 'react'

interface UseSpeechRecognitionReturn {
  isListening: boolean
  transcript: string
  error: string | null
  startListening: () => void
  stopListening: () => void
  resetTranscript: () => void
}

export const useSpeechRecognition = (): UseSpeechRecognitionReturn => {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)
  const isStartedRef = useRef(false)
  const finalTranscriptRef = useRef('')

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError('Speech Recognition API is not supported in this browser.')
      return
    }

    const recognition = new SpeechRecognition()
    recognitionRef.current = recognition
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: any) => {
      let interimTranscript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptSegment = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscriptRef.current += transcriptSegment + ' '
        } else {
          interimTranscript += transcriptSegment
        }
      }
      setTranscript(finalTranscriptRef.current + interimTranscript)
    }

    recognition.onerror = (event: any) => {
      setError(event.error)
      if (event.error === 'no-speech') return // Ignore no-speech errors to stay active
      setIsListening(false)
      isStartedRef.current = false
    }

    recognition.onend = () => {
      setIsListening(false)
      isStartedRef.current = false
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isStartedRef.current) return
    
    setError(null)
    setIsListening(true)
    isStartedRef.current = true
    try {
      recognitionRef.current.start()
    } catch (e: any) {
      console.error('Speech recognition start error:', e)
      if (e.name === 'InvalidStateError') {
        // Already started, ignore
      } else {
        setError(e.message)
        setIsListening(false)
        isStartedRef.current = false
      }
    }
  }, [])

  const stopListening = useCallback(() => {
    if (!recognitionRef.current || !isStartedRef.current) return
    recognitionRef.current.stop()
    setIsListening(false)
    isStartedRef.current = false
  }, [])

  const resetTranscript = useCallback(() => {
    setTranscript('')
    finalTranscriptRef.current = ''
  }, [])

  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript
  }
}
