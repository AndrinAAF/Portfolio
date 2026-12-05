import { assetUrl } from '../data/siteStore'

type Props = {
  country: string
  crestUrl?: string
  className?: string
}

export default function CountryCrest({ country, crestUrl, className = 'h-7 w-auto' }: Props) {
  if (crestUrl) {
    return <img src={assetUrl(crestUrl)} alt={`${country} coat of arms`} className={`${className} object-contain`} />
  }

  const normalized = country.trim().toLowerCase()
  const isSwiss =
    normalized === 'switzerland' ||
    normalized === 'schweiz' ||
    normalized === 'suisse' ||
    normalized === 'svizzera' ||
    normalized === 'ch'

  if (isSwiss) {
    // Offizielles Schweizerwappen (roter Wappenschild mit freistehendem weissem Kreuz)
    return (
      <svg
        viewBox="0 0 24 26"
        className={className}
        aria-label="Swiss coat of arms"
        role="img"
      >
        <path
          d="M2.5 1.5h19v11.2c0 6.4-9.5 11.5-9.5 11.5S2.5 19.1 2.5 12.7V1.5Z"
          fill="#DA291C"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1"
        />
        <path d="M10.2 5.6h3.6v4.6h4.6v3.6h-4.6v4.6h-3.6v-4.6H5.6V10.2h4.6V5.6Z" fill="#FFFFFF" />
      </svg>
    )
  }

  // Neutrales Wappenschild-Fallback für andere Länder (sofern kein eigenes Wappen hochgeladen wurde)
  return (
    <svg viewBox="0 0 24 26" className={className} aria-hidden="true">
      <path
        d="M2.5 1.5h19v11.2c0 6.4-9.5 11.5-9.5 11.5S2.5 19.1 2.5 12.7V1.5Z"
        fill="#27272a"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="1.2"
      />
    </svg>
  )
}
