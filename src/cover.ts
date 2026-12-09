const sequence = document.querySelector<HTMLElement>('[data-cover-sequence]')
const header = document.querySelector<HTMLElement>('.site-header')
const stage = sequence?.querySelector<HTMLElement>('.cover-sequence__stage')
const doors = stage?.querySelector<HTMLElement>('[data-cover-doors]')
const open = doors?.querySelector('button')
const title = stage?.querySelector('h1')
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')

if (sequence && header && stage && doors && open && title) {
  let frame: number | undefined

  const scrollDistance = () => sequence.offsetHeight - stage.offsetHeight

  const render = () => {
    frame = undefined
    const distance = scrollDistance()
    if (distance <= 0) return

    const travelled = header.offsetHeight - sequence.getBoundingClientRect().top
    const progress = Math.min(1, Math.max(0, travelled / distance))
    doors.style.setProperty('--opening-progress', String(progress))
    doors.hidden = progress === 1
    sequence.toggleAttribute('data-opening', progress !== 1)
  }

  const schedule = () => {
    if (frame === undefined) frame = requestAnimationFrame(render)
  }

  open.addEventListener('click', () => {
    const top = window.scrollY + sequence.getBoundingClientRect().top - header.offsetHeight
    window.scrollTo({ top: Math.ceil(top + scrollDistance()), behavior: 'instant' })
    render()
    title.focus({ preventScroll: true })
  })

  const panels = doors.querySelectorAll('img')
  const assets = Promise.all(Array.from(panels, (panel) => panel.decode())).then(() => true, () => false)

  const syncPreference = async () => {
    if (!(await assets)) return
    if (reduceMotion.matches) {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      sequence.removeAttribute('data-ready')
      sequence.removeAttribute('data-opening')
      doors.hidden = true
      return
    }

    sequence.setAttribute('data-ready', '')
    render()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
  }

  reduceMotion.addEventListener('change', syncPreference)
  void syncPreference()
}
