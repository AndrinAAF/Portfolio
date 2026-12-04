import { useEffect, useRef } from 'react'

type Flake = {
  x: number
  y: number
  radius: number
  speedY: number
  speedX: number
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

    resize()
    window.addEventListener('resize', resize)

    let tick = 0
    const render = () => {
      rafId = window.requestAnimationFrame(render)
      tick += 1
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]
        f.y += f.speedY
        f.x += f.speedX + Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp

        if (f.y > height + 12) {
          flakes[i] = createFlake(false)
          continue
        }
        if (f.x > width + 12) f.x = -10
        if (f.x < -12) f.x = width + 10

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
    }
  }, [])

  // Sticky-Canvas in einem absoluten Container: bleibt beim Scrollen im Bild,
  // endet aber automatisch am unteren Rand des umgebenden Bereichs (Bergbild).
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
      <canvas ref={canvasRef} className="sticky top-0 block h-screen w-full" />
    </div>
  )
}
