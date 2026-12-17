import { join } from 'node:path'

/**
 * 回傳貼文或素材的圖片資料夾完整路徑，給前端的「複製資料夾連結」按鈕用。
 * 路徑規則跟 open-folder.post.ts 一致（預設是 images 子資料夾）。
 */
export default defineEventHandler(async event => {
  const q = getQuery(event) as { kind?: string; id?: string; sub?: string }
  const id = safeSegment(String(q.id || ''))
  const base = q.kind === 'inbox' ? inboxDir() : postsDir()
  const dir = q.sub === '' ? join(base, id) : join(base, id, 'images')
  if (!(await exists(dir))) throw createError({ statusCode: 404, message: '資料夾不存在：' + dir })
  return { dir }
})
