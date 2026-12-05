// Alle Inhalte der Seite an einem Ort – hier anpassen.

export const profile = {
  firstName: 'Andrin',
  lastName: 'Affolter',
}

export type SocialPlatform = 'instagram' | 'youtube' | 'tiktok' | 'monsterArmy'

export type SocialLink = {
  platform: SocialPlatform
  handle: string
  url: string
  label: string
}

export const socialLinks: SocialLink[] = [
  {
    platform: 'instagram',
    handle: '@andrin.affolter',
    url: 'https://www.instagram.com/andrin.affolter/',
    label: 'Instagram',
  },
  {
    platform: 'youtube',
    handle: '@AndrinSnowboarding',
    url: 'https://www.youtube.com/@AndrinSnowboarding',
    label: 'YouTube',
  },
  {
    platform: 'tiktok',
    handle: '@andrinsnowboarding',
    url: 'https://www.tiktok.com/@andrinsnowboarding',
    label: 'TikTok',
  },
  {
    platform: 'monsterArmy',
    handle: '@andrin.affolter',
    url: 'https://www.monsterarmy.com/members/andrinaffolter/',
    label: 'Monster Army',
  },
]

export const navLinks = [
  { href: '#me', label: 'Me' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#spots', label: 'Spots' },
  { href: '#setup', label: 'Setup' },
  { href: '#inquiries', label: 'Inquiries' },
]

export const about = [
  'Placeholder: Share your story here — how long you have been snowboarding, where you love to ride, and what drives you.',
  'Placeholder: Favorite spots, sponsors, highlights, or goals for the upcoming season.',
]

// Bilder in /public/gallery/ ablegen und hier eintragen, z. B. { src: '/gallery/jump.jpg', alt: 'Jump in Laax' }
export const gallery: { src: string; alt: string }[] = []
