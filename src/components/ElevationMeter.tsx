import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { Mountain } from 'lucide-react'
import { useState } from 'react'

const SUMMIT_ALTITUDE = 3883 // Zermatt – Matterhorn Glacier Paradise
const BASE_ALTITUDE = 1050

const STATIONS = [
  { href: '#top', label: 'Summit', pos: 0 },
  { href: '#me', label: 'Me', pos: 0.2 },
  { href: '#setup', label: 'Setup', pos: 0.4 },
  { href: '#gallery', label: 'Gallery', pos: 0.6 },
  { href: '#spots', label: 'Spots', pos: 0.8 },
  { href: '#inquiries', label: 'Base', pos: 1 },
]

function formatAltitude(meters: number): string {
  const rounded = Math.round(meters)
  if (rounded >= 1000) {
    const thousands = Math.floor(rounded / 1000)
    const rest = String(rounded % 1000).padStart(3, '0')
    return `${thousands}'${rest}`
  }
  return String(rounded)
}

export default function ElevationMeter() {
  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.25,
  })

  const [altitude, setAltitude] = useState<number>(SUMMIT_ALTITUDE)
  const [activeStation, setActiveStation] = useState<string>('Summit')

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const clamped = Math.max(0, Math.min(1, v))
    const currentMeters = SUMMIT_ALTITUDE - clamped * (SUMMIT_ALTITUDE - BASE_ALTITUDE)
    setAltitude(currentMeters)

    let closest = STATIONS[0]
    let minDiff = Infinity
    for (const s of STATIONS) {
      const diff = Math.abs(s.pos - clamped)
      if (diff < minDiff) {
        minDiff = diff
        closest = s
      }
    }
    setActiveStation(closest.label)
  })

  const markerTop = useTransform(smoothProgress, [0, 1], ['0%', '100%'])
  const fillHeight = useTransform(smoothProgress, [0, 1], ['0%', '100%'])
  // S-Turns Carving-Bewegung beim Runterscrollen
  const boardCarveX = useTransform(smoothProgress, (v) => Math.sin(v * Math.PI * 10) * 4.5)
  const boardCarveRotate = useTransform(smoothProgress, (v) => Math.cos(v * Math.PI * 10) * -26)

  return (
    <aside
      aria-label="Mountain elevation indicator"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 select-none xl:right-7 lg:flex"
    >
      {/* Live-Höhenmeter-Anzeige */}
      <div className="rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-right shadow-lg">
        <div className="flex items-center justify-end gap-1.5 text-sm font-extrabold italic tracking-tight text-white tabular-nums">
          <Mountain size={13} className="text-monster" />
          <span>{formatAltitude(altitude)}</span>
          <span className="text-xs text-monster">m</span>
        </div>
        <p className="text-[10px] font-extrabold uppercase italic tracking-widest text-zinc-500">
          {activeStation}
        </p>
      </div>

      {/* Vertikale Altimeter-Skala mit carvendem Mini-Snowboard */}
      <div className="relative mr-3 flex h-48 items-center">
        {/* feine Zwischen-Teilstriche */}
        <div className="pointer-events-none flex h-full flex-col justify-between pr-3">
          {Array.from({ length: 21 }).map((_, i) => {
            const isMajor = i % 4 === 0
            return (
              <span
                key={i}
                className={`block h-[1px] self-end transition-colors ${
                  isMajor ? 'w-3 bg-zinc-500' : 'w-1.5 bg-zinc-800'
                }`}
              />
            )
          })}
        </div>

        {/* Hauptspur + grüner Fortschritt + carvendes Mini-Snowboard */}
        <div className="relative h-full w-[2px] rounded-full bg-white/15">
          <motion.div
            style={{ height: fillHeight }}
            className="w-full rounded-full bg-monster shadow-[0_0_8px_rgba(149,214,0,0.8)]"
          />

          {/* Carvendes Mini-Snowboard */}
          <motion.div
            style={{
              top: markerTop,
              x: boardCarveX,
              rotate: boardCarveRotate,
            }}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <svg
              width="12"
              height="26"
              viewBox="0 0 12 26"
              style={{ filter: 'drop-shadow(0 0 6px rgba(149,214,0,0.95))' }}
            >
              <rect
                x="2"
                y="1"
                width="8"
                height="24"
                rx="4"
                fill="#09090b"
                stroke="#95d600"
                strokeWidth="1.6"
              />
              {/* Bindings auf dem Mini-Board */}
              <rect x="3.2" y="6.5" width="5.6" height="3" rx="1" fill="#95d600" transform="rotate(-14 6 8)" />
              <rect x="3.2" y="16.5" width="5.6" height="3" rx="1" fill="#95d600" transform="rotate(15 6 18)" />
            </svg>
          </motion.div>

          {/* Klickbare Sektions-Stationen entlang der Linie */}
          {STATIONS.map((station) => (
            <a
              key={station.href}
              href={station.href}
              title={station.label}
              aria-label={`Jump to ${station.label}`}
              style={{ top: `${station.pos * 100}%` }}
              className="group absolute left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center"
            >
              <span className="pointer-events-none absolute right-5 rounded bg-zinc-950 px-1.5 py-0.5 text-[10px] font-extrabold uppercase italic tracking-wider whitespace-nowrap text-zinc-300 opacity-0 transition-opacity group-hover:text-monster group-hover:opacity-100">
                {station.label}
              </span>
              <span className="block h-3 w-3 rounded-full" />
            </a>
          ))}
        </div>
      </div>
    </aside>
  )
}
