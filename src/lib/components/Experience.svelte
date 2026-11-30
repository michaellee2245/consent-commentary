<script>
  import { onMount } from 'svelte'
  import { session, intensity, openWindow, finish } from '../state/session.svelte.js'
  import { createScheduler } from '../engine/scheduler.js'
  import ScrollText from './ScrollText.svelte'
  import PopupLayer from './PopupLayer.svelte'

  const i = $derived(intensity())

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

<div
  class="experience"
  style:--scale={i.scale}
  style:--blur="{i.blur}px"
  data-level={i.level}
>
  <ScrollText onprogress={(p) => (session.progress = p)} onend={finish} />
  <PopupLayer />
</div>

<style>
  .experience {
    position: relative;
    height: 100%;
  }
</style>
