export default function MountainDivider() {
  return (
    // Berg-Trenner zwischen Seiteninhalt und Footer (ohne eigenen z-index, damit z-[2] unten auch den Schneefall weich ausblendet)
    <div className="pointer-events-none relative w-full overflow-hidden select-none">
      <img
        src="/mountains.jpg"
        alt=""
        aria-hidden="true"
        className="block h-auto min-h-40 w-full object-cover object-bottom"
      />
      {/* Übergang oben & unten zu Schwarz (unten z-[2], damit auch der Schnee sanft ins Schwarz zum Footer ausläuft) */}
      <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-black to-transparent" />
      <div className="absolute inset-x-0 bottom-0 z-[2] h-1/2 bg-gradient-to-b from-transparent via-black/70 to-black" />
    </div>
  )
}
