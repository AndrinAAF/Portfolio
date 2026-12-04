import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

type Props = {
  id: string
  title: string
  children: ReactNode
}

export default function Section({ id, title, children }: Props) {
  return (
    // relative z-[2]: Inhalte liegen über dem Schneefall
    <section id={id} className="relative z-[2] mx-auto max-w-6xl px-6 py-24 sm:px-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-5xl font-extrabold uppercase italic tracking-tight text-monster sm:text-6xl">{title}</h2>
        <div className="mt-12">{children}</div>
      </motion.div>
    </section>
  )
}
