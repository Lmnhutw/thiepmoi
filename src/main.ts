import '@fontsource-variable/cormorant-garamond'
import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-400.css'
import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'
import '@fontsource/playfair-display/latin-600.css'
import '@fontsource/playfair-display/vietnamese-600.css'
import '@fontsource/raleway/latin-400.css'
import '@fontsource/raleway/vietnamese-400.css'
import '@fontsource/raleway/latin-600.css'
import '@fontsource/raleway/vietnamese-600.css'
import '@fontsource/red-hat-mono/latin-500.css'
import './styles.css'
import './cover'
import './countdown'
import './album'
import './rsvp'
import './music'

const map = document.querySelector<HTMLDetailsElement>('[data-map]')
const iframe = map?.querySelector('iframe')

map?.addEventListener('toggle', () => {
  if (map.open && iframe?.dataset.src && !iframe.hasAttribute('src')) {
    iframe.src = iframe.dataset.src
  }
})
