import { useEffect, useState } from 'react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import type { FaceLandmark } from '../types'
import { useLatest } from './useLatest'

/** Loads the local MediaPipe FaceLandmarker and runs a detection loop on the
 *  video, emitting landmarks plus a gaze-deviation score (max eyeLook*
 *  blendshape). Assets resolve against Vite's BASE_URL for subpath hosting. */
export function useFaceLandmarker(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  onLandmarks: (lm: FaceLandmark[] | null, gaze: number | null) => void,
) {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const callbackRef = useLatest(onLandmarks)

  useEffect(() => {
    let landmarker: FaceLandmarker | null = null
    let raf = 0
    let cancelled = false
    let lastTs = -1

    async function init() {
      try {
        const assets = `${import.meta.env.BASE_URL}mediapipe`
        const fileset = await FilesetResolver.forVisionTasks(assets)
        landmarker = await FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: `${assets}/face_landmarker.task` },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFaceBlendshapes: true,
        })
        if (cancelled) {
          landmarker?.close()
          return
        }
        setReady(true)
        const loop = () => {
          raf = requestAnimationFrame(loop)
          const video = videoRef.current
          if (!video || !landmarker || video.readyState < 2) return
          const ts = performance.now()
          if (ts <= lastTs) return
          lastTs = ts
          const result = landmarker.detectForVideo(video, ts)
          const categories = result.faceBlendshapes[0]?.categories
          const gaze = categories
            ? Math.max(
                ...categories
                  .filter((c) => c.categoryName.startsWith('eyeLook'))
                  .map((c) => c.score),
              )
            : null
          callbackRef.current(result.faceLandmarks[0] ?? null, gaze)
        }
        raf = requestAnimationFrame(loop)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e))
      }
    }
    init()

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      landmarker?.close()
    }
  }, [videoRef, callbackRef])

  return { ready, error }
}