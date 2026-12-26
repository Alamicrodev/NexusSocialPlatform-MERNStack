import { useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

function timeLabel(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`
}

// A compact player with a dedicated, touch-friendly seek control for chat audio.
export function ChatAudioPlayer({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const seekingToEnd = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState(false)

  const toggle = async () => {
    if (!audio.current) return
    if (audio.current.paused) {
      try { await audio.current.play() } catch { setError(true) }
    } else audio.current.pause()
  }

  return <div className="flex w-full min-w-0 items-center gap-2">
    <audio ref={audio} src={src} preload="metadata"
      onLoadedMetadata={() => {
        const player = audio.current
        if (!player) return
        if (Number.isFinite(player.duration)) setDuration(player.duration)
        else { seekingToEnd.current = true; player.currentTime = 1e10 } // Some recorded WebM files omit duration metadata.
      }}
      onSeeked={() => {
        const player = audio.current
        if (player && seekingToEnd.current && Number.isFinite(player.duration)) {
          seekingToEnd.current = false
          setDuration(player.duration)
          player.currentTime = 0
        }
      }}
      onDurationChange={() => { if (Number.isFinite(audio.current?.duration)) setDuration(audio.current!.duration) }}
      onTimeUpdate={() => {
        const player = audio.current
        if (!player) return
        if (player.currentTime > 1e9 && Number.isFinite(player.duration)) { player.currentTime = 0; return }
        setPosition(player.currentTime)
      }}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onEnded={() => { setPlaying(false); setPosition(0) }} onError={() => setError(true)} />
    <button type="button" onClick={toggle} aria-label={playing ? 'Pause audio' : 'Play audio'} className="shrink-0 rounded-full bg-foreground/15 p-2 hover:bg-foreground/25">
      {playing ? <Pause size={16} /> : <Play size={16} />}
    </button>
    <div className="min-w-0 flex-1">
      <input type="range" aria-label="Seek audio" min={0} max={duration || 1} step={0.1} value={Math.min(position, duration || 0)} disabled={!duration}
        onChange={(event) => { const next = Number(event.target.value); if (audio.current) audio.current.currentTime = next; setPosition(next) }}
        className="block w-full cursor-pointer accent-current" />
      <div className="flex justify-between text-[10px] opacity-80"><span>{timeLabel(position)}</span><span>{timeLabel(duration)}</span></div>
    </div>
    {error && <span role="alert" className="text-xs">Audio unavailable</span>}
  </div>
}
