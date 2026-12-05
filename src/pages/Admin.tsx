import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Film,
  ImageIcon,
  Inbox,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Snowflake,
  Trash2,
  Upload,
  User,
} from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import CountryCrest from '../components/CountryCrest'
import {
  assetUrl,
  calculateAge,
  clearAdminToken,
  DEFAULT_CONTACT,
  DEFAULT_RIDER_PROFILE,
  deleteInquiry,
  deleteUploadedFile,
  fetchInquiries,
  fetchSiteData,
  fetchYoutubeShorts,
  loginAdmin,
  saveSiteData,
  uploadMediaFile,
  verifyAdminSession,
  type GalleryItem,
  type GearItem,
  type InquiryMessage,
  type RiderProfile,
  type SiteData,
  type YoutubeShort,
} from '../data/siteStore'
import type { Spot } from '../data/spots'

type Props = {
  onNavigateHome: () => void
}

type GeoSearchResult = {
  place_id: number
  display_name: string
  lat: string
  lon: string
}

function createPickerPinIcon() {
  return L.divIcon({
    className: '',
    iconSize: [30, 42],
    iconAnchor: [15, 42],
    html: `<svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 0 10px rgba(149,214,0,0.9)) drop-shadow(0 3px 6px rgba(0,0,0,0.85))">
      <path d="M15 1C7.27 1 1 7.27 1 15c0 10.5 14 25.5 14 25.5S29 25.5 29 15C29 7.27 22.73 1 15 1Z" fill="#95d600" stroke="#09090b" stroke-width="2"/>
      <circle cx="15" cy="15" r="5" fill="#09090b"/>
    </svg>`,
  })
}

