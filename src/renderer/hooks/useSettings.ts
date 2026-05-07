import { useState, useEffect, useCallback } from 'react'

export function useSetting<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(defaultValue)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.sweep.settings.get<T>(key).then((v) => {
      if (v !== undefined && v !== null) setValue(v)
      setLoading(false)
    })
  }, [key])

  const update = useCallback(async (newValue: T) => {
    setValue(newValue)
    await window.sweep.settings.set(key, newValue)
  }, [key])

  return [value, update, loading] as const
}
