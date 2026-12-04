/** Success badge shown right after a photo is captured: green circle with a drawn check. */
export function CaptureCheck() {
  return (
    <div className="animate-pop absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="flex size-16 items-center justify-center rounded-full bg-green-500 shadow-lg">
        <svg viewBox="0 0 24 24" className="size-9" fill="none">
          <path
            d="M5 12.5 L10 17.5 L19 7.5"
            stroke="white"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={24}
            strokeDasharray={24}
            className="animate-check-draw"
          />
        </svg>
      </div>
    </div>
  )
}