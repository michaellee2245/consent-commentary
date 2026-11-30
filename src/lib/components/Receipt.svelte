<script>
  import { session, reset } from '../state/session.svelte.js'
  import { toneById } from '../data/tones.js'

  const LABELS = { accept: 'ACCEPTED', accept_all: 'ACCEPTED (ALL)', decline: 'DECLINED' }

  const d = session.decisions
  const accepted = d.filter((x) => x.response !== 'decline').length
  const declined = d.length - accepted
  const avgMs = d.length ? d.reduce((s, x) => s + x.responseMs, 0) / d.length : 0
  const duration = session.endedAt - session.startedAt

  const time = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const secs = (ms) => (ms / 1000).toFixed(1) + 's'
</script>

<section class="receipt-page">
  <div class="receipt" id="receipt">
    <header>
      <h2>RECEIPT</h2>
      <p>{new Date(session.endedAt).toLocaleString()}</p>
      <p>Session length {secs(duration)}</p>
    </header>

    <hr />

    <ol class="items">
      {#each d as item, n}
        <li>
          <span class="n">{String(n + 1).padStart(3, '0')}</span>
          <span class="label">{item.label}</span>
          <span class="resp">{LABELS[item.response]}</span>
          <span class="meta">{item.category} · {toneById[item.tone]?.label} · {time(item.at)} · {secs(item.responseMs)}</span>
        </li>
      {:else}
        <li class="empty">No requests answered.</li>
      {/each}
    </ol>

    <hr />

    <dl class="totals">
      <dt>Requests answered</dt><dd>{d.length}</dd>
      <dt>Granted</dt><dd>{accepted}</dd>
      <dt>Declined</dt><dd>{declined}</dd>
      <dt>Avg. time to decide</dt><dd>{secs(avgMs)}</dd>
    </dl>

    <hr />

    <p class="statement">
      Placeholder reflective statement. All permissions were fictional; no information was collected.
    </p>
  </div>

  <nav class="controls no-print">
    <button onclick={() => window.print()}>Print / save as PDF</button>
    <button onclick={reset}>Begin again</button>
  </nav>
</section>

<style>
  .receipt-page {
    display: grid;
    justify-items: center;
    gap: 1.5rem;
    padding: 2rem var(--gutter) 4rem;
  }
  .receipt {
    width: min(100%, 80mm);
    padding: 1.25rem 1rem;
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: #111;
    background: #fff;
    box-shadow: 0 2px 12px rgb(0 0 0 / 0.15);
  }
  header {
    text-align: center;
  }
  h2 {
    margin: 0 0 0.5rem;
    font-size: 1.1rem;
    letter-spacing: 0.2em;
  }
  header p {
    margin: 0;
  }
  hr {
    border: 0;
    border-top: 1px dashed #111;
    margin: 0.9rem 0;
  }
  .items {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.6rem;
  }
  .items li {
    display: grid;
    grid-template-columns: auto 1fr auto;
    column-gap: 0.5rem;
    break-inside: avoid;
  }
  .meta {
    grid-column: 2 / -1;
    font-size: 0.65rem;
    opacity: 0.6;
  }
  .totals {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.2rem;
    margin: 0;
  }
  .totals dd {
    margin: 0;
    text-align: right;
  }
  .statement {
    margin: 0;
    text-align: center;
  }
  .controls {
    display: flex;
    gap: 0.75rem;
  }
  .controls button {
    padding: 0.5em 1.2em;
    border: 1px solid currentColor;
  }
</style>
