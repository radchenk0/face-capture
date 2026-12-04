import { useEffect, useState } from 'react'
import type { Tuning } from '../types'

interface Props {
  tuning: Tuning
  onChange: (key: keyof Tuning, value: number) => void
  onReset: () => void
}

interface SliderDef {
  key: keyof Tuning
  label: string
  min: number
  max: number
  step: number
  help: string
  display: (v: number) => number
  store: (v: number) => number
  format: (v: number) => string
}

const IDENTITY = (v: number) => v
const TWO_DECIMALS = (v: number) => v.toFixed(2)

const SLIDERS: SliderDef[] = [
  {
    key: 'holdMs',
    label: 'Photo delay',
    min: 0.1,
    max: 1,
    step: 0.05,
    help: 'How long the correct pose must be held before the photo is taken.',
    display: (v) => v / 1000,
    store: (v) => Math.round(v * 1000),
    format: (v) => `${(v / 1000).toFixed(2)}s`,
  },
  {
    key: 'yawTurn',
    label: 'Turn sensitivity',
    min: 0.15,
    max: 0.4,
    step: 0.01,
    help: 'How far the head must turn for the left/right steps. Lower = a smaller turn is enough.',
    display: IDENTITY,
    store: IDENTITY,
    format: TWO_DECIMALS,
  },
  {
    key: 'pitchTurn',
    label: 'Nod sensitivity',
    min: 0.05,
    max: 0.2,
    step: 0.01,
    help: 'How far the head must tilt for the up/down steps. Lower = a smaller tilt is enough.',
    display: IDENTITY,
    store: IDENTITY,
    format: TWO_DECIMALS,
  },
  {
    key: 'gazeMax',
    label: 'Gaze strictness',
    min: 0.1,
    max: 0.6,
    step: 0.05,
    help: 'How strictly the eyes must look into the camera lens on the first step. Lower = stricter.',
    display: IDENTITY,
    store: IDENTITY,
    format: TWO_DECIMALS,
  },
  {
    key: 'ovalTolerance',
    label: 'Oval strictness',
    min: 1.0,
    max: 1.6,
    step: 0.05,
    help: 'How precisely the face must fit inside the oval. Lower = stricter.',
    display: IDENTITY,
    store: IDENTITY,
    format: TWO_DECIMALS,
  },
  {
    key: 'straightYaw',
    label: 'Straight tolerance',
    min: 0.1,
    max: 0.3,
    step: 0.01,
    help: 'Allowed head deviation for the straight pose. Also scales the up/down tolerance.',
    display: IDENTITY,
    store: IDENTITY,
    format: TWO_DECIMALS,
  },
]

/** Help icon with a tooltip shown on hover and on click (touch-friendly). */
function HelpTip({ text }: { text: string }) {
  const [show, setShow] = useState(false)
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label="Help"
        onClick={() => setShow((s) => !s)}
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="flex size-4 shrink-0 cursor-help items-center justify-center rounded-full border border-neutral-300 text-[10px] leading-none text-neutral-400 transition-colors hover:border-black hover:text-black"
      >
        ?
      </button>
      {show && (
        <span className="absolute bottom-full left-1/2 z-10 mb-1.5 w-48 -translate-x-1/2 rounded-md bg-black px-2.5 py-1.5 text-xs font-normal leading-snug text-white shadow-lg">
          {text}
        </span>
      )}
    </span>
  )
}

/** Collapsible tuning panel: one accordion for all settings, one shared reset. */
export function SettingsPanel({ tuning, onChange, onReset }: Props) {
  const [open, setOpen] = useState(false)
  // Keep overflow hidden while animating, then allow tooltips to escape.
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => setSettled(true), 300)
      return () => window.clearTimeout(t)
    }
    setSettled(false)
  }, [open])

  return (
    <div className="w-full max-w-2xl rounded-lg border border-neutral-200">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3 py-2 text-sm text-neutral-600 transition-colors hover:text-black"
      >
        <span>Settings</span>
        <svg
          viewBox="0 0 24 24"
          className={`size-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6,9 12,15 18,9" />
        </svg>
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className={settled ? 'overflow-visible' : 'overflow-hidden'}>
          <div className="flex flex-col gap-2.5 border-t border-neutral-200 px-3 py-3">
            {SLIDERS.map((s) => (
              <label key={s.key} className="flex items-center gap-3 text-sm text-neutral-600">
                <span className="flex w-40 shrink-0 items-center gap-1.5">
                  {s.label}
                  <HelpTip text={s.help} />
                </span>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.display(tuning[s.key])}
                  onChange={(e) => onChange(s.key, s.store(Number(e.target.value)))}
                  className="min-w-0 flex-1 accent-black"
                />
                <span className="w-12 shrink-0 text-right tabular-nums">
                  {s.format(tuning[s.key])}
                </span>
              </label>
            ))}
            <button
              type="button"
              onClick={onReset}
              className="self-end text-xs text-neutral-500 underline underline-offset-2 hover:text-black"
            >
              Reset to defaults
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}