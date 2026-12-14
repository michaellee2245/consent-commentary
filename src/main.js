import { mount } from 'svelte'
import '@fontsource/ibm-plex-mono/500.css'
import './styles/fonts.css'
import './app.css'
import './styles/tones.css'
import './styles/print.css'
import App from './App.svelte'
import { preloadFaceTracker } from './lib/face-tracker.js'

const app = mount(App, {
  target: document.getElementById('app'),
})

// Download and set up face tracking in the background as soon as the page is idle,
// so accepting a facial-analysis request later is instant. It doesn't run until then.
preloadFaceTracker()

export default app
