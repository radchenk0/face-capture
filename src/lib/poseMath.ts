import type { FaceLandmark, Metrics, PoseId, Tuning } from '../types'
import { OVAL_RX, OVAL_RY, OVAL_TOLERANCE, YAW_ABS_STRAIGHT } from './tuning'

// MediaPipe canonical face mesh indices.
const NOSE = 1
const CHEEK_R = 234
const CHEEK_L = 454
const EYE_R = 33
const EYE_L = 263
const FOREHEAD = 10
const CHIN = 152

export function computeMetrics(lm: FaceLandmark[]): Metrics {
  const cheekMidX = (lm[CHEEK_R].x + lm[CHEEK_L].x) / 2
  const halfWidth = Math.abs(lm[CHEEK_L].x - lm[CHEEK_R].x) / 2 || 1e-6
  const eyeMidY = (lm[EYE_R].y + lm[EYE_L].y) / 2
  const faceHeight = Math.abs(lm[CHIN].y - lm[FOREHEAD].y) || 1e-6
  return {
    yaw: (lm[NOSE].x - cheekMidX) / halfWidth,
    pitch: (eyeMidY - lm[NOSE].y) / faceHeight,
    width: halfWidth * 2,
  }
}

export function averageMetrics(samples: Metrics[]): Metrics {
  const n = samples.length || 1
  return {
    yaw: samples.reduce((s, m) => s + m.yaw, 0) / n,
    pitch: samples.reduce((s, m) => s + m.pitch, 0) / n,
    width: samples.reduce((s, m) => s + m.width, 0) / n,
  }
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

/** Face bbox edge midpoints must lie inside the guide oval. */
export function isFaceInOval(lm: FaceLandmark[], tolerance: number = OVAL_TOLERANCE): boolean {
  let minX = 1, minY = 1, maxX = 0, maxY = 0
  for (const p of lm) {
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const points = [
    [cx, minY],
    [cx, maxY],
    [minX, cy],
    [maxX, cy],
  ]
  return points.every(([x, y]) => {
    const dx = (x - 0.5) / OVAL_RX
    const dy = (y - 0.5) / OVAL_RY
    return dx * dx + dy * dy <= tolerance
  })
}

export function isAligned(target: PoseId, m: Metrics, base: Metrics, t: Tuning): boolean {
  const dy = m.yaw - base.yaw
  const dp = m.pitch - base.pitch
  switch (target) {
    case 'straight':
      return (
        Math.abs(m.yaw) < YAW_ABS_STRAIGHT &&
        Math.abs(dy) < t.straightYaw &&
        Math.abs(dp) < t.straightYaw / 2
      )
    case 'left':
      return dy > t.yawTurn && Math.abs(dp) < t.pitchTurn * 1.5
    case 'right':
      return dy < -t.yawTurn && Math.abs(dp) < t.pitchTurn * 1.5
    case 'up':
      return dp > t.pitchTurn && Math.abs(dy) < t.yawTurn * 0.8
    case 'down':
      return dp < -t.pitchTurn && Math.abs(dy) < t.yawTurn * 0.8
  }
}