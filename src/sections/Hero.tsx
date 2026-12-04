import { motion } from 'framer-motion'
import { profile } from '../data/content'

export default function Hero() {
  return (
    // pt-28 = Höhe des Headers → das Bild beginnt direkt unter dem Header, nicht dahinter
    <section id="top" className="bg-black pt-28">
      <div className="relative h-[calc(100svh-7rem)] min-h-[520px] w-full overflow-hidden">
        {/* Titelbild – Fahrer rechts, daher Fokus nach rechts verschoben */}
        <motion.img
          src="/hero.png"
          alt="Andrin Affolter snowboarding"
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
          className="absolute inset-0 h-full w-full object-cover object-[75%_15%]"
        />

        {/* Seitliche Vignette */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.6)_100%)]" />
        {/* Schatten unten – Bild verschmilzt mit der Seite */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-b from-transparent via-black/70 to-black" />

        <div className="relative z-[2] px-6 pt-12 sm:px-16 sm:pt-16 lg:px-24">
          <motion.h1
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="cursor-default text-7xl font-extrabold uppercase italic leading-[1.05] tracking-tight text-white sm:text-8xl lg:text-9xl"
          >
            {/* Jedes Wort färbt sich einzeln beim Hovern grün */}
            <span className="transition-colors duration-500 ease-out hover:text-monster">{profile.firstName}</span>
            <br />
            <span className="transition-colors duration-500 ease-out hover:text-monster">{profile.lastName}</span>
          </motion.h1>
        </div>
      </div>
    </section>
  )
}
