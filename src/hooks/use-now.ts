import { useEffect, useState } from 'react'

/** Hora actual, actualizada cada minuto (para la línea de "ahora" y saber si una cita ya comenzó). */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])

  return now
}
