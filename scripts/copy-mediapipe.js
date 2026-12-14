// Copies MediaPipe's WebAssembly runtime from node_modules into public/mediapipe/wasm,
// so face tracking is served from this site (nothing is loaded from Google at runtime)
// and always matches the installed @mediapipe/tasks-vision version.
// The model itself (public/mediapipe/face_landmarker.task) is committed.

import { cpSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const from = fileURLToPath(new URL('../node_modules/@mediapipe/tasks-vision/wasm', import.meta.url))
const to = fileURLToPath(new URL('../public/mediapipe/wasm', import.meta.url))
mkdirSync(to, { recursive: true })
cpSync(from, to, { recursive: true })
console.log('mediapipe: wasm runtime copied to public/mediapipe/wasm')
