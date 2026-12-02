<script>
  import { onMount } from 'svelte'
  import { session, intensity, openWindow, reachedEnd, withdraw } from '../state/session.svelte.js'
  import { createScheduler } from '../engine/scheduler.js'
  import ScrollText from './ScrollText.svelte'
  import PopupLayer from './PopupLayer.svelte'
  import PillButton from './PillButton.svelte'

  const level = $derived(intensity().level)

  // No input at all (mouse, touch, keys, scrolling) for this long → withdraw
  // automatically, so an abandoned visit doesn't loop forever.
  const INACTIVITY_LIMIT = 15 * 60 * 1000

  onMount(() => {
    const scheduler = createScheduler({
      getIntensity: intensity,
      getOpenCount: () => session.windows.length,
      spawn: openWindow,
    })
    scheduler.start()

    let lastActive = Date.now()
    const active = () => (lastActive = Date.now())
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']
    for (const e of events) addEventListener(e, active, { passive: true })
    const idleCheck = setInterval(() => {
      if (Date.now() - lastActive >= INACTIVITY_LIMIT) withdraw()
    }, 10000)

    return () => {
      scheduler.stop()
      clearInterval(idleCheck)
      for (const e of events) removeEventListener(e, active)
    }
  })
</script>

<div class="experience" data-level={level}>
  <ScrollText
    blurred={session.windows.length > 0}
    onprogress={(p) => (session.progress = p)}
    onend={reachedEnd}
  />
  <!-- reachedEnd: loops the text until every request × voice has been shown, then ends. -->
  <PopupLayer />
  <!-- Withdrawing turns off camera/microphone and shows the receipt. -->
  <div class="top-button">
    <PillButton label="WITHDRAW" icon="x-tall" onclick={withdraw} />
  </div>
</div>

<style>
  .experience {
    position: relative;
    height: 100%;
  }
</style>
