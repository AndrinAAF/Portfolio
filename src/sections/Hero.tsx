import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { profile } from '../data/content'
import { assetUrl } from '../data/siteStore'

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  // Parallax: Hintergrundbild gleitet langsamer mit, Titel hebt sich im Vordergrund ab
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.1])
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '-30%'])
  const titleOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15])

  return (
    <section ref={sectionRef} id="top" className="bg-black pt-28">
      <div className="relative h-[calc(100svh-7rem)] min-h-[520px] w-full overflow-hidden">
        <motion.div style={{ y: imageY, scale: imageScale }} className="absolute inset-0">
          <motion.img
            src={assetUrl('/hero.png')}
            alt="Andrin Affolter snowboarding"
            initial={{ scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="h-full w-full object-cover object-[75%_15%]"
          />
        </motion.div>

        {/* Side vignette */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.6)_100%)]" />
        {/* Bottom shadow blending into the page */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-b from-transparent via-black/70 to-black" />

        <motion.div
          style={{ y: titleY, opacity: titleOpacity }}
          className="relative z-[2] px-6 pt-12 sm:px-16 sm:pt-16 lg:px-24"
        >
          <motion.h1
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="cursor-default text-7xl font-extrabold uppercase italic leading-[1.05] tracking-tight text-white sm:text-8xl lg:text-9xl"
          >
            <span className="transition-colors duration-500 ease-out hover:text-monster">{profile.firstName}</span>
            <br />
            <span className="transition-colors duration-500 ease-out hover:text-monster">{profile.lastName}</span>
          </motion.h1>
        </motion.div>
      </div>
    </section>
  )
}
