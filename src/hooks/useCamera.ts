import { useEffect, useState } from 'react'
import { useLatest } from './useLatest'
import type { useRecorder } from './useRecorder'

type Recorder = ReturnType<typeof useRecorder>

interface Options {
  recordVideo: boolean
  recorder: Recorder
}

/** Acquires the user camera, attaches it to the video element and optionally
 *  starts session recording. Stops everything on unmount. */
export function useCamera(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  { recordVideo, recorder }: Options,
) {
  const [error, setError] = useState<string | null>(null)
  const recorderRef = useLatest(recorder)
  const recordVideoRef = useLatest(recordVideo)

  useEffect(() => {
    let stream: MediaStream | null = null
    let cancelled = false
    async function setup() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        const video = videoRef.current
        if (video) {
          video.srcObject = stream
          await video.play().catch(() => undefined)
        }
        if (recordVideoRef.current) recorderRef.current.start(stream)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e))
      }
    }
    setup()
    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
      void recorderRef.current.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { error }
}