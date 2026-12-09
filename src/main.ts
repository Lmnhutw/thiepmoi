import '@fontsource-variable/cormorant-garamond'
import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-400.css'
import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'
import './styles.css'
import './cover'
import './rsvp'
import './music'

const map = document.querySelector<HTMLDetailsElement>('[data-map]')
const iframe = map?.querySelector('iframe')

map?.addEventListener('toggle', () => {
  if (map.open && iframe?.dataset.src && !iframe.hasAttribute('src')) {
    iframe.src = iframe.dataset.src
  }
})
