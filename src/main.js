import { mount } from 'svelte'
import '@fontsource/ibm-plex-mono/500.css'
import './styles/fonts.css'
import './app.css'
import './styles/tones.css'
import './styles/print.css'
import App from './App.svelte'

const app = mount(App, {
  target: document.getElementById('app'),
})

export default app
