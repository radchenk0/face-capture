import type { DebugMetrics } from '../types'

/** Live detection values overlay, shown when the face mesh debug mode is on. */
export function DebugHud({ metrics }: { metrics: DebugMetrics }) {
  return (
    <div className="absolute left-2 top-2 rounded bg-black/70 px-2 py-1 font-mono text-[11px] leading-tight text-white">
      <div>yaw {metrics.yaw.toFixed(3)} (Δ {metrics.dy.toFixed(3)})</div>
      <div>pitch {metrics.pitch.toFixed(3)} (Δ {metrics.dp.toFixed(3)})</div>
      <div>oval {metrics.oval ? 'ok' : 'OUT'}</div>
      <div>gaze {metrics.gaze === null ? '—' : metrics.gaze.toFixed(2)}</div>
    </div>
  )
}