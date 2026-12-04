import { useRef, useState } from 'react'
import type {
  CaptureUiState,
  DebugMetrics,
  FaceLandmark,
  Metrics,
  Photo,
  Tuning,
} from '../types'
import { POSE_COMMANDS, POSE_SEQUENCE } from '../lib/poses'
import {
  averageMetrics,
  clamp,
  computeMetrics,
  isAligned,
  isFaceInOval,
} from '../lib/poseMath'
import {
  BASELINE_DRIFT_PITCH,
  BASELINE_DRIFT_YAW,
  BASELINE_MAX_YAW,
  BASELINE_SAMPLES,
  MAX_FACE_WIDTH,
  MIN_FACE_WIDTH,
} from '../lib/tuning'
import { useLatest } from './useLatest'
import type { useRecorder } from './useRecorder'

const CAPTURE_ADVANCE_MS = 600
const DEBUG_THROTTLE_MS = 150
const GAZE_EMA_ALPHA = 0.3
const BASELINE_EMA_ALPHA = 0.04
const PHOTO_JPEG_QUALITY = 0.9

type Recorder = ReturnType<typeof useRecorder>

interface SeqState {
  step: number
  baseline: Metrics | null
  initialBaseline: Metrics | null
  samples: Metrics[]
  holdStart: number
  busy: boolean
  finished: boolean
}

interface Options {
  videoRef: React.RefObject<HTMLVideoElement | null>
  tuning: Tuning
  debugEnabled: boolean
  recorder: Recorder
  onPhoto: (photo: Photo) => void
  onComplete: (video: Blob | null) => void
}

/** The capture state machine: gating checks, baseline calibration, pose hold,
 *  auto-capture and step progression. Pure logic — no rendering. */
