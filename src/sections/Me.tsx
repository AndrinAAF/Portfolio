import { User } from 'lucide-react'
import CountryCrest from '../components/CountryCrest'
import Section from '../components/Section'
import { assetUrl, calculateAge, DEFAULT_RIDER_PROFILE, useSiteData } from '../data/siteStore'

function formatRidingSince(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^riding\b/i.test(trimmed)) return trimmed
  return `Riding since ${trimmed}`
}

export default function Me() {
  const { data } = useSiteData()
  const riderProfile = data.riderProfile ?? DEFAULT_RIDER_PROFILE
  const age = calculateAge(riderProfile.birthDate)
  const ridingText = formatRidingSince(riderProfile.ridingSince)

  return (
    <Section id="me" title="Me">
      {/* Steckbrief: Profilbild + Name, Land mit Wappen, Alter & Riding Since */}
      <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-9">
        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-full border-2 border-white/15 bg-zinc-800 shadow-xl sm:h-32 sm:w-32">
          {riderProfile.avatarUrl ? (
            <img
              src={assetUrl(riderProfile.avatarUrl)}
              alt={riderProfile.fullName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-zinc-300 text-zinc-600">
              <User size={44} strokeWidth={1.5} />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          {riderProfile.fullName && (
            <p className="text-lg font-extrabold italic tracking-wide text-white sm:text-xl">
              {riderProfile.fullName}
            </p>
          )}

          {riderProfile.country && (
            <p className="flex items-center gap-2.5 text-lg font-extrabold italic tracking-wide text-white sm:text-xl">
              <CountryCrest country={riderProfile.country} crestUrl={riderProfile.crestUrl} className="h-5 w-auto sm:h-6" />
              <span>{riderProfile.country}</span>
            </p>
          )}

          {age !== null && (
            <p className="text-lg font-extrabold italic tracking-wide text-white sm:text-xl">
              {age}y/o
            </p>
          )}

          {ridingText && (
            <p className="pt-0.5 text-base font-extrabold italic tracking-wide text-monster sm:text-lg">
              {ridingText}
            </p>
          )}
        </div>
      </div>

      {/* Beschreibungstext darunter */}
      {data.about.length > 0 && (
        <div className="mt-9 max-w-2xl space-y-4 text-base leading-relaxed text-zinc-400">
          {data.about.map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 20)}`}>{paragraph}</p>
          ))}
        </div>
      )}
    </Section>
  )
}
