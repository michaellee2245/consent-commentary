// Face tracking (MediaPipe Face Landmarker), entirely in the browser: the video
// frames are analysed on this device and never leave it. The library, its
// WebAssembly runtime and the model (~3.7 MB) are served from this site
// (public/mediapipe), never from Google.
//
// preloadFaceTracker() downloads and sets everything up in the background when the
// site loads (once the page is idle), and runs one warm-up pass on a blank image so
// the one-time setup cost is paid then — not when a request is accepted.
// Nothing looks at the camera until a facial-analysis request is accepted.

let loading = null

/** Resolves to { landmarker, FaceLandmarker, DrawingUtils } — loaded once, then shared. */
export function loadFaceTracker() {
  loading ??= (async () => {
    const { FaceLandmarker, FilesetResolver, DrawingUtils } = await import('@mediapipe/tasks-vision')
    const base = import.meta.env.BASE_URL + 'mediapipe/'
    const fileset = await FilesetResolver.forVisionTasks(base + 'wasm')
    // CPU (WebAssembly): fast enough for one face at 15 fps, and avoids the GPU
    // delegate's slow, unpredictable first-run setup that can stall the page.
    const landmarker = await FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: base + 'face_landmarker.task', delegate: 'CPU' },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFaceBlendshapes: true,
    })
    // warm-up on a blank image (timestamp 0; live frames use performance.now(), always later)
    const blank = document.createElement('canvas')
    blank.width = blank.height = 64
    landmarker.detectForVideo(blank, 0)
    return { landmarker, FaceLandmarker, DrawingUtils }
  })()
  // a failed load (offline, unsupported browser) can be retried next time
  loading.catch(() => (loading = null))
  return loading
}

/** Start loading when the browser is idle after the page has loaded. Errors are ignored here. */
export function preloadFaceTracker() {
  const go = () => loadFaceTracker().catch(() => {})
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 4000 }) : setTimeout(go, 1500))
  if (document.readyState === 'complete') idle()
  else addEventListener('load', idle, { once: true })
}
