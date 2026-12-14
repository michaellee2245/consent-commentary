// Real device access / effects for the requests in data/permissions.js.
// Everything is only ever shown back to the participant on screen: nothing is
// recorded, stored or sent anywhere. All of it stops when the experience ends.

export const media = $state({
  camera: null, // MediaStream (video) while the camera panel is showing
  face: null, // MediaStream (video) while the facial-analysis panel is showing (its own stream)
  mic: null, // MediaStream (audio) while the microphone panel is showing
  location: null, // { lat, lon, accuracy } while the location panel is showing
  cursor: false, // cursor trail on
  notifications: false, // bell + badge on
  history: false, // blurred search-history panel on
  timer: false, // viewing-duration timer panel on
  screen: false, // simulated screen sharing (green border + STOP SHARING notice)
})

let audioCtx = null
let geoWatch = null
// Bumped by stopMedia() so a permission prompt that resolves afterwards
// (e.g. the participant declined while the browser was still asking) is discarded.
let generation = 0

export const getAudioContext = () => audioCtx

const hasUserMedia = () => !!navigator.mediaDevices?.getUserMedia

/** Must be called from inside a click handler (browsers require a user gesture). */
export function requestMedia(kind) {
  if (kind === 'camera') return requestCamera('camera')
  if (kind === 'face') return requestCamera('face')
  if (kind === 'microphone') return requestMic()
  if (kind === 'location') return requestLocation()
  if (kind === 'cursor') media.cursor = true
  if (kind === 'notifications') return requestNotifications()
  if (kind === 'history') media.history = true
  if (kind === 'timer') media.timer = true
  if (kind === 'screen') media.screen = true
}

// 'camera' and 'face' each get their own stream (same device, the browser asks once),
// so either panel can be closed without switching the other off.
async function requestCamera(key) {
  if (media[key] || !hasUserMedia()) return
  const gen = generation
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    })
    if (gen !== generation || media[key]) return stopStream(stream)
    media[key] = stream
  } catch {
    // Denied or unavailable — the piece simply carries on.
  }
}

async function requestMic() {
  if (media.mic || !hasUserMedia()) return
  // Create the audio context synchronously, during the click (needed on iOS).
  audioCtx ??= new AudioContext()
  const gen = generation
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
    if (gen !== generation || media.mic) return stopStream(stream)
    await audioCtx?.resume()
    media.mic = stream
  } catch {
    // Denied or unavailable.
  }
}

function requestLocation() {
  if (geoWatch !== null || !navigator.geolocation) return
  const gen = generation
  geoWatch = navigator.geolocation.watchPosition(
    (pos) => {
      if (gen !== generation) return
      const { latitude: lat, longitude: lon, accuracy } = pos.coords
      media.location = { lat, lon, accuracy }
    },
    () => {
      // Denied or unavailable.
      if (gen === generation) clearGeo()
    },
    { enableHighAccuracy: true },
  )
}

function requestNotifications() {
  // The bell shows whatever the browser answers: browsers refuse to even ask
  // from inside a cross-origin iframe (the Webflow embed), so the in-piece
  // ACCEPT is what counts. The real prompt appears when the site is opened directly.
  media.notifications = true
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {})
  }
}

function stopStream(stream) {
  stream?.getTracks().forEach((t) => t.stop())
}

function clearGeo() {
  if (geoWatch !== null) navigator.geolocation.clearWatch(geoWatch)
  geoWatch = null
}

/**
 * The ✕ on a single panel: close it AND switch that device off (never left running
 * hidden). Accepting a matching request again later reopens it — the browser
 * remembers the permission, so it won't ask twice.
 */
export function closeMedia(kind) {
  if (kind === 'camera' || kind === 'face') {
    stopStream(media[kind])
    media[kind] = null
  } else if (kind === 'microphone') {
    stopStream(media.mic)
    media.mic = null
  } else if (kind === 'location') {
    clearGeo()
    media.location = null
  } else if (kind === 'history') {
    media.history = false
  } else if (kind === 'timer') {
    media.timer = false
  } else if (kind === 'screen') {
    media.screen = false
  }
}

/** Turn everything off and release the devices. */
export function stopMedia() {
  generation++
  stopStream(media.camera)
  stopStream(media.face)
  stopStream(media.mic)
  clearGeo()
  media.camera = null
  media.face = null
  media.mic = null
  media.location = null
  media.cursor = false
  media.notifications = false
  media.history = false
  media.timer = false
  media.screen = false
  audioCtx?.close()
  audioCtx = null
}
