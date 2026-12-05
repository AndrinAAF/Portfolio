import { Eye, EyeOff, RefreshCw } from 'lucide-react'
import { useMemo, useState, type MouseEvent } from 'react'
import { assetUrl, type GearItem } from '../data/siteStore'

type Props = {
  stance: string
  setup: GearItem[]
}

function parseStance(raw: string): { isGoofy: boolean; frontAngle: number; backAngle: number } {
  const isGoofy = /\bgoofy\b/i.test(raw)
  const matches = [...raw.matchAll(/([+-]?\d+)\s*°?/g)].map((m) => Number.parseInt(m[1], 10))
  const frontAngle = Number.isFinite(matches[0]) ? matches[0] : 15
  const backAngle = Number.isFinite(matches[1]) ? matches[1] : -12
  return { isGoofy, frontAngle, backAngle }
}

function BindingUnit({
  x,
  y,
  svgAngle,
  foot,
}: {
  x: number
  y: number
  svgAngle: number
  foot: 'left' | 'right'
}) {
  // Ratchets sit on the outer side of each foot (+x for right foot, mirrored -x for left foot)
  const mirror = foot === 'left' ? -1 : 1

  return (
    <g transform={`translate(${x}, ${y}) rotate(${svgAngle}) scale(${1.38 * mirror}, 1.38)`}>
      {/* Drop shadow on the topsheet */}
      <ellipse cx="1" cy="4" rx="34" ry="56" fill="rgba(0,0,0,0.55)" />

      {/* Black Molecular Bushing outsole peeking out along outer edges */}
      <path
        d="M -31 -34 C -35 -14, -35 16, -31 36 L 31 36 C 35 16, 35 -14, 31 -34 Z"
        fill="#141417"
      />

      {/* White Stage 11 Asym Baseplate Frame */}
      <path
        d="M -28 -48 C -18 -55, 18 -55, 28 -48 C 32 -28, 30 -8, 29 12 C 30 28, 30 40, 26 47 C 16 56, -16 56, -26 47 C -30 40, -30 28, -29 12 C -30 -8, -32 -28, -28 -48 Z"
        fill="#f4f4f6"
        stroke="#d4d4d8"
        strokeWidth="1.2"
      />

      {/* Segmented Matte-Black Non-Stick EVA Footbed Pads (3 zones with white channels like Union Ultra) */}
      {/* Upper-left EVA pad */}
      <path
        d="M -23 -43 L -2 -44 L -2 -8 L -23 -2 C -24 -18, -24 -32, -23 -43 Z"
        fill="#1c1c1f"
      />
      {/* Upper-right angled EVA pad */}
      <path
        d="M 3 -44 L 22 -42 C 24 -32, 24 -22, 22 -14 L 10 -8 L 3 -14 Z"
        fill="#18181b"
      />
      {/* Center/Heel angled EVA pad + diagonal ribs */}
      <path
        d="M -22 3 L 18 -9 C 22 2, 23 22, 21 37 L -21 37 C -23 24, -23 12, -22 3 Z"
        fill="#1c1c1f"
      />
      {/* Subtle grip ribs on EVA heel pad */}
      <path
        d="M -18 18 L 16 6 M -19 23 L 18 11 M -19 28 L 19 17 M -18 33 L 18 23"
        stroke="#2a2a2e"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* Sidewall posts */}
      <rect x="-30" y="-12" width="4.5" height="46" rx="2" fill="#fafafa" stroke="#d4d4d8" strokeWidth="0.8" />
      <rect x="25.5" y="-12" width="4.5" height="46" rx="2" fill="#fafafa" stroke="#d4d4d8" strokeWidth="0.8" />

      {/* WHITE TS 4.0+ ULTRAGRIP TOE STRAP (top, with 3 rows of slotted cutouts) */}
      <g>
        <path
          d="M -30 -31 C -18 -49, 18 -49, 30 -31 L 26 -20 C 14 -35, -14 -35, -26 -20 Z"
          fill="#ffffff"
          stroke="#d4d4d8"
          strokeWidth="1"
        />
        {/* Slotted oval cutouts across the white toe strap */}
        <path
          d="M -17 -33 Q -11 -37 -5 -38 M -2 -38.5 Q 4 -38.5 9 -37.5 M 12 -36.5 Q 17 -34.5 21 -31"
          fill="none"
          stroke="#27272a"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M -15 -29 Q -9 -33 -3 -34 M 1 -34.5 Q 7 -34.5 12 -33 M 15 -31.5 Q 19 -29.5 22 -27"
          fill="none"
          stroke="#27272a"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Outer Black Magnesium Toe Ratchet */}
        <path d="M 23 -35 L 30 -33 L 29 -23 L 23 -25 Z" fill="#18181b" />
        <circle cx="27" cy="-27" r="1.1" fill="#e4e4e7" />
      </g>

      {/* WHITE FORMA X ANKLE STRAP (wide sculpted white exo-frame + adjustment holes + black magnesium ratchet) */}
      <g>
        {/* Inner Cushion Layer */}
        <path
          d="M -32 4 C -16 -16, 16 -16, 32 4 L 30 20 C 14 2, -14 2, -30 20 Z"
          fill="#e4e4e7"
          stroke="#d4d4d8"
          strokeWidth="0.9"
        />
        {/* Sculpted White Exo-Frame Spine */}
        <path
          d="M -33 6 C -16 -14, 16 -14, 33 6 L 31 16 C 15 -2, -15 -2, -31 16 Z"
          fill="#ffffff"
          stroke="#d4d4d8"
          strokeWidth="1"
        />
        {/* Inner adjustment pin holes (like in the Union Ultra photo) */}
        <circle cx="-20" cy="0" r="1.4" fill="#a1a1aa" />
        <circle cx="-15.5" cy="-2.2" r="1.4" fill="#a1a1aa" />
        <circle cx="-11" cy="-3.8" r="1.4" fill="#a1a1aa" />
        <circle cx="-6.5" cy="-4.8" r="1.4" fill="#a1a1aa" />

        {/* Serrated white ladder tab curving up on outer side */}
        <path
          d="M 16 -12 L 26 2 L 22 5 L 12 -9 Z"
          fill="#f4f4f5"
          stroke="#d4d4d8"
          strokeWidth="0.8"
        />

        {/* Outer Black Magnesium S1 Ankle Ratchet + Silver Pins + White Lever */}
        <path d="M 26 4 L 34 6 L 33 21 L 26 19 Z" fill="#18181b" />
        <circle cx="30.5" cy="10" r="1.2" fill="#e4e4e7" />
        <circle cx="30.5" cy="14" r="1.2" fill="#e4e4e7" />
        <rect x="29" y="17" width="6" height="5" rx="2" fill="#ffffff" stroke="#d4d4d8" strokeWidth="0.7" />
      </g>

      {/* WHITE S15 ULTRA HIGHBACK & HEELCUP (bottom) */}
      <g>
        {/* Outer curved white heelcup hoop */}
        <path
          d="M -27 36 C -21 58, 21 58, 27 36"
          fill="none"
          stroke="#ffffff"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Black graphic accent cutout on back of highback */}
        <path
          d="M -18 45 C -10 53, 10 53, 18 45"
          fill="none"
          stroke="#27272a"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Top rim of Highback with black inner EVA foam pad (curved rim across the heel) */}
        <path
          d="M -25 36 C -12 43, 12 43, 25 36"
          fill="none"
          stroke="#18181b"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M -26 37.8 C -12 45, 12 45, 26 37.8"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Silver heelcup hardware screws */}
        <circle cx="-30.5" cy="33" r="1.5" fill="#52525b" />
        <circle cx="30.5" cy="33" r="1.5" fill="#52525b" />
      </g>
    </g>
  )
}

