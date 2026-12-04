import { useEffect, useRef } from 'react'

/** A ref that always holds the latest value, updated after commit.
 *  Use for reading fresh props/state inside long-lived callbacks (rAF loops). */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  })
  return ref
}