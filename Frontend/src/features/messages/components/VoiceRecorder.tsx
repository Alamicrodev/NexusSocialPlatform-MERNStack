import { useEffect, useRef, useState } from 'react'
import { Mic, Square, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface VoiceRecorderProps {
  disabled?: boolean
  onRecorded: (file: File) => void
  onRecordingChange: (recording: boolean) => void
}

// Browsers choose different recording formats. Prefer a supported format and keep its actual MIME type.
const recordingTypes = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']

function extensionFor(type: string) {
  if (type.includes('mp4')) return 'm4a'
  if (type.includes('ogg')) return 'ogg'
  if (type.includes('wav')) return 'wav'
  return 'webm'
}

// Record locally, then pass the clip to the composer for preview and sending.
export function VoiceRecorder({ disabled, onRecorded, onRecordingChange }: VoiceRecorderProps) {
  const [active, setActive] = useState(false)
  const [requesting, setRequesting] = useState(false)
  const [error, setError] = useState('')
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const cancelled = useRef(false)
  const request = useRef(0)

  const release = () => {
    stream.current?.getTracks().forEach((track) => track.stop())
    stream.current = null
  }

  useEffect(() => () => {
    request.current += 1
    if (recorder.current) {
      recorder.current.onstop = null
      if (recorder.current.state !== 'inactive') recorder.current.stop()
    }
    release()
  }, [])

  const start = async () => {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Voice recording is unavailable in this browser. Use HTTPS or localhost.')
      return
    }
    const currentRequest = ++request.current
    setRequesting(true)
    onRecordingChange(true)
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (currentRequest !== request.current) {
        audioStream.getTracks().forEach((track) => track.stop())
        return
      }
      setRequesting(false)
      stream.current = audioStream
      const mimeType = recordingTypes.find((type) => MediaRecorder.isTypeSupported(type))
      const mediaRecorder = mimeType ? new MediaRecorder(audioStream, { mimeType }) : new MediaRecorder(audioStream)
      recorder.current = mediaRecorder
      cancelled.current = false
      const chunks: Blob[] = []
      mediaRecorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data) }
      mediaRecorder.onstop = () => {
        release()
        recorder.current = null
        setActive(false)
        onRecordingChange(false)
        if (!cancelled.current && chunks.length) {
          const type = (mediaRecorder.mimeType || chunks[0].type || 'audio/webm').split(';')[0]
          onRecorded(new File(chunks, `voice-${Date.now()}.${extensionFor(type)}`, { type }))
        }
      }
      mediaRecorder.onerror = () => {
        cancelled.current = true
        setError('Recording failed. Please try again.')
        if (mediaRecorder.state !== 'inactive') mediaRecorder.stop()
        else { release(); setActive(false); onRecordingChange(false) }
      }
      mediaRecorder.start()
      setActive(true)
    } catch {
      if (currentRequest !== request.current) return
      setRequesting(false)
      release()
      onRecordingChange(false)
      setError('Microphone access was denied or recording could not start.')
    }
  }

  const stop = (discard: boolean) => {
    cancelled.current = discard
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }

  return <>
    {requesting ? <Button type="button" variant="ghost" onClick={() => {
      request.current += 1
      setRequesting(false)
      onRecordingChange(false)
    }}>Cancel microphone</Button> : active ? <>
      <Button type="button" variant="ghost" size="icon" onClick={() => stop(true)} aria-label="Discard recording"><X className="h-4 w-4" /></Button>
      <Button type="button" variant="destructive" size="icon" onClick={() => stop(false)} aria-label="Stop recording"><Square className="h-4 w-4" /></Button>
    </> : <Button type="button" variant="ghost" size="icon" disabled={disabled} onClick={start} aria-label="Record voice message" title="Record voice message"><Mic className="h-4 w-4" /></Button>}
    {error && <span role="alert" className="text-xs text-destructive">{error}</span>}
  </>
}
