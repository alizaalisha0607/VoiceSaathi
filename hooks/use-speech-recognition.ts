'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

type RecognitionResultEvent = {
  resultIndex: number
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>
}

type RecognitionErrorEvent = { error: string }

type Recognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((e: RecognitionResultEvent) => void) | null
  onerror: ((e: RecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
}

type RecognitionCtor = new () => Recognition

function getCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor
    webkitSpeechRecognition?: RecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

const subscribe = () => () => {}

const ERROR_MESSAGES: Record<string, string> = {
  'not-allowed':
    'Microphone permission was denied. Allow microphone access in your browser settings, or type instead.',
  'service-not-allowed':
    'Speech recognition is blocked in this browser context. Please type your request instead.',
  'no-speech': 'No speech was detected. Please try again and speak clearly.',
  'audio-capture': 'No microphone was found. Connect a microphone or type instead.',
  network: 'Speech recognition needs an internet connection. Please check your network or type instead.',
  'language-not-supported':
    'Your browser does not support recognition for this language. Try another language or type instead.',
  aborted: '',
}

export function useSpeechRecognition({
  lang,
  onFinal,
}: {
  lang: string
  onFinal: (text: string) => void
}) {
  const supported = useSyncExternalStore(
    subscribe,
    () => getCtor() !== null,
    () => false,
  )
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<Recognition | null>(null)
  const onFinalRef = useRef(onFinal)

  useEffect(() => {
    onFinalRef.current = onFinal
  }, [onFinal])

  useEffect(() => () => recognitionRef.current?.abort(), [])

  const start = useCallback(() => {
    const Ctor = getCtor()
    if (!Ctor) {
      setError('Voice input is not supported in this browser. Try Chrome or Edge, or type your request.')
      return
    }
    recognitionRef.current?.abort()
    const recognition = new Ctor()
    recognition.lang = lang
    recognition.interimResults = true
    recognition.continuous = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setError(null)
      setListening(true)
    }
    recognition.onresult = (event) => {
      let interimText = ''
      let finalText = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) finalText += result[0].transcript
        else interimText += result[0].transcript
      }
      setInterim(interimText)
      if (finalText.trim()) onFinalRef.current(finalText.trim())
    }
    recognition.onerror = (event) => {
      const message = ERROR_MESSAGES[event.error] ?? `Voice input error: ${event.error}. Please type instead.`
      if (message) setError(message)
    }
    recognition.onend = () => {
      setListening(false)
      setInterim('')
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setError('Could not start the microphone. Please try again.')
    }
  }, [lang])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
  }, [])

  return { supported, listening, interim, error, start, stop, clearError: () => setError(null) }
}
