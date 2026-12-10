export type RsvpResponse = { guest: string } & (
  | { attendance: 'yes'; guests: number }
  | { attendance: 'no'; guests: 0 }
)
export type RsvpIdentity = { rsvpId: string; token: string }
export type Wish = { id: string; author: string; message: string }

const endpoint = import.meta.env.VITE_RSVP_API_URL?.trim() ?? ''
export const sharedGuestbook = endpoint !== ''

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isWish(value: unknown): value is Wish {
  return isObject(value) && typeof value.id === 'string' && value.id.length > 0
    && typeof value.author === 'string' && value.author.trim().length > 0 && value.author.length <= 100
    && typeof value.message === 'string' && value.message.trim().length > 0 && value.message.length <= 280
}

async function request(payload?: Record<string, unknown>) {
  const response = await fetch(endpoint, {
    method: payload ? 'POST' : 'GET',
    // A simple request can follow the Apps Script Content Service redirect.
    headers: payload ? { 'Content-Type': 'text/plain;charset=UTF-8' } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
    credentials: 'omit',
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error('unavailable')

  const result: unknown = await response.json()
  if (!isObject(result) || result.ok !== true) {
    throw new Error(isObject(result) && typeof result.error === 'string' ? result.error : 'unavailable')
  }
  return result
}

export async function saveRsvp(identity: RsvpIdentity, response: RsvpResponse) {
  await request({ action: 'rsvp', ...identity, ...response })
}

export async function loadWishes(): Promise<Wish[]> {
  const result = await request()
  if (!Array.isArray(result.wishes) || !result.wishes.every(isWish)) throw new Error('unavailable')
  return result.wishes
}

export async function saveWish(identity: RsvpIdentity, wishId: string, message: string): Promise<Wish> {
  const result = await request({ action: 'wish', ...identity, wishId, message })
  if (!isWish(result.wish)) throw new Error('unavailable')
  return result.wish
}
