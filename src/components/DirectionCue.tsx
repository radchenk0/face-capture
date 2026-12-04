import type { PoseId } from '../types'

interface Props {
  target: PoseId
  visible: boolean
  aligned: boolean
}

// Short arc segment (16% of perimeter) centered on the target side of the oval.
// Ellipse path starts at the rightmost point and runs clockwise:
// right=0, bottom=25, left=50, top=75 (pathLength=100).
const ARC_OFFSET: Record<Exclude<PoseId, 'straight'>, number> = {
  right: 8,
  down: -17,
  left: -42,
  up: -67,
}

/** Direction cue: a pulsing arc just outside the oval on the side to turn
 *  toward; turns solid green once the pose is aligned. */
export function DirectionCue({ target, visible, aligned }: Props) {
  if (!visible || target === 'straight') return null
  return (
    <svg
      className="absolute inset-0 size-full scale-120 overflow-visible"
      viewBox="0 0 100 133"
      preserveAspectRatio="none"
    >
      <ellipse
        cx="50"
        cy="66.5"
        rx="46"
        ry="62.5"
        fill="none"
        stroke={aligned ? '#22c55e' : '#6b7280'}
        strokeWidth={3.5}
        strokeLinecap="butt"
        pathLength={100}
        strokeDasharray="16 84"
        strokeDashoffset={ARC_OFFSET[target]}
        className={aligned ? undefined : 'animate-arc-pulse'}
      />
    </svg>
  )
}