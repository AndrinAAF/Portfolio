import crypto from 'node:crypto'
import fs from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'Andrin.Snowboard'

function expectedToken(): string {
  return crypto.createHmac('sha256', ADMIN_PASSWORD).update('andrin-portfolio-admin-v1').digest('hex')
}

function isAuthorized(req: IncomingMessage): boolean {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  const valid = expectedToken()
  if (token.length !== valid.length) return false
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(valid))
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

function readJsonBody(req: IncomingMessage, maxBytes = 2 * 1024 * 1024): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let total = 0
    req.on('data', (chunk: Buffer) => {
      total += chunk.length
      if (total > maxBytes) {
        reject(new Error('Payload too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8')
        resolve(raw ? JSON.parse(raw) : {})
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.jfif', '.png', '.webp', '.gif', '.avif', '.svg'])
const ALLOWED_VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov', '.m4v', '.ogg'])

// @AndrinSnowboarding -> Channel ID UC7IYlCosQRYoDOV8k25oQNQ -> Official Shorts Playlist UUSH7IYlCosQRYoDOV8k25oQNQ
const YOUTUBE_SHORTS_FEED_URL = 'https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH7IYlCosQRYoDOV8k25oQNQ'

type CachedShorts = {
  fetchedAt: number
  shorts: { youtubeId: string; title: string; publishedAt: string }[]
}

let shortsCache: CachedShorts | null = null

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
}

async function loadYoutubeShorts(forceRefresh: boolean): Promise<CachedShorts['shorts']> {
  const now = Date.now()
  if (!forceRefresh && shortsCache && now - shortsCache.fetchedAt < 5 * 60 * 1000) {
    return shortsCache.shorts
  }

  const res = await fetch(YOUTUBE_SHORTS_FEED_URL, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PortfolioBot/1.0)' },
  })
  if (!res.ok) {
    return shortsCache?.shorts ?? []
  }
  const xml = await res.text()
  const entries = [
    ...xml.matchAll(
      /<entry>[\s\S]*?<yt:videoId>([^<]+)<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>[\s\S]*?<published>([^<]*)<\/published>[\s\S]*?<\/entry>/g,
    ),
  ].map((m) => ({
    youtubeId: m[1].trim(),
    title: decodeXmlEntities(m[2].trim()),
    publishedAt: m[3].trim(),
  }))

  shortsCache = { fetchedAt: now, shorts: entries }
  return entries
}

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.jfif': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.ogg': 'video/ogg',
}

