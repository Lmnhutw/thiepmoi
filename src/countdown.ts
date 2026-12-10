const countdown = document.querySelector<HTMLElement>('[data-countdown]')
const date = document.querySelector<HTMLTimeElement>('[data-ceremony-date]')
const label = countdown?.querySelector('[data-countdown-label]')
const units = countdown?.querySelector<HTMLElement>('[data-countdown-units]')
const [days, hours, minutes, seconds] = Array.from(units?.querySelectorAll('[data-countdown-value]') ?? [])
const startsAt = Date.parse(date?.dateTime ?? '')

if (countdown && label && units && days && hours && minutes && seconds && Number.isFinite(startsAt)) {
  const format = (value: number) => String(value).padStart(2, '0')
  const update = () => {
    const remaining = Math.ceil((startsAt - Date.now()) / 1000)
    if (remaining <= 0) {
      label.textContent = 'Đã đến giờ báo hỷ'
      units.hidden = true
      return false
    }

    days.textContent = format(Math.floor(remaining / 86_400))
    hours.textContent = format(Math.floor(remaining / 3_600) % 24)
    minutes.textContent = format(Math.floor(remaining / 60) % 60)
    seconds.textContent = format(remaining % 60)
    return true
  }

  if (update()) {
    const interval = window.setInterval(() => {
      if (!update()) window.clearInterval(interval)
    }, 1000)
  }
  countdown.hidden = false
}
