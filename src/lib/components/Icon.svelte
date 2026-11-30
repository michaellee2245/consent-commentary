<script>
  import { ICONS } from '../icons.js'

  /**
   * Draws an icon from src/lib/icons.js in the current text color.
   * Sized in em relative to the 25px Figma label size, so it scales with font-size.
   */
  let { name } = $props()

  const glyphs = $derived(ICONS[name] ?? [])
  const em = (px) => `${px / 25}em`
</script>

{#each glyphs as g, i}
  <span
    class="glyph"
    aria-hidden="true"
    style:--src={`url("${g.src}")`}
    style:width={em(g.w)}
    style:height={em(g.h)}
    style:margin-left={i > 0 ? em(-(g.overlap ?? 0)) : null}
  ></span>
{/each}

<style>
  /* The SVG is used as a mask so the icon takes the surrounding text color. */
  .glyph {
    display: block;
    flex: none;
    background: currentColor;
    -webkit-mask: var(--src) center / contain no-repeat;
    mask: var(--src) center / contain no-repeat;
  }
</style>
