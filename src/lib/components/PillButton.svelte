<script>
  import Icon from './Icon.svelte'

  /**
   * Pill label + circled icon, as used for WITHDRAW and ACCEPT / ACCEPT ALL / DECLINE.
   * Size it with font-size on the button or a parent (Figma reference: 25px).
   * Stroke, text and icon all follow `color`, so it works on any background.
   *
   * --pill-pad: distance from the pill's outer edge to the label (default ≈16.5px @ 25px).
   */
  let { label, icon, onclick, ...rest } = $props()
</script>

<button class="pill-button" {onclick} {...rest}>
  <span class="pill">{label}</span>
  <span class="circle"><Icon name={icon} /></span>
</button>

<style>
  .pill-button {
    --stroke: 0.1183em; /* 2.958px @ 25px */
    /* ink = stroke/label color; paper = the surface behind the button.
       Inside a consent window these follow its black/white text and body color. */
    --ink: var(--win-fg, #000);
    --paper: var(--win-bg, var(--color-bg, #fff));
    display: inline-flex;
    align-items: center;
    padding: 0;
    font-family: var(--font-mono);
    font-weight: 500;
    line-height: normal;
    white-space: nowrap;
    color: var(--ink);
  }

  /* Figma strokes sit inside the shape, so sizes below include the border. */
  .pill,
  .circle {
    border: var(--stroke) solid var(--ink);
    background-color: transparent;
    transition:
      background-color 200ms ease,
      color 200ms ease;
  }

  .pill {
    display: grid;
    place-items: center;
    height: 1.942em; /* 48.56px */
    padding-inline: calc(var(--pill-pad, 0.66em) - var(--stroke));
    border-radius: 999px;
  }

  .circle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.942em;
    height: 1.942em;
    margin-left: calc(-0.5 * var(--stroke)); /* pill and circle share an edge */
    border-radius: 50%;
  }

  /* Hover: fade in a fill of the ink color; label and icon reverse to paper. */
  @media (hover: hover) {
    .pill-button:hover :is(.pill, .circle) {
      background-color: var(--ink);
      color: var(--paper);
    }
  }
  /* Same state for keyboard focus and while pressed (touch screens). */
  .pill-button:focus-visible :is(.pill, .circle),
  .pill-button:active :is(.pill, .circle) {
    background-color: var(--ink);
    color: var(--paper);
  }

  .pill-button:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 4px;
  }
</style>
