import { useEffect, useState } from 'react'
import { about as defaultAbout } from './content'
import { initialSpots, type Spot } from './spots'

export type GalleryItem = {
  id: string
  src: string
  mediaType: 'image' | 'video' | 'youtube-short'
  caption: string
  youtubeId?: string
}

export type YoutubeShort = {
  youtubeId: string
  title: string
  publishedAt: string
}

export type GearItem = {
  id: string
  category: string
  brand: string
  model: string
  specs: string
}

export type ContactConfig = {
  headline: string
  text: string
  email: string
}

export type RiderProfile = {
  fullName: string
  avatarUrl: string
  country: string
  crestUrl: string
  /** ISO-Geburtsdatum YYYY-MM-DD für automatische Altersberechnung */
  birthDate: string
  /** Jahr oder Text, z. B. "2018" */
  ridingSince: string
}

export type InquiryMessage = {
  id: string
  createdAt: string
  name: string
  email: string
  topic: string
  message: string
}

export type SiteData = {
  heroSnow: boolean
  youtubeShortsEnabled: boolean
  hiddenShortIds: string[]
  riderProfile: RiderProfile
  about: string[]
  spots: Spot[]
  gallery: GalleryItem[]
  stance: string
  setup: GearItem[]
  contact: ContactConfig
}

export const DEFAULT_RIDER_PROFILE: RiderProfile = {
  fullName: 'Andrin Affolter',
  avatarUrl: '',
  country: 'Switzerland',
  crestUrl: '',
  birthDate: '2008-06-01',
  ridingSince: '2018',
}

export const DEFAULT_SETUP: GearItem[] = [
  {
    id: 'gear-board',
    category: 'Board',
    brand: 'Your Brand',
    model: 'Snowboard Model',
    specs: 'All-Mountain / Park',
  },
  {
    id: 'gear-bindings',
    category: 'Bindings',
    brand: 'Your Brand',
    model: 'Binding Model',
    specs: 'Medium-Stiff Flex',
  },
  {
    id: 'gear-boots',
    category: 'Boots',
    brand: 'Your Brand',
    model: 'Boot Model',
    specs: 'All-Day Support',
  },
  {
    id: 'gear-goggles',
    category: 'Goggles',
    brand: 'Oakley',
    model: 'Snow Goggles',
    specs: 'High-Contrast Lens',
  },
]

export const DEFAULT_CONTACT: ContactConfig = {
  headline: 'Ride With Me & Inquiries',
  text: 'Open for sponsorships, photo & video shoots, or laps on the mountain. Drop a message right here or reach out on Instagram.',
  email: '',
}

const DEFAULT_SITE_DATA: SiteData = {
  heroSnow: true,
  youtubeShortsEnabled: true,
  hiddenShortIds: [],
  riderProfile: DEFAULT_RIDER_PROFILE,
  about: defaultAbout,
  spots: initialSpots,
  gallery: [],
  stance: 'Goofy · +15° / -12°',
  setup: DEFAULT_SETUP,
  contact: DEFAULT_CONTACT,
}

const TODAY = (() => {
  const now = new Date()
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() }
})()

export function calculateAge(birthDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate.trim())
  if (!match) return null
  const y = Number(match[1])
  const m = Number(match[2])
  const d = Number(match[3])
  let age = TODAY.y - y
  if (TODAY.m < m || (TODAY.m === m && TODAY.d < d)) {
    age -= 1
  }
  return age >= 0 && age < 130 ? age : null
}

const ADMIN_TOKEN_KEY = 'andrin_admin_token'

let cachedSiteData: SiteData | null = null
let inflightFetch: Promise<SiteData> | null = null
const listeners = new Set<(data: SiteData) => void>()

function notify(data: SiteData) {
  cachedSiteData = data
  listeners.forEach((fn) => fn(data))
}

