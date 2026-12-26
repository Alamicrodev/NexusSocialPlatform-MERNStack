import { useSearchParams } from 'react-router-dom'

export function VerifiedBanner() {
  const [params, setParams] = useSearchParams()
  if (params.get('verified') !== 'true') return null

  const dismiss = () =>
    setParams((p) => { p.delete('verified'); return p }, { replace: true })

  return (
    <div role="status" className="m-4 flex items-center justify-between rounded-xl border bg-muted/50 p-3 text-sm">
      <span>Your email is verified. Welcome to Nexus!</span>
      <button onClick={dismiss} className="text-muted-foreground hover:text-foreground" aria-label="Dismiss">✕</button>
    </div>
  )
}



