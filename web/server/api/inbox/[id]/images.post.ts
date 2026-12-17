import { promises as fs } from 'node:fs'
import { join } from 'node:path'

/**
 * 素材補圖與補影片：multipart 上傳（拖曳／Ctrl+V），或 { urls: [] } 從網址下載。
 * 影片的判斷規則同貼文那支（副檔名、已知影音站，或 video: true）。
 */
export default defineEventHandler(async event => {
  const id = safeSegment(getRouterParam(event, 'id') || '')
  const m = await loadMaterial(id)
  if (!m) throw createError({ statusCode: 404, message: '找不到這則素材' })
  const imgDir = join(inboxDir(), id, 'images')
  await ensureDir(imgDir)

  const added: string[] = []
  const failed: { url: string; reason: string }[] = []
  const type = getHeader(event, 'content-type') || ''

  if (type.includes('multipart/form-data')) {
    for (const part of (await readMultipartFormData(event)) || []) {
      if (!part.filename || !part.data?.length) continue
      const ext = extFromType(part.type || '', part.filename)
      if (VIDEO_EXT.has(ext) && part.data.length > MAX_VIDEO_BYTES) {
        failed.push({ url: part.filename, reason: `影片超過 ${MAX_VIDEO_BYTES / 1048576} MB 上限` })
        continue
      }
      const name = await nextImageName(imgDir, ext)
      await fs.writeFile(join(imgDir, name), part.data)
      added.push(name)
    }
  } else {
    const body = await readBody<{ urls?: string[]; video?: boolean }>(event)
    for (const url of body?.urls || []) {
      try {
        const ref = m.finalUrl || m.url
        added.push(
          body?.video || wantsVideo(url) ? (await downloadVideo(url, imgDir, ref)).file : await downloadImage(url, imgDir, ref)
        )
      } catch (e) {
        failed.push({ url, reason: (e as Error).message })
      }
    }
    const twimg = failed.filter(f => isTwimg(f.url)).map(f => f.url)
    if (twimg.length) {
      try {
        const r = await downloadViaX(twimg, imgDir)
        added.push(...r.added)
      } catch {
        /* 保留原本的失敗訊息 */
      }
    }
  }

  m.images = [...m.images, ...added]
  await saveMaterial(m)
  return { added, failed, material: m }
})
