const album = document.querySelector<HTMLElement>('[data-album]')
const viewport = album?.querySelector<HTMLElement>('[data-album-viewport]')
const ring = album?.querySelector<HTMLElement>('[data-album-slides]')
const slides = Array.from(ring?.querySelectorAll<HTMLElement>('[data-album-slide]') ?? [])

if (album && viewport && ring && slides.length >= 3
  && typeof ring.animate === 'function' && typeof IntersectionObserver === 'function') {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const repetitions = Math.ceil(12 / slides.length)

  for (let repeat = 1; repeat < repetitions; repeat += 1) {
    for (const slide of slides) {
      const duplicate = slide.cloneNode(true)
      if (duplicate instanceof HTMLElement) {
        duplicate.setAttribute('aria-hidden', 'true')
        ring.append(duplicate)
      }
    }
  }

  const slots = ring.querySelectorAll<HTMLElement>('[data-album-slide]')
  const duration = 32_000
  const slotDuration = duration / slots.length
  album.style.setProperty('--album-radius-factor', String(8 / (15 * Math.tan(Math.PI / slots.length))))
  slots.forEach((slot, index) => {
    slot.style.setProperty('--album-angle', `${-index / slots.length}turn`)
  })
  const rotation = ring.animate(
    [{ transform: 'rotateY(0turn)' }, { transform: 'rotateY(1turn)' }],
    { duration, iterations: Infinity },
  )
  let inView = false
  let drag: {
    pointerId: number
    x: number
    y: number
    lastX: number
    lastTime: number
    velocity: number
    startTime?: number
  } | undefined
  let momentumFrame: number | undefined

  const timePerPixel = () => slotDuration / (ring.clientWidth * .6)
  const seek = (time: number) => {
    rotation.currentTime = (time % duration + duration) % duration
  }

  const stopMomentum = () => {
    if (momentumFrame !== undefined) cancelAnimationFrame(momentumFrame)
    momentumFrame = undefined
  }

  const updatePlayback = () => {
    const motionEnabled = !reducedMotion.matches
    const canPlay = motionEnabled && inView && !document.hidden && !viewport.matches(':focus-visible')
    album.toggleAttribute('data-album-ready', motionEnabled)
    viewport.tabIndex = motionEnabled ? 0 : -1
    viewport.setAttribute('aria-label', motionEnabled ? 'Kéo ngang hoặc dùng phím mũi tên để xoay ảnh' : 'Ảnh trong album')
    if (!canPlay) stopMomentum()

    if (!motionEnabled) {
      drag = undefined
      viewport.removeAttribute('data-album-dragging')
      rotation.cancel()
    } else if (canPlay && drag?.startTime === undefined && momentumFrame === undefined) {
      rotation.play()
    } else {
      rotation.pause()
    }
  }

  const carryMomentum = (velocity: number) => {
    const glideDuration = 360
    const startTime = Number(rotation.currentTime)
    const startedAt = performance.now()
    const releaseRate = -velocity * timePerPixel()
    // Ease the extra rotation to zero so the glide ends at the autoplay rate.
    const extraRotation = (releaseRate - 1) * glideDuration / 3
    const limit = slotDuration * .85
    const offset = Math.max(-limit, Math.min(limit, extraRotation))

    const advance = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - startedAt, glideDuration))
      const progress = elapsed / glideDuration
      seek(startTime + elapsed + offset * (1 - (1 - progress) ** 3))
      if (progress < 1) {
        momentumFrame = requestAnimationFrame(advance)
      } else {
        momentumFrame = undefined
        updatePlayback()
      }
    }
    momentumFrame = requestAnimationFrame(advance)
  }

  viewport.addEventListener('pointerdown', event => {
    if (reducedMotion.matches || drag || !event.isPrimary || event.button !== 0) return

    drag = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
    }
    viewport.setPointerCapture(event.pointerId)
  })

  viewport.addEventListener('pointermove', event => {
    const activeDrag = drag
    if (!activeDrag || activeDrag.pointerId !== event.pointerId || reducedMotion.matches) return

    const distance = event.clientX - activeDrag.x
    if (activeDrag.startTime === undefined) {
      if (Math.abs(distance) < 6 || Math.abs(distance) <= Math.abs(event.clientY - activeDrag.y)) return

      stopMomentum()
      activeDrag.startTime = Number(rotation.currentTime)
      viewport.setAttribute('data-album-dragging', '')
      updatePlayback()
    }

    const elapsed = event.timeStamp - activeDrag.lastTime
    if (elapsed > 0) {
      const speed = (event.clientX - activeDrag.lastX) / elapsed
      activeDrag.velocity = elapsed < 80 ? activeDrag.velocity * .3 + speed * .7 : speed
      activeDrag.lastX = event.clientX
      activeDrag.lastTime = event.timeStamp
    }
    seek(activeDrag.startTime - distance * timePerPixel())
  })

  const endDrag = (event: PointerEvent) => {
    const released = drag
    if (released?.pointerId !== event.pointerId) return

    drag = undefined
    viewport.removeAttribute('data-album-dragging')
    if (event.type === 'pointerup' && released.startTime !== undefined
      && event.timeStamp - released.lastTime < 80 && Math.abs(released.velocity) > .12) {
      carryMomentum(released.velocity)
    }
    updatePlayback()
  }
  viewport.addEventListener('pointerup', endDrag)
  viewport.addEventListener('pointercancel', endDrag)
  viewport.addEventListener('lostpointercapture', endDrag)
  viewport.addEventListener('dragstart', event => {
    if (!reducedMotion.matches) event.preventDefault()
  })

  viewport.addEventListener('focus', updatePlayback)
  viewport.addEventListener('blur', updatePlayback)
  viewport.addEventListener('keydown', event => {
    if (reducedMotion.matches || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return

    event.preventDefault()
    const current = Math.round(Number(rotation.currentTime) / slotDuration)
    seek((current + (event.key === 'ArrowRight' ? 1 : -1)) * slotDuration)
  })

  const observer = new IntersectionObserver(([entry]) => {
    inView = (entry?.intersectionRatio ?? 0) >= .15
    updatePlayback()
  }, { threshold: .15 })
  observer.observe(viewport)
  document.addEventListener('visibilitychange', updatePlayback)
  reducedMotion.addEventListener('change', updatePlayback)
  updatePlayback()
}
