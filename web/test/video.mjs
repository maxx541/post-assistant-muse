/**
 * 影片支援的測試：純函式 + API。需要 dev server 在 BASE_URL（預設 http://localhost:4321）執行。
 * 需要 ffmpeg 產生測試用的小影片；沒有 ffmpeg 就跳過需要影片檔的部分。
 *
 * 跑法：npm run dev，另開終端機 npm run test:video
 * 建議用獨立的資料夾跑，不要碰到真的貼文：
 *   POST_DATA_DIR=<暫存資料夾> POST_SPEC_FILE=<空檔> npx nuxt dev --port 4399
 *   BASE_URL=http://localhost:4399 POST_DATA_DIR=<同一個資料夾> npm run test:video
 * （write_post.mjs 的測試要靠 POST_DATA_DIR 指到跟 server 同一個資料夾）
 */
import { promises as fs } from 'node:fs'
import http from 'node:http'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { execFileSync, spawnSync } from 'node:child_process'

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = process.env.BASE_URL || 'http://localhost:4321'
const U = rel => pathToFileURL(join(HERE, '..', 'server', 'utils', rel)).href

let pass = 0
let fail = 0
const fails = []
function ok(name, cond, extra = '') {
  if (cond) {
    pass++
    console.log(`  PASS  ${name}`)
  } else {
    fail++
    fails.push(name)
    console.log(`  FAIL  ${name} ${extra}`)
  }
}

const TMP = join(tmpdir(), 'post-studio-video-' + process.pid)
await fs.mkdir(TMP, { recursive: true })

let hasFfmpeg = true
try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
} catch {
  hasFfmpeg = false
}