export function useCaptureSequence({
  videoRef,
  tuning,
  debugEnabled,
  recorder,
  onPhoto,
  onComplete,
}: Options) {
  const seqRef = useRef<SeqState>({
    step: 0,
    baseline: null,
    initialBaseline: null,
    samples: [],
    holdStart: 0,
    busy: false,
    finished: false,
  })
  const gazeEmaRef = useRef<number | null>(null)
  const debugThrottleRef = useRef(0)
  const [ui, setUi] = useState<CaptureUiState>({
    step: 0,
    aligned: false,
    hint: 'Starting camera…',
    flash: false,
    holdProgress: 0,
  })
  const [debug, setDebug] = useState<DebugMetrics | null>(null)
  const tuningRef = useLatest(tuning)
  const debugEnabledRef = useLatest(debugEnabled)
  const recorderRef = useLatest(recorder)
  const onPhotoRef = useLatest(onPhoto)
  const onCompleteRef = useLatest(onComplete)

  const updateUi = (patch: Partial<CaptureUiState>) => {
    setUi((prev) => {
      const next = { ...prev, ...patch }
      return prev.step === next.step &&
        prev.aligned === next.aligned &&
        prev.hint === next.hint &&
        prev.flash === next.flash &&
        prev.holdProgress === next.holdProgress
        ? prev
        : next
    })
  }

  const finish = async () => {
    const blob = await recorderRef.current.stop()
    onCompleteRef.current(blob)
  }

  const capture = () => {
    const s = seqRef.current
    const video = videoRef.current
    if (!video || s.busy || s.finished) return
    s.busy = true
    const target = POSE_SEQUENCE[s.step]
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (ctx) {
      // Mirror to match the selfie preview.
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
      ctx.drawImage(video, 0, 0)
    }
    onPhotoRef.current({
      pose: target,
      dataUrl: canvas.toDataURL('image/jpeg', PHOTO_JPEG_QUALITY),
    })
    updateUi({ aligned: true, flash: true, hint: 'Captured!', holdProgress: 1 })
    window.setTimeout(() => {
      s.step += 1
      s.holdStart = 0
      s.busy = false
      if (s.step >= POSE_SEQUENCE.length) {
        s.finished = true
        void finish()
      } else {
        updateUi({
          step: s.step,
          aligned: false,
          flash: false,
          holdProgress: 0,
          hint: POSE_COMMANDS[POSE_SEQUENCE[s.step]],
        })
      }
    }, CAPTURE_ADVANCE_MS)
  }

  const onLandmarks = (lm: FaceLandmark[] | null, gaze: number | null) => {
    const s = seqRef.current
    if (s.finished || s.busy) return
    if (!lm) {
      s.holdStart = 0
      updateUi({ aligned: false, holdProgress: 0, hint: 'Position your face inside the oval' })
      return
    }
    const m = computeMetrics(lm)
    if (m.width < MIN_FACE_WIDTH) {
      s.holdStart = 0
      updateUi({ aligned: false, holdProgress: 0, hint: 'Move closer to the camera' })
      return
    }
    if (m.width > MAX_FACE_WIDTH) {
      s.holdStart = 0
      updateUi({ aligned: false, holdProgress: 0, hint: 'Move a little farther away' })
      return
    }
    if (!isFaceInOval(lm, tuningRef.current.ovalTolerance)) {
      s.holdStart = 0
      updateUi({ aligned: false, holdProgress: 0, hint: 'Position your face inside the oval' })
      return
    }
    if (!s.baseline) {
      // Never calibrate on a turned head — wait until the face is roughly forward.
      if (Math.abs(m.yaw) < BASELINE_MAX_YAW) s.samples.push(m)
      if (s.samples.length < BASELINE_SAMPLES) {
        updateUi({ aligned: false, holdProgress: 0, hint: 'Look straight at the camera' })
        return
      }
      s.baseline = averageMetrics(s.samples)
      s.initialBaseline = s.baseline
    }
    const target = POSE_SEQUENCE[s.step]
    if (gaze !== null) {
      gazeEmaRef.current =
        gazeEmaRef.current === null
          ? gaze
          : gazeEmaRef.current + GAZE_EMA_ALPHA * (gaze - gazeEmaRef.current)
    }
    const gazeOk =
      gazeEmaRef.current !== null && gazeEmaRef.current < tuningRef.current.gazeMax
    if (target === 'straight' && !gazeOk) {
      s.holdStart = 0
      updateUi({ aligned: false, holdProgress: 0, hint: 'Look into the camera lens' })
      return
    }
    if (target === 'straight' && s.initialBaseline) {
      // Slowly adapt to the user's settled pose, but clamp the drift so a
      // turned head can never become the "straight" reference.
      const init = s.initialBaseline
      s.baseline = {
        yaw: clamp(
          s.baseline.yaw + BASELINE_EMA_ALPHA * (m.yaw - s.baseline.yaw),
          init.yaw - BASELINE_DRIFT_YAW,
          init.yaw + BASELINE_DRIFT_YAW,
        ),
        pitch: clamp(
          s.baseline.pitch + BASELINE_EMA_ALPHA * (m.pitch - s.baseline.pitch),
          init.pitch - BASELINE_DRIFT_PITCH,
          init.pitch + BASELINE_DRIFT_PITCH,
        ),
        width: m.width,
      }
    }
    const aligned = isAligned(target, m, s.baseline, tuningRef.current)
    if (
      debugEnabledRef.current &&
      performance.now() - debugThrottleRef.current > DEBUG_THROTTLE_MS
    ) {
      debugThrottleRef.current = performance.now()
      setDebug({
        yaw: m.yaw,
        pitch: m.pitch,
        dy: m.yaw - s.baseline.yaw,
        dp: m.pitch - s.baseline.pitch,
        oval: isFaceInOval(lm, tuningRef.current.ovalTolerance),
        gaze: gazeEmaRef.current,
      })
    }
    if (aligned) {
      if (!s.holdStart) s.holdStart = performance.now()
      const elapsed = performance.now() - s.holdStart
      if (elapsed >= tuningRef.current.holdMs) {
        capture()
        return
      }
      updateUi({
        aligned: true,
        holdProgress: Math.min(1, elapsed / tuningRef.current.holdMs),
        hint: 'Hold still…',
      })
    } else {
      s.holdStart = 0
      updateUi({ aligned: false, holdProgress: 0, hint: POSE_COMMANDS[target] })
    }
  }

  return { ui, debug, onLandmarks }
}