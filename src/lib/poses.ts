import type { PoseId } from '../types'

export const POSE_SEQUENCE: PoseId[] = ['straight', 'left', 'right', 'up', 'down']

export const POSE_LABELS: Record<PoseId, string> = {
  straight: 'Straight',
  left: 'Left',
  right: 'Right',
  up: 'Up',
  down: 'Down',
}

export const POSE_COMMANDS: Record<PoseId, string> = {
  straight: 'Look straight at the camera',
  left: 'Turn your head to the left',
  right: 'Turn your head to the right',
  up: 'Look up',
  down: 'Look down',
}