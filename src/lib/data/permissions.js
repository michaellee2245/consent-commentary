// Requests that trigger something REAL when the participant presses ACCEPT
// (never ACCEPT ALL). Keyed by Request ID from the voice library (as text —
// keep the quotes so "02" stays "02").
//
//   camera         → browser camera prompt; live camera panel (random spot, draggable)
//   microphone     → browser microphone prompt; live audio-wave panel (random spot, draggable)
//   location       → browser location prompt; nearest city + coordinates panel (random spot, draggable)
//   cursor         → (no browser permission exists) a fading dashed trail follows the cursor
//   notifications  → browser notification prompt; bell + accepted-count badge, top-right
//   history        → (websites can never see real history) a blurred search-history panel
//   timer          → (no browser permission) a 1:1 panel counting time on the page
//   screen         → (simulated, nothing is captured) green border around the page and a
//                    bottom-centre notice with STOP SHARING, like a video call's screen share
//   face           → browser camera prompt; a separate FACIAL ANALYSIS panel: live video with
//                    face-tracking lines drawn over the face (MediaPipe, runs in the browser)
//
// Nothing is recorded, stored or sent. All of it stops when the experience ends
// (DECLINE, WITHDRAW, ACCEPT ALL or the end of the text) and never shows on the receipt.

export const BROWSER_PERMISSIONS = {
  '02': 'notifications', // Notifications
  '21': 'location', // Exact location
  '22': 'location', // Location history
  '23-24': 'history', // Search and browsing history
  '25': 'screen', // Screen activity
  '26': 'cursor', // Cursor movements
  '28': 'timer', // Viewing duration
  '31': 'camera', // Camera access
  '32': 'microphone', // Microphone access
  '71': 'face', // Body language
  '72': 'face', // Facial expressions
  '73': 'face', // Eye movements
  '74': 'face', // Body movements
  '75': 'face', // Emotional state
}