function normalizeSiteData(json: Partial<SiteData>): SiteData {
  const rawContact = (json.contact ?? {}) as Partial<ContactConfig>
  const rawProfile = (json.riderProfile ?? {}) as Partial<RiderProfile>
  return {
    heroSnow: typeof json.heroSnow === 'boolean' ? json.heroSnow : true,
    youtubeShortsEnabled: typeof json.youtubeShortsEnabled === 'boolean' ? json.youtubeShortsEnabled : true,
    hiddenShortIds: Array.isArray(json.hiddenShortIds) ? json.hiddenShortIds : [],
    riderProfile: {
      fullName:
        typeof rawProfile.fullName === 'string' && rawProfile.fullName.trim()
          ? rawProfile.fullName
          : DEFAULT_RIDER_PROFILE.fullName,
      avatarUrl: typeof rawProfile.avatarUrl === 'string' ? rawProfile.avatarUrl : DEFAULT_RIDER_PROFILE.avatarUrl,
      country:
        typeof rawProfile.country === 'string' && rawProfile.country.trim()
          ? rawProfile.country
          : DEFAULT_RIDER_PROFILE.country,
      crestUrl: typeof rawProfile.crestUrl === 'string' ? rawProfile.crestUrl : DEFAULT_RIDER_PROFILE.crestUrl,
      birthDate:
        typeof rawProfile.birthDate === 'string' && rawProfile.birthDate.trim()
          ? rawProfile.birthDate
          : DEFAULT_RIDER_PROFILE.birthDate,
      ridingSince:
        typeof rawProfile.ridingSince === 'string' ? rawProfile.ridingSince : DEFAULT_RIDER_PROFILE.ridingSince,
    },
    about: Array.isArray(json.about) ? json.about : DEFAULT_SITE_DATA.about,
    spots: Array.isArray(json.spots) ? json.spots : DEFAULT_SITE_DATA.spots,
    gallery: Array.isArray(json.gallery) ? json.gallery : DEFAULT_SITE_DATA.gallery,
    stance: typeof json.stance === 'string' ? json.stance : DEFAULT_SITE_DATA.stance,
    setup: Array.isArray(json.setup) ? json.setup : DEFAULT_SITE_DATA.setup,
    contact: {
      headline:
        typeof rawContact.headline === 'string' && rawContact.headline.trim()
          ? rawContact.headline
          : DEFAULT_CONTACT.headline,
      text:
        typeof rawContact.text === 'string' && rawContact.text.trim()
          ? rawContact.text
          : DEFAULT_CONTACT.text,
      email: typeof rawContact.email === 'string' ? rawContact.email : DEFAULT_CONTACT.email,
    },
  }
}

export function assetUrl(path: string): string {
  if (!path) return ''
  if (/^(https?:|data:|blob:)/i.test(path)) return path
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}

export function fetchSiteData(): Promise<SiteData> {
  if (inflightFetch) return inflightFetch
  inflightFetch = (async () => {
    try {
      const res = await fetch(assetUrl('/api/site'), { cache: 'no-store' })
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const json = (await res.json()) as Partial<SiteData>
        const normalized = normalizeSiteData(json)
        cachedSiteData = normalized
        return normalized
      }
    } catch {
      // Fallback auf statische Datei
    }

    try {
      const res = await fetch(assetUrl('/data/site.json'), { cache: 'no-store' })
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const json = (await res.json()) as Partial<SiteData>
        const normalized = normalizeSiteData(json)
        cachedSiteData = normalized
        return normalized
      }
    } catch {
      // Fallback auf Default-Werte
    }

    return cachedSiteData ?? DEFAULT_SITE_DATA
  })().finally(() => {
    inflightFetch = null
  })
  return inflightFetch
}

export function useSiteData(): { data: SiteData; refresh: () => Promise<void> } {
  const [rawState, setData] = useState<SiteData>(() =>
    normalizeSiteData(cachedSiteData ?? DEFAULT_SITE_DATA),
  )
  const data = normalizeSiteData(rawState)

  useEffect(() => {
    const onUpdate = (next: SiteData) => setData(next)
    listeners.add(onUpdate)
    void fetchSiteData().then((loaded) => setData(loaded))
    return () => {
      listeners.delete(onUpdate)
    }
  }, [])

  const refresh = async () => {
    const loaded = await fetchSiteData()
    notify(loaded)
  }

  return { data, refresh }
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY)
}

