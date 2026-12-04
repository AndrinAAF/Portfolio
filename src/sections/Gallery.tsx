import { AnimatePresence, motion } from 'framer-motion'
import { Play, X } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import Section from '../components/Section'
import { useSiteData, type GalleryItem } from '../data/siteStore'

export default function Gallery() {
  const { data } = useSiteData()
  const [selected, setSelected] = useState<GalleryItem | null>(null)
  const items = data.gallery

  return (
    <Section id="gallery" title="Gallery">
      {items.length === 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex aspect-[4/5] items-center justify-center rounded-lg border border-white/10 bg-zinc-950 text-sm text-zinc-600"
            >
              Upload media in the Admin Panel
            </div>
          ))}
        </div>
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              className="group relative mb-4 break-inside-avoid overflow-hidden rounded-lg border border-white/10 bg-zinc-950"
            >
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="relative block w-full cursor-pointer text-left"
                aria-label={item.caption || 'Open media'}
              >
                {item.mediaType === 'video' ? (
                  <div className="relative">
                    <video
                      src={item.src}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      onMouseEnter={(e) => void e.currentTarget.play().catch(() => undefined)}
                      onMouseLeave={(e) => {
                        e.currentTarget.pause()
                        e.currentTarget.currentTime = 0
                      }}
                      className="block w-full grayscale transition duration-500 group-hover:grayscale-0"
                    />
                    <span className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white transition-colors group-hover:text-monster">
                      <Play size={16} fill="currentColor" />
                    </span>
                  </div>
                ) : (
                  <img
                    src={item.src}
                    alt={item.caption || 'Snowboard Galerie'}
                    loading="lazy"
                    className="block w-full grayscale transition duration-500 group-hover:grayscale-0"
                  />
                )}

                {item.caption && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pb-3 pt-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <p className="text-sm font-bold italic text-white">{item.caption}</p>
                  </div>
                )}
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Vollbild-Lightbox für Bilder & Videos (per Portal über Header & Schneefall) */}
      {createPortal(
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-10"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute right-6 top-6 cursor-pointer text-white transition-colors hover:text-monster"
              >
                <X size={32} />
              </button>

              <div
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] max-w-5xl flex-col items-center"
              >
                {selected.mediaType === 'video' ? (
                  <video
                    src={selected.src}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[82vh] max-w-full rounded-lg border border-white/15 bg-black"
                  />
                ) : (
                  <img
                    src={selected.src}
                    alt={selected.caption || 'Snowboard Galerie'}
                    className="max-h-[82vh] max-w-full rounded-lg border border-white/15 object-contain"
                  />
                )}
                {selected.caption && (
                  <p className="mt-3 text-center text-base font-bold italic text-zinc-200">{selected.caption}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </Section>
  )
}
