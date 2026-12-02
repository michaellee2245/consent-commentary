<script>
  /**
   * Body of the "SEARCH HISTORY" panel: a search box and suggestion list, blurred
   * so nothing can be read. Websites cannot see anyone's real history, so this is
   * never the participant's data — the generic queries below only give the blur
   * believable shapes. Hidden from screen readers for the same reason.
   */
  const TYPED = 'how to clear search'
  const SUGGESTIONS = [
    'how to clear search history on phone',
    'how to clear search history on laptop',
    'how to clear search history on chrome',
    'how to clear search history on mac',
    'how to clear search bar history',
    'how to delete cookies',
    'is my phone listening to me',
    'how to turn off location tracking',
  ]
</script>

<div class="history" aria-hidden="true">
  <div class="blurred">
    <div class="row query">
      <svg class="icon" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" /><path d="m15 15 5.5 5.5" /></svg>
      <span>{TYPED}</span>
    </div>
    <ul>
      {#each SUGGESTIONS as s}
        <li class="row">
          <svg class="icon" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" /><path d="m15 15 5.5 5.5" /></svg>
          <span>{s}</span>
        </li>
      {/each}
    </ul>
  </div>
</div>

<style>
  .history {
    overflow: hidden; /* keep the blur inside the panel */
    padding: 0.4em 0 0.8em;
    color: #3c4043;
    background: #fff;
    border: 1px solid #dadce0;
    border-top: 0;
    box-shadow: 0 4px 14px rgb(0 0 0 / 0.18); /* dropdown edge on the white page */
    font: 400 calc(clamp(11px, 0.95vw, 14px) * var(--panel-scale, 1)) / 1.2 Arial, Helvetica, sans-serif;
  }
  .blurred {
    filter: blur(0.42em); /* heavy enough that no word is legible */
    user-select: none;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0.3em 0 0;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.9em;
    padding: 0.42em 1em;
    white-space: nowrap;
  }
  .query {
    padding-block: 0.7em;
    border-bottom: 1px solid #e8eaed;
    color: #202124;
  }
  .icon {
    flex: none;
    width: 1em;
    height: 1em;
    fill: none;
    stroke: #9aa0a6;
    stroke-width: 2.4;
    stroke-linecap: round;
  }
</style>
