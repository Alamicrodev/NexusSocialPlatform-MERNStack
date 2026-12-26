import { useState, useEffect } from 'react'

// The core problem debounce solves: you have a value that changes rapidly (every keystroke), 
// but you only want to react to it once it's stopped changing for a bit.

export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)

  //needed so the mention-search [@ a user in post or comment] doesn't fire an API call on every keystroke. 
  //everytime value changes, a stopwatch starts from delayMs till 0. 
  //if during that count value changes again, stopWatch starts again from delayMs. (thanks to cleanup function, prev timers are scrapped)
  //once finally a stopwatch ends, debounced value is set and updated.  

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)  // -> everytime this hook reruns, cleanup function cleans the prev timers. 
  }, [value, delayMs])

  return debounced
}