import { Check, Mail, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { SocialIcon } from '../components/icons'
import Section from '../components/Section'
import { submitInquiry, useSiteData } from '../data/siteStore'

const TOPICS = ['Sponsorship / Brand', 'Photo & Video Shoot', 'Ride Together', 'Other']

export default function Inquiries() {
  const { data } = useSiteData()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState(TOPICS[0])
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSending(true)
    setError(null)
    try {
      await submitInquiry({ name, email, topic, message })
      setSent(true)
      setName('')
      setEmail('')
      setMessage('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send message.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Section id="inquiries" title="Inquiries">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.15fr]">
        {/* Linke Spalte: Call-to-Action & Direktkontakt */}
        <div className="flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-2xl font-extrabold uppercase italic tracking-wide text-white sm:text-3xl">
              {data.contact.headline}
            </h3>
            <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-400">{data.contact.text}</p>
          </div>

          <div className="space-y-3 pt-2">
            {data.contact.email && (
              <a
                href={`mailto:${data.contact.email}`}
                className="group flex items-center gap-3.5 text-white"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-zinc-950 text-white transition-colors group-hover:border-monster/60 group-hover:text-monster">
                  <Mail size={20} />
                </span>
                <span className="text-base font-extrabold italic tracking-wide transition-colors group-hover:text-monster sm:text-lg">
                  {data.contact.email}
                </span>
              </a>
            )}

            <a
              href="https://www.instagram.com/andrin.affolter/"
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3.5 text-white"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-zinc-950 transition-colors group-hover:border-monster/60">
                <SocialIcon platform="instagram" />
              </span>
              <span className="text-base font-extrabold italic tracking-wide transition-colors group-hover:text-monster sm:text-lg">
                @andrin.affolter
              </span>
            </a>
          </div>
        </div>

        {/* Rechte Spalte: Anfrage-Formular */}
        <div className="rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-8">
          {sent ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-monster text-black">
                <Check size={24} strokeWidth={3} />
              </div>
              <h4 className="mt-4 text-2xl font-extrabold uppercase italic text-white">Message Sent!</h4>
              <p className="mt-2 max-w-sm text-sm text-zinc-400">
                Thanks for reaching out — I&apos;ll get back to you soon.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-6 cursor-pointer text-xs font-extrabold uppercase italic tracking-wider text-monster hover:underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name / Brand"
                  className="w-full rounded-lg border border-white/15 bg-black px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email"
                  className="w-full rounded-lg border border-white/15 bg-black px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                />
              </div>

              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black px-4 py-2.5 text-sm text-white focus:border-monster focus:outline-none"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about the project, shoot, or sponsorship..."
                className="w-full rounded-lg border border-white/15 bg-black px-4 py-3 text-sm leading-relaxed text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
              />

              {error && <p className="text-sm font-medium text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={sending}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-monster py-3 text-sm font-extrabold uppercase italic tracking-wider text-black transition hover:brightness-110 disabled:opacity-50 sm:w-auto sm:px-7"
              >
                <Send size={15} /> {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </Section>
  )
}
