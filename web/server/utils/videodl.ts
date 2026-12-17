import { createWriteStream, promises as fs } from 'node:fs'
import { join, extname } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

/**
 * 影片下載。三條路，依序試：
 *   1. 網址本身就是影片檔（.mp4／.mov…或 Content-Type 是 video/*）→ 直接抓
 *   2. 頁面有 og:video 這類指定的影片檔 → 當成 1
 *   3. 影音站（YouTube、X、Bilibili、IG Reels…）→ 交給 tools/video_dl.py（yt-dlp）
 * 下載進素材／貼文的 images/ 資料夾，跟圖片一起管（見 store.ts 的 VIDEO_EXT）。
 *
 * 純判斷函式（isVideoHost 等）不依賴 Nitro auto-import，npm test 可以直接載入。
 */

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'

const VIDEO_FILE = /\.(mp4|mov|m4v|webm)$/i

/** 網址路徑本身像影片檔 */
export function looksLikeVideoUrl(url: string): boolean {
  try {
    return VIDEO_FILE.test(new URL(url).pathname)
  } catch {
    return false
  }
}

/** yt-dlp 認得、而且連結本身就是「一支影片」的網站。只看網址，不連網 */
export function isVideoHost(url: string): boolean {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return false
  }
  const h = u.hostname.replace(/^www\./, '').toLowerCase()
  const p = u.pathname
  if (h === 'youtu.be') return true
  if (h === 'youtube.com' || h === 'm.youtube.com') return /^\/(watch|shorts|live)\b/.test(p)
  if (h === 'bilibili.com' || h === 'm.bilibili.com') return /^\/video\//.test(p)
  if (h === 'b23.tv') return true
  if (h === 'nico.ms') return true
  if (h === 'nicovideo.jp') return /^\/watch\//.test(p)
  if (h === 'vimeo.com') return /^\/\d+/.test(p)
  if (h === 'tiktok.com' || h.endsWith('.tiktok.com')) return /\/video\//.test(p)
  if (h === 'instagram.com') return /^\/(reel|reels|tv)\//.test(p) || /^\/[^/]+\/(reel|tv)\//.test(p)
  if (h === 'fb.watch') return true
  if (h === 'facebook.com' || h === 'm.facebook.com') return /^\/(reel|watch)\b|\/videos\//.test(p)
  return false
}

/** 這個網址應該當影片處理嗎？直接的影片檔或已知影音站 */
export function wantsVideo(url: string): boolean {
  return looksLikeVideoUrl(url) || isVideoHost(url)
}

export interface VideoDownload {
  /** 存進資料夾的檔名 */
  file: string
  /** 標題、長度等，抓得到才有 */
  title: string
  duration: number
  size: number
  via: 'direct' | 'ytdlp'
}

/** 下一個沒用過的流水號檔名。跟 store.ts 的 nextImageName 同規則，這裡自帶一份讓模組可獨立載入 */
async function nextName(dir: string, ext: string): Promise<string> {
  await fs.mkdir(dir, { recursive: true })
  const files = await fs.readdir(dir).catch(() => [] as string[])
  const used = new Set(files.map(f => f.slice(0, f.length - extname(f).length)))
  let n = 1
  while (used.has(String(n).padStart(2, '0'))) n++
  return String(n).padStart(2, '0') + ext
}

const MAX_BYTES = 900 * 1024 * 1024

/** 直接下載影片檔。串流寫檔，不整個讀進記憶體；超過上限就中止並刪掉 */
export async function downloadVideoDirect(url: string, destDir: string, referer = ''): Promise<VideoDownload> {
  const res = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'video/*,*/*', ...(referer ? { referer } : {}) },
    redirect: 'follow',
    signal: AbortSignal.timeout(15 * 60_000)
  })
  if (!res.ok || !res.body) throw new Error('下載失敗 HTTP ' + res.status)
  const type = (res.headers.get('content-type') || '').split(';')[0]!.trim().toLowerCase()
  const byUrl = (() => {
    try {
      return extname(new URL(url).pathname).toLowerCase()
    } catch {
      return ''
    }
  })()
  const typeExt: Record<string, string> = {
    'video/mp4': '.mp4',
    'video/quicktime': '.mov',
    'video/x-m4v': '.m4v',
    'video/webm': '.webm'
  }
  const ext = typeExt[type] || (VIDEO_FILE.test(byUrl) ? byUrl : '')
  if (!ext) throw new Error(`這不是影片檔（Content-Type：${type || '未知'}）`)
  const len = Number(res.headers.get('content-length') || 0)
  if (len > MAX_BYTES) throw new Error(`影片 ${Math.round(len / 1048576)} MB，超過上限 ${MAX_BYTES / 1048576} MB`)

  const name = await nextName(destDir, ext)
  const dest = join(destDir, name)
  let got = 0
  const src = Readable.fromWeb(res.body as never)
  src.on('data', (c: Buffer) => {
    got += c.length
    if (got > MAX_BYTES) src.destroy(new Error(`影片超過上限 ${MAX_BYTES / 1048576} MB，已中止`))
  })
  try {
    await pipeline(src, createWriteStream(dest))
  } catch (e) {
    await fs.rm(dest, { force: true }).catch(() => {})
    throw e
  }
  if (got < 10 * 1024) {
    await fs.rm(dest, { force: true }).catch(() => {})
    throw new Error('檔案太小，不像是有效的影片')
  }
  return { file: name, title: '', duration: 0, size: got, via: 'direct' }
}

