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
    <PillButton label="WITHDRAW" icon="x-tall" onclick={finish} style="--pill-pad: 0.82em; --pill-fill: #fff" />
  </div>
</div>

<style>
  .experience {
    position: relative;
    height: 100%;
  }

  /* Figma "Consent Site 18": centered at y 40, above all windows.
     Sized ~40% smaller than Figma to match the buttons on the consent windows. */
  .withdraw {
    position: absolute;
    top: max(12px, 2.778vw); /* 40px @ 1440 */
    left: 50%;
    z-index: 1000000;
    transform: translateX(-50%);
    font-size: clamp(12px, 1.042vw, 15px); /* 15px @ 1440 (Figma: 25px) */
    color: #000;
  }
</style>
