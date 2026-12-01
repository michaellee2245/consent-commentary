// All state for one visit. Lives only in the browser; nothing is sent anywhere.

import requests from '../data/requests.json'
import { intensityAt } from '../engine/intensity.js'
import { pickRequest, pickTone, pickColors } from '../engine/selection.js'

export const session = $state({
  stage: 'intro', // 'intro' | 'experience' | 'receipt'
  progress: 0,
  windows: [], // currently open consent windows
  decisions: [], // every response, in order — becomes the receipt
  startedAt: null,
  endedAt: null,
})

const MAX_LEVEL = Math.max(...requests.map((r) => r.level))

let uid = 0
let z = 10

export const intensity = () => intensityAt(session.progress, MAX_LEVEL)

export function start() {
  reset()
  session.stage = 'experience'
  session.startedAt = Date.now()
}

export function openWindow(i = intensity()) {
  const openIds = new Set(session.windows.map((w) => w.request.id))
  const request = pickRequest(requests, i.level, openIds)
  if (!request) return
  const tone = pickTone(request)
  session.windows.push({
    uid: ++uid,
    request,
    tone,
    ...pickColors(tone), // bg, fg
    // Scale is fixed when the window appears (not re-computed every scroll frame).
    scale: Math.round(i.scale * 100) / 100,
    // position as % of viewport; the window component keeps it on-screen
    x: Math.random(),
    y: Math.random(),
    z: ++z,
    openedAt: Date.now(),
  })
}

function record(win, response) {
  const now = Date.now()
  session.decisions.push({
    requestId: win.request.id,
    label: win.request.receiptLabel,
    category: win.request.category,
    level: win.request.level,
    tone: win.tone,
    response, // 'accept' | 'accept_all' | 'decline'
    at: now,
    responseMs: now - win.openedAt,
  })
}

/**
 * ACCEPT / DECLINE resolve one window.
 * ACCEPT ALL currently accepts every open window at once —
 * an interpretation to revisit (see README "Open design decisions").
 */
export function respond(winUid, response) {
  if (response === 'accept_all') {
    for (const w of session.windows) record(w, 'accept_all')
    session.windows = []
    return
  }
  const win = session.windows.find((w) => w.uid === winUid)
  if (!win) return
  record(win, response)
  session.windows = session.windows.filter((w) => w.uid !== winUid)
}

export function focusWindow(winUid) {
  const win = session.windows.find((w) => w.uid === winUid)
  if (win) win.z = ++z
}

export function finish() {
  session.endedAt = Date.now()
  session.windows = []
  session.stage = 'receipt'
}

export function reset() {
  session.stage = 'intro'
  session.progress = 0
  session.windows = []
  session.decisions = []
  session.startedAt = null
  session.endedAt = null
}
