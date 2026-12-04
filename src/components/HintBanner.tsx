interface Props {
  hint: string
  aligned: boolean
  flash: boolean
}

/** Prominent hint pill under the video: neutral instruction, inverted when
 *  aligned, green on capture. */
export function HintBanner({ hint, aligned, flash }: Props) {
  return (
    <div
      className={`flex h-10 items-center justify-center rounded-full border px-5 text-base font-medium transition-colors duration-200 ${
        flash
          ? 'border-green-500 bg-green-500 text-white'
          : aligned
            ? 'border-black bg-black text-white'
            : 'border-neutral-300 bg-neutral-100 text-black'
      }`}
    >
      {hint}
    </div>
  )
}