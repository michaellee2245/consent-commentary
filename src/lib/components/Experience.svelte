<script>
  import { onMount } from 'svelte'
  import { session, intensity, openWindow, finish } from '../state/session.svelte.js'
  import { createScheduler } from '../engine/scheduler.js'
  import ScrollText from './ScrollText.svelte'
  import PopupLayer from './PopupLayer.svelte'
  import PillButton from './PillButton.svelte'

  const level = $derived(intensity().level)

  onMount(() => {
    const scheduler = createScheduler({
      getIntensity: intensity,
      getOpenCount: () => session.windows.length,
      spawn: openWindow,
    })
    scheduler.start()
    return () => scheduler.stop()
  })
</script>

<div class="experience" data-level={level}>
  <ScrollText
    blurred={session.windows.length > 0}
    onprogress={(p) => (session.progress = p)}
    onend={finish}
  />
  <PopupLayer />
  <!-- Placeholder behavior: withdrawing ends the experience and shows the receipt. -->
  <div class="withdraw">
    <PillButton label="WITHDRAW" icon="x-tall" onclick={finish} style="--pill-pad: 0.82em" />
  </div>
</div>

<style>
  .experience {
    position: relative;
    height: 100%;
  }

  /* Figma "Consent Site 18": centered at y 40 on a white block, above all windows. */
  .withdraw {
    position: absolute;
    top: max(12px, 2.778vw); /* 40px @ 1440 */
    left: 50%;
    z-index: 1000000;
    transform: translateX(-50%);
    font-size: clamp(14px, 1.736vw, 25px); /* 25px @ 1440 */
    color: #000;
    background: var(--color-bg); /* hides text scrolling beneath */
  }
</style>
