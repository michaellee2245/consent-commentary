<script>
  import { start } from '../state/session.svelte.js'
</script>

<!-- Placeholder entry screen. Also gives us a user gesture before anything moves. -->
<section class="intro">
  <h1>Placeholder title</h1>
  <p>All permissions requested here are fictional. Nothing is collected from your device.</p>
  <button onclick={start}>Begin</button>
</section>

<style>
  .intro {
    display: grid;
    place-content: center;
    gap: 1.5rem;
    height: 100%;
    padding: var(--gutter);
    text-align: center;
  }
  h1 {
    font: var(--text-display);
  }
  p {
    max-width: 36ch;
    margin-inline: auto;
  }
  button {
    justify-self: center;
    padding: 0.6em 1.6em;
    border: 1px solid currentColor;
  }
</style>