function portfolioApiPlugin(): Plugin {
  const rootDir = import.meta.dirname
  const publicDir = path.resolve(rootDir, 'public')
  const dataFile = path.join(publicDir, 'data', 'site.json')
  const uploadsDir = path.join(publicDir, 'uploads')
  const privateDir = path.resolve(rootDir, 'data')
  const inquiriesFile = path.join(privateDir, 'inquiries.json')

  const ensureDirs = () => {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true })
    fs.mkdirSync(uploadsDir, { recursive: true })
    fs.mkdirSync(privateDir, { recursive: true })
  }

  const attachMiddleware = (middlewares: {
    use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void
  }) => {
    ensureDirs()

    middlewares.use(async (req, res, next) => {
      const url = req.url?.split('?')[0] ?? ''

      // Hochgeladene Bilder & Videos sofort ausliefern (inkl. HTTP-Range für Video-Streaming)
      if (url.startsWith('/uploads/') && (req.method === 'GET' || req.method === 'HEAD')) {
        const fileName = path.basename(decodeURIComponent(url))
        const filePath = path.resolve(uploadsDir, fileName)
        if (!filePath.startsWith(uploadsDir) || !fs.existsSync(filePath)) {
          res.statusCode = 404
          res.end('Not found')
          return
        }
        const stat = fs.statSync(filePath)
        const ext = path.extname(fileName).toLowerCase()
        const mime = MIME_BY_EXT[ext] ?? 'application/octet-stream'
        const range = req.headers.range

        if (range) {
          const match = /bytes=(\d*)-(\d*)/.exec(range)
          const start = match?.[1] ? Number.parseInt(match[1], 10) : 0
          const end = match?.[2] ? Number.parseInt(match[2], 10) : stat.size - 1
          if (start >= stat.size || end >= stat.size || start > end) {
            res.statusCode = 416
            res.setHeader('Content-Range', `bytes */${stat.size}`)
            res.end()
            return
          }
          res.statusCode = 206
          res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`)
          res.setHeader('Accept-Ranges', 'bytes')
          res.setHeader('Content-Length', end - start + 1)
          res.setHeader('Content-Type', mime)
          if (req.method === 'HEAD') {
            res.end()
            return
          }
          fs.createReadStream(filePath, { start, end }).pipe(res)
          return
        }

        res.statusCode = 200
        res.setHeader('Content-Length', stat.size)
        res.setHeader('Content-Type', mime)
        res.setHeader('Accept-Ranges', 'bytes')
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        if (req.method === 'HEAD') {
          res.end()
          return
        }
        fs.createReadStream(filePath).pipe(res)
        return
      }

      if (!url.startsWith('/api/')) {
        next()
        return
      }

      try {
        if (url === '/api/auth' && req.method === 'POST') {
          const body = (await readJsonBody(req)) as { password?: string }
          const input = typeof body.password === 'string' ? body.password : ''
          const a = Buffer.from(input)
          const b = Buffer.from(ADMIN_PASSWORD)
          const match = a.length === b.length && crypto.timingSafeEqual(a, b)
          if (!match) {
            sendJson(res, 401, { ok: false, error: 'Wrong password.' })
            return
          }
          sendJson(res, 200, { ok: true, token: expectedToken() })
          return
        }

        if (url === '/api/auth/verify' && req.method === 'GET') {
          sendJson(res, 200, { ok: isAuthorized(req) })
          return
        }

        if (url === '/api/youtube-shorts' && req.method === 'GET') {
          const force = (req.url ?? '').includes('refresh=1')
          const shorts = await loadYoutubeShorts(force)
          sendJson(res, 200, { ok: true, shorts })
          return
        }

        if (url === '/api/site' && req.method === 'GET') {
          if (!fs.existsSync(dataFile)) {
            sendJson(res, 200, { about: [], spots: [], gallery: [] })
            return
          }
          const raw = fs.readFileSync(dataFile, 'utf-8')
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(raw)
          return
        }

        if (url === '/api/site' && req.method === 'PUT') {
          if (!isAuthorized(req)) {
            sendJson(res, 401, { ok: false, error: 'Unauthorized.' })
            return
          }
          const body = (await readJsonBody(req)) as {
            heroSnow?: unknown
            youtubeShortsEnabled?: unknown
            hiddenShortIds?: unknown
            about?: unknown
            spots?: unknown
            gallery?: unknown
            setup?: unknown
            stance?: unknown
            contact?: unknown
            riderProfile?: unknown
          }
          if (!Array.isArray(body.about) || !Array.isArray(body.spots) || !Array.isArray(body.gallery)) {
            sendJson(res, 400, { ok: false, error: 'Invalid data format.' })
            return
          }
          ensureDirs()
          const nextSite = {
            heroSnow: typeof body.heroSnow === 'boolean' ? body.heroSnow : true,
            youtubeShortsEnabled: typeof body.youtubeShortsEnabled === 'boolean' ? body.youtubeShortsEnabled : true,
            hiddenShortIds: Array.isArray(body.hiddenShortIds) ? body.hiddenShortIds : [],
            riderProfile: body.riderProfile && typeof body.riderProfile === 'object' ? body.riderProfile : {},
            about: body.about,
            spots: body.spots,
            gallery: body.gallery,
            setup: Array.isArray(body.setup) ? body.setup : [],
            stance: typeof body.stance === 'string' ? body.stance : '',
            contact: body.contact && typeof body.contact === 'object' ? body.contact : {},
          }
          fs.writeFileSync(dataFile, JSON.stringify(nextSite, null, 2), 'utf-8')
          sendJson(res, 200, { ok: true })
          return
        }

        if (url === '/api/inquiries' && req.method === 'POST') {
          const body = (await readJsonBody(req, 64 * 1024)) as {
            name?: string
            email?: string
            topic?: string
            message?: string
          }
          const name = String(body.name ?? '').trim().slice(0, 120)
          const email = String(body.email ?? '').trim().slice(0, 160)
          const topic = String(body.topic ?? 'Sponsorship').trim().slice(0, 80)
          const message = String(body.message ?? '').trim().slice(0, 4000)
          if (!name || !email || !message) {
            sendJson(res, 400, { ok: false, error: 'Please fill in all fields.' })
            return
          }
          ensureDirs()
          const existing = fs.existsSync(inquiriesFile)
            ? (JSON.parse(fs.readFileSync(inquiriesFile, 'utf-8')) as unknown[])
            : []
          const entry = {
            id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
            createdAt: new Date().toISOString(),
            name,
            email,
            topic,
            message,
          }
          fs.writeFileSync(inquiriesFile, JSON.stringify([entry, ...existing], null, 2), 'utf-8')
          sendJson(res, 200, { ok: true })
          return
        }

        if (url === '/api/inquiries' && req.method === 'GET') {
          if (!isAuthorized(req)) {
            sendJson(res, 401, { ok: false, error: 'Unauthorized.' })
            return
          }
          const list = fs.existsSync(inquiriesFile)
            ? (JSON.parse(fs.readFileSync(inquiriesFile, 'utf-8')) as unknown[])
            : []
          sendJson(res, 200, { ok: true, inquiries: list })
          return
        }

        if (url === '/api/inquiries' && req.method === 'DELETE') {
          if (!isAuthorized(req)) {
            sendJson(res, 401, { ok: false, error: 'Unauthorized.' })
            return
          }
          const body = (await readJsonBody(req)) as { id?: string }
          const list = fs.existsSync(inquiriesFile)
            ? (JSON.parse(fs.readFileSync(inquiriesFile, 'utf-8')) as { id?: string }[])
            : []
          const filtered = list.filter((item) => item.id !== body.id)
          ensureDirs()
          fs.writeFileSync(inquiriesFile, JSON.stringify(filtered, null, 2), 'utf-8')
          sendJson(res, 200, { ok: true })
          return
        }

        if (url === '/api/upload' && req.method === 'POST') {
          if (!isAuthorized(req)) {
            sendJson(res, 401, { ok: false, error: 'Unauthorized.' })
            return
          }
          const rawName = decodeURIComponent(String(req.headers['x-file-name'] ?? 'upload.bin'))
          const ext = path.extname(rawName).toLowerCase()
          const isImage = ALLOWED_IMAGE_EXTS.has(ext)
          const isVideo = ALLOWED_VIDEO_EXTS.has(ext)
          if (!isImage && !isVideo) {
            sendJson(res, 400, {
              ok: false,
              error: `File type "${ext || 'unknown'}" is not supported.`,
            })
            return
          }

          ensureDirs()
          const safeName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`
          const targetPath = path.join(uploadsDir, safeName)

          await new Promise<void>((resolve, reject) => {
            const stream = fs.createWriteStream(targetPath)
            req.pipe(stream)
            stream.on('finish', resolve)
            stream.on('error', reject)
            req.on('error', reject)
          })

          sendJson(res, 200, {
            ok: true,
            url: `/uploads/${safeName}`,
            mediaType: isVideo ? 'video' : 'image',
          })
          return
        }

        if (url === '/api/upload' && req.method === 'DELETE') {
          if (!isAuthorized(req)) {
            sendJson(res, 401, { ok: false, error: 'Unauthorized.' })
            return
          }
          const body = (await readJsonBody(req)) as { url?: string }
          const fileUrl = typeof body.url === 'string' ? body.url : ''
          if (fileUrl.startsWith('/uploads/')) {
            const base = path.basename(fileUrl)
            const resolved = path.resolve(uploadsDir, base)
            if (resolved.startsWith(uploadsDir) && fs.existsSync(resolved)) {
              fs.unlinkSync(resolved)
            }
          }
          sendJson(res, 200, { ok: true })
          return
        }

        sendJson(res, 404, { ok: false, error: 'Route nicht gefunden.' })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Serverfehler'
        sendJson(res, 500, { ok: false, error: message })
      }
    })
  }

  return {
    name: 'portfolio-admin-api',
    configureServer(server) {
      attachMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/Portfolio/' : '/',
  plugins: [react(), tailwindcss(), portfolioApiPlugin()],
  server: {
    watch: {
      ignored: [
        path.resolve(import.meta.dirname, 'public/uploads/**'),
        path.resolve(import.meta.dirname, 'public/data/**'),
        path.resolve(import.meta.dirname, 'data/**'),
      ],
    },
  },
})
