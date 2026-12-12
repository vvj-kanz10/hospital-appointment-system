import { useEffect, useState } from 'react'

// Like useState, but remembered until the browser tab is closed
export default function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = sessionStorage.getItem(key)
    return saved ? JSON.parse(saved) : initial
  })

  useEffect(() => {
    sessionStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}