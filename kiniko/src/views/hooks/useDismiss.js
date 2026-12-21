import { useEffect, useRef } from 'react'

export function useDismiss(isActive, containerRef, onDismiss) {
  const onDismissRef = useRef(onDismiss)

  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    if (!isActive) return undefined
    const handlePointer = (event) => {
      if (!containerRef.current?.contains(event.target)) onDismissRef.current()
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') onDismissRef.current()
    }
    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [isActive, containerRef])
}
