import { useEffect, useState } from 'react'
import ElevationMeter from './components/ElevationMeter'
import Footer from './components/Footer'
import MountainDivider from './components/MountainDivider'
import Navbar from './components/Navbar'
import Snowfall from './components/Snowfall'
import { assetUrl, useSiteData } from './data/siteStore'
import Admin from './pages/Admin'
import Gallery from './sections/Gallery'
import Hero from './sections/Hero'
import Inquiries from './sections/Inquiries'
import Me from './sections/Me'
import Setup from './sections/Setup'
import Spots from './sections/Spots'

function isOnAdminRoute(): boolean {
  const path = window.location.pathname.replace(/\/$/, '')
  return path.endsWith('/admin') || window.location.hash === '#admin'
}

export default function App() {
  const [adminView, setAdminView] = useState<boolean>(() => isOnAdminRoute())
  const { data } = useSiteData()

  useEffect(() => {
    const syncRoute = () => setAdminView(isOnAdminRoute())
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', syncRoute)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', syncRoute)
    }
  }, [])

  const openAdmin = () => {
    window.history.pushState(null, '', assetUrl('/admin'))
    window.scrollTo({ top: 0, behavior: 'instant' })
    setAdminView(true)
  }

  const openHome = () => {
    window.history.pushState(null, '', import.meta.env.BASE_URL || '/')
    window.scrollTo({ top: 0, behavior: 'instant' })
    setAdminView(false)
  }

  if (adminView) {
    return <Admin onNavigateHome={openHome} />
  }

  return (
    <>
      <Navbar />
      <ElevationMeter />
      {/* Schneefall-Bereich: reicht nur bis und mit dem Bergbild und liegt hinter den Inhalten */}
      <div className="relative">
        {data.heroSnow !== false && <Snowfall />}
        <main>
          <Hero />
          <Me />
          <Gallery />
          <Spots />
          <Setup />
          <Inquiries />
        </main>
        <MountainDivider />
      </div>
      <Footer onOpenAdmin={openAdmin} />
    </>
  )
}
