import { loadWishes, saveWish, sharedGuestbook, type RsvpIdentity, type Wish } from './rsvp-api'

const examples = [
  { author: 'Lời chúc mẫu', message: 'Chúc hai bạn luôn giữ được nụ cười khi ở bên nhau.' },
  { author: 'Lời chúc mẫu', message: 'Mong ngôi nhà nhỏ của hai bạn lúc nào cũng đầy tiếng cười.' },
  { author: 'Lời chúc mẫu', message: 'Chúc Khánh và Trang có thật nhiều ngày bình yên bên nhau.' },
  { author: 'Lời chúc mẫu', message: 'Chúc hai bạn nắm tay nhau qua thật nhiều mùa vui.' },
].map((wish, index) => ({ ...wish, id: `demo-${index}` }))

function wishCard(wish: Wish, incoming: boolean) {
  const card = document.createElement('li')
  card.className = 'rsvp__wish-card'
  card.toggleAttribute('data-wish-incoming', incoming)

  const author = document.createElement('strong')
  author.className = 'rsvp__wish-author'
  author.textContent = wish.author

  const message = document.createElement('p')
  message.className = 'rsvp__wish-message'
  message.textContent = wish.message

  card.append(author, message)
  return card
}

function copyWishElement(element: HTMLElement) {
  const copy = element.cloneNode(true)
  if (copy instanceof HTMLElement) copy.setAttribute('aria-hidden', 'true')
  return copy
}

function launchWish(host: HTMLElement, field: HTMLTextAreaElement, target: HTMLElement, message: string) {
  const body = host.getBoundingClientRect()
  const source = field.getBoundingClientRect()
  const destination = target.getBoundingClientRect()
  const dot = 19
  const dropX = destination.left + destination.width / 2 - source.left - source.width / 2
  const dropY = destination.top + destination.height / 2 - source.top - source.height / 2
  const dotTransform = `scale(${dot / source.width}, ${dot / source.height})`
  const translate = `translate(${dropX}px, ${dropY}px)`
  const finalTransform = `scale(${destination.width / source.width}, ${destination.height / source.height})`
  const cardColor = getComputedStyle(target).backgroundColor

  const ghost = document.createElement('div')
  ghost.className = 'rsvp__flight'
  ghost.setAttribute('aria-hidden', 'true')
  Object.assign(ghost.style, {
    left: `${source.left - body.left - host.clientLeft}px`,
    top: `${source.top - body.top - host.clientTop}px`,
    width: `${source.width}px`,
    height: `${source.height}px`,
  })
  const content = document.createElement('p')
  content.textContent = message
  ghost.append(content)
  host.append(ghost)

  const animation = ghost.animate([
    { transform: 'none', borderRadius: '.5rem', backgroundColor: 'var(--color-surface-lowest)', easing: 'cubic-bezier(.28, 0, .72, .44)' },
    { offset: .3, transform: dotTransform, borderRadius: '50%', backgroundColor: 'var(--color-primary)', easing: 'cubic-bezier(.48, 0, .75, .48)' },
    { offset: .77, transform: `${translate} ${dotTransform}`, borderRadius: '50%', backgroundColor: 'var(--color-primary)', easing: 'cubic-bezier(.16, 1, .3, 1)' },
    { transform: `${translate} ${finalTransform}`, borderRadius: '.75rem', backgroundColor: cardColor, opacity: 0 },
  ], { duration: 840, fill: 'both' })
  content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 210, fill: 'forwards' })
  return { ghost, animation }
}

