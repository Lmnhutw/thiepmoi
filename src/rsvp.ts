import { saveRsvp, sharedGuestbook, type RsvpIdentity, type RsvpResponse } from './rsvp-api'
import { bindWishes } from './wishes'

const storageKey = 'thiepmoi.rsvp'
const receiptKey = sharedGuestbook ? 'thiepmoi.rsvp.shared' : storageKey
const identityKey = 'thiepmoi.rsvp.identity'
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const panel = document.querySelector<HTMLElement>('[data-rsvp-panel]')
const form = document.querySelector<HTMLFormElement>('[data-rsvp]')
const nameInput = form?.querySelector<HTMLInputElement>('[name="guest"]')
const yes = form?.querySelector<HTMLInputElement>('[value="yes"]')
const no = form?.querySelector<HTMLInputElement>('[value="no"]')
const partyField = form?.querySelector<HTMLFieldSetElement>('[data-party-size]')
const partyOptions = form?.querySelectorAll<HTMLInputElement>('[name="party"]')
const groupField = form?.querySelector<HTMLElement>('[data-group-size]')
const partySize = form?.querySelector<HTMLSelectElement>('[name="guests"]')
const status = form?.querySelector<HTMLElement>('[data-rsvp-status]')
const submit = form?.querySelector<HTMLButtonElement>('[type="submit"]')
const note = form?.querySelector('#rsvp-note')
const completion = document.querySelector<HTMLElement>('[data-rsvp-completion]')
const thanks = completion?.querySelector<HTMLElement>('[data-rsvp-thanks]')
const summary = completion?.querySelector('[data-rsvp-summary]')
const edit = completion?.querySelector<HTMLButtonElement>('[data-rsvp-edit]')

function isPartySize(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5
}

function readResponse(key: string): RsvpResponse | null {
  try {
    const stored = localStorage.getItem(key)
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

function readIdentity(): RsvpIdentity | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(identityKey) ?? 'null')
    if (typeof value === 'object' && value && 'rsvpId' in value && typeof value.rsvpId === 'string'
      && 'token' in value && typeof value.token === 'string'
      && uuidPattern.test(value.rsvpId) && uuidPattern.test(value.token)) {
      return { rsvpId: value.rsvpId, token: value.token }
    }
  } catch {
    // A stale or unavailable local identity is treated as a new confirmation.
  }
  return null
}

function remember(key: string, value: RsvpIdentity | RsvpResponse) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

if (panel && form && nameInput && yes && no && partyField && partyOptions && groupField && partySize && status && submit
  && completion && thanks && summary && edit) {
  let guestName = ''
  let identity = sharedGuestbook ? readIdentity() : null
  let submitting = false
  const refreshWishes = bindWishes(panel, completion, () => ({ author: guestName, identity }))
  if (sharedGuestbook && note) note.textContent = 'Hồi âm giúp gia đình chuẩn bị đón tiếp bạn.'
  const selectedParty = () => form.querySelector<HTMLInputElement>('[name="party"]:checked')?.value
  const syncFields = () => {
    partyField.hidden = no.checked
    partyField.disabled = no.checked
    groupField.hidden = no.checked || selectedParty() !== 'group'
    partySize.disabled = groupField.hidden
  }

  const showConfirmation = (response: RsvpResponse, focus: boolean) => {
    guestName = response.guest
    thanks.textContent = `Cảm ơn ${response.guest} thật nhiều!`
    const attendance = response.attendance === 'yes'
      ? `Tụi mình đã ghi nhận sự có mặt của bạn (${response.guests} khách).`
      : 'Tụi mình đã ghi nhận bạn không thể đến dự.'
    summary.textContent = `${attendance} Bạn có thể gửi thêm một lời chúc đến Quốc Khánh & Thu Trang nhé!`
    form.hidden = true
    completion.hidden = false
    refreshWishes?.()
    if (focus) {
      thanks.focus({ preventScroll: true })
      completion.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  const saved = !sharedGuestbook || identity ? readResponse(receiptKey) : null
  const draft = saved ?? (sharedGuestbook ? readResponse(storageKey) : null)
  if (draft) {
    nameInput.value = draft.guest
    yes.checked = draft.attendance === 'yes'
    no.checked = draft.attendance === 'no'
    if (draft.attendance === 'yes') {
      const selected = draft.guests >= 3 ? 'group' : String(draft.guests)
      partyOptions.forEach(option => { option.checked = option.value === selected })
      if (draft.guests >= 3) partySize.value = String(draft.guests)
    }
  }
  if (saved) showConfirmation(saved, false)
  else refreshWishes?.()
  syncFields()

  edit.addEventListener('click', () => {
    completion.hidden = true
    form.hidden = false
    refreshWishes?.()
    nameInput.focus()
  })

  form.addEventListener('input', () => {
    nameInput.setCustomValidity('')
    status.textContent = ''
    syncFields()
  })

  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (submitting) return
    const guest = nameInput.value.trim()
    if (!guest) {
      nameInput.setCustomValidity('Vui lòng nhập họ và tên.')
      nameInput.reportValidity()
      return
    }

    const party = selectedParty()
    const guests = Number(party === 'group' ? partySize.value : party)
    if (yes.checked && !isPartySize(guests)) {
      status.textContent = 'Vui lòng chọn từ 1 đến 5 người tham dự.'
      return
    }
    const response: RsvpResponse = yes.checked
      ? { guest, attendance: 'yes', guests }
      : { guest, attendance: 'no', guests: 0 }

    submitting = true
    submit.disabled = true
    if (sharedGuestbook) status.textContent = 'Đang gửi xác nhận…'
    try {
      if (sharedGuestbook) {
        identity ??= readIdentity() ?? { rsvpId: crypto.randomUUID(), token: crypto.randomUUID() }
        remember(identityKey, identity)
        await saveRsvp(identity, response)
      }
      if (!remember(receiptKey, response) && !sharedGuestbook) {
        status.textContent = 'Trình duyệt đang chặn lưu dữ liệu. Bạn có thể bật quyền lưu và thử lại.'
        return
      }
      status.textContent = ''
      showConfirmation(response, true)
    } catch {
      status.textContent = 'Chưa gửi được xác nhận. Vui lòng thử lại.'
    } finally {
      submitting = false
      submit.disabled = false
    }
  })
  submit.disabled = false
}
