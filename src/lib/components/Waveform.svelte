<script>
  import { onMount } from 'svelte'
  import { getAudioContext } from '../state/media.svelte.js'

  /** Live oscilloscope of a microphone stream. Audio is analysed only — never recorded or played. */
  let { stream } = $props()

  let canvas

  onMount(() => {
    const ctx = getAudioContext()
    if (!ctx) return
    const source = ctx.createMediaStreamSource(stream)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 2048
    source.connect(analyser) // not connected to the speakers: no feedback, no playback
    const data = new Uint8Array(analyser.fftSize)
    const g = canvas.getContext('2d')
    let raf

    function draw() {
      const dpr = window.devicePixelRatio || 1
      const w = canvas.clientWidth * dpr
      const h = canvas.clientHeight * dpr
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      analyser.getByteTimeDomainData(data)
      g.clearRect(0, 0, w, h)
      g.lineWidth = 2 * dpr
      g.strokeStyle = '#fff'
      g.beginPath()
      for (let i = 0; i < data.length; i++) {
        const x = (i / (data.length - 1)) * w
        // amplify quiet rooms a little so the wave is always visibly alive
        const y = h / 2 + ((data[i] - 128) / 128) * h * 1.4
        i ? g.lineTo(x, y) : g.moveTo(x, y)
      }
      g.stroke()
      raf = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(raf)
      source.disconnect()
    }
  })
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
