import { useCallback, useRef } from 'react'
import { DrawingUtils, FaceLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision'
import type { FaceLandmark } from '../types'
import { useLatest } from './useLatest'

/** Draws a sparse debug face mesh (contours + every 8th point) on a canvas
 *  overlay. The full 468-point mesh still runs under the hood. */
export function useFaceMesh(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  enabled: boolean,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawingRef = useRef<DrawingUtils | null>(null)
  const enabledRef = useLatest(enabled)

  const draw = useCallback(
    (lm: FaceLandmark[] | null) => {
      const canvas = canvasRef.current
      const video = videoRef.current
      if (!canvas || !video) return
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        drawingRef.current = null
      }
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      if (!drawingRef.current) drawingRef.current = new DrawingUtils(ctx)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (!enabledRef.current || !lm) return
      const landmarks = lm as NormalizedLandmark[]
      drawingRef.current.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_CONTOURS, {
        color: 'rgba(34, 197, 94, 0.7)',
        lineWidth: 1,
      })
      drawingRef.current.drawLandmarks(
        landmarks.filter((_, i) => i % 8 === 0),
        { color: '#000000', radius: 1 },
      )
    },
    [videoRef, enabledRef],
  )

  return { canvasRef, draw }
}