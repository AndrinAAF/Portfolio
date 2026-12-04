import { profile, socialLinks } from '../data/content'
import { SocialIcon } from './icons'

type Props = {
  onOpenAdmin: () => void
}

export default function Footer({ onOpenAdmin }: Props) {
  return (
    <footer className="bg-black">
      <div className="px-8 pb-8 pt-10 sm:px-16 lg:px-28">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-12 sm:flex-row sm:items-center">
          {/* Social-Links links */}
          <ul className="space-y-4">
            {socialLinks.map((item) => (
              <li key={`${item.platform}-${item.handle}`}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${item.label}: ${item.handle}`}
                  className="group inline-flex items-center gap-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center">
                    <SocialIcon platform={item.platform} />
                  </span>
                  <span className="text-lg font-extrabold italic tracking-wide text-white transition-colors duration-200 group-hover:text-monster sm:text-xl">
                    {item.handle}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {/* Signatur-Logo rechts */}
          <a href="#top" aria-label="Back to top" className="self-center sm:self-auto">
            <img
              src="/logo.png"
              alt={`${profile.firstName} ${profile.lastName}`}
              className="h-28 w-auto transition-[filter] duration-300 hover:drop-shadow-[0_0_12px_rgba(149,214,0,0.9)] sm:h-36 md:h-44"
            />
          </a>
        </div>

        {/* Hinweis unten zentriert */}
        <div className="mt-14 text-center text-xs font-extrabold italic leading-snug tracking-wide text-zinc-700 sm:text-sm">
          <p className="uppercase">NOT TRYING TO IMPERSONATE MONSTER ENERGY</p>
          <p>
            @ {profile.firstName} {profile.lastName}
          </p>
          <p className="mt-2">
            You&apos;re the owner?{' '}
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault()
                onOpenAdmin()
              }}
              className="text-monster transition-opacity hover:underline hover:opacity-85"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
