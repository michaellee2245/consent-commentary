// All state for one visit. Lives only in the browser; nothing is sent anywhere.

import requests from '../data/requests.json'
import { intensityAt } from '../engine/intensity.js'
import { pickRequest, pickTone, pickColors, versionKey, countVersions } from '../engine/selection.js'
import { BROWSER_PERMISSIONS } from '../data/permissions.js'
import { requestMedia, stopMedia } from './media.svelte.js'

export const session = $state({
  stage: 'intro', // 'intro' | 'experience' | 'lost' | 'receipt'
  progress: 0,
  windows: [], // currently open consent windows
  decisions: [], // every response, in order — becomes the receipt
  acceptedAll: false, // true once ACCEPT ALL is pressed — receipt lists everything
  pass: 0, // how many times the text has looped back to the start
  shownCount: 0, // request × voice versions shown so far (of TOTAL_VERSIONS)
  startedAt: null,
  endedAt: null,
})

const MAX_LEVEL = Math.max(...requests.map((r) => r.level))
/** 60 requests × 8 voices = 480. The text loops until every one has been shown. */
export const TOTAL_VERSIONS = countVersions(requests)
const shown = new Set() // versionKey(requestId, toneId)

let uid = 0
let z = 10

// After the first pass the pacing stays at full intensity (every category
// unlocked, fastest rate) instead of starting slowly again with each loop.
export const intensity = () => intensityAt(session.pass > 0 ? 1 : session.progress, MAX_LEVEL)

export const allVersionsShown = () => session.shownCount >= TOTAL_VERSIONS

/**
 * End of the scroll text: start over unless every version has been shown, in
 * which case the experience ends (receipt). Returns true to loop.
 */
export function reachedEnd() {
  if (allVersionsShown()) {
    finish()
    return false
  }
  session.pass++
  return true
}

export function start() {
  reset()
  session.stage = 'experience'
  session.startedAt = Date.now()
}

export function openWindow(i = intensity()) {
  const openIds = new Set(session.windows.map((w) => w.request.id))
  const request = pickRequest(requests, i.level, openIds, shown)
  if (!request) return
  const tone = pickTone(request, shown)
  shown.add(versionKey(request.id, tone))
  session.shownCount = shown.size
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
 * DECLINE     ends the experience: a "connection lost" error page (ConnectionLost.svelte),
 *             whose RELOAD goes back to the intro.
 */
export function respond(winUid, response) {
  const win = session.windows.find((w) => w.uid === winUid)
  if (!win) return
  record(win, response)

  if (response === 'accept_all') {
    session.acceptedAll = true
    finish()
  } else if (response === 'decline') {
    loseAccess()
  } else {
    // Called synchronously from the click, so the browser sees a user gesture.
    const permission = BROWSER_PERMISSIONS[win.request.id]
    if (permission) requestMedia(permission)
    session.windows = session.windows.filter((w) => w.uid !== winUid)
  }
}

/** DECLINE: everything stops and the visitor is shown the "access lost" error page. */
export function loseAccess() {
  stopMedia()
  session.endedAt = Date.now()
  session.windows = []
  session.stage = 'lost'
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

/** Back to the intro (RELOAD on the error page). Also turns off camera/microphone. */
export function reset() {
  stopMedia()
  session.stage = 'intro'
  session.progress = 0
  session.windows = []
  session.decisions = []
  session.acceptedAll = false
  session.pass = 0
  session.shownCount = 0
  shown.clear()
  session.startedAt = null
  session.endedAt = null
}
