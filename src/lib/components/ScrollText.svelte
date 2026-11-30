<script>
  import raw from '../../../content/scroll-text.md?raw'
  import { autoscroll } from '../engine/autoscroll.js'

  let { onprogress, onend, speed = 28 } = $props() // speed: px per second

  const paragraphs = raw
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
</script>

<article class="scroll" use:autoscroll={{ speed, onprogress, onend }}>
  <div class="inner">
    {#each paragraphs as p}
      <p>{p}</p>
    {/each}
  </div>
</article>

<style>
  .scroll {
    height: 100%;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }
  .scroll::-webkit-scrollbar {
    display: none;
  }
  .inner {
    max-width: var(--measure);
    margin-inline: auto;
    padding: 60dvh var(--gutter) 70dvh; /* text enters from below, leaves at top */
  }
  p {
    font: var(--text-body);
    margin-block: 0 1.4em;
  }
</style>
