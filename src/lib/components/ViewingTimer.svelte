<script>
  import { onMount } from 'svelte'

  /**
   * Body of the "VIEWING DURATION" panel: total time on the page so far (since it
   * loaded, intro included), counting up as MM:SS. Exists only on screen.
   */
  let ms = $state(performance.now())

  onMount(() => {
    const id = setInterval(() => (ms = performance.now()), 250)
    return () => clearInterval(id)
  })

  const pad = (n) => String(n).padStart(2, '0')
  const total = $derived(Math.floor(ms / 1000))
  // minutes keep counting past 59 (e.g. 61:05) rather than adding an hours column
  const time = $derived(`${pad(Math.floor(total / 60))}:${pad(total % 60)}`)
</script>

<div class="timer" role="timer" aria-label="Time on this page">
  <span>{time}</span>
</div>

<style>
  .timer {
    display: grid;
    place-items: center;
    aspect-ratio: 1 / 1;
    color: #000;
    background: #fff;
    border: 1px solid #dadce0;
    border-top: 0;
  }
  span {
    font: var(--text-display);
    font-size: 54px; /* fits "00:00" inside the panel (250px minimum) */
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }
</style>
