import { motion } from 'framer-motion'
import Section from '../components/Section'
import SnowboardShowcase from '../components/SnowboardShowcase'
import { useSiteData } from '../data/siteStore'

export default function Setup() {
  const { data } = useSiteData()

  if (data.setup.length === 0 && !data.stance) {
    return null
  }

  return (
    <Section id="setup" title="Setup">
      <SnowboardShowcase stance={data.stance} setup={data.setup} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {data.setup.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: (idx % 4) * 0.08 }}
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-zinc-950 p-6 transition-colors duration-300 hover:border-monster/60"
          >
            <span className="inline-block text-xs font-extrabold uppercase italic tracking-widest text-monster">
              {item.category}
            </span>
            <h3 className="mt-2 text-2xl font-extrabold uppercase italic tracking-wide text-white transition-colors duration-200 group-hover:text-monster">
              {item.brand}
            </h3>
            {item.model && <p className="mt-0.5 text-base font-bold text-zinc-300">{item.model}</p>}
            {item.specs && <p className="mt-2 text-sm text-zinc-500">{item.specs}</p>}
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
