import { useCallback, useState } from 'react'
import { CaptureView } from './components/CaptureView'
import { DoneScreen } from './components/DoneScreen'
import { StartScreen } from './components/StartScreen'
import type { Photo } from './types'

type Stage = 'start' | 'capture' | 'done'

function App() {
  const [stage, setStage] = useState<Stage>('start')
  const [recordVideo, setRecordVideo] = useState(true)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [session, setSession] = useState(0)

  const handlePhoto = useCallback((photo: Photo) => {
    setPhotos((prev) => [...prev, photo])
  }, [])

  const handleComplete = useCallback((video: Blob | null) => {
    if (video) setVideoUrl(URL.createObjectURL(video))
    setStage('done')
  }, [])

  const handleRestart = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    setVideoUrl(null)
    setPhotos([])
    setSession((s) => s + 1)
    setStage('start')
  }

  if (stage === 'start') {
    return (
      <StartScreen
        recordVideo={recordVideo}
        onToggleRecord={setRecordVideo}
        onStart={() => setStage('capture')}
      />
    )
  }
  if (stage === 'capture') {
    return (
      <CaptureView
        key={session}
        photos={photos}
        recordVideo={recordVideo}
        onPhoto={handlePhoto}
        onComplete={handleComplete}
        onRestart={handleRestart}
      />
    )
  }
  return <DoneScreen photos={photos} videoUrl={videoUrl} onRestart={handleRestart} />
}

export default App