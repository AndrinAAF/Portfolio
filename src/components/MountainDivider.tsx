import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { assetUrl } from '../data/siteStore'

function GondolaCabin({ scale = 1 }: { scale?: number }) {
  return (
    <g transform={`scale(${scale})`}>
      {/* Laufwerk / Rolle am Tragseil */}
      <rect x="-4.5" y="-1.8" width="9" height="3" rx="1" fill="#a1a1aa" />
      {/* Gehängearm (senkrecht nach unten durch Schwerkraft) */}
      <path d="M 0 1 L 0 8.5 M -2.5 8.5 L 2.5 8.5" stroke="#a1a1aa" strokeWidth="1.2" strokeLinecap="round" />
      {/* Gondel-Kabine */}
      <rect
        x="-7.5"
        y="8.5"
        width="15"
        height="12"
        rx="2.8"
        fill="#0c0c0e"
        stroke="rgba(255,255,255,0.42)"
        strokeWidth="1.1"
      />
      {/* Dezentes grünes Kabinenfenster-Schimmern */}
      <rect x="-5" y="10.8" width="4.2" height="5" rx="0.9" fill="rgba(149,214,0,0.65)" />
      <rect x="0.8" y="10.8" width="4.2" height="5" rx="0.9" fill="rgba(149,214,0,0.45)" />
    </g>
  )
}

export default function MountainDivider() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })

  const mountainY = useTransform(scrollYProgress, [0, 1], ['-4%', '3%'])

  return (
    <div ref={containerRef} className="pointer-events-none relative w-full overflow-hidden select-none">
      <motion.div style={{ y: mountainY, scale: 1.06 }} className="relative w-full origin-top">
        <img
          src={assetUrl('/mountains.jpg')}
          alt=""
          aria-hidden="true"
          className="block h-auto min-h-40 w-full object-cover object-bottom"
        />

        {/* Dezente Bergbahn-Silhouette über dem Bergkamm */}
        <svg
          viewBox="0 0 1024 381"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <path id="alpine-cable-up" d="M -60 192 Q 480 116 1084 36" />
            <path id="alpine-cable-down" d="M 1084 24 Q 480 104 -60 180" />
          </defs>

          {/* Trag- & Zugseile */}
          <use href="#alpine-cable-down" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.9" />
          <use href="#alpine-cable-up" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />

          {/* Bergwärts fahrende Gondel 1 */}
          <g opacity="0.88">
            <animateMotion dur="34s" repeatCount="indefinite" rotate="0">
              <mpath href="#alpine-cable-up" />
            </animateMotion>
            <GondolaCabin scale={1} />
          </g>

          {/* Bergwärts fahrende Gondel 2 (zeitversetzt) */}
          <g opacity="0.88">
            <animateMotion dur="34s" begin="-17s" repeatCount="indefinite" rotate="0">
              <mpath href="#alpine-cable-up" />
            </animateMotion>
            <GondolaCabin scale={1} />
          </g>

          {/* Talwärts fahrende Gondel auf dem Rückseil (etwas kleiner in der Tiefe) */}
          <g opacity="0.52">
            <animateMotion dur="38s" begin="-9s" repeatCount="indefinite" rotate="0">
              <mpath href="#alpine-cable-down" />
            </animateMotion>
            <GondolaCabin scale={0.78} />
          </g>
        </svg>
      </motion.div>

      {/* Top & bottom fade into black (shorter bottom shadow so more of the lower mountain stays visible) */}
      <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black to-transparent" />
      <div className="absolute inset-x-0 bottom-0 z-[2] h-20 bg-gradient-to-b from-transparent via-black/55 to-black sm:h-28" />
    </div>
  )
}
