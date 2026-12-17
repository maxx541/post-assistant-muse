/**
 * 圖片與影片放同一個資料夾，用副檔名分辨。
 * 這份跟 server/utils/store.ts 的 VIDEO_EXT 要一起改。
 */
export const VIDEO_NAME = /\.(mp4|mov|m4v|webm)$/i

export function isVideoName(name: string): boolean {
  return VIDEO_NAME.test(String(name || ''))
}

/** 上傳時要收的檔案：圖片與影片 */
export function isMediaFileObj(f: File): boolean {
  return f.type.startsWith('image/') || f.type.startsWith('video/') || isVideoName(f.name)
}

export function mediaCountText(files: string[]): string {
  const v = files.filter(isVideoName).length
  const i = files.length - v
  return [i ? `${i} 張圖` : '', v ? `${v} 支影片` : ''].filter(Boolean).join('、') || '沒有檔案'
}
