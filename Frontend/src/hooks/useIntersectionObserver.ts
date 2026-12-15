import { useEffect, useRef } from 'react'

//we will use this to track, when the feed scrolling has reached the bottom, so we need to add more posts below.
//creates an observer, that observes when an html element becomes 
//about 10% visible on screen, if so, it runs the passed in callback function. 
//the hook returns the target ref:   const sentinelRef = useIntersectionObserver({ () => {//dosomething} ,enabled})
//you simply do <div ref={sentinelRef} /> to the element you need to observe. 


interface UseIntersectionObserverOptions {
  onIntersect: () => void
  enabled: boolean
}

export function useIntersectionObserver({ onIntersect, enabled }: UseIntersectionObserverOptions) {
  const targetRef = useRef<HTMLDivElement>(null)   //useRef with a generic type

  useEffect(() => {
    if (!enabled || !targetRef.current) return   //if ref has nothing stored or functionality is disabled then return 

    const observer = new IntersectionObserver(  // IntersectionObserver is a browser API that watches an element and tells you when it scrolls into view (or out of view)
      (entries) => {   //it puts elements we add, to entries.  
        if (entries[0].isIntersecting) {
          onIntersect()   //execute the callback function 
        }
      },
      { threshold: 0.1 } //how much of the element needs to be visible to trigger the callback (10%)
    )

    observer.observe(targetRef.current) //adding our ref element to observer in entries
    return () => observer.disconnect()  //only happens when the component is destroyed.
  }, [enabled, onIntersect])

  return targetRef
}

// in the component
//we can do const targetref = useIntersectionObserver({onIntersect, enabled})
//then we can put in element ref={targetRef}