export default function Admin({ onNavigateHome }: Props) {
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)

  // Login form
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)

  // Site data state
  const [siteData, setSiteData] = useState<SiteData>({
    heroSnow: true,
    youtubeShortsEnabled: true,
    hiddenShortIds: [],
    riderProfile: DEFAULT_RIDER_PROFILE,
    about: [],
    spots: [],
    gallery: [],
    stance: '',
    setup: [],
    contact: DEFAULT_CONTACT,
  })
  const [aboutText, setAboutText] = useState('')
  const [inquiries, setInquiries] = useState<InquiryMessage[]>([])
  const [youtubeShorts, setYoutubeShorts] = useState<YoutubeShort[]>([])
  const [syncingShorts, setSyncingShorts] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [uploadingCrest, setUploadingCrest] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement | null>(null)
  const crestInputRef = useRef<HTMLInputElement | null>(null)

  // New gear item
  const [gearCategory, setGearCategory] = useState('')
  const [gearBrand, setGearBrand] = useState('')
  const [gearModel, setGearModel] = useState('')
  const [gearSpecs, setGearSpecs] = useState('')

  // New spot
  const [spotName, setSpotName] = useState('')
  const [spotRegion, setSpotRegion] = useState('')
  const [spotLat, setSpotLat] = useState('46.8182')
  const [spotLng, setSpotLng] = useState('8.2275')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<GeoSearchResult[]>([])
  const [searching, setSearching] = useState(false)

  // Media upload
  const [uploadingStatus, setUploadingStatus] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Interactive spot picker map
  const pickerContainerRef = useRef<HTMLDivElement | null>(null)
  const pickerMapRef = useRef<L.Map | null>(null)
  const pickerMarkerRef = useRef<L.Marker | null>(null)

  const riderProfile = siteData.riderProfile ?? DEFAULT_RIDER_PROFILE
  const contactConfig = siteData.contact ?? DEFAULT_CONTACT
  const setupList = siteData.setup ?? []
  const spotsList = siteData.spots ?? []
  const galleryList = siteData.gallery ?? []

  const flashStatus = (msg: string) => {
    setErrorMsg(null)
    setStatusMsg(msg)
    window.setTimeout(() => {
      setStatusMsg((prev) => (prev === msg ? null : prev))
    }, 3000)
  }

  useEffect(() => {
    void verifyAdminSession().then((ok) => {
      setAuthenticated(ok)
      setCheckingAuth(false)
    })
  }, [])

  useEffect(() => {
    if (!authenticated) return
    void fetchSiteData().then((loaded) => {
      setSiteData(loaded)
      setAboutText(loaded.about.join('\n\n'))
    })
    void fetchInquiries().then((list) => setInquiries(list))
    void fetchYoutubeShorts().then((list) => setYoutubeShorts(list))
  }, [authenticated])

  useEffect(() => {
    if (!authenticated || !pickerContainerRef.current || pickerMapRef.current) return

    const map = L.map(pickerContainerRef.current, {
      center: [46.8182, 8.2275],
      zoom: 8,
    })

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 17,
    }).addTo(map)

    const marker = L.marker([46.8182, 8.2275], {
      icon: createPickerPinIcon(),
      draggable: true,
    }).addTo(map)

    marker.on('dragend', () => {
      const pos = marker.getLatLng()
      setSpotLat(pos.lat.toFixed(5))
      setSpotLng(pos.lng.toFixed(5))
    })

    map.on('click', (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng)
      setSpotLat(e.latlng.lat.toFixed(5))
      setSpotLng(e.latlng.lng.toFixed(5))
    })

    pickerMapRef.current = map
    pickerMarkerRef.current = marker

    return () => {
      map.remove()
      pickerMapRef.current = null
      pickerMarkerRef.current = null
    }
  }, [authenticated])

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setLoggingIn(true)
    setLoginError(null)
    try {
      const res = await loginAdmin(password)
      if (!res.ok) {
        setLoginError(res.error ?? 'Wrong password.')
      } else {
        setPassword('')
        setAuthenticated(true)
      }
    } catch {
      setLoginError('Server unreachable.')
    } finally {
      setLoggingIn(false)
    }
  }

  const handleLogout = () => {
    clearAdminToken()
    setAuthenticated(false)
  }

  const persist = async (next: SiteData, successLabel: string) => {
    try {
      await saveSiteData(next)
      setSiteData(next)
      flashStatus(successLabel)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save changes.')
    }
  }

  const updateProfileField = (field: keyof RiderProfile, value: string) => {
    setSiteData((prev) => ({
      ...prev,
      riderProfile: { ...(prev.riderProfile ?? DEFAULT_RIDER_PROFILE), [field]: value },
    }))
  }

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAvatar(true)
    setErrorMsg(null)
    try {
      const uploaded = await uploadMediaFile(file)
      if (riderProfile.avatarUrl) {
        await deleteUploadedFile(riderProfile.avatarUrl)
      }
      const next: SiteData = {
        ...siteData,
        riderProfile: { ...riderProfile, avatarUrl: uploaded.url },
      }
      await persist(next, 'Profile picture updated!')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Profile picture upload failed.')
    } finally {
      setUploadingAvatar(false)
      if (avatarInputRef.current) avatarInputRef.current.value = ''
    }
  }

  const handleRemoveAvatar = async () => {
    if (riderProfile.avatarUrl) {
      await deleteUploadedFile(riderProfile.avatarUrl)
    }
    const next: SiteData = {
      ...siteData,
      riderProfile: { ...riderProfile, avatarUrl: '' },
    }
    await persist(next, 'Profile picture removed.')
  }

  const handleCrestUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingCrest(true)
    setErrorMsg(null)
    try {
      const uploaded = await uploadMediaFile(file)
      if (riderProfile.crestUrl) {
        await deleteUploadedFile(riderProfile.crestUrl)
      }
      const next: SiteData = {
        ...siteData,
        riderProfile: { ...riderProfile, crestUrl: uploaded.url },
      }
      await persist(next, 'Coat of arms updated!')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Coat of arms upload failed.')
    } finally {
      setUploadingCrest(false)
      if (crestInputRef.current) crestInputRef.current.value = ''
    }
  }

  const handleResetCrest = async () => {
    if (riderProfile.crestUrl) {
      await deleteUploadedFile(riderProfile.crestUrl)
    }
    const next: SiteData = {
      ...siteData,
      riderProfile: { ...riderProfile, crestUrl: '' },
    }
    await persist(next, 'Reset to default coat of arms.')
  }

  const handleSaveAbout = async (e: FormEvent) => {
    e.preventDefault()
    const paragraphs = aboutText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
    await persist({ ...siteData, about: paragraphs }, 'Profile & bio saved!')
  }

  const updateGearField = (id: string, field: keyof GearItem, value: string) => {
    setSiteData((prev) => ({
      ...prev,
      setup: prev.setup.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }))
  }

  const handleSaveSetup = async (e: FormEvent) => {
    e.preventDefault()
    await persist(siteData, 'Setup saved!')
  }

  const handleAddGear = async (e: FormEvent) => {
    e.preventDefault()
    if (!gearCategory.trim() || !gearBrand.trim()) return
    const newItem: GearItem = {
      id: `gear-${Date.now()}`,
      category: gearCategory.trim(),
      brand: gearBrand.trim(),
      model: gearModel.trim(),
      specs: gearSpecs.trim(),
    }
    const next: SiteData = { ...siteData, setup: [...siteData.setup, newItem] }
    await persist(next, `Added "${newItem.category}"!`)
    setGearCategory('')
    setGearBrand('')
    setGearModel('')
    setGearSpecs('')
  }

  const handleDeleteGear = async (id: string) => {
    const next: SiteData = { ...siteData, setup: siteData.setup.filter((g) => g.id !== id) }
    await persist(next, 'Removed from setup.')
  }

  const handleSaveContact = async (e: FormEvent) => {
    e.preventDefault()
    await persist(siteData, 'Contact settings saved!')
  }

  const handleDeleteInquiry = async (id: string) => {
    await deleteInquiry(id)
    setInquiries((prev) => prev.filter((item) => item.id !== id))
    flashStatus('Message deleted.')
  }

  const handlePlaceSearch = async (e: FormEvent) => {
    e.preventDefault()
    const q = searchQuery.trim()
    if (!q) return
    setSearching(true)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=en&q=${encodeURIComponent(q)}`,
      )
      if (res.ok) {
        const list = (await res.json()) as GeoSearchResult[]
        setSearchResults(list)
      }
    } catch {
      setErrorMsg('Location search failed — you can also click directly on the map.')
    } finally {
      setSearching(false)
    }
  }

  const selectSearchResult = (item: GeoSearchResult) => {
    const parts = item.display_name.split(',').map((s) => s.trim())
    const primary = parts[0] ?? ''
    const secondary = parts.slice(1, 3).join(', ')
    const lat = Number.parseFloat(item.lat)
    const lng = Number.parseFloat(item.lon)
    setSpotName(primary)
    setSpotRegion(secondary)
    setSpotLat(lat.toFixed(5))
    setSpotLng(lng.toFixed(5))
    setSearchResults([])

    if (pickerMapRef.current && pickerMarkerRef.current && Number.isFinite(lat) && Number.isFinite(lng)) {
      pickerMarkerRef.current.setLatLng([lat, lng])
      pickerMapRef.current.flyTo([lat, lng], 11, { duration: 0.6 })
    }
  }

  const handleAddSpot = async (e: FormEvent) => {
    e.preventDefault()
    const lat = Number.parseFloat(spotLat)
    const lng = Number.parseFloat(spotLng)
    if (!spotName.trim() || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      setErrorMsg('Please enter a spot name and valid coordinates.')
      return
    }
    const newSpot: Spot = {
      id: `spot-${Date.now()}`,
      name: spotName.trim(),
      region: spotRegion.trim() || 'Switzerland',
      lat,
      lng,
    }
    const next: SiteData = { ...siteData, spots: [...siteData.spots, newSpot] }
    await persist(next, `Added spot "${newSpot.name}"!`)
    setSpotName('')
    setSpotRegion('')
  }

  const handleDeleteSpot = async (id: string) => {
    const next: SiteData = { ...siteData, spots: siteData.spots.filter((s) => s.id !== id) }
    await persist(next, 'Spot deleted.')
  }

  const moveSpot = async (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= siteData.spots.length) return
    const copy = [...siteData.spots]
    const [moved] = copy.splice(index, 1)
    copy.splice(target, 0, moved)
    await persist({ ...siteData, spots: copy }, 'Spot order updated.')
  }

  const processFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList)
    if (files.length === 0) return

    setErrorMsg(null)
    const added: GalleryItem[] = []

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        setUploadingStatus(`Uploading (${i + 1}/${files.length}): ${file.name}`)
        const uploaded = await uploadMediaFile(file)
        added.push({
          id: `media-${Date.now()}-${i}`,
          src: uploaded.url,
          mediaType: uploaded.mediaType,
          caption: '',
        })
      }

      const next: SiteData = {
        ...siteData,
        gallery: [...added, ...siteData.gallery],
      }
      await persist(next, `Uploaded ${added.length} ${added.length === 1 ? 'file' : 'files'}!`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.')
    } finally {
      setUploadingStatus(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files?.length) {
      void processFiles(e.dataTransfer.files)
    }
  }

  const handleDeleteMedia = async (item: GalleryItem) => {
    await deleteUploadedFile(item.src)
    const next: SiteData = {
      ...siteData,
      gallery: siteData.gallery.filter((g) => g.id !== item.id),
    }
    await persist(next, 'Media deleted.')
  }

  const handleCaptionChange = (id: string, caption: string) => {
    setSiteData((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) => (g.id === id ? { ...g, caption } : g)),
    }))
  }

  const handleSaveCaptions = async () => {
    await persist(siteData, 'Gallery captions saved!')
  }

  const moveMedia = async (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= siteData.gallery.length) return
    const copy = [...siteData.gallery]
    const [moved] = copy.splice(index, 1)
    copy.splice(target, 0, moved)
    await persist({ ...siteData, gallery: copy }, 'Gallery order saved.')
  }

  if (checkingAuth) {
    return <div className="flex min-h-screen items-center justify-center bg-black text-zinc-500">Loading...</div>
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-950 p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <img src={assetUrl('/logo.png')} alt="Andrin" className="h-20 w-auto" />
            <h1 className="mt-4 flex items-center gap-2 text-2xl font-extrabold uppercase italic tracking-wide text-monster">
              <Lock size={20} /> Admin Login
            </h1>
            <p className="mt-1 text-sm text-zinc-500">Enter your password to edit site content.</p>
          </div>

          <form onSubmit={(e) => void handleLogin(e)} className="mt-8 space-y-4">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoFocus
                className="w-full rounded-lg border border-white/15 bg-black px-4 py-3 pr-11 text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {loginError && <p className="text-sm font-medium text-red-400">{loginError}</p>}

            <button
              type="submit"
              disabled={loggingIn || !password}
              className="w-full cursor-pointer rounded-lg bg-monster py-3 font-extrabold uppercase italic tracking-wider text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loggingIn ? 'Checking...' : 'Sign In'}
            </button>
          </form>

          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 text-sm font-bold italic text-zinc-500 transition-colors hover:text-white"
          >
            <ArrowLeft size={16} /> Back to Site
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black pb-24 text-zinc-200">
      {/* Admin Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <img src={assetUrl('/logo.png')} alt="Andrin" className="h-12 w-auto" />
            <span className="rounded bg-monster/15 px-2.5 py-1 text-xs font-extrabold uppercase italic tracking-wider text-monster">
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-bold italic text-white transition-colors hover:border-monster hover:text-monster"
            >
              <ArrowLeft size={16} /> View Site
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3.5 py-2 text-sm text-zinc-400 transition-colors hover:text-red-400"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Status / Error Toast */}
      {(statusMsg || errorMsg) && (
        <div className="fixed bottom-6 right-6 z-50">
          {statusMsg && (
            <div className="flex items-center gap-2 rounded-lg bg-monster px-4 py-3 text-sm font-extrabold uppercase italic text-black shadow-xl">
              <Check size={18} /> {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div className="rounded-lg border border-red-500/40 bg-zinc-950 px-4 py-3 text-sm font-semibold text-red-400 shadow-xl">
              {errorMsg}
            </div>
          )}
        </div>
      )}

      <div className="mx-auto max-w-6xl space-y-14 px-6 pt-12">
        {/* SNOWFALL TOGGLE */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <Snowflake size={20} className="text-monster" />
            <div>
              <p className="text-sm font-extrabold uppercase italic tracking-wide text-white">
                Snowfall Effect
              </p>
              <p className="text-xs text-zinc-500">Subtle snow particles behind the page content</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next: SiteData = { ...siteData, heroSnow: siteData.heroSnow === false }
              void persist(next, next.heroSnow ? 'Snowfall enabled!' : 'Snowfall disabled.')
            }}
            className={`cursor-pointer rounded-full px-5 py-2 text-xs font-extrabold uppercase italic tracking-wider transition ${
              siteData.heroSnow !== false
                ? 'bg-monster text-black'
                : 'border border-white/15 bg-black text-zinc-400 hover:text-white'
            }`}
          >
            {siteData.heroSnow !== false ? 'On' : 'Off'}
          </button>
        </div>

        {/* 1. PROFILE & BIO ("ME") */}
        <section className="rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-8">
          <h2 className="text-3xl font-extrabold uppercase italic tracking-tight text-monster">
            1. Profile &amp; Bio (Me)
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Profile picture, name, country with coat of arms, birth date (age updates automatically) &amp; riding since.
          </p>

          <form onSubmit={(e) => void handleSaveAbout(e)} className="mt-6 space-y-6">
            {/* Avatar + Rider profile fields */}
            <div className="flex flex-col gap-6 rounded-xl border border-white/10 bg-black p-5 md:flex-row md:items-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-32 w-32 overflow-hidden rounded-full border-2 border-white/15 bg-zinc-800">
                  {riderProfile.avatarUrl ? (
                    <img
                      src={assetUrl(riderProfile.avatarUrl)}
                      alt={riderProfile.fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-300 text-zinc-600">
                      <User size={48} strokeWidth={1.5} />
                    </div>
                  )}
                </div>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleAvatarUpload(e)}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    className="cursor-pointer rounded-lg border border-monster/60 px-3 py-1.5 text-xs font-extrabold uppercase italic text-monster transition hover:bg-monster hover:text-black"
                  >
                    {uploadingAvatar ? 'Uploading...' : 'Choose Photo'}
                  </button>
                  {riderProfile.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => void handleRemoveAvatar()}
                      aria-label="Remove profile picture"
                      className="cursor-pointer p-1.5 text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>

              {/* 2x2 Rider profile inputs */}
              <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase italic text-zinc-400">Name</label>
                  <input
                    type="text"
                    value={riderProfile.fullName}
                    onChange={(e) => updateProfileField('fullName', e.target.value)}
                    placeholder="Andrin Affolter"
                    className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white focus:border-monster focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center justify-between text-xs font-bold uppercase italic text-zinc-400">
                    <span>Birth Date</span>
                    {calculateAge(riderProfile.birthDate) !== null && (
                      <span className="text-monster">
                        Displays: {calculateAge(riderProfile.birthDate)}y/o
                      </span>
                    )}
                  </label>
                  <input
                    type="date"
                    value={riderProfile.birthDate}
                    onChange={(e) => updateProfileField('birthDate', e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white focus:border-monster focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase italic text-zinc-400">
                    Country &amp; Coat of Arms
                  </label>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-zinc-950">
                      <CountryCrest
                        country={riderProfile.country}
                        crestUrl={riderProfile.crestUrl}
                        className="h-6 w-auto"
                      />
                    </span>
                    <input
                      type="text"
                      value={riderProfile.country}
                      onChange={(e) => updateProfileField('country', e.target.value)}
                      placeholder="Switzerland"
                      className="min-w-0 flex-1 rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white focus:border-monster focus:outline-none"
                    />
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <input
                      ref={crestInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleCrestUpload(e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingCrest}
                      onClick={() => crestInputRef.current?.click()}
                      className="cursor-pointer text-[11px] font-bold italic text-zinc-400 hover:text-monster"
                    >
                      {uploadingCrest ? 'Uploading...' : 'Upload custom coat of arms (optional)'}
                    </button>
                    {riderProfile.crestUrl && (
                      <button
                        type="button"
                        onClick={() => void handleResetCrest()}
                        className="cursor-pointer text-[11px] text-zinc-500 hover:text-red-400"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase italic text-zinc-400">
                    Riding Since (Year or Text)
                  </label>
                  <input
                    type="text"
                    value={riderProfile.ridingSince}
                    onChange={(e) => updateProfileField('ridingSince', e.target.value)}
                    placeholder="e.g. 2019"
                    className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase italic text-zinc-400">
                Bio Text (separate paragraphs with a blank line)
              </label>
              <textarea
                rows={6}
                value={aboutText}
                onChange={(e) => setAboutText(e.target.value)}
                placeholder="Write something about yourself..."
                className="w-full rounded-xl border border-white/15 bg-black p-4 text-base leading-relaxed text-zinc-200 placeholder-zinc-600 focus:border-monster focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-monster px-5 py-2.5 text-sm font-extrabold uppercase italic tracking-wider text-black transition hover:brightness-110"
            >
              <Check size={16} /> Save Profile &amp; Bio
            </button>
          </form>
        </section>

        {/* 2. SETUP / GEAR */}
        <section className="rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-8">
          <h2 className="text-3xl font-extrabold uppercase italic tracking-tight text-monster">2. Setup / Gear</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Your current snowboard setup (board, bindings, boots, goggles, helmet, etc.) and stance.
          </p>

          <form onSubmit={(e) => void handleSaveSetup(e)} className="mt-6 space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase italic tracking-wider text-zinc-400">
                Stance (leave empty to hide)
              </label>
              <input
                type="text"
                value={siteData.stance}
                onChange={(e) => setSiteData((prev) => ({ ...prev, stance: e.target.value }))}
                placeholder="e.g. Goofy · +15° / -14°"
                className="w-full max-w-md rounded-lg border border-white/15 bg-black px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
              />
            </div>

            {setupList.length > 0 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {setupList.map((item) => (
                  <div key={item.id} className="space-y-2.5 rounded-xl border border-white/10 bg-black p-4">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) => updateGearField(item.id, 'category', e.target.value)}
                        placeholder="Category (e.g. Snowboard)"
                        className="w-40 rounded border border-white/10 bg-zinc-950 px-2.5 py-1 text-xs font-extrabold uppercase italic text-monster focus:border-monster focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleDeleteGear(item.id)}
                        aria-label="Delete item"
                        className="cursor-pointer p-1 text-zinc-500 transition-colors hover:text-red-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={item.brand}
                      onChange={(e) => updateGearField(item.id, 'brand', e.target.value)}
                      placeholder="Brand (e.g. Nitro, Union, Oakley...)"
                      className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm font-bold text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                    />
                    <input
                      type="text"
                      value={item.model}
                      onChange={(e) => updateGearField(item.id, 'model', e.target.value)}
                      placeholder="Model (e.g. Team 2024)"
                      className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:border-monster focus:outline-none"
                    />
                    <input
                      type="text"
                      value={item.specs}
                      onChange={(e) => updateGearField(item.id, 'specs', e.target.value)}
                      placeholder="Specs (e.g. 159w · Camber)"
                      className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-400 placeholder-zinc-600 focus:border-monster focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-monster px-5 py-2.5 text-sm font-extrabold uppercase italic tracking-wider text-black transition hover:brightness-110"
            >
              <Check size={16} /> Save Setup Changes
            </button>
          </form>

          {/* Add new gear item */}
          <form
            onSubmit={(e) => void handleAddGear(e)}
            className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-black p-4 sm:grid-cols-4"
          >
            <input
              type="text"
              required
              value={gearCategory}
              onChange={(e) => setGearCategory(e.target.value)}
              placeholder="Category (e.g. Boots)"
              className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
            />
            <input
              type="text"
              required
              value={gearBrand}
              onChange={(e) => setGearBrand(e.target.value)}
              placeholder="Brand"
              className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
            />
            <input
              type="text"
              value={gearModel}
              onChange={(e) => setGearModel(e.target.value)}
              placeholder="Model"
              className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={gearSpecs}
                onChange={(e) => setGearSpecs(e.target.value)}
                placeholder="Specs (optional)"
                className="min-w-0 flex-1 rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Add item"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-monster px-3.5 py-2 text-xs font-extrabold uppercase italic text-monster transition hover:bg-monster hover:text-black"
              >
                <Plus size={15} /> Add
              </button>
            </div>
          </form>
        </section>

        {/* 3. SPOTS */}
        <section className="rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-8">
          <h2 className="text-3xl font-extrabold uppercase italic tracking-tight text-monster">3. Spots</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Search for a resort/location or click directly on the map to place the green pin.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
            {/* Left side: Search + interactive map */}
            <div className="space-y-4">
              <form onSubmit={(e) => void handlePlaceSearch(e)} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search resort (e.g. Laax, Zermatt, Grindelwald...)"
                  className="flex-1 rounded-lg border border-white/15 bg-black px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={searching}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 px-4 py-2.5 text-sm font-bold text-white transition hover:border-monster hover:text-monster"
                >
                  <Search size={16} /> {searching ? '...' : 'Search'}
                </button>
              </form>

              {searchResults.length > 0 && (
                <ul className="divide-y divide-white/10 rounded-lg border border-white/15 bg-black">
                  {searchResults.map((r) => (
                    <li key={r.place_id}>
                      <button
                        type="button"
                        onClick={() => selectSearchResult(r)}
                        className="w-full cursor-pointer px-4 py-2.5 text-left text-sm text-zinc-300 transition hover:bg-zinc-900 hover:text-monster"
                      >
                        {r.display_name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="overflow-hidden rounded-xl border border-white/10">
                <div ref={pickerContainerRef} className="spots-map relative z-0 h-72 w-full sm:h-80" />
              </div>
            </div>

            {/* Right side: Form + current spots */}
            <div className="space-y-6">
              <form onSubmit={(e) => void handleAddSpot(e)} className="space-y-3 rounded-xl border border-white/10 bg-black p-4">
                <h3 className="text-sm font-extrabold uppercase italic tracking-wider text-white">
                  Add New Spot
                </h3>
                <input
                  type="text"
                  value={spotName}
                  onChange={(e) => setSpotName(e.target.value)}
                  placeholder="Spot / Resort Name (e.g. Laax)"
                  required
                  className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                />
                <input
                  type="text"
                  value={spotRegion}
                  onChange={(e) => setSpotRegion(e.target.value)}
                  placeholder="Region / Canton (e.g. Graubünden, GR)"
                  className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="any"
                    value={spotLat}
                    onChange={(e) => setSpotLat(e.target.value)}
                    placeholder="Latitude"
                    required
                    className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                  />
                  <input
                    type="number"
                    step="any"
                    value={spotLng}
                    onChange={(e) => setSpotLng(e.target.value)}
                    placeholder="Longitude"
                    required
                    className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-monster py-2.5 text-sm font-extrabold uppercase italic tracking-wider text-black transition hover:brightness-110"
                >
                  <Plus size={16} /> Add Spot
                </button>
              </form>

              <div>
                <h3 className="mb-2 text-xs font-extrabold uppercase italic tracking-wider text-zinc-500">
                  Saved Spots ({spotsList.length})
                </h3>
                {spotsList.length === 0 ? (
                  <p className="text-sm text-zinc-600">No spots added yet.</p>
                ) : (
                  <ul className="max-h-64 divide-y divide-white/10 overflow-y-auto rounded-xl border border-white/10 bg-black px-4">
                    {spotsList.map((spot, idx) => (
                      <li key={spot.id} className="flex items-center justify-between gap-2 py-3">
                        <div className="flex items-center gap-2.5">
                          <MapPin size={16} className="shrink-0 text-monster" />
                          <div>
                            <p className="text-sm font-extrabold uppercase italic text-white">{spot.name}</p>
                            <p className="text-xs text-zinc-500">{spot.region}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void moveSpot(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move up"
                            className="cursor-pointer p-1.5 text-zinc-500 hover:text-white disabled:opacity-25"
                          >
                            <ArrowUp size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void moveSpot(idx, 1)}
                            disabled={idx === siteData.spots.length - 1}
                            aria-label="Move down"
                            className="cursor-pointer p-1.5 text-zinc-500 hover:text-white disabled:opacity-25"
                          >
                            <ArrowDown size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteSpot(spot.id)}
                            aria-label={`Delete ${spot.name}`}
                            className="cursor-pointer p-1.5 text-zinc-500 transition-colors hover:text-red-400"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4. GALLERY (PHOTOS & VIDEOS) */}
        <section className="rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold uppercase italic tracking-tight text-monster">
                4. Gallery (Photos &amp; Videos)
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Supports images (JPG, PNG, WebP, GIF) and videos (MP4, MOV, WebM).
              </p>
            </div>

            {galleryList.length > 0 && (
              <button
                type="button"
                onClick={() => void handleSaveCaptions()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-monster/60 px-4 py-2 text-xs font-extrabold uppercase italic tracking-wider text-monster transition hover:bg-monster hover:text-black"
              >
                <Check size={15} /> Save Captions
              </button>
            )}
          </div>

          {/* YouTube Shorts Auto-Sync (@AndrinSnowboarding) */}
          <div className="mt-6 rounded-xl border border-white/10 bg-black p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold uppercase italic tracking-wider text-white">
                  YouTube Shorts Auto-Sync (@AndrinSnowboarding)
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Automatically shows Shorts from your YouTube channel as native videos in the Gallery.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={syncingShorts}
                  onClick={() => {
                    setSyncingShorts(true)
                    void fetchYoutubeShorts(true)
                      .then((list) => {
                        setYoutubeShorts(list)
                        flashStatus(`Synced ${list.length} YouTube ${list.length === 1 ? 'Short' : 'Shorts'}!`)
                      })
                      .finally(() => setSyncingShorts(false))
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold italic text-zinc-300 transition hover:border-monster hover:text-monster"
                >
                  <RefreshCw size={13} className={syncingShorts ? 'animate-spin' : ''} /> Sync Now
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next: SiteData = {
                      ...siteData,
                      youtubeShortsEnabled: siteData.youtubeShortsEnabled === false,
                    }
                    void persist(
                      next,
                      next.youtubeShortsEnabled ? 'YouTube Shorts enabled!' : 'YouTube Shorts hidden.',
                    )
                  }}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-extrabold uppercase italic tracking-wider transition ${
                    siteData.youtubeShortsEnabled !== false
                      ? 'bg-monster text-black'
                      : 'border border-white/15 bg-zinc-950 text-zinc-400 hover:text-white'
                  }`}
                >
                  {siteData.youtubeShortsEnabled !== false ? 'Auto-Sync On' : 'Off'}
                </button>
              </div>
            </div>

            {siteData.youtubeShortsEnabled !== false && youtubeShorts.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3 border-t border-white/10 pt-4">
                {youtubeShorts.map((short) => {
                  const isHidden = (siteData.hiddenShortIds ?? []).includes(short.youtubeId)
                  return (
                    <div
                      key={short.youtubeId}
                      className={`flex items-center gap-3 rounded-lg border p-2 pr-3 ${
                        isHidden ? 'border-white/5 bg-zinc-950/50 opacity-50' : 'border-white/10 bg-zinc-950'
                      }`}
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${short.youtubeId}/hqdefault.jpg`}
                        alt={short.title}
                        className="h-12 w-9 rounded object-cover"
                      />
                      <div className="max-w-48">
                        <p className="truncate text-xs font-bold text-white">{short.title}</p>
                        <button
                          type="button"
                          onClick={() => {
                            const current = siteData.hiddenShortIds ?? []
                            const nextHidden = isHidden
                              ? current.filter((id) => id !== short.youtubeId)
                              : [...current, short.youtubeId]
                            void persist(
                              { ...siteData, hiddenShortIds: nextHidden },
                              isHidden ? 'Short shown in Gallery.' : 'Short hidden from Gallery.',
                            )
                          }}
                          className="mt-0.5 cursor-pointer text-[11px] font-bold italic text-monster hover:underline"
                        >
                          {isHidden ? 'Show in Gallery' : 'Hide'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Drag & Drop Upload Box */}
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`mt-6 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition ${
              dragOver
                ? 'border-monster bg-monster/10'
                : 'border-white/15 bg-black hover:border-monster/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={(e) => e.target.files && void processFiles(e.target.files)}
              className="hidden"
            />
            <Upload size={34} className="text-monster" />
            <p className="mt-3 text-base font-extrabold uppercase italic text-white">
              {uploadingStatus ?? 'Drag & drop photos or videos here, or click to browse'}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Multiple files can be uploaded at once</p>
          </div>

          {/* Uploaded Media */}
          {galleryList.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {galleryList.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-black"
                >
                  <div className="relative aspect-[4/3] w-full bg-zinc-900">
                    {item.mediaType === 'video' ? (
                      <video
                        src={assetUrl(item.src)}
                        controls
                        preload="metadata"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <img
                        src={assetUrl(item.src)}
                        alt={item.caption || 'Gallery'}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-black/80 px-2 py-1 text-[11px] font-extrabold uppercase italic text-monster">
                      {item.mediaType === 'video' ? <Film size={12} /> : <ImageIcon size={12} />}
                      {item.mediaType === 'video' ? 'Video' : 'Photo'}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) => handleCaptionChange(item.id, e.target.value)}
                      placeholder="Optional caption / location..."
                      className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-1.5 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                    />

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void moveMedia(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move earlier"
                          className="cursor-pointer rounded border border-white/10 p-1.5 text-zinc-400 hover:text-white disabled:opacity-25"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void moveMedia(idx, 1)}
                          disabled={idx === siteData.gallery.length - 1}
                          aria-label="Move later"
                          className="cursor-pointer rounded border border-white/10 p-1.5 text-zinc-400 hover:text-white disabled:opacity-25"
                        >
                          <ArrowDown size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleDeleteMedia(item)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold uppercase italic text-zinc-400 transition-colors hover:text-red-400"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 5. INQUIRIES & INBOX */}
        <section className="rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-8">
          <h2 className="text-3xl font-extrabold uppercase italic tracking-tight text-monster">
            5. Inquiries &amp; Inbox
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Customize your inquiries text, direct email address, and read incoming messages.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.2fr]">
            {/* Contact Settings */}
            <form onSubmit={(e) => void handleSaveContact(e)} className="space-y-4 rounded-xl border border-white/10 bg-black p-5">
              <h3 className="text-sm font-extrabold uppercase italic tracking-wider text-white">
                Section Copy &amp; Email
              </h3>
              <div>
                <label className="mb-1 block text-xs text-zinc-500">Headline</label>
                <input
                  type="text"
                  value={contactConfig.headline}
                  onChange={(e) =>
                    setSiteData((prev) => ({
                      ...prev,
                      contact: { ...(prev.contact ?? DEFAULT_CONTACT), headline: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white focus:border-monster focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-500">Intro Text</label>
                <textarea
                  rows={3}
                  value={contactConfig.text}
                  onChange={(e) =>
                    setSiteData((prev) => ({
                      ...prev,
                      contact: { ...(prev.contact ?? DEFAULT_CONTACT), text: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white focus:border-monster focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-500">
                  Your Email Address (optional — displayed as a direct link)
                </label>
                <input
                  type="email"
                  value={contactConfig.email}
                  onChange={(e) =>
                    setSiteData((prev) => ({
                      ...prev,
                      contact: { ...(prev.contact ?? DEFAULT_CONTACT), email: e.target.value },
                    }))
                  }
                  placeholder="e.g. andrin@example.com"
                  className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-600 focus:border-monster focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-monster px-5 py-2.5 text-sm font-extrabold uppercase italic tracking-wider text-black transition hover:brightness-110"
              >
                <Check size={16} /> Save Contact Settings
              </button>
            </form>

            {/* Inbox */}
            <div className="rounded-xl border border-white/10 bg-black p-5">
              <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase italic tracking-wider text-white">
                <Inbox size={16} className="text-monster" /> Received Messages ({inquiries.length})
              </h3>

              {inquiries.length === 0 ? (
                <p className="mt-6 text-sm text-zinc-600">No inquiries received yet.</p>
              ) : (
                <ul className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-2">
                  {inquiries.map((msg) => (
                    <li key={msg.id} className="rounded-lg border border-white/10 bg-zinc-950 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="rounded bg-monster/15 px-2 py-0.5 text-[11px] font-extrabold uppercase italic text-monster">
                            {msg.topic}
                          </span>
                          <span className="ml-2 text-sm font-bold text-white">{msg.name}</span>
                        </div>
                        <span className="text-xs text-zinc-500">
                          {msg.createdAt.slice(0, 10)}
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-300">{msg.message}</p>
                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                        <a
                          href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.topic}`)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold italic text-monster hover:underline"
                        >
                          <Mail size={13} /> {msg.email}
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleDeleteInquiry(msg.id)}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
