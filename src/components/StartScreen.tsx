interface Props {
  recordVideo: boolean
  onToggleRecord: (value: boolean) => void
  onStart: () => void
}

export function StartScreen({ recordVideo, onToggleRecord, onStart }: Props) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Face Capture</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Follow the on-screen commands. Five photos will be taken automatically.
        </p>
      </div>

      <fieldset className="w-72 rounded-lg border border-neutral-300 p-4">
        <legend className="px-1 text-xs font-medium uppercase tracking-wider text-neutral-500">
          Settings
        </legend>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={recordVideo}
            onChange={(e) => onToggleRecord(e.target.checked)}
            className="size-4 accent-black"
          />
          Record video of the session
        </label>
      </fieldset>

      <button
        type="button"
        onClick={onStart}
        className="rounded-full bg-black px-16 py-4 text-lg font-medium text-white transition-transform hover:scale-105 active:scale-95"
      >
        Start
      </button>
    </div>
  )
}