export default function SnowboardShowcase({ stance, setup }: Props) {
  const [flipped, setFlipped] = useState(false)
  const [showBindings, setShowBindings] = useState(true)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hovering: false })

  const { isGoofy, frontAngle, backAngle } = useMemo(() => parseStance(stance), [stance])

  const boardModelLabel = useMemo(() => {
    const found = setup.find((item) => /board/i.test(item.category))
    if (!found) return ''
    return [found.brand, found.model, found.specs].filter(Boolean).join(' · ')
  }, [setup])

  // Goofy: rechter Fuss vorne (Nose rechts -> +frontAngle, linker Fuss hinten -> backAngle)
  // Regular: linker Fuss vorne (Nose links -> -frontAngle, rechter Fuss hinten -> -backAngle)
  const leftSvgAngle = isGoofy ? backAngle : -frontAngle
  const rightSvgAngle = isGoofy ? frontAngle : -backAngle
  const leftDegreeLabel = isGoofy ? `${backAngle > 0 ? `+${backAngle}` : backAngle}°` : `+${Math.abs(frontAngle)}°`
  const rightDegreeLabel = isGoofy ? `+${Math.abs(frontAngle)}°` : `${backAngle > 0 ? `+${backAngle}` : backAngle}°`

  // board-top.png hat die Nose oben (y = -512): +90° legt die Nose nach rechts (Goofy), -90° nach links (Regular)
  const topsheetRotation = isGoofy ? 90 : -90

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({
      rx: -ny * 16,
      ry: nx * 12,
      hovering: true,
    })
  }

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, hovering: false })
  }

  return (
    <div className="mb-8 rounded-2xl border border-white/10 bg-zinc-950 p-5 sm:p-7">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-white/10 bg-black px-4 py-1.5 text-xs font-extrabold uppercase italic tracking-wider text-monster">
            {isGoofy ? 'Goofy Stance' : 'Regular Stance'}
          </span>
          {stance && <span className="text-sm font-bold italic text-zinc-300">{stance}</span>}
          {boardModelLabel && (
            <span className="hidden text-xs font-bold uppercase italic tracking-wider text-zinc-500 sm:inline">
              · {boardModelLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {!flipped && (
            <button
              type="button"
              onClick={() => setShowBindings((s) => !s)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-black px-3.5 py-1.5 text-xs font-extrabold uppercase italic tracking-wider text-zinc-300 transition hover:border-monster hover:text-monster"
            >
              {showBindings ? <EyeOff size={13} /> : <Eye size={13} />}
              {showBindings ? 'Hide Bindings' : 'Show Bindings'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-monster px-3.5 py-1.5 text-xs font-extrabold uppercase italic tracking-wider text-black transition hover:brightness-110"
          >
            <RefreshCw size={13} className={`transition-transform duration-500 ${flipped ? 'rotate-180' : ''}`} />
            {flipped ? 'Show Topsheet' : 'Flip to Base'}
          </button>
        </div>
      </div>

      {/* 3D Interactive Snowboard (Real Nitro Topsheet & Base + Stance Bindings) */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => setFlipped((f) => !f)}
        style={{ perspective: '1200px' }}
        className="mt-5 cursor-pointer py-2 select-none"
        title="Click to flip between Topsheet and Base"
      >
        <div
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${(flipped ? 180 : 0) + tilt.ry}deg)`,
            transformStyle: 'preserve-3d',
            transition: tilt.hovering
              ? 'transform 0.14s ease-out'
              : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative mx-auto w-full max-w-4xl"
        >
          {/* FRONT FACE: REAL BOARD TOPSHEET + BINDINGS */}
          <div style={{ backfaceVisibility: 'hidden' }} className="w-full">
            <svg viewBox="0 0 1024 256" className="block h-auto w-full drop-shadow-[0_18px_30px_rgba(0,0,0,0.9)]">
              <g transform={`translate(512, 122) rotate(${topsheetRotation})`}>
                <image href={assetUrl('/board-top.png')} x="-101.5" y="-512" width="203" height="1024" />
              </g>

              {showBindings && (
                <>
                  <BindingUnit x={310} y={122} svgAngle={leftSvgAngle} foot="left" />
                  <BindingUnit x={714} y={122} svgAngle={rightSvgAngle} foot="right" />
                </>
              )}

              {/* Angle & Nose/Tail Labels */}
              <text
                x="42"
                y="246"
                fill="rgba(255,255,255,0.4)"
                fontSize="12"
                fontWeight="800"
                fontStyle="italic"
              >
                {isGoofy ? 'TAIL' : 'NOSE'}
              </text>
              <text
                x="982"
                y="246"
                fill="#95d600"
                fontSize="12"
                fontWeight="800"
                fontStyle="italic"
                textAnchor="end"
              >
                {isGoofy ? 'NOSE' : 'TAIL'}
              </text>

              {showBindings && (
                <>
                  <text
                    x={310}
                    y="246"
                    fill="#a1a1aa"
                    fontSize="12"
                    fontWeight="800"
                    fontStyle="italic"
                    textAnchor="middle"
                  >
                    {isGoofy ? `BACK ${leftDegreeLabel}` : `FRONT ${leftDegreeLabel}`}
                  </text>
                  <text
                    x={714}
                    y="246"
                    fill="#a1a1aa"
                    fontSize="12"
                    fontWeight="800"
                    fontStyle="italic"
                    textAnchor="middle"
                  >
                    {isGoofy ? `FRONT ${rightDegreeLabel}` : `BACK ${rightDegreeLabel}`}
                  </text>
                </>
              )}
            </svg>
          </div>

          {/* BACK FACE: REAL NITRO BASE (180deg) */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className="absolute inset-0 w-full"
          >
            <svg viewBox="0 0 1024 256" className="block h-auto w-full drop-shadow-[0_18px_30px_rgba(0,0,0,0.9)]">
              {/* -90° richtet den NITRO-Schriftzug auf der Base aufrecht von links nach rechts aus */}
              <g transform="translate(512, 122) rotate(-90)">
                <image href={assetUrl('/board-base.png')} x="-101" y="-512" width="202" height="1024" />
              </g>
              <text
                x="512"
                y="246"
                fill="#71717a"
                fontSize="12"
                fontWeight="800"
                fontStyle="italic"
                letterSpacing="2"
                textAnchor="middle"
              >
                SINTERED SPEED FORMULA BASE
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Clean Static Camber Profile Diagram */}
      <div className="mt-5 border-t border-white/10 pt-5">
        <div className="flex items-center justify-between text-xs font-extrabold uppercase italic tracking-wider">
          <span className="text-monster">Camber Profile</span>
          <span className="text-zinc-500">Positive Camber</span>
        </div>

        <svg viewBox="0 0 840 76" className="mt-2 block h-16 w-full" aria-label="Camber snowboard profile">
          {/* Camber air-gap highlight between contact points */}
          <path
            d="M 145 54 Q 420 26 695 54 L 695 56 L 145 56 Z"
            fill="rgba(149,214,0,0.14)"
          />

          {/* Snow contact surface */}
          <line
            x1="24"
            y1="56"
            x2="816"
            y2="56"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.2"
            strokeDasharray="5 5"
          />

          {/* Contact point markers */}
          <circle cx="145" cy="56" r="3" fill="#95d600" />
          <circle cx="695" cy="56" r="3" fill="#95d600" />

          {/* Center camber arch indicator */}
          <line x1="420" y1="41" x2="420" y2="55" stroke="#95d600" strokeWidth="1.2" strokeDasharray="2 2" />

          {/* Snowboard Camber Side Silhouette (Nose kick -> positive Camber arch -> Tail kick) */}
          <path
            d="M 55 26 Q 98 55 145 54 Q 420 26 695 54 Q 742 55 785 26"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 145 54 Q 420 26 695 54"
            fill="none"
            stroke="#95d600"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Labels */}
          <text x="55" y="71" fill="#71717a" fontSize="10" fontWeight="800" fontStyle="italic" textAnchor="middle">
            {isGoofy ? 'TAIL' : 'NOSE'}
          </text>
          <text x="420" y="71" fill="#95d600" fontSize="10" fontWeight="800" fontStyle="italic" textAnchor="middle">
            CAMBER
          </text>
          <text x="785" y="71" fill="#71717a" fontSize="10" fontWeight="800" fontStyle="italic" textAnchor="middle">
            {isGoofy ? 'NOSE' : 'TAIL'}
          </text>
        </svg>
      </div>
    </div>
  )
}
