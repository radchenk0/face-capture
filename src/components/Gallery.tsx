import { POSE_LABELS, POSE_SEQUENCE } from '../lib/poses'
import type { Photo, PoseId } from '../types'

interface Props {
  photos: Photo[]
  activePose?: PoseId
}

export function Gallery({ photos, activePose }: Props) {
  const byPose = new Map(photos.map((p) => [p.pose, p.dataUrl]))
  return (
    <div className="flex flex-row gap-2 sm:flex-col sm:gap-3">
      {POSE_SEQUENCE.map((pose) => {
        const src = byPose.get(pose)
        const active = pose === activePose
        return (
          <div key={pose} className="flex flex-1 flex-col gap-1 sm:flex-none">
            <div
              className={`aspect-[4/3] w-full overflow-hidden rounded-md border ${
                src
                  ? 'border-black'
                  : active
                    ? 'border-black border-dashed'
                    : 'border-neutral-300 border-dashed'
              }`}
            >
              {src ? (
                <img src={src} alt={POSE_LABELS[pose]} className="size-full object-cover" />
              ) : (
                <div className="flex size-full items-center justify-center text-neutral-300">
                  <span className="text-2xl">+</span>
                </div>
              )}
            </div>
            <span
              className={`text-center text-xs ${
                active ? 'font-semibold text-black' : 'text-neutral-500'
              }`}
            >
              {POSE_LABELS[pose]}
            </span>
          </div>
        )
      })}
    </div>
  )
}