/** Shared domain types. Types only — no logic, no runtime values. */

export type PoseId = 'straight' | 'left' | 'right' | 'up' | 'down'

/** A normalized face-mesh landmark (subset of MediaPipe NormalizedLandmark). */
export interface FaceLandmark {
  x: number
  y: number
}

export interface Metrics {
  /** Nose-tip horizontal offset vs cheek midpoint, normalized by half face width.
   *  Positive = user turns to their own left (raw camera image). */
  yaw: number
  /** (eye-line Y − nose Y) normalized by face height. Increases when looking up. */
  pitch: number
  /** Face width as a fraction of frame width. */
  width: number
}

/** Live-tunable capture settings; defaults live in lib/tuning.ts. */
export interface Tuning {
  holdMs: number
  yawTurn: number
  pitchTurn: number
  gazeMax: number
  ovalTolerance: number
  straightYaw: number
}

export interface Photo {
  pose: PoseId
  dataUrl: string
}

/** Live values shown in the debug HUD. */
export interface DebugMetrics {
  yaw: number
  pitch: number
  dy: number
  dp: number
  oval: boolean
  gaze: number | null
}

/** Render-facing state of the capture sequence. */
export interface CaptureUiState {
  step: number
  aligned: boolean
  hint: string
  flash: boolean
  holdProgress: number
}