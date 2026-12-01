// All state for one visit. Lives only in the browser; nothing is sent anywhere.

import requests from '../data/requests.json'
import { intensityAt } from '../engine/intensity.js'
import { pickRequest, pickTone, pickColors } from '../engine/selection.js'
import { BROWSER_PERMISSIONS } from '../data/permissions.js'
import { requestMedia, stopMedia } from './media.svelte.js'

export const session = $state({
  stage: 'intro', // 'intro' | 'experience' | 'receipt'
  progress: 0,
  windows: [], // currently open consent windows
  decisions: [], // every response, in order — becomes the receipt
  acceptedAll: false, // true once ACCEPT ALL is pressed — receipt lists everything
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
 * ACCEPT      closes this window and is counted on the receipt. For the requests
 *             in data/permissions.js it also asks the browser for the real thing.
 * ACCEPT ALL  ends the experience: straight to the receipt, which then lists
 *             every request in the library (see Receipt.svelte).
 * DECLINE     ends the experience: straight back to the intro screen.
 */
export function respond(winUid, response) {
  const win = session.windows.find((w) => w.uid === winUid)
  if (!win) return
  record(win, response)

  if (response === 'accept_all') {
    session.acceptedAll = true
    finish()
  } else if (response === 'decline') {
    reset()
  } else {
    // Called synchronously from the click, so the browser sees a user gesture.
    const permission = BROWSER_PERMISSIONS[win.request.id]
    if (permission) requestMedia(permission)
    session.windows = session.windows.filter((w) => w.uid !== winUid)
  }
}

/** WITHDRAW: go to the receipt (which turns camera, microphone etc. off). */
export function withdraw() {
  finish()
}

export function focusWindow(winUid) {
  const win = session.windows.find((w) => w.uid === winUid)
  if (win) win.z = ++z
}

/** To the receipt (WITHDRAW, ACCEPT ALL, end of text). Nothing live continues there. */
export function finish() {
  stopMedia()
  session.endedAt = Date.now()
  session.windows = []
  session.stage = 'receipt'
}

/** Back to the intro (DECLINE, RESTART). Also turns off camera/microphone. */
export function reset() {
  stopMedia()
  session.stage = 'intro'
  session.progress = 0
  session.windows = []
  session.decisions = []
  session.acceptedAll = false
  session.startedAt = null
  session.endedAt = null
}
