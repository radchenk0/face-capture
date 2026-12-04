import type { PoseId } from '../types'
import { CaptureCheck } from './CaptureCheck'
import { DirectionCue } from './DirectionCue'

interface Props {
  target: PoseId
  aligned: boolean
  flash: boolean
}

/** The face oval: breathing dashed guide, green glow when aligned,
 *  direction cues and the capture success badge. */
export function FaceOverlay({ target, aligned, flash }: Props) {
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-[3/4] w-[55%] -translate-x-1/2 -translate-y-1/2 sm:w-[30%]">
      <div
        className={`size-full rounded-[50%] border-2 transition-colors duration-300 ${
          aligned
            ? 'animate-glow border-solid border-green-500'
            : 'animate-breathe border-dashed border-neutral-400'
        }`}
      />
      {flash && <CaptureCheck />}
      <DirectionCue target={target} visible={!flash} aligned={aligned} />
    </div>
  )
}