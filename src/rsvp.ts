const storageKey = 'thiepmoi.rsvp'
const form = document.querySelector<HTMLFormElement>('[data-rsvp]')
const nameInput = form?.querySelector<HTMLInputElement>('[name="guest"]')
const yes = form?.querySelector<HTMLInputElement>('[value="yes"]')
const no = form?.querySelector<HTMLInputElement>('[value="no"]')
const partyField = form?.querySelector<HTMLElement>('[data-party-size]')
const partySize = form?.querySelector<HTMLSelectElement>('[name="guests"]')
const status = form?.querySelector<HTMLElement>('[data-rsvp-status]')
const submit = form?.querySelector<HTMLButtonElement>('[type="submit"]')

type Response = { guest: string } & (
  | { attendance: 'yes'; guests: number }
  | { attendance: 'no'; guests: 0 }
)

function isPartySize(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5
}

function readResponse(): Response | null {
  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) return null
    const parsed: unknown = JSON.parse(stored)
    if (typeof parsed !== 'object' || parsed === null ||
        !('guest' in parsed) || typeof parsed.guest !== 'string' ||
        parsed.guest.trim().length === 0 || parsed.guest.length > 100 ||
        !('attendance' in parsed) || !('guests' in parsed)) return null
    if (parsed.attendance === 'yes' && isPartySize(parsed.guests)) {
      return { guest: parsed.guest, attendance: 'yes', guests: parsed.guests }
    }
    if (parsed.attendance === 'no' && parsed.guests === 0) {
      return { guest: parsed.guest, attendance: 'no', guests: 0 }
    }
  } catch {
    // A blocked storage provider or stale value should still leave the form usable.
  }
  return null
}

if (form && nameInput && yes && no && partyField && partySize && status && submit) {
  const syncFields = () => {
    partyField.hidden = no.checked
    partySize.disabled = no.checked
  }

  const saved = readResponse()
  if (saved) {
    nameInput.value = saved.guest
    yes.checked = saved.attendance === 'yes'
    no.checked = saved.attendance === 'no'
    if (saved.attendance === 'yes') partySize.value = String(saved.guests)
    status.textContent = 'Đã tải xác nhận thử đã lưu trên trình duyệt này.'
  }
  syncFields()

  form.addEventListener('input', () => {
    nameInput.setCustomValidity('')
    status.textContent = ''
    syncFields()
  })

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const guest = nameInput.value.trim()
    if (!guest) {
      nameInput.setCustomValidity('Vui lòng nhập họ và tên.')
      nameInput.reportValidity()
      return
    }

    const guests = Number(partySize.value)
    if (yes.checked && !isPartySize(guests)) {
      status.textContent = 'Vui lòng chọn từ 1 đến 5 người tham dự.'
      return
    }
    const response: Response = yes.checked
      ? { guest, attendance: 'yes', guests }
      : { guest, attendance: 'no', guests: 0 }

    try {
      localStorage.setItem(storageKey, JSON.stringify(response))
      status.textContent = 'Đã lưu xác nhận thử trên trình duyệt này.'
    } catch {
      status.textContent = 'Trình duyệt đang chặn lưu dữ liệu. Bạn có thể bật quyền lưu và thử lại.'
    }
  })
  submit.disabled = false
}