// ── 1. 純函式 ────────────────────────────────────────────────────
console.log('\n### 1. 純函式')
{
  const vd = await import(U('videodl.ts'))
  ok('looksLikeVideoUrl：.mp4', vd.looksLikeVideoUrl('https://a.example/x/clip.mp4?sig=1'))
  ok('looksLikeVideoUrl：.webm', vd.looksLikeVideoUrl('https://a.example/clip.WEBM'))
  ok('looksLikeVideoUrl：圖片不算', !vd.looksLikeVideoUrl('https://a.example/clip.jpg'))
  ok('looksLikeVideoUrl：壞網址不丟例外', vd.looksLikeVideoUrl('not a url') === false)

  ok('isVideoHost：youtu.be', vd.isVideoHost('https://youtu.be/abc123'))
  ok('isVideoHost：youtube watch', vd.isVideoHost('https://www.youtube.com/watch?v=abc'))
  ok('isVideoHost：youtube 首頁不算', !vd.isVideoHost('https://www.youtube.com/'))
  ok('isVideoHost：bilibili 影片', vd.isVideoHost('https://www.bilibili.com/video/BV1xx'))
  ok('isVideoHost：IG reel', vd.isVideoHost('https://www.instagram.com/reel/Cxyz/'))
  ok('isVideoHost：IG 一般貼文不算', !vd.isVideoHost('https://www.instagram.com/p/Cxyz/'))
  ok('isVideoHost：一般新聞站不算', !vd.isVideoHost('https://news.example.com/a/1'))
  ok('wantsVideo：影片檔或影音站', vd.wantsVideo('https://a.example/a.mp4') && vd.wantsVideo('https://youtu.be/x'))

  ok('parseRange：0-99', JSON.stringify(vd.parseRange('bytes=0-99', 1000)) === '{"start":0,"end":99}')
  ok('parseRange：500-', JSON.stringify(vd.parseRange('bytes=500-', 1000)) === '{"start":500,"end":999}')
  ok('parseRange：-100（最後 100）', JSON.stringify(vd.parseRange('bytes=-100', 1000)) === '{"start":900,"end":999}')
  ok('parseRange：end 超出檔案時截到檔尾', vd.parseRange('bytes=0-5000', 1000).end === 999)
  ok('parseRange：起點超出 → invalid', vd.parseRange('bytes=2000-', 1000) === 'invalid')
  ok('parseRange：沒給 → null', vd.parseRange(undefined, 1000) === null)
  ok('parseRange：格式不認得 → null', vd.parseRange('items=0-1', 1000) === null)

  const st = await import(U('store.ts'))
  ok('isVideoFile', st.isVideoFile('01.mp4') && st.isVideoFile('a.MOV') && !st.isVideoFile('01.jpg') && !st.isVideoFile('mp4'))
  ok('extFromType：video/mp4', st.extFromType('video/mp4', 'https://x.invalid/noext') === '.mp4')
  ok('extFromType：網址副檔名優先', st.extFromType('', 'https://x.invalid/a.webm') === '.webm')
  ok('extFromType：圖片行為不變', st.extFromType('image/png') === '.png' && st.extFromType('') === '.jpg')
  ok('defaultSelection：有影片只勾第一支', JSON.stringify(st.defaultSelection(['a.jpg', 'b.mp4', 'c.mp4'])) === '[false,true,false]')
  ok('defaultSelection：沒影片維持全勾', JSON.stringify(st.defaultSelection(['a.jpg', 'b.png'])) === '[true,true]')

  const pub = await import(U('publish.ts'))
  ok('blockers：IG 只有影片可以', pub.platformBlockers('instagram', '內文', 0, 1).length === 0)
  ok('blockers：IG 什麼都沒有要擋', pub.platformBlockers('instagram', '內文', 0, 0).some(x => x.includes('一定要有圖')))
  ok('blockers：影片 + 圖片要擋', pub.platformBlockers('facebook', '內文', 2, 1).some(x => x.includes('不能放在同一則')))
  ok('blockers：兩支影片要擋', pub.platformBlockers('facebook', '內文', 0, 2).some(x => x.includes('只能帶一支影片')))
  ok('blockers：單純圖片行為不變', pub.platformBlockers('facebook', '內文', 3).length === 0)

  const meta = await import(U('meta.ts'))
  const now = meta.buildVideoParams('文', 'now')
  ok('buildVideoParams now', now.description === '文' && now.published === 'true' && !now.scheduled_publish_time)
  const at = Date.now() + 3600_000
  const sch = meta.buildVideoParams('文', 'schedule', at)
  ok(
    'buildVideoParams schedule 帶時間與 SCHEDULED',
    sch.published === 'false' && sch.scheduled_publish_time === String(Math.floor(at / 1000)) && sch.unpublished_content_type === 'SCHEDULED'
  )
  const dr = meta.buildVideoParams('文', 'draft')
  ok('buildVideoParams draft', dr.published === 'false' && !dr.scheduled_publish_time && !dr.unpublished_content_type)
}

// ── 2. API ───────────────────────────────────────────────────────
console.log('\n### 2. API（上傳、串流、下載、發佈擋下）')
let serverUp = true
try {
  await fetch(BASE, { signal: AbortSignal.timeout(3000) })
} catch {
  serverUp = false
  console.log(`  略過：連不到 ${BASE}（要測 API 請先啟動 dev server）`)
}

