import { useRef, useState } from 'react'
import type { FaceLandmark, Photo, Tuning } from '../types'
import { POSE_COMMANDS, POSE_SEQUENCE } from '../lib/poses'
import { DEFAULT_TUNING } from '../lib/tuning'
import { useCamera } from '../hooks/useCamera'
import { useCaptureSequence } from '../hooks/useCaptureSequence'
import { useFaceLandmarker } from '../hooks/useFaceLandmarker'
import { useFaceMesh } from '../hooks/useFaceMesh'
import { useRecorder } from '../hooks/useRecorder'
import { DebugHud } from './DebugHud'
import { FaceOverlay } from './FaceOverlay'
import { Gallery } from './Gallery'
import { HintBanner } from './HintBanner'
import { SettingsPanel } from './SettingsPanel'

interface Props {
  photos: Photo[]
  recordVideo: boolean
  onPhoto: (photo: Photo) => void
  onComplete: (video: Blob | null) => void
  onRestart: () => void
}

/** Composition root of the capture screen: wires camera, detection, sequence
 *  and recording hooks into the layout. All logic lives in the hooks. */
export function CaptureView({ photos, recordVideo, onPhoto, onComplete, onRestart }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [meshOn, setMeshOn] = useState(false)
  const [tuning, setTuning] = useState<Tuning>(DEFAULT_TUNING)

  const recorder = useRecorder()
  const { error: cameraError } = useCamera(videoRef, { recordVideo, recorder })
  const mesh = useFaceMesh(videoRef, meshOn)
  const { ui, debug, onLandmarks } = useCaptureSequence({
    videoRef,
    tuning,
    debugEnabled: meshOn,
    recorder,
    onPhoto,
    onComplete,
  })
  const handleLandmarks = (lm: FaceLandmark[] | null, gaze: number | null) => {
    mesh.draw(lm)
    onLandmarks(lm, gaze)
  }
  const { ready, error: modelError } = useFaceLandmarker(videoRef, handleLandmarks)
  const target = POSE_SEQUENCE[Math.min(ui.step, POSE_SEQUENCE.length - 1)]

  return (
    <div className="flex min-h-screen flex-col sm:flex-row">
      <aside className="order-2 w-full border-t border-neutral-200 p-3 sm:order-1 sm:w-44 sm:shrink-0 sm:border-r sm:border-t-0 sm:p-4">
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-neutral-500 sm:mb-3">
          Photos
        </h2>
        <Gallery photos={photos} activePose={target} />
      </aside>

      <main className="order-1 flex flex-1 flex-col items-center justify-center gap-4 p-4 sm:order-2 sm:gap-5 sm:p-6">
        <div className="flex w-full max-w-2xl items-baseline justify-between">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{POSE_COMMANDS[target]}</h1>
          <span className="text-sm tabular-nums text-neutral-500">
            {Math.min(ui.step + 1, POSE_SEQUENCE.length)} / {POSE_SEQUENCE.length}
          </span>
        </div>

        <div className="relative aspect-square w-full max-w-2xl overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 sm:aspect-video">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="size-full -scale-x-100 object-cover"
          />
          {meshOn && (
            <canvas
              ref={mesh.canvasRef}
              className="pointer-events-none absolute inset-0 size-full -scale-x-100"
            />
          )}
          {meshOn && debug && <DebugHud metrics={debug} />}
          <FaceOverlay target={target} aligned={ui.aligned} flash={ui.flash} />
          {ui.flash && (
            <div className="animate-flash pointer-events-none absolute inset-0 bg-white" />
          )}
          {(!ready || cameraError || modelError) && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 p-6 text-center text-sm text-neutral-600">
              {cameraError
                ? `Camera error: ${cameraError}`
                : modelError
                  ? `Model error: ${modelError}`
                  : 'Loading face model…'}
            </div>
          )}
        </div>

        <HintBanner hint={ui.hint} aligned={ui.aligned} flash={ui.flash} />

        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={onRestart}
            className="rounded-full border border-neutral-300 px-5 py-1.5 text-sm text-neutral-600 transition-colors hover:border-black hover:text-black"
          >
            Start over
          </button>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-600">
            <input
              type="checkbox"
              checked={meshOn}
              onChange={(e) => setMeshOn(e.target.checked)}
              className="size-4 accent-black"
            />
            Face mesh
          </label>
        </div>

        <SettingsPanel
          tuning={tuning}
          onChange={(key, value) => setTuning((t) => ({ ...t, [key]: value }))}
          onReset={() => setTuning(DEFAULT_TUNING)}
        />
      </main>

      {/* Balances the left gallery so the capture form is centered on screen */}
      <div className="hidden sm:order-3 sm:block sm:w-44 sm:shrink-0" aria-hidden="true" />
    </div>
  )
}