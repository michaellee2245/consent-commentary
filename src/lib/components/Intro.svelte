<script>
  import { start } from '../state/session.svelte.js'
  import PillButton from './PillButton.svelte'
</script>

<!-- Placeholder entry screen. Also gives us a user gesture before anything moves. -->
<section class="intro">
  <p>The following information is of particular importance. We strongly encourage you to read it in its entirety.</p>
</section>

<!-- Same style and position as WITHDRAW (see .top-button in app.css). -->
<div class="top-button">
  <PillButton label="START READING" icon="arrow-right" onclick={start} />
</div>

<style>
  .intro {
    display: grid;
    place-content: center;
    gap: 1.5rem;
    height: 100%;
    padding: var(--gutter);
    text-align: center;
  }
  p {
    max-width: 36ch;
    margin-inline: auto;
    font: var(--text-display);
  }
</style>
