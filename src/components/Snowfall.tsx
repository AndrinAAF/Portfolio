import { useEffect, useRef } from 'react'

type Flake = {
  x: number
  y: number
  radius: number
  speedY: number
  speedX: number
  vx: number
  vy: number
  swayAmp: number
  swayFreq: number
  phase: number
  alpha: number
  soft: boolean
}

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let flakes: Flake[] = []
    let rafId = 0

    // Maus-Fahrtwind & Scroll-Wirbel
    let pointerX = -9999
    let pointerY = -9999
    let pointerVx = 0
    let pointerVy = 0
    let pointerActive = false
    let lastClientX = 0
    let lastClientY = 0
    let hasLastPointer = false
    let lastScrollY = window.scrollY
    let scrollWind = 0

    const createFlake = (randomY: boolean): Flake => {
      const depth = Math.random()
      const soft = depth > 0.85
      const radius = soft ? 4.8 + Math.random() * 3.2 : 1.5 + depth * 3.0
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -14 - Math.random() * 45,
        radius,
        speedY: 0.5 + depth * 1.25,
        speedX: 0.25 + depth * 0.6,
        vx: 0,
        vy: 0,
        swayAmp: 0.25 + Math.random() * 0.5,
        swayFreq: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        alpha: soft ? 0.24 + Math.random() * 0.18 : 0.22 + depth * 0.45,
        soft,
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.min(100, Math.max(45, Math.floor((width * height) / 15000)))
      flakes = Array.from({ length: count }, () => createFlake(true))
    }

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointerX = e.clientX - rect.left
      pointerY = e.clientY - rect.top
      pointerActive = true

      if (hasLastPointer) {
        const dx = Math.max(-22, Math.min(22, e.clientX - lastClientX))
        const dy = Math.max(-22, Math.min(22, e.clientY - lastClientY))
        pointerVx = pointerVx * 0.5 + dx * 0.5
        pointerVy = pointerVy * 0.5 + dy * 0.5
      }
      lastClientX = e.clientX
      lastClientY = e.clientY
      hasLastPointer = true
    }

    const onMouseLeave = () => {
      pointerActive = false
      hasLastPointer = false
    }

    const onScroll = () => {
      const current = window.scrollY
      const delta = Math.max(-35, Math.min(35, current - lastScrollY))
      lastScrollY = current
      scrollWind = Math.max(-2.4, Math.min(2.4, scrollWind - delta * 0.035))
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mouseleave', onMouseLeave)
    window.addEventListener('scroll', onScroll, { passive: true })

    const interactionRadius = 140
    const interactionRadiusSq = interactionRadius * interactionRadius

    let tick = 0
    const render = () => {
      rafId = window.requestAnimationFrame(render)
      tick += 1
      ctx.clearRect(0, 0, width, height)

      pointerVx *= 0.9
      pointerVy *= 0.9
      scrollWind *= 0.92

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]

        if (pointerActive) {
          const dx = f.x - pointerX
          const dy = f.y - pointerY
          const distSq = dx * dx + dy * dy
          if (distSq > 0.1 && distSq < interactionRadiusSq) {
            const dist = Math.sqrt(distSq)
            const falloff = 1 - dist / interactionRadius
            // Sanftes Ausweichen + Mitnehmen der Maus-Bewegungsrichtung (Fahrtwind)
            f.vx += (dx / dist) * falloff * 0.38 + pointerVx * falloff * 0.06
            f.vy += (dy / dist) * falloff * 0.38 + pointerVy * falloff * 0.06
          }
        }

        f.vx *= 0.94
        f.vy *= 0.94

        f.y += f.speedY + f.vy + scrollWind
        f.x += f.speedX + f.vx + Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp

        if (f.y > height + 16) {
          flakes[i] = createFlake(false)
          continue
        }
        if (f.y < -60) {
          f.y = height + 12
        }
        if (f.x > width + 16) f.x = -12
        if (f.x < -16) f.x = width + 12

        if (f.soft) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 1.8)
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`)
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(f.x, f.y, f.radius * 1.8, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`
          ctx.beginPath()
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    rafId = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // Sticky canvas inside an absolute wrapper: stays in view while scrolling,
  // and ends cleanly at the bottom of the MountainDivider.
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
      <canvas ref={canvasRef} className="sticky top-0 block h-screen w-full" />
    </div>
  )
}
