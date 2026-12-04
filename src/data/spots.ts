export type Spot = {
  id: string
  /** Name des Gebiets / Spots (z. B. "Lenk", "Schilthorn") */
  name: string
  /** Ort / Region (z. B. "Simmental, BE", "Lauterbrunnen, BE") */
  region: string
  /** Breitengrad (WGS84) */
  lat: number
  /** Längengrad (WGS84) */
  lng: number
}

export const SPOTS_STORAGE_KEY = 'andrin_portfolio_spots'

/** Start-Standorte (später über dein Admin-Panel verwaltbar) */
export const initialSpots: Spot[] = [
  {
    id: 'spot-lenk',
    name: 'Lenk',
    region: 'Simmental, BE',
    lat: 46.4567,
    lng: 7.4419,
  },
  {
    id: 'spot-schilthorn',
    name: 'Schilthorn',
    region: 'Lauterbrunnen, BE',
    lat: 46.5573,
    lng: 7.8352,
  },
]

/**
 * Lädt die gespeicherten Standorte (bereit für dein späteres Admin-Panel).
 */
export function loadSpots(): Spot[] {
  try {
    const raw = localStorage.getItem(SPOTS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Spot[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {
    // Fallback auf initialSpots
  }
  return initialSpots
}
