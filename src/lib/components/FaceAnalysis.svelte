<script>
  import { onMount } from 'svelte'
  import { loadFaceTracker } from '../face-tracker.js'

  /**
   * Live camera with face-tracking lines drawn over the face, plus a few of the
   * model's expression scores. Analysed in the browser ~15 times a second;
   * nothing is recorded, stored or sent.
   */
  let { stream } = $props()

  const FPS = 15
  // expression scores shown in the corner: [model name, label]
  const METRICS = [
    ['mouthSmileLeft', 'SMILE'],
    ['browInnerUp', 'BROW RAISE'],
    ['eyeBlinkLeft', 'BLINK'],
    ['jawOpen', 'JAW OPEN'],
  ]

  let video
  let canvas
  let status = $state('ANALYSING…')
  let scores = $state(null)

  onMount(() => {
    let stopped = false
    let timer = null
    const g = canvas.getContext('2d')

    loadFaceTracker()
      .then(({ landmarker, FaceLandmarker, DrawingUtils }) => {
        if (stopped) return
        const draw = new DrawingUtils(g)
        let lastT = -1

        const tick = () => {
          if (stopped) return
          timer = setTimeout(tick, 1000 / FPS)
          if (video.readyState < 2 || !video.videoWidth) return
          if (canvas.width !== video.videoWidth) {
            canvas.width = video.videoWidth
            canvas.height = video.videoHeight
          }
          const t = Math.max(performance.now(), lastT + 1) // timestamps must increase
          lastT = t
          const result = landmarker.detectForVideo(video, t)
          g.clearRect(0, 0, canvas.width, canvas.height)
          const face = result.faceLandmarks?.[0]
          if (!face) {
            status = 'NO FACE DETECTED'
            scores = null
            return
          }
          status = ''
          const thin = Math.max(1, canvas.width / 900)
          draw.drawConnectors(face, FaceLandmarker.FACE_LANDMARKS_TESSELATION, {
            color: 'rgba(255,255,255,0.35)',
            lineWidth: thin,
          })
          for (const part of [
            FaceLandmarker.FACE_LANDMARKS_FACE_OVAL,
            FaceLandmarker.FACE_LANDMARKS_LEFT_EYE,
            FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE,
            FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW,
            FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW,
            FaceLandmarker.FACE_LANDMARKS_LIPS,
            FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS,
            FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS,
          ]) {
            draw.drawConnectors(face, part, { color: '#fff', lineWidth: thin * 2.5 })
          }
          const shapes = result.faceBlendshapes?.[0]?.categories ?? []
          const by = Object.fromEntries(shapes.map((c) => [c.categoryName, c.score]))
          scores = METRICS.map(([key, label]) => [label, by[key] ?? 0])
        }
        tick()
      })
      .catch(() => {
        if (!stopped) status = 'ANALYSIS UNAVAILABLE'
      })

    return () => {
      stopped = true
      clearTimeout(timer)
    }
  })

  // Svelte action: attach the MediaStream to the <video>.
  function srcObject(node, s) {
    node.srcObject = s
    return {
      update(next) {
        node.srcObject = next
      },
      destroy() {
        node.srcObject = null
      },
    }
  }
</script>

<div class="face">
  <!-- video and lines are mirrored together (selfie view); the text is not -->
  <div class="mirror">
    <video bind:this={video} use:srcObject={stream} autoplay muted playsinline></video>
    <canvas bind:this={canvas} aria-hidden="true"></canvas>
  </div>
  {#if status}<p class="status">{status}</p>{/if}
  {#if scores}
    <dl class="metrics">
      {#each scores as [label, v]}
        <dt>{label}</dt>
        <dd>{v.toFixed(2)}</dd>
      {/each}
    </dl>
  {/if}
</div>

<style>
  .face {
    position: relative;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: #000;
    container-type: inline-size;
  }
  .mirror {
    position: absolute;
    inset: 0;
    transform: scaleX(-1);
    pointer-events: none;
  }
  video,
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover; /* same crop for both, so the lines stay on the face */
  }
  .status,
  .metrics {
    position: absolute;
    left: 2.5cqw;
    margin: 0;
    font: 500 max(10px, 2.6cqw) / 1.35 var(--font-mono);
    color: #fff;
    text-shadow: 0 0 3px #000;
  }
  .status {
    top: 2.5cqw;
  }
  .metrics {
    bottom: 2.5cqw;
    display: grid;
    grid-template-columns: auto auto;
    column-gap: 1.2em;
  }
  dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
</style>