export function bindWishes(panel: HTMLElement, completion: HTMLElement, getGuest: () => { author: string; identity: RsvpIdentity | null }) {
  const composer = completion.querySelector<HTMLFormElement>('[data-wish-form]')
  const field = composer?.querySelector<HTMLTextAreaElement>('textarea')
  const submit = composer?.querySelector<HTMLButtonElement>('[type="submit"]')
  const status = composer?.querySelector('[data-wish-status]')
  const publicNote = composer?.querySelector<HTMLElement>('[data-wish-public-note]')
  const board = panel.querySelector<HTMLElement>('[data-wish-board]')
  const syncStatus = board?.querySelector<HTMLElement>('[data-wish-sync]')
  const marquee = board?.querySelector<HTMLElement>('[data-wish-marquee]')
  const toggle = board?.querySelector<HTMLButtonElement>('[data-wish-toggle]')
  const rows = marquee?.querySelectorAll<HTMLElement>('[data-wish-row]')
  if (!composer || !field || !submit || !status || !board || !syncStatus || !marquee || !toggle || !rows?.length) return

  let wishes: Wish[] = sharedGuestbook ? [] : [...examples]
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const animate = () => !reduced.matches && typeof field.animate === 'function'
  const loops = new Map<HTMLElement, Animation>()
  let inView = typeof IntersectionObserver !== 'function'
  let paused = false
  let sending = false
  let renderedWidth = 0
  let landingRow: HTMLElement | undefined
  let flight: ReturnType<typeof launchWish> | undefined
  let pendingWish: { id: string; message: string; rsvpId: string } | undefined
  let polling = false
  let pollTimer: number | undefined
  let writeVersion = 0

  const showFeedStatus = (message: string) => {
    if (syncStatus.textContent !== message) syncStatus.textContent = message
    syncStatus.hidden = !message
  }

  if (sharedGuestbook) {
    if (publicNote) publicNote.hidden = false
    showFeedStatus('Đang tải lời chúc…')
  }

  const updatePlayback = () => {
    for (const [row, animation] of loops) {
      if (inView && !paused && !document.hidden && !board.hidden && row !== landingRow) animation.play()
      else animation.pause()
    }
  }

  const render = (incoming?: Wish, drop = false) => {
    const animated = animate()
    let arrival: HTMLElement | undefined
    landingRow = undefined
    renderedWidth = marquee.clientWidth
    toggle.hidden = !animated || wishes.length === 0
    marquee.toggleAttribute('data-wish-animated', animated)

    rows.forEach((row, index) => {
      const previous = loops.get(row)
      const previousDuration = Number(previous?.effect?.getTiming().duration)
      const phase = previousDuration > 0 ? Number(previous?.currentTime) / previousDuration % 1 : 0
      previous?.cancel()
      loops.delete(row)
      row.replaceChildren()

      const rowWishes = wishes.filter((_, wishIndex) => wishIndex % rows.length === index)
      row.hidden = rowWishes.length === 0
      if (row.hidden) return

      const track = document.createElement('div')
      track.className = 'rsvp__wish-track'
      const group = document.createElement('ul')
      group.className = 'rsvp__wish-set'
      group.setAttribute('role', 'list')
      const cards = rowWishes.map(wish => wishCard(wish, animated && drop && wish === incoming))
      const arrivingCard = incoming && cards[rowWishes.indexOf(incoming)]
      group.append(...cards)
      track.append(group)
      row.append(track)

      if (!animated) {
        row.tabIndex = 0
        if (arrivingCard) row.scrollLeft = arrivingCard.offsetLeft - (row.clientWidth - arrivingCard.offsetWidth) / 2
        return
      }
      row.removeAttribute('tabindex')

      const copies = Math.ceil(row.clientWidth / group.getBoundingClientRect().width)
      for (let copy = 1; copy < copies; copy += 1) {
        group.append(...cards.map(copyWishElement))
      }
      const period = group.getBoundingClientRect().width
      track.append(copyWishElement(group))
      const loopDuration = period / 30 * 1000
      const reverse = row.dataset.wishRow === 'right'
      const animation = track.animate([
        { transform: 'translateX(0px)' },
        { transform: `translateX(-${period}px)` },
      ], { duration: loopDuration, direction: reverse ? 'reverse' : 'normal', iterations: Infinity })
      animation.pause()
      animation.currentTime = phase * loopDuration
      loops.set(row, animation)

      if (arrivingCard) {
        const centerOffset = arrivingCard.offsetLeft + (arrivingCard.offsetWidth - row.clientWidth) / 2
        const distance = (centerOffset % period + period) % period
        animation.currentTime = loopDuration * (reverse ? 1 - distance / period : distance / period)
        if (!drop) return

        landingRow = row
        const bounds = row.getBoundingClientRect()
        const centerX = bounds.left + bounds.width / 2
        arrival = Array.from(row.querySelectorAll<HTMLElement>('[data-wish-incoming]')).find(card => {
          const rect = card.getBoundingClientRect()
          return Math.abs(rect.left + rect.width / 2 - centerX) < 2
        }) ?? arrivingCard
      }
    })

    updatePlayback()
    return arrival
  }

  const refresh = () => {
    board.hidden = !sharedGuestbook && completion.hidden
    if (!board.hidden && !sending) render()
    else updatePlayback()
    if (typeof IntersectionObserver !== 'function') syncPolling()
  }

  const pollWishes = async () => {
    if (polling || sending || !inView || document.hidden || board.hidden) return
    polling = true
    const version = writeVersion
    try {
      const latest = await loadWishes()
      if (sending || version !== writeVersion) return
      showFeedStatus(latest.length ? '' : 'Chưa có lời chúc nào. Hãy gửi lời chúc đầu tiên nhé!')
      const unchanged = latest.length === wishes.length && latest.every((wish, index) => {
        const prior = wishes[index]
        return prior?.id === wish.id && prior.author === wish.author && prior.message === wish.message
      })
      if (unchanged) return

      const known = new Set(wishes.map(wish => wish.id))
      const incoming = wishes.length ? latest.filter(wish => !known.has(wish.id)).at(-1) : undefined
      wishes = latest
      render(incoming)
    } catch {
      if (!sending && version === writeVersion) showFeedStatus('Chưa tải được lời chúc mới. Bảng sẽ tự thử lại.')
    } finally {
      polling = false
    }
  }

  const syncPolling = () => {
    if (!sharedGuestbook) return
    window.clearInterval(pollTimer)
    pollTimer = undefined
    if (inView && !document.hidden && !board.hidden) {
      void pollWishes()
      pollTimer = window.setInterval(pollWishes, 10_000)
    }
  }

  field.addEventListener('input', () => { field.setCustomValidity('') })
  toggle.addEventListener('click', () => {
    paused = !paused
    toggle.textContent = paused ? 'Tiếp tục băng lời chúc' : 'Tạm dừng băng lời chúc'
    updatePlayback()
  })

  composer.addEventListener('submit', async event => {
    event.preventDefault()
    if (sending || completion.hidden) return
    const message = field.value.trim()
    if (!message) {
      field.setCustomValidity('Vui lòng nhập lời chúc.')
      field.reportValidity()
      return
    }
    const { author, identity } = getGuest()
    if (!author) return
    if (sharedGuestbook && !identity) {
      status.textContent = 'Vui lòng xác nhận lại trước khi gửi lời chúc.'
      return
    }

    sending = true
    submit.disabled = true
    field.readOnly = true
    status.textContent = sharedGuestbook ? 'Đang gửi lời chúc…' : ''
    writeVersion += 1
    let sent = false
    try {
      let wish: Wish = { id: `preview-${wishes.length}`, author, message }
      if (sharedGuestbook && identity) {
        if (pendingWish?.message !== message || pendingWish.rsvpId !== identity.rsvpId) {
          pendingWish = { id: crypto.randomUUID(), message, rsvpId: identity.rsvpId }
        }
        wish = await saveWish(identity, pendingWish.id, message)
        pendingWish = undefined
        showFeedStatus('')
      }
      sent = true
      wishes = [...wishes.filter(item => item.id !== wish.id), wish]
      const target = render(wish, true)
      if (target && !document.hidden && !completion.hidden) {
        flight = launchWish(panel, field, target, wish.message)
        composer.setAttribute('data-wish-launching', '')
        if (target.getBoundingClientRect().bottom > window.innerHeight) {
          landingRow?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        }
        await flight.animation.finished
      }
    } catch (error) {
      if (!sent) {
        status.textContent = error instanceof Error && error.message === 'missing_rsvp'
          ? 'Hãy mở Sửa xác nhận và gửi lại hồi âm trước khi gửi lời chúc.'
          : 'Chưa gửi được lời chúc. Nội dung vẫn ở ô nhập để bạn thử lại.'
      }
    } finally {
      flight?.ghost.remove()
      flight = undefined
      composer.removeAttribute('data-wish-launching')
      marquee.querySelectorAll('[data-wish-incoming]').forEach(card => card.removeAttribute('data-wish-incoming'))
      if (sent) {
        field.value = ''
        status.textContent = 'Đã thêm lời chúc vào bảng.'
      }
      field.readOnly = false
      submit.disabled = false
      sending = false
      landingRow = undefined
      if (renderedWidth !== marquee.clientWidth || marquee.hasAttribute('data-wish-animated') !== animate()) refresh()
      else updatePlayback()
    }
  })

  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? false
      updatePlayback()
      syncPolling()
    }).observe(board)
  } else {
    syncPolling()
  }
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => {
      if (marquee.clientWidth && renderedWidth !== marquee.clientWidth) {
        flight?.animation.cancel()
        refresh()
      }
    }).observe(marquee)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flight?.animation.cancel()
    updatePlayback()
    syncPolling()
  })
  reduced.addEventListener('change', () => {
    if (reduced.matches) flight?.animation.cancel()
    refresh()
  })

  return refresh
}
