import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PostMedia } from '../types'

//a carousel to display media in posts like pictures and videos. 
//used in PostCard.tsx

export function PostMediaCarousel({ media, compact = false }: { media: PostMedia[]; compact?: boolean }) {
  const [index, setIndex] = useState(0) //index changes > stateChanges > media changes

  if (media.length === 0) return null

  const goTo = (i: number) => setIndex((i + media.length) % media.length)  //makes sure index is always correct 0-media.length

  return (
    <div className={`relative w-full overflow-hidden bg-black ${compact ? 'h-[min(43vh,30rem)]' : 'aspect-square'}`}>
        {/* show video element if video otherwise show img  */}
        {media[index].type === 'video' ? (
        <video src={media[index].url} controls className="h-full w-full object-contain" />
        ) : (
        <img src={media[index].url} alt="" className="h-full w-full object-contain" />
        )}


      {media.length > 1 && (
        <> 
          <button
            onClick={() => goTo(index - 1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-1.5 text-foreground hover:bg-background hover:cursor-pointer"
            aria-label="Previous"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => goTo(index + 1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-1.5 text-foreground hover:bg-background hover:cursor-pointer"
            aria-label="Next"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* bottom white dots to represent active media */}
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
            {media.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className={cn('h-1.5 w-1.5 rounded-full', i === index ? 'bg-white' : 'bg-white/40')}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          {/* Top right text with black background and rounded edges eg 1/3, 2/3 etc. */}
          <div className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
            {index + 1}/{media.length}
          </div>
        </>
      )}
    </div>
  )
}