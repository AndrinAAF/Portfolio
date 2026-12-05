import { AnimatePresence, motion } from 'framer-motion'
import { Play, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import Section from '../components/Section'
import { assetUrl, fetchYoutubeShorts, useSiteData, type GalleryItem, type YoutubeShort } from '../data/siteStore'

type GalleryFilter = 'all' | 'shorts' | 'photos' | 'videos'

const FILTERS: { id: GalleryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'shorts', label: 'Shorts' },
  { id: 'photos', label: 'Photos' },
  { id: 'videos', label: 'Uploads' },
]

export default function Gallery() {
  const { data } = useSiteData()
  const [shorts, setShorts] = useState<YoutubeShort[]>([])
  const [filter, setFilter] = useState<GalleryFilter>('all')
  const [selected, setSelected] = useState<GalleryItem | null>(null)
  const [hoveredShortId, setHoveredShortId] = useState<string | null>(null)
  const [hoverIframeReady, setHoverIframeReady] = useState(false)

  useEffect(() => {
    if (data.youtubeShortsEnabled === false) return
    void fetchYoutubeShorts().then((loaded) => setShorts(loaded))
  }, [data.youtubeShortsEnabled])

  const allItems = useMemo<GalleryItem[]>(() => {
    const hidden = new Set(data.hiddenShortIds ?? [])
    const ytItems: GalleryItem[] =
      data.youtubeShortsEnabled === false
        ? []
        : shorts
            .filter((s) => !hidden.has(s.youtubeId))
            .map((s) => ({
              id: `yt-short-${s.youtubeId}`,
              src: `https://i.ytimg.com/vi/${s.youtubeId}/oar2.jpg`,
              mediaType: 'youtube-short',
              caption: s.title,
              youtubeId: s.youtubeId,
            }))

    return [...(data.gallery ?? []), ...ytItems]
  }, [data.gallery, data.hiddenShortIds, data.youtubeShortsEnabled, shorts])

  const counts = useMemo(
    () => ({
      all: allItems.length,
      shorts: allItems.filter((item) => item.mediaType === 'youtube-short').length,
      photos: allItems.filter((item) => item.mediaType === 'image').length,
      videos: allItems.filter((item) => item.mediaType === 'video').length,
    }),
    [allItems],
  )

  const items = useMemo(() => {
    switch (filter) {
      case 'shorts':
        return allItems.filter((item) => item.mediaType === 'youtube-short')
      case 'photos':
        return allItems.filter((item) => item.mediaType === 'image')
      case 'videos':
        return allItems.filter((item) => item.mediaType === 'video')
      default:
        return allItems
    }
  }, [allItems, filter])

  return (
    <Section id="gallery" title="Gallery">
      {/* Slanted action-sport filter tabs */}
      <div className="mb-8 flex flex-wrap gap-3">
        {FILTERS.map((tab) => {
          const isActive = filter === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`-skew-x-12 cursor-pointer rounded-md px-5 py-2 text-sm font-extrabold uppercase tracking-wider transition-all duration-200 ${
                isActive
                  ? 'bg-monster text-black shadow-[0_0_16px_rgba(149,214,0,0.35)]'
                  : 'border border-white/15 bg-zinc-950 text-zinc-300 hover:border-monster/60 hover:text-monster'
              }`}
            >
              <span className="inline-flex skew-x-12 items-center gap-2 italic">
                <span>{tab.label}</span>
                <span className={`text-xs ${isActive ? 'text-black/70' : 'text-zinc-500'}`}>
                  {counts[tab.id]}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {items.length === 0 ? (
        <div className="flex min-h-48 items-center justify-center rounded-xl border border-white/10 bg-zinc-950 px-6 py-12 text-center text-sm font-bold italic text-zinc-500">
          {allItems.length === 0
            ? 'Upload media in the Admin Panel'
            : `No ${filter} in the gallery yet.`}
        </div>
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
              className="group relative mb-4 break-inside-avoid overflow-hidden rounded-lg border border-white/10 bg-zinc-950 transition-colors duration-300 hover:border-monster/60"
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
                      src={assetUrl(item.src)}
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
                ) : item.mediaType === 'youtube-short' ? (
                  <div
                    onMouseEnter={() => {
                      setHoverIframeReady(false)
                      setHoveredShortId(item.youtubeId ?? null)
                    }}
                    onMouseLeave={() => {
                      setHoveredShortId(null)
                      setHoverIframeReady(false)
                    }}
                    className="relative aspect-[9/16] w-full overflow-hidden bg-zinc-900"
                  >
                    <img
                      src={item.src}
                      alt={item.caption || 'Snowboard Short'}
                      loading="lazy"
                      onError={(e) => {
                        if (item.youtubeId && !e.currentTarget.src.endsWith('/hqdefault.jpg')) {
                          e.currentTarget.src = `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`
                        }
                      }}
                      className="block h-full w-full object-cover grayscale transition duration-500 group-hover:scale-[1.03] group-hover:grayscale-0"
                    />
                    {hoveredShortId === item.youtubeId && item.youtubeId && (
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${item.youtubeId}&playsinline=1&modestbranding=1&rel=0`}
                        title={item.caption || 'Snowboard Short preview'}
                        allow="autoplay; encrypted-media"
                        onLoad={() => setHoverIframeReady(true)}
                        className={`pointer-events-none absolute inset-0 h-full w-full scale-[1.22] border-0 transition-opacity duration-300 ${
                          hoverIframeReady ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    )}
                    <span className="pointer-events-none absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white transition-colors group-hover:text-monster">
                      <Play size={16} fill="currentColor" />
                    </span>
                  </div>
                ) : (
                  <img
                    src={assetUrl(item.src)}
                    alt={item.caption || 'Snowboard Gallery'}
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

      {/* Fullscreen Lightbox for Images, Videos & YouTube Shorts */}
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
                    src={assetUrl(selected.src)}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[82vh] max-w-full rounded-lg border border-white/15 bg-black"
                  />
                ) : selected.mediaType === 'youtube-short' && selected.youtubeId ? (
                  <div className="aspect-[9/16] h-[80vh] max-w-[90vw] overflow-hidden rounded-lg border border-white/15 bg-black shadow-2xl">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${selected.youtubeId}?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${selected.youtubeId}`}
                      title={selected.caption || 'Snowboard Short'}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                ) : (
                  <img
                    src={assetUrl(selected.src)}
                    alt={selected.caption || 'Snowboard Gallery'}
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
