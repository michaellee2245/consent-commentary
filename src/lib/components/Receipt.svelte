<script>
  import { session, reset } from '../state/session.svelte.js'
  import PillButton from './PillButton.svelte'
  import statement from '../../../content/receipt-statement.md?raw'

  // One line per request the participant accepted (ACCEPT or ACCEPT ALL),
  // in the order first accepted. `count` = times it was accepted, across voices.
  const items = []
  for (const d of session.decisions) {
    if (d.response === 'decline') continue
    const existing = items.find((i) => i.requestId === d.requestId)
    if (existing) existing.count++
    else items.push({ requestId: d.requestId, label: d.label, count: 1 })
  }
</script>

<!-- Figma "Consent Site 28": split screen at 1440 × 1021. -->
<section class="receipt-page">
  <div class="about no-print">
    <div class="head">
      <PillButton as="div" label="ABOUT" glyph="?" />
    </div>
    <p class="statement">{statement.trim()}</p>
  </div>

  <div class="receipt">
    <header class="head bar no-print">
      <PillButton as="div" label="RECEIPT" glyph="+" />
      <PillButton label="PRINT" icon="download" onclick={() => window.print()} />
      <PillButton label="RESTART" icon="restart" onclick={reset} />
    </header>

    <h2 class="print-title">RECEIPT</h2>

    <ol class="items">
      {#each items as item (item.requestId)}
        <li>
          <span class="count">X{item.count}</span>
          <span class="label">{item.label}</span>
        </li>
      {:else}
        <li>
          <span class="count">X0</span>
          <span class="label">NOTHING ACCEPTED</span>
        </li>
      {/each}
    </ol>
  </div>
</section>

<style>
  .receipt-page {
    /* Figma sizes at 1440, scaled with the viewport */
    --pill-size: clamp(14px, 1.736vw, 25px); /* 25px */
    --list-size: clamp(12px, 1.333vw, 19.194px); /* 19.194px */
    --rule: max(2px, 0.2056vw); /* 2.96px divider */
    --head-top: max(12px, 2.778vw); /* pills at y 40 */

    display: grid;
    grid-template-columns: 1fr 1fr;
    height: 100%;
    color: #000;
    background: #fff;
  }

  .head {
    padding-top: var(--head-top);
    font-size: var(--pill-size);
  }
  .head :global(.pill-button) {
    --pill-pad: 0.8em; /* ABOUT / RECEIPT / PRINT / RESTART: label 20px in from the edge */
  }

  /* ── Left: static statement ── */
  .about {
    overflow-y: auto; /* only if the text can't fit (short screens) */
  }
  .statement {
    /* Figma: Signifier Light 75px at x 33, y 147 */
    margin: max(24px, 4.03vw) max(16px, 2.29vw) max(24px, 2.29vw);
    font: var(--text-scroll);
  }

  /* ── Right: receipt, scrolls when long ── */
  .receipt {
    container-type: inline-size;
    overflow-y: auto;
    border-left: var(--rule) solid #000;
  }
  .bar {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    padding-bottom: max(16px, 5.42vw); /* list starts at y 167 */
    margin-left: calc(-0.5 * var(--rule)); /* RECEIPT pill sits on the divider */
    background: #fff;
  }

  .print-title {
    display: none;
  }

  .items {
    list-style: none;
    margin: 0;
    padding: 0 16px max(40px, 4vw) 21.53cqw; /* count column at x 875 → 155/720 */
    font-family: var(--font-mono);
    font-weight: 500;
    font-size: var(--list-size);
    line-height: normal;
    text-transform: uppercase;
  }
  .items li {
    display: grid;
    grid-template-columns: 19.86cqw 1fr; /* label column at x 1018 → 143/720 after the count */
  }

  /* ── Phones: stack the two halves; the page scrolls ── */
  @media (max-width: 767px) {
    .receipt-page {
      grid-template-columns: 1fr;
      height: auto;
    }
    .about,
    .receipt {
      overflow: visible;
    }
    .receipt {
      border-left: 0;
      border-top: var(--rule) solid #000;
    }
    .bar {
      margin-left: 0;
      padding-bottom: 32px;
    }
    .items {
      padding-left: 16px;
    }
    .items li {
      grid-template-columns: 4.5em 1fr;
    }
  }

  /* ── Print / Save as PDF: just the itemised list ── */
  @media print {
    .receipt-page {
      display: block;
      height: auto;
    }
    .receipt {
      overflow: visible;
      border: 0;
    }
    .print-title {
      display: block;
      margin: 0 0 1em;
      font: 500 12pt var(--font-mono);
      letter-spacing: 0.1em;
    }
    .items {
      padding: 0;
      font-size: 9pt;
    }
    .items li {
      grid-template-columns: 4em 1fr;
      break-inside: avoid;
    }
  }
</style>
