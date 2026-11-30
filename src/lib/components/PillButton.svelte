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
    display: inline-flex;
    align-items: center;
    padding: 0;
    font-family: var(--font-mono);
    font-weight: 500;
    line-height: normal;
    white-space: nowrap;
    color: inherit;
  }

  /* Figma strokes sit inside the shape, so sizes below include the border. */
  .pill {
    display: grid;
    place-items: center;
    height: 1.942em; /* 48.56px */
    padding-inline: calc(var(--pill-pad, 0.66em) - var(--stroke));
    border: var(--stroke) solid currentColor;
    border-radius: 999px;
  }

  .circle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.942em;
    height: 1.942em;
    margin-left: calc(-0.5 * var(--stroke)); /* pill and circle share an edge */
    border: var(--stroke) solid currentColor;
    border-radius: 50%;
  }

  .pill-button:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
  }
</style>
