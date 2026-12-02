<script>
  import { onMount } from 'svelte'
  import { session, intensity, openWindow, finish, withdraw } from '../state/session.svelte.js'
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