/** 用 yt-dlp 抓影音站的影片。先下載到暫存資料夾，再用流水號搬進去 */
export async function downloadVideoYtdlp(url: string, destDir: string, signal?: AbortSignal): Promise<VideoDownload> {
  const tmp = join(destDir, '.video-tmp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7))
  await fs.mkdir(tmp, { recursive: true })
  try {
    const d = (await callPythonScript('video_dl.py', ['--url', url, '--out', tmp], 12 * 60_000, signal)) as unknown as {
      error?: string
      message?: string
      file?: string
      path?: string
      title?: string
      duration?: number
      size?: number
    }
    if (d.error || !d.file) {
      throw new Error(d.message || d.error || 'yt-dlp 沒有回傳檔案')
    }
    const from = d.path && (await fs.stat(d.path).then(() => true, () => false)) ? d.path : join(tmp, d.file)
    const ext = extname(d.file).toLowerCase() || '.mp4'
    const name = await nextName(destDir, ext)
    await fs.rename(from, join(destDir, name))
    return { file: name, title: d.title || '', duration: Number(d.duration) || 0, size: Number(d.size) || 0, via: 'ytdlp' }
  } finally {
    await fs.rm(tmp, { recursive: true, force: true }).catch(() => {})
  }
}

/** 單一入口：直接的影片檔走直連，其他當影音站交給 yt-dlp。失敗丟例外，訊息可以直接給人看 */
export async function downloadVideo(url: string, destDir: string, referer = ''): Promise<VideoDownload> {
  if (looksLikeVideoUrl(url)) {
    try {
      return await downloadVideoDirect(url, destDir, referer)
    } catch (e) {
      // 直連失敗（要登入、要 cookie）時再讓 yt-dlp 試一次
      try {
        return await downloadVideoYtdlp(url, destDir)
      } catch {
        throw e
      }
    }
  }
  return await downloadVideoYtdlp(url, destDir)
}

/**
 * 素材抓取後，把影片一併抓下來。回傳存下的檔名與要補進 warning 的訊息。
 * 影片抓不到不影響素材本身（跟圖片一樣），只是在 warning 說清楚。
 *   sc.videos     頁面 og:video 之類指定的影片檔網址
 *   sc.hasVideo   推文確定有影片
 * 一則素材最多收一支影片：平台一則貼文只能帶一支。
 */
export async function collectVideos(
  sc: Record<string, unknown>,
  destDir: string,
  pageUrl: string
): Promise<{ files: string[]; warnings: string[] }> {
  const files: string[] = []
  const warnings: string[] = []
  const direct = Array.isArray(sc.videos) ? (sc.videos as string[]).filter(Boolean) : []
  const want = direct.length > 0 || !!sc.hasVideo || isVideoHost(pageUrl)
  if (!want) return { files, warnings }

  const errors: string[] = []
  for (const u of direct.slice(0, 2)) {
    try {
      files.push((await downloadVideoDirect(u, destDir, pageUrl)).file)
      return { files, warnings }
    } catch (e) {
      errors.push((e as Error).message)
    }
  }
  try {
    files.push((await downloadVideoYtdlp(pageUrl, destDir)).file)
  } catch (e) {
    errors.push((e as Error).message)
    warnings.push('影片沒抓到：' + errors.join('；'))
  }
  return { files, warnings }
}

/**
 * 解析 Range: bytes=a-b。只處理單一範圍（<video> 拖進度條用的就是這種）。
 * 純函式，npm test 直接測。回傳 null 表示沒給或格式不認得（照整檔回），
 * 'invalid' 表示範圍超出檔案（要回 416）。
 */
export function parseRange(header: string | undefined, size: number): { start: number; end: number } | 'invalid' | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec((header || '').trim())
  if (!m) return null
  const [, a, b] = m
  if (a === '' && b === '') return null
  let start: number
  let end: number
  if (a === '') {
    // bytes=-500：最後 500 個位元組
    const n = Number(b)
    if (!n) return 'invalid'
    start = Math.max(0, size - n)
    end = size - 1
  } else {
    start = Number(a)
    end = b === '' ? size - 1 : Math.min(Number(b), size - 1)
  }
  if (!Number.isFinite(start) || start >= size || start > end) return 'invalid'
  return { start, end }
}
