import type { Tuning } from '../types'

/** Detection thresholds and live-tunable settings. Single source of truth for
 *  every magic number the capture flow depends on. */

export const YAW_TURN = 0.25
export const PITCH_TURN = 0.1
export const YAW_STRAIGHT = 0.18
/** Absolute guard: nose must be roughly centered regardless of baseline. */
export const YAW_ABS_STRAIGHT = 0.22
/** Max baseline drift from the initial calibration while adapting. */
export const BASELINE_DRIFT_YAW = 0.06
export const BASELINE_DRIFT_PITCH = 0.03
/** Only calibrate the baseline while the face is roughly forward. */
export const BASELINE_MAX_YAW = 0.2
export const BASELINE_SAMPLES = 15
/** Face containment oval in normalized frame coords (center 0.5/0.5). */
export const OVAL_RX = 0.2
export const OVAL_RY = 0.3
/** Allow slight overshoot so a visually-centered face passes. */
export const OVAL_TOLERANCE = 1.3
export const MIN_FACE_WIDTH = 0.12
export const MAX_FACE_WIDTH = 0.55
/** Max eyeLook* blendshape score for "looking into the camera". */
export const GAZE_MAX = 0.3
export const HOLD_MS = 500

/** Defaults are the values tuned during the POC — change with care. */
export const DEFAULT_TUNING: Tuning = {
  holdMs: HOLD_MS,
  yawTurn: YAW_TURN,
  pitchTurn: PITCH_TURN,
  gazeMax: GAZE_MAX,
  ovalTolerance: OVAL_TOLERANCE,
  straightYaw: YAW_STRAIGHT,
}