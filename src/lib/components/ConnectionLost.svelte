<script>
  import { reset } from '../state/session.svelte.js'

  // After DECLINE: a plain, browser-style "connection lost" error page.
  // Deliberately generic (system font, no browser branding). RELOAD goes back to the intro.
  let button
  $effect(() => button?.focus())
</script>

<section class="lost" role="alert">
  <div class="inner">
    <!-- broken-link glyph -->
    <svg class="icon" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M20 14h-6a10 10 0 0 0 0 20h6M28 14h6a10 10 0 0 1 0 20h-6" fill="none" stroke="currentColor" stroke-width="3" />
      <path d="M17 24h4M27 24h4" stroke="currentColor" stroke-width="3" />
      <path d="M10 6l5 5M38 42l-5-5M24 4v5M24 44v-5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
    </svg>

    <h1>Your access has been lost</h1>
    <p>The connection to this content was closed because consent was declined.</p>
    <p>Access is only available to visitors who agree to the requested terms.</p>

    <p class="try">Try:</p>
    <ul>
      <li>Reviewing your choices</li>
      <li>Accepting the requested permissions</li>
      <li>Cooperating</li>
    </ul>

    <p class="code">ERR_CONSENT_DECLINED</p>

    <button bind:this={button} onclick={reset}>Reload</button>
  </div>
</section>

<style>
  .lost {
    display: grid;
    align-items: start;
    height: 100%;
    overflow: auto;
    padding: max(14vh, 48px) var(--gutter) var(--gutter);
    font: 15px/1.55 system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
    color: #5f6368;
    background: #fff;
  }
  .inner {
    width: 100%;
    max-width: 600px;
    margin-inline: auto;
  }
  .icon {
    width: 72px;
    height: 72px;
    margin-bottom: 36px;
    color: #9aa0a6;
  }
  h1 {
    margin: 0 0 16px;
    font-size: 1.6em;
    font-weight: 500;
    line-height: 1.25;
    color: #202124;
  }
  p {
    margin: 0 0 8px;
  }
  .try {
    margin-top: 20px;
  }
  ul {
    margin: 0;
    padding-left: 1.4em;
  }
  .code {
    margin-top: 20px;
    font-size: 0.8em;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }
  button {
    margin-top: 40px;
    padding: 8px 18px;
    font: inherit;
    font-weight: 500;
    color: #fff;
    background: #1a73e8;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
  }
  button:hover {
    background: #1765cc;
  }
  button:focus-visible {
    outline: 2px solid #1a73e8;
    outline-offset: 2px;
  }
</style>
