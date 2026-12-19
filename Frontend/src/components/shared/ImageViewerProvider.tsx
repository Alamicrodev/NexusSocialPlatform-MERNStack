import { useEffect, useRef, useState, type ReactNode, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { Minus, Plus, RotateCcw, X } from 'lucide-react'

type ViewedImage = { src: string; alt: string }
type Point = { x: number; y: number }

// Open images throughout the app, including images inside profile links and rich text.
export function ImageViewerProvider({ children }: { children: ReactNode }) {
  const [image, setImage] = useState<ViewedImage | null>(null)

  useEffect(() => {
    const findImage = (target: EventTarget | null) => {
      if (!(target instanceof HTMLImageElement) || target.closest('[data-image-viewer], .leaflet-container')) return null
      return target.currentSrc || target.src ? target : null
    }
    const openImage = (target: EventTarget | null, event: Event) => {
      const element = findImage(target)
      if (!element) return
      event.preventDefault()
      event.stopPropagation()
      setImage({ src: element.currentSrc || element.src, alt: element.alt || 'Image' })
    }
    const onClick = (event: MouseEvent) => openImage(event.target, event)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') openImage(event.target, event)
    }
    // Make rendered images reachable with a keyboard as they appear, including lazy content.
    const prepareImages = (root: ParentNode) => {
      root.querySelectorAll<HTMLImageElement>('img:not([data-viewer-ready])').forEach((element) => {
        if (element.closest('[data-image-viewer], .leaflet-container')) return
        element.dataset.viewerReady = 'true'
        element.tabIndex = 0
        element.classList.add('cursor-zoom-in')
      })
    }
    prepareImages(document)
    const observer = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node instanceof Element) {
        if (node instanceof HTMLImageElement && !node.closest('[data-image-viewer], .leaflet-container')) {
          node.dataset.viewerReady = 'true'
          node.tabIndex = 0
          node.classList.add('cursor-zoom-in')
        }
        prepareImages(node)
      }
    })))
    observer.observe(document.body, { childList: true, subtree: true })
    document.addEventListener('click', onClick, true)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      observer.disconnect()
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('keydown', onKeyDown, true)
      document.querySelectorAll<HTMLElement>('[data-viewer-ready]').forEach((element) => {
        delete element.dataset.viewerReady
        element.removeAttribute('tabindex')
        element.classList.remove('cursor-zoom-in')
      })
    }
  }, [])

  return <>{children}{image && <ImageViewer image={image} onClose={() => setImage(null)} />}</>
}

// The native dialog provides focus containment and Escape to close. Pointer gestures support panning and pinch zoom.
function ImageViewer({ image, onClose }: { image: ViewedImage; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, Point>())
  const [zoom, setZoom] = useState(1)
  const zoomRef = useRef(1)
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 })
  const changeZoom = (next: number) => {
    const value = Math.max(1, Math.min(5, next))
    zoomRef.current = value
    setZoom(value)
    if (value === 1) setOffset({ x: 0, y: 0 })
  }

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => { if (dialog?.open) dialog.close() }
  }, [])

  useEffect(() => {
    const surface = surfaceRef.current
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const next = Math.max(1, Math.min(5, zoomRef.current - event.deltaY * 0.002))
      zoomRef.current = next
      setZoom(next)
      if (next === 1) setOffset({ x: 0, y: 0 })
    }
    surface?.addEventListener('wheel', onWheel, { passive: false })
    return () => surface?.removeEventListener('wheel', onWheel)
  }, [])

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const previous = pointers.current.get(event.pointerId)
    if (!previous) return
    const next = { x: event.clientX, y: event.clientY }
    if (pointers.current.size === 2) {
      const other = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)?.[1]
      if (other) {
        const before = Math.hypot(previous.x - other.x, previous.y - other.y)
        const after = Math.hypot(next.x - other.x, next.y - other.y)
        if (before > 0) changeZoom(zoom * after / before)
      }
    } else if (zoom > 1) {
      setOffset((current) => ({ x: current.x + next.x - previous.x, y: current.y + next.y - previous.y }))
    }
    pointers.current.set(event.pointerId, next)
  }

  return createPortal(
    <dialog ref={dialogRef} data-image-viewer onClose={onClose} aria-label="Image viewer"
      onKeyDown={(event) => {
        if (event.key === '+' || event.key === '=') changeZoom(zoom + 0.5)
        if (event.key === '-') changeZoom(zoom - 0.5)
        if (event.key === '0') changeZoom(1)
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-black/95 p-0 text-white backdrop:bg-black/90">
      <div className="absolute right-3 top-3 z-10 flex items-center gap-2 rounded-full bg-black/60 p-2">
        <button type="button" aria-label="Zoom out" onClick={() => changeZoom(zoom - 0.5)} disabled={zoom <= 1} className="rounded-full p-2 hover:bg-white/20 disabled:opacity-40"><Minus size={20} /></button>
        <span className="min-w-12 text-center text-sm">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Zoom in" onClick={() => changeZoom(zoom + 0.5)} disabled={zoom >= 5} className="rounded-full p-2 hover:bg-white/20 disabled:opacity-40"><Plus size={20} /></button>
        <button type="button" aria-label="Reset zoom" onClick={() => changeZoom(1)} className="rounded-full p-2 hover:bg-white/20"><RotateCcw size={18} /></button>
        <button type="button" aria-label="Close image viewer" onClick={onClose} className="rounded-full p-2 hover:bg-white/20"><X size={20} /></button>
      </div>
      <div ref={surfaceRef} className="flex h-full w-full touch-none select-none items-center justify-center overflow-hidden"
        style={{ cursor: zoom > 1 ? 'grab' : 'default' }}
        onDoubleClick={() => changeZoom(zoom > 1 ? 1 : 2)}
        onPointerDown={(event) => {
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => pointers.current.delete(event.pointerId)}
        onPointerCancel={(event) => pointers.current.delete(event.pointerId)}>
        <img src={image.src} alt={image.alt} draggable={false} className="max-h-full max-w-full object-contain"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }} />
      </div>
    </dialog>, document.body
  )
}
