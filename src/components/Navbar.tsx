import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { navLinks } from '../data/content'
import { assetUrl } from '../data/siteStore'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  const splitIndex = Math.ceil(navLinks.length / 2)
  const leftLinks = navLinks.slice(0, splitIndex)
  const rightLinks = navLinks.slice(splitIndex)

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-black shadow-[0_6px_20px_rgba(0,0,0,0.95)]">
      <nav className="mx-auto grid h-28 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-6 sm:px-12">
        {/* Linke Links (Desktop) */}
        <ul className="hidden items-center justify-end gap-8 pr-8 lg:flex xl:gap-11 xl:pr-12">
          {leftLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="glow-hover text-lg font-extrabold uppercase italic tracking-wide text-white xl:text-xl"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="lg:hidden" />

        {/* Centered signature logo */}
        <a href="#top" className="justify-self-center" aria-label="Back to top">
          <img
            src={assetUrl('/logo.png')}
            alt="Andrin"
            className="h-20 w-auto transition-transform duration-300 ease-out hover:scale-110 sm:h-24"
          />
        </a>

        {/* Rechte Links (Desktop) + Burger-Button (Mobile/Tablet) */}
        <div className="flex items-center justify-end lg:justify-start">
          <ul className="hidden items-center gap-8 pl-8 lg:flex xl:gap-11 xl:pl-12">
            {rightLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="glow-hover text-lg font-extrabold uppercase italic tracking-wide text-white xl:text-xl"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <button
            className="cursor-pointer text-white transition-colors hover:text-monster lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={30} /> : <Menu size={30} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-black px-8 pb-4 lg:hidden"
          >
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="glow-hover block py-3 text-xl font-extrabold uppercase italic text-white"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}
