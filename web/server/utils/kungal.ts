/**
 * 鲲 Galgame（kungal.com）情報頁的轉接器。
 *
 * 站方有 RSS，但沒有圖，同一篇彙整拆出來的多則情報還共用同一個原文網址
 * （照網址去重會只剩一則）。列表頁內嵌的資料（__NUXT_DATA__）有封面圖與
 * 每則自己的編號，所以讀列表頁。/api 被 robots.txt 擋掉，不走那條。
 *
 * 解析不到東西時回空陣列，讓呼叫端退回一般的 RSS 流程。
 */
import type { FeedItem } from './feed'

const BASE = 'https://www.kungal.com'

export function isKungal(url: string): boolean {
  try {
    const u = new URL(url)
    // 只接情報頁與首頁；使用者自己填 /rss/*.xml 時照 RSS 走
    return /^(www\.)?kungal\.com$/i.test(u.hostname) && /^\/(news\/?)?$/.test(u.pathname)
  } catch {
    return false
  }
}

/** 情報列表頁網址。使用者網址上的 lane 參數照用，沒給就看 news */
export function kungalListUrl(url: string): string {
  const lane = new URL(url).searchParams.get('lane') || 'news'
  return `${BASE}/news?lane=${encodeURIComponent(lane)}`
}

/**
 * __NUXT_DATA__ 是一個扁平陣列，物件的欄位值是「陣列裡第幾格」。
 */
export function parseKungal(html: string, limit = 20): FeedItem[] {
  const raw = /<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i.exec(String(html || ''))?.[1]
  if (!raw) return []
  let data: unknown[]
  try {
    data = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(data)) return []

  const isObj = (v: unknown): v is Record<string, number> => !!v && typeof v === 'object' && !Array.isArray(v)
  const get = (o: Record<string, number>, k: string): unknown => data[o[k] as number]
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

  const out: FeedItem[] = []
  for (const row of data) {
    if (!isObj(row) || get(row, 'object') !== 'news_item') continue
    const id = str(get(row, 'id')) || String(get(row, 'id') ?? '')
    const title = str(get(row, 'title'))
    if (!/^\d+$/.test(id) || !title) continue

    // 月幕轉載的每則有自己的原文網址，直接用它，才能跟月幕那個來源互相去重。
    // 其他來源可能多則共用一篇彙整，改用本站的單則頁面。
    const source = str(get(row, 'source_url'))
    const link = get(row, 'news_source') === 'ymgal' && /^https?:\/\//i.test(source) ? source : `${BASE}/news/${id}`

    const banner = get(row, 'banner')
    const image = isObj(banner) ? str(get(banner, 'url')) : ''
    const at = Date.parse(str(get(row, 'published_at')))

    out.push({
      title,
      link,
      postedAt: Number.isFinite(at) ? new Date(at).toISOString() : '',
      summary: str(get(row, 'preview')).slice(0, 600),
      image: /^https:\/\//i.test(image) ? image : '',
      categories: []
    })
  }
  out.sort((a, b) => b.postedAt.localeCompare(a.postedAt))
  return out.slice(0, limit)
}
