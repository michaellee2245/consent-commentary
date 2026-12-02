<script>
  import raw from '../../../content/scroll-text.md?raw'
  import { autoscroll } from '../engine/autoscroll.js'

  // duration: seconds for the auto-scroll to travel the whole text, on any
  // screen size. This is the main control for how long the piece lasts.
  // blurred: true while any consent window is open.
  // 209 s = 15% faster than the previous 240 s.
  let { onprogress, onend, blurred = false, duration = 209 } = $props()

  const paragraphs = raw
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
</script>

<article class="scroll" class:blurred use:autoscroll={{ duration, onprogress, onend }}>
  {#each paragraphs as p}
    <p>{p}</p>
  {/each}
</article>

<style>
  /* Figma "Consent Site 18": 1440px artboard, text at x 42 / y 111, 1356px wide, 75px. */
  .scroll {
    height: 100%;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    /* Text starts with its first line at the bottom of the screen and scrolls up. */
    padding: calc(100dvh - 1.8em) max(16px, 2.917vw) 60dvh;
    font: var(--text-scroll);
    color: #000;
    overflow-wrap: break-word;
  }
  /* One blur for the whole text while any consent window is open. */
  .scroll {
    /* Heavy enough that words aren't legible: 20px at the 75px desktop text size,
       in em so it scales with the text on smaller screens. */
    --page-blur: 0.27em;
    transition: filter 400ms ease;
  }
  .scroll.blurred {
    filter: blur(var(--page-blur));
  }
  .scroll::-webkit-scrollbar {
    display: none;
  }
  p {
    margin: 0 0 1.2em; /* fallback: one empty line between paragraphs */
    margin-block-end: 1lh;
  }
</style>
