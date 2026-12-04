import { POSE_LABELS } from '../lib/poses'
import type { Photo } from '../types'

interface Props {
  photos: Photo[]
  videoUrl: string | null
  onRestart: () => void
}

export function DoneScreen({ photos, videoUrl, onRestart }: Props) {
  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-8 p-6">
      <h1 className="text-3xl font-semibold tracking-tight">All done</h1>

      <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-5">
        {photos.map((photo) => (
          <figure key={photo.pose} className="flex flex-col gap-1">
            <img
              src={photo.dataUrl}
              alt={POSE_LABELS[photo.pose]}
              className="aspect-[4/3] w-full rounded-md border border-black object-cover"
            />
            <figcaption className="text-center text-xs text-neutral-500">
              {POSE_LABELS[photo.pose]}
            </figcaption>
          </figure>
        ))}
      </div>

      {videoUrl && (
        <div className="flex w-full max-w-xl flex-col items-center gap-2">
          <video src={videoUrl} controls className="w-full rounded-lg border border-neutral-300" />
          <a
            href={videoUrl}
            download="face-capture.webm"
            className="text-sm underline underline-offset-4 hover:text-neutral-600"
          >
            Download video
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={onRestart}
        className="rounded-full bg-black px-12 py-3 font-medium text-white transition-transform hover:scale-105 active:scale-95"
      >
        Start over
      </button>
    </div>
  )
}