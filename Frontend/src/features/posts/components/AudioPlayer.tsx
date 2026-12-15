import { useRef, useState, useEffect } from 'react'
import { Play, Pause, Music, Volume2, VolumeX } from 'lucide-react'

//used to play audio in the postCard


export function AudioPlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    //put this in useEffect because they will be triggered by event listeners, requiring cleanup.
    //even functions should be in useEffect because, otherwise every re-render recreates them, 
    //calling for rerun of useEffect and cleanup everytime.
    
    const updateProgress = () => setProgress(audio.currentTime)
    const setAudioDuration = () => setDuration(audio.duration)
    const handleEnded = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', updateProgress)
    audio.addEventListener('loadedmetadata', setAudioDuration)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('timeupdate', updateProgress)
      audio.removeEventListener('loadedmetadata', setAudioDuration)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [])


  //play pause 
  const togglePlay = () => {
    if (!audioRef.current) return
    isPlaying ? audioRef.current.pause() : audioRef.current.play()
    setIsPlaying(!isPlaying)
  }

  //change audio progress
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return
    const time = Number(e.target.value)
    audioRef.current.currentTime = time
    setProgress(time)
  }

  //change volume
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return
    const newVolume = Number(e.target.value)
    audioRef.current.volume = newVolume
    setVolume(newVolume)
    setIsMuted(newVolume === 0)
  }

  //mute/unmute
  const toggleMute = () => {
    if (!audioRef.current) return
    const nextMuted = !isMuted
    audioRef.current.volume = nextMuted ? 0 : volume || 1
    setIsMuted(nextMuted)
  }


  const formatTime = (seconds: number) => {
    if (!isFinite(seconds)) return '0:00'     //if infinite 
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`    //convert 5 seconds to 05 seconds etc. 
  }


  return (
    <div className="mx-3 my-3 flex flex-wrap items-center gap-3 rounded-lg border bg-muted/50 p-3">
      <audio ref={audioRef} src={src} preload="metadata" />  

      {/* play/pause button */}
      <button
        onClick={togglePlay}
        className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:cursor-pointer"
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 pl-0.5" />}
      </button>

      <Music className="h-4 w-4 flex-shrink-0 text-muted-foreground" />

      {/* audio progress range with duration */}
      <input
        type="range"
        min={0}
        max={duration || 0}
        value={progress}
        onChange={handleSeek}
        className="h-1 min-w-16 flex-1 accent-primary hover:cursor-pointer"
      />
      <span className="flex-shrink-0 text-xs text-muted-foreground">{formatTime(progress)}</span>

      {/* volume control */}
      <div className="group flex items-center gap-1" >
        <button onClick={toggleMute} className="flex-shrink-0 text-muted-foreground hover:text-foreground hover:cursor-pointer">
          {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <input   
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          className="h-1 w-0 accent-primary opacity-0 group-hover:opacity-100  group-hover:w-16 transition-all duration-200 hover:cursor-pointer"
        />
      </div>
    </div>
  )
}