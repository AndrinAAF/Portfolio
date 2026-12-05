import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Section from '../components/Section'
import { useSiteData } from '../data/siteStore'
import type { Spot } from '../data/spots'

function createSpotPinIcon(active: boolean) {
  const glow = active
    ? 'drop-shadow(0 0 10px rgba(149,214,0,0.95)) drop-shadow(0 3px 6px rgba(0,0,0,0.8))'
    : 'drop-shadow(0 0 5px rgba(149,214,0,0.5)) drop-shadow(0 3px 6px rgba(0,0,0,0.85))'
  const scale = active ? 'scale(1.15)' : 'scale(1)'
  const activeClass = active ? ' spot-pulse-ring--active' : ''

  return L.divIcon({
    className: '',
    iconSize: [44, 56],
    iconAnchor: [22, 43],
    popupAnchor: [0, -40],
    html: `<div style="position:relative;width:44px;height:56px;overflow:visible">
      <span class="spot-pulse-ring${activeClass}"></span>
      <span class="spot-pulse-ring spot-pulse-ring--delay${activeClass}"></span>
      <span class="spot-tip-dot"></span>
      <svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:7px;top:2px;filter:${glow};transform:${scale};transform-origin:15px 41px;transition:transform 0.2s ease">
        <path d="M15 1C7.27 1 1 7.27 1 15c0 10.5 14 25.5 14 25.5S29 25.5 29 15C29 7.27 22.73 1 15 1Z" fill="#95d600" stroke="#09090b" stroke-width="2"/>
        <circle cx="15" cy="15" r="5" fill="#09090b"/>
      </svg>
    </div>`,
  })
}

export default function Spots() {
  const { data } = useSiteData()
  const spots = data.spots
  const [activeId, setActiveId] = useState<string | null>(null)

  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<Map<string, L.Marker>>(new Map())

  // Karte initialisieren
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: [46.52, 7.64],
      zoom: 10,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; swisstopo, OpenStreetMap',
      maxZoom: 17,
    }).addTo(map)

    map.on('click', () => {
      map.scrollWheelZoom.enable()
    })
    map.on('mouseout', () => {
      map.scrollWheelZoom.disable()
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Marker setzen
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current.clear()

    if (spots.length === 0) return

    const bounds = L.latLngBounds([])

    spots.forEach((spot) => {
      const marker = L.marker([spot.lat, spot.lng], {
        icon: createSpotPinIcon(spot.id === activeId),
      })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:Inter,sans-serif;line-height:1.35;padding:2px 0">
            <strong style="font-size:14px;font-style:italic;text-transform:uppercase;color:#95d600">${spot.name}</strong><br/>
            <span style="color:#a1a1aa;font-size:12px">${spot.region}</span>
          </div>`,
        )

      marker.on('click', () => setActiveId(spot.id))
      markersRef.current.set(spot.id, marker)
      bounds.extend([spot.lat, spot.lng])
    })

    if (!activeId) {
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 11 })
    }
  }, [spots, activeId])

  const focusSpot = (spot: Spot) => {
    setActiveId(spot.id)
    const map = mapRef.current
    const marker = markersRef.current.get(spot.id)
    if (map) {
      map.flyTo([spot.lat, spot.lng], 12, { duration: 0.7 })
    }
    if (marker) {
      marker.openPopup()
    }
  }

  const resetView = () => {
    setActiveId(null)
    const map = mapRef.current
    if (!map || spots.length === 0) return
    map.closePopup()
    const bounds = L.latLngBounds(spots.map((s) => [s.lat, s.lng] as [number, number]))
    map.fitBounds(bounds, { padding: [55, 55], maxZoom: 11 })
  }

  return (
    <Section id="spots" title="Spots">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.7fr_1fr]">
        {/* Schwarz-Weiss-Bergkarte mit Monster-Grün-Pins */}
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
          <div ref={mapContainerRef} className="spots-map relative z-0 h-[380px] w-full sm:h-[440px]" />
          {/* Dezente dunkle Vignette an den Kartenrändern */}
          <div className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_36px_rgba(0,0,0,0.75)]" />
        </div>

        {/* Spot list on the right (uses the full box height before scrolling) */}
        <div className="flex max-h-[382px] flex-col rounded-xl border border-white/10 bg-zinc-950 p-5 sm:max-h-[442px]">
          {spots.length === 0 ? (
            <p className="py-6 text-sm text-zinc-500">No spots added yet.</p>
          ) : (
            <ul className="min-h-0 flex-1 divide-y divide-white/10 overflow-y-auto pr-2">
              {spots.map((spot) => {
                const isSelected = spot.id === activeId
                return (
                  <li key={spot.id}>
                    <button
                      type="button"
                      onClick={() => focusSpot(spot)}
                      className="group flex w-full cursor-pointer items-center gap-3.5 py-3.5 text-left"
                    >
                      <MapPin
                        size={20}
                        className={`shrink-0 transition-colors duration-200 ${
                          isSelected ? 'text-monster' : 'text-white group-hover:text-monster'
                        }`}
                      />
                      <span>
                        <span
                          className={`block text-lg font-extrabold uppercase italic tracking-wide transition-colors duration-200 ${
                            isSelected ? 'text-monster' : 'text-white group-hover:text-monster'
                          }`}
                        >
                          {spot.name}
                        </span>
                        <span className="block text-sm text-zinc-500">{spot.region}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          {activeId && (
            <button
              type="button"
              onClick={resetView}
              className="mt-3 inline-flex shrink-0 cursor-pointer items-center gap-2 self-start border-t border-white/10 pt-3 text-xs font-extrabold uppercase italic tracking-wider text-zinc-400 transition-colors hover:text-monster"
            >
              <RotateCcw size={14} /> Show all spots
            </button>
          )}
        </div>
      </div>
    </Section>
  )
}
