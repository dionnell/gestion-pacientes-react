import { addDays, toClinicMoment } from '@/lib/clinic-time'
import type { TimeBlock } from './agenda.types'

/** Rango de horas que dibuja la grilla (el horario de atención se configura dentro de este rango). */
export const GRID_START_MINUTE = 7 * 60
export const GRID_END_MINUTE = 21 * 60
export const HOUR_HEIGHT_PX = 56
export const SNAP_MINUTES = 15

export const GRID_HEIGHT_PX = ((GRID_END_MINUTE - GRID_START_MINUTE) / 60) * HOUR_HEIGHT_PX

export function minuteToPx(minute: number): number {
  return ((minute - GRID_START_MINUTE) / 60) * HOUR_HEIGHT_PX
}

export function pxToMinute(px: number): number {
  const raw = GRID_START_MINUTE + (px / HOUR_HEIGHT_PX) * 60
  const snapped = Math.floor(raw / SNAP_MINUTES) * SNAP_MINUTES
  return Math.min(Math.max(snapped, GRID_START_MINUTE), GRID_END_MINUTE - SNAP_MINUTES)
}

export interface Placed<T> {
  item: T
  start: number
  end: number
  /** Carril (columna) dentro del grupo de citas que se solapan */
  lane: number
  lanes: number
}

/**
 * Reparte citas que se solapan en carriles lado a lado (cuando se ven varios profesionales a la vez).
 */
export function layoutEvents<T>(events: { item: T; start: number; end: number }[]): Placed<T>[] {
  const sorted = [...events].sort((a, b) => a.start - b.start || a.end - b.end)
  const result: Placed<T>[] = []

  let cluster: Placed<T>[] = []
  let laneEnds: number[] = []
  let clusterEnd = -1

  const closeCluster = () => {
    for (const placed of cluster) placed.lanes = laneEnds.length
    result.push(...cluster)
    cluster = []
    laneEnds = []
  }

  for (const event of sorted) {
    if (cluster.length > 0 && event.start >= clusterEnd) closeCluster()

    let lane = laneEnds.findIndex((end) => end <= event.start)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(event.end)
    } else {
      laneEnds[lane] = event.end
    }
    clusterEnd = Math.max(clusterEnd, event.end)
    cluster.push({ ...event, lane, lanes: 1 })
  }
  closeCluster()
  return result
}

/** Tramo de un bloqueo que cae en ese día (en minutos desde la medianoche), o null si no lo toca. */
export function blockSegmentForDay(block: TimeBlock, day: string): { start: number; end: number } | null {
  const start = toClinicMoment(block.startsAt)
  const end = toClinicMoment(block.endsAt)

  // El fin es exclusivo: si termina a las 00:00, el último día cubierto es el anterior.
  const lastDay = end.minutes === 0 ? addDays(end.date, -1) : end.date
  const lastMinute = end.minutes === 0 ? 24 * 60 : end.minutes

  if (day < start.date || day > lastDay) return null
  return {
    start: day === start.date ? start.minutes : 0,
    end: day === lastDay ? lastMinute : 24 * 60,
  }
}
