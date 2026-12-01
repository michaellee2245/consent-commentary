<script>
  import { start } from '../state/session.svelte.js'
</script>

<!-- Placeholder entry screen. Also gives us a user gesture before anything moves. -->
<section class="intro">
  <h1>Placeholder title</h1>
  <p>Some of these requests are real. Nothing is recorded, stored or sent anywhere.</p>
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
