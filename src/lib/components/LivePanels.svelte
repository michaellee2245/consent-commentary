<script>
  import { media, closeMedia } from '../state/media.svelte.js'
  import { nearestCity } from '../nearest-city.js'
  import FloatingPanel from './FloatingPanel.svelte'
  import Waveform from './Waveform.svelte'
  import SearchHistory from './SearchHistory.svelte'
  import ViewingTimer from './ViewingTimer.svelte'
  import FaceAnalysis from './FaceAnalysis.svelte'

  // Camera / microphone / location / search-history panels for accepted requests. Each appears at a
  // random spot, can be dragged, and closes with ✕ (which also switches that device off;
  // accepting a matching request again reopens it). Nothing is recorded — only shown back on screen.

  // Svelte action: attach a MediaStream to a <video>.
  function srcObject(node, stream) {
    node.srcObject = stream
    return {
      update(s) {
        node.srcObject = s
      },
      destroy() {
        node.srcObject = null
      },
    }
  }

  // Nearest city, looked up offline (see nearest-city.js) — re-checked after moving ~1 km.
  let place = $state(null)
  let lookedUpFor = null
  $effect(() => {
    const loc = media.location
    if (!loc) {
      place = null
      lookedUpFor = null
      return
    }
    const key = `${loc.lat.toFixed(2)},${loc.lon.toFixed(2)}`
    if (key === lookedUpFor) return
    lookedUpFor = key
    nearestCity(loc.lat, loc.lon).then((p) => {
      if (media.location) place = p
    })
  })

  // 41.82194 N / 71.42151 W
  const coord = (v, pos, neg) => `${Math.abs(v).toFixed(5)} ${v >= 0 ? pos : neg}`
  // Providence, / Rhode Island, / USA — one per line (region left out if the city has none)
  const placeLines = (p) => [p.city, p.region, p.country].filter(Boolean)
</script>

<!-- Panel sizes relative to the microphone panel: camera 2×, facial analysis 1.5×, search history 1.5×, location 1.25×;
     the viewing-duration timer is a 200px square with a 250px minimum (so 250px in practice). -->
{#if media.camera}
  <FloatingPanel title="CAMERA" live size={2} onclose={() => closeMedia('camera')}>
    <div class="body video">
      <video use:srcObject={media.camera} autoplay muted playsinline></video>
    </div>
  </FloatingPanel>
{/if}

{#if media.face}
  <FloatingPanel title="FACIAL ANALYSIS" live size={1.5} onclose={() => closeMedia('face')}>
    <FaceAnalysis stream={media.face} />
  </FloatingPanel>
{/if}

{#if media.mic}
  <FloatingPanel title="MICROPHONE" live onclose={() => closeMedia('microphone')}>
    <div class="body wave"><Waveform stream={media.mic} /></div>
  </FloatingPanel>
{/if}

{#if media.location}
  <FloatingPanel title="LOCATION" size={1.25} onclose={() => closeMedia('location')}>
    <div class="body location">
      <div class="loc-text">
        <p class="place">
          {#if place}
            {#each placeLines(place) as line, i}<span>{line}{i < placeLines(place).length - 1 ? ',' : ''}</span>{/each}
          {:else}
            <span>Locating…</span>
          {/if}
        </p>
        <p class="coords">
          <span>{coord(media.location.lat, 'N', 'S')}</span>
          <span>{coord(media.location.lon, 'E', 'W')}</span>
        </p>
      </div>
    </div>
  </FloatingPanel>
{/if}

{#if media.history}
  <FloatingPanel title="SEARCH HISTORY" size={1.5} onclose={() => closeMedia('history')}>
    <SearchHistory />
  </FloatingPanel>
{/if}

{#if media.timer}
  <FloatingPanel title="VIEWING DURATION" width="200px" minWidth="250px" onclose={() => closeMedia('timer')}>
    <ViewingTimer />
  </FloatingPanel>
{/if}

<style>
  .body {
    background: #000;
  }

  .video {
    aspect-ratio: 16 / 9;
  }
  .video video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scaleX(-1); /* mirror, like a selfie camera */
    pointer-events: none;
  }

  .wave {
    aspect-ratio: 16 / 5;
  }

  /* Location: large white Arial on black, place above, coordinates below a gap.
     Type is sized from the panel's width (cqw), so it scales with the panel. */
  .location {
    container-type: inline-size;
    color: #fff;
  }
  .loc-text {
    padding: 4.5cqw 4cqw 5cqw;
    font: 400 7.6cqw / 1.25 Arial, Helvetica, sans-serif;
  }
  p {
    margin: 0;
  }
  .place,
  .coords {
    display: grid;
  }
  .place {
    overflow-wrap: break-word;
  }
  .coords {
    margin-top: 2.6em;
    font-variant-numeric: tabular-nums;
  }
</style>