const enc = encodeURIComponent
async function j(method, path, body) {
  const r = await fetch(BASE + path, {
    method,
    headers: body ? { 'content-type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  })
  const text = await r.text()
  let data = text
  try {
    data = JSON.parse(text)
  } catch {
    /* 不是 JSON */
  }
  return { status: r.status, data }
}

if (serverUp && hasFfmpeg) {
  const vid = join(TMP, 'clip.mp4')
  const png = join(TMP, 'pic.png')
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=duration=3:size=640x360:rate=30', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=3', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', vid])
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=size=320x240', '-frames:v', '1', png])
  const vbuf = await fs.readFile(vid)

  // 本機檔案伺服器：有副檔名的、沒副檔名的（逼它走 yt-dlp）、假裝是影片的 HTML
  const srv = http.createServer((req, res) => {
    if (req.url === '/clip.mp4') {
      res.writeHead(200, { 'content-type': 'video/mp4', 'content-length': vbuf.length })
      res.end(vbuf)
    } else if (req.url === '/watch') {
      res.writeHead(200, { 'content-type': 'video/mp4', 'content-length': vbuf.length })
      res.end(vbuf)
    } else if (req.url === '/fake.mp4') {
      res.writeHead(200, { 'content-type': 'text/html' })
      res.end('<html>not a video</html>')
    } else {
      res.writeHead(404)
      res.end()
    }
  })
  await new Promise(r => srv.listen(0, '127.0.0.1', r))
  const FIX = `http://127.0.0.1:${srv.address().port}`

  // Facebook 影片上傳走 FormData + 延遲讀檔的 Blob。用本機伺服器確認真的送得出去（不連 Meta）
  {
    // meta.ts 靠 Nitro 的 auto-import 取得這兩個；直接 import 時自己補
    globalThis.MAX_VIDEO_BYTES = 900 * 1024 * 1024
    globalThis.createError = o => Object.assign(new Error(o.message), o)
    const meta = await import(U('meta.ts'))
    const { blob, name, size } = await meta.videoBlob(vid)
    ok('videoBlob：大小與型別', size === vbuf.length && blob.size === size && blob.type === 'video/mp4' && name === 'clip.mp4')
    let got = 0
    let ct = ''
    const sink = http.createServer((req, res) => {
      ct = req.headers['content-type'] || ''
      req.on('data', c => (got += c.length))
      req.on('end', () => res.end('{"id":"1"}'))
    })
    await new Promise(r => sink.listen(0, '127.0.0.1', r))
    const form = new FormData()
    form.append('description', '文')
    form.append('source', blob, name)
    const r = await fetch(`http://127.0.0.1:${sink.address().port}/page/videos`, { method: 'POST', body: form })
    ok('影片以 multipart 串流送出', r.status === 200 && got >= size && /multipart\/form-data/.test(ct), `got=${got}`)
    sink.close()
    globalThis.MAX_VIDEO_BYTES = 1000
    let msg = ''
    try {
      await meta.videoBlob(vid)
    } catch (e) {
      msg = e.message
    }
    ok('超過大小上限 → 擋下並說明', /超過/.test(msg), msg)
    globalThis.MAX_VIDEO_BYTES = 900 * 1024 * 1024
  }

  const title = '自動測試-影片貼文'
  const created = await j('POST', '/api/posts', { title, category: '情報', postType: '活動招募', platforms: ['facebook', 'instagram'] })
  const pid = created.data?.id
  ok('建立貼文', created.status === 200 && !!pid)

  try {
    // 上傳（multipart）
    {
      const fd = new FormData()
      fd.append('f0', new Blob([vbuf], { type: 'video/mp4' }), 'clip.mp4')
      const r = await fetch(`${BASE}/api/posts/${enc(pid)}/images`, { method: 'POST', body: fd })
      const d = await r.json()
      ok('上傳影片 → 存成 .mp4', r.status === 200 && d.added?.[0]?.endsWith('.mp4'), JSON.stringify(d).slice(0, 200))
      const post = d.post
      const entry = post?.images?.find(i => i.file === d.added?.[0])
      ok('影片進了 post.images 且預設勾選', !!entry && entry.selected === true)
    }
    const get = async () => (await j('GET', `/api/posts/${enc(pid)}`)).data
    let post = await get()
    const mp4 = post.images.find(i => i.file.endsWith('.mp4'))?.file

    // 串流
    {
      const url = `${BASE}/api/media/posts/${enc(pid)}/${mp4}`
      const full = await fetch(url)
      const buf = Buffer.from(await full.arrayBuffer())
      ok('媒體 API：影片整檔 200 + video/mp4', full.status === 200 && full.headers.get('content-type') === 'video/mp4' && buf.length === vbuf.length)
      ok('媒體 API：宣告 accept-ranges', full.headers.get('accept-ranges') === 'bytes')
      const part = await fetch(url, { headers: { range: 'bytes=0-99' } })
      const pb = Buffer.from(await part.arrayBuffer())
      ok('媒體 API：Range → 206', part.status === 206 && pb.length === 100)
      ok('媒體 API：content-range 正確', part.headers.get('content-range') === `bytes 0-99/${vbuf.length}`)
      ok('媒體 API：Range 內容與原檔一致', pb.equals(vbuf.subarray(0, 100)))
      const tail = await fetch(url, { headers: { range: 'bytes=-50' } })
      ok('媒體 API：尾端 Range', (await tail.arrayBuffer()).byteLength === 50 && tail.status === 206)
      const bad = await fetch(url, { headers: { range: `bytes=${vbuf.length + 10}-` } })
      ok('媒體 API：超出範圍 → 416', bad.status === 416)
    }

    // 從網址下載：直連檔
    {
      const r = await j('POST', `/api/posts/${enc(pid)}/images`, { urls: [`${FIX}/clip.mp4`] })
      ok('網址是 .mp4 → 直連下載', r.status === 200 && r.data.added?.length === 1 && r.data.added[0].endsWith('.mp4') && r.data.failed.length === 0, JSON.stringify(r.data).slice(0, 300))
    }
    // 假影片（HTML）：要擋下並說原因
    {
      const r = await j('POST', `/api/posts/${enc(pid)}/images`, { urls: [`${FIX}/fake.mp4`], video: true })
      ok('網址不是真的影片 → 失敗並說明', r.status === 200 && r.data.added.length === 0 && r.data.failed.length === 1 && /影片|video|Unsupported|HTML/i.test(r.data.failed[0].reason), JSON.stringify(r.data.failed))
    }
    // yt-dlp 路徑：沒有副檔名、靠 video:true
    {
      const chk = spawnSync('python', ['-X', 'utf8', join(HERE, '..', '..', 'tools', 'video_dl.py'), '--check'], { encoding: 'utf8' })
      let hasYt = false
      try {
        hasYt = JSON.parse(chk.stdout).ytdlp === true
      } catch {
        /* 沒裝 */
      }
      if (hasYt) {
        const r = await j('POST', `/api/posts/${enc(pid)}/images`, { urls: [`${FIX}/watch`], video: true })
        ok('video:true 且網址沒副檔名 → 走 yt-dlp', r.status === 200 && r.data.added?.length === 1 && /\.(mp4|mkv|webm|mov)$/.test(r.data.added[0]), JSON.stringify(r.data).slice(0, 300))
      } else {
        console.log('  略過：沒裝 yt-dlp，不測 yt-dlp 路徑')
      }
    }

    // 影片 + 圖片 同時勾 → 發佈要擋下（擋在呼叫 Meta 之前，不會真的發出去）
    {
      const fd = new FormData()
      fd.append('f0', new Blob([await fs.readFile(png)], { type: 'image/png' }), 'pic.png')
      await fetch(`${BASE}/api/posts/${enc(pid)}/images`, { method: 'POST', body: fd })
      post = await get()
      const body = '【情報】自動測試-影片貼文\n這是一段測試內文。\n（來源：測試）\n#galgame'
      await j('PUT', `/api/posts/${enc(pid)}/variants/v1`, { label: '測試版', platform: 'facebook', locked: false, body })
      // 全部勾起來：一支以上影片 + 圖片
      await j('PUT', `/api/posts/${enc(pid)}`, { images: post.images.map(i => ({ ...i, selected: true })) })
      const r = await j('POST', '/api/meta/publish', { postId: pid, variantId: 'v1', platform: 'facebook', fbMode: 'now' })
      ok('影片與圖片同時勾 → 400 不發佈', r.status === 400 && /不能放在同一則|只能帶一支影片/.test(JSON.stringify(r.data)), JSON.stringify(r.data).slice(0, 300))

      // 排程端點也要擋
      const s = await j('POST', '/api/schedule', { postId: pid, variantId: 'v1', platforms: ['facebook'], at: new Date(Date.now() + 3600_000).toISOString() })
      ok('排程端點同樣擋下', s.status === 400 && /不能放在同一則|只能帶一支影片/.test(JSON.stringify(s.data)), JSON.stringify(s.data).slice(0, 300))
    }
  } finally {
    await j('DELETE', `/api/posts/${enc(pid)}`)
    srv.close()
  }

  // ── 3. write_post.mjs：素材含影片 → 預設只勾影片 ──
  console.log('\n### 3. tools/write_post.mjs 帶影片')
  const dataDir = process.env.POST_DATA_DIR
  if (!dataDir) {
    console.log('  略過：沒設 POST_DATA_DIR（要跟 server 指到同一個資料夾，且不能是真的資料）')
  } else {
    const imgs = join(TMP, 'imgs')
    await fs.mkdir(imgs, { recursive: true })
    await fs.copyFile(png, join(imgs, '01.png'))
    await fs.copyFile(vid, join(imgs, '02.mp4'))
    const scrape = { url: '', finalUrl: '', text: '自動測試-影片素材 內文', author: '測試', handle: '', createdAt: '', downloaded: ['01.png', '02.mp4'], links: [] }
    await fs.writeFile(join(TMP, 'scrape.json'), JSON.stringify(scrape), 'utf8')
    const tool = join(HERE, '..', '..', 'tools', 'write_post.mjs')
    const env = { ...process.env, POST_DATA_DIR: dataDir }
    const add = spawnSync('node', [tool, 'add', join(TMP, 'scrape.json'), imgs], { encoding: 'utf8', env })
    const mid = /已加入素材：(.+?)（/.exec(add.stdout)?.[1]
    ok('add 帶影片的素材', !!mid && /2 張圖/.test(add.stdout), add.stdout + add.stderr)
    const show = spawnSync('node', [tool, 'show', mid], { encoding: 'utf8', env })
    ok('show 標出影片', /02\.mp4（影片）/.test(show.stdout), show.stdout)
    const draft = {
      title: '自動測試-影片素材 標題',
      category: '情報',
      postType: '活動招募',
      missing: [],
      variants: [{ label: 'A', platform: 'facebook', note: '', body: '【情報】自動測試-影片素材\n內文。\n（來源：測試）\n#galgame' }]
    }
    await fs.writeFile(join(TMP, 'draft.json'), JSON.stringify(draft), 'utf8')
    const wr = spawnSync('node', [tool, 'write', join(TMP, 'draft.json'), mid], { encoding: 'utf8', env })
    const postId = /已寫入貼文：(.+)/.exec(wr.stdout)?.[1]?.trim()
    ok('write 成功', !!postId, wr.stdout + wr.stderr)
    if (postId) {
      const p = (await j('GET', `/api/posts/${enc(postId)}`)).data
      const sel = (p.images || []).filter(i => i.selected).map(i => i.file)
      ok('有影片時預設只勾影片', sel.length === 1 && sel[0].endsWith('.mp4'), JSON.stringify(p.images))
      ok('圖片仍保留（只是沒勾）', (p.images || []).some(i => i.file.endsWith('.png') && !i.selected))
      await j('DELETE', `/api/posts/${enc(postId)}`)
    }
    if (mid) await j('DELETE', `/api/inbox/${enc(mid)}`)
  }
} else if (serverUp) {
  console.log('  略過：沒有 ffmpeg，無法產生測試影片')
}

await fs.rm(TMP, { recursive: true, force: true }).catch(() => {})
console.log(`\n${pass} 通過，${fail} 失敗`)
if (fail) {
  console.log('失敗項目：\n  - ' + fails.join('\n  - '))
  process.exit(1)
}