export function clearAdminToken(): void {
  sessionStorage.removeItem(ADMIN_TOKEN_KEY)
}

export async function loginAdmin(password: string): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  const json = (await res.json()) as { ok?: boolean; token?: string; error?: string }
  if (!res.ok || !json.ok || !json.token) {
    return { ok: false, error: json.error ?? 'Sign in failed.' }
  }
  sessionStorage.setItem(ADMIN_TOKEN_KEY, json.token)
  return { ok: true }
}

export async function verifyAdminSession(): Promise<boolean> {
  const token = getAdminToken()
  if (!token) return false
  try {
    const res = await fetch('/api/auth/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return false
    const json = (await res.json()) as { ok?: boolean }
    return Boolean(json.ok)
  } catch {
    return false
  }
}

export async function saveSiteData(next: SiteData): Promise<void> {
  const token = getAdminToken()
  if (!token) throw new Error('Not signed in.')
  const res = await fetch('/api/site', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(next),
  })
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(err.error ?? 'Failed to save changes.')
  }
  notify(next)
}

export async function uploadMediaFile(file: File): Promise<{ url: string; mediaType: 'image' | 'video' }> {
  const token = getAdminToken()
  if (!token) throw new Error('Not signed in.')
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-File-Name': encodeURIComponent(file.name),
      Authorization: `Bearer ${token}`,
    },
    body: file,
  })
  const json = (await res.json().catch(() => ({}))) as {
    ok?: boolean
    url?: string
    mediaType?: 'image' | 'video'
    error?: string
  }
  if (!res.ok || !json.ok || !json.url || !json.mediaType) {
    throw new Error(json.error ?? 'Upload failed.')
  }
  return { url: json.url, mediaType: json.mediaType }
}

export async function deleteUploadedFile(url: string): Promise<void> {
  const token = getAdminToken()
  if (!token || !url.startsWith('/uploads/')) return
  await fetch('/api/upload', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ url }),
  }).catch(() => undefined)
}

export async function submitInquiry(payload: {
  name: string
  email: string
  topic: string
  message: string
}): Promise<void> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(err.error ?? 'Could not send message.')
  }
}

export async function fetchInquiries(): Promise<InquiryMessage[]> {
  const token = getAdminToken()
  if (!token) return []
  try {
    const res = await fetch('/api/inquiries', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    if (!res.ok) return []
    const json = (await res.json()) as { inquiries?: InquiryMessage[] }
    return Array.isArray(json.inquiries) ? json.inquiries : []
  } catch {
    return []
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  const token = getAdminToken()
  if (!token) return
  await fetch('/api/inquiries', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ id }),
  })
}

let cachedShorts: YoutubeShort[] | null = null
let inflightShorts: Promise<YoutubeShort[]> | null = null

export function fetchYoutubeShorts(forceRefresh = false): Promise<YoutubeShort[]> {
  if (!forceRefresh && cachedShorts) return Promise.resolve(cachedShorts)
  if (!forceRefresh && inflightShorts) return inflightShorts

  const req = (async () => {
    try {
      const res = await fetch(
        assetUrl(forceRefresh ? '/api/youtube-shorts?refresh=1' : '/api/youtube-shorts'),
        { cache: 'no-store' },
      )
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const json = (await res.json()) as { shorts?: YoutubeShort[] }
        const list = Array.isArray(json.shorts) ? json.shorts : []
        cachedShorts = list
        return list
      }
    } catch {
      // Static hosting fallback below
    }

    try {
      const res = await fetch(assetUrl('/data/shorts.json'), { cache: 'no-store' })
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const json = (await res.json()) as { shorts?: YoutubeShort[] }
        const list = Array.isArray(json.shorts) ? json.shorts : []
        cachedShorts = list
        return list
      }
    } catch {
      // Ignore
    }

    return cachedShorts ?? []
  })().finally(() => {
    inflightShorts = null
  })

  if (!forceRefresh) inflightShorts = req
  return req
}
