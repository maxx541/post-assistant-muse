#!/usr/bin/env python3
"""用 yt-dlp 把一個網址的影片下載成 mp4（H.264 + AAC），給貼文工作台當素材。

用法：
  py tools/video_dl.py --url <網址> --out <資料夾>     下載，stdout 輸出單行 JSON
  py tools/video_dl.py --check                          只檢查 yt-dlp 與 ffmpeg 有沒有裝

輸出（成功）：{"file": "<檔名>", "path": "...", "title": "...", "duration": 秒, "width": ..., "height": ..., "size": 位元組}
輸出（失敗）：{"error": "<代碼>", "message": "<給人看的原因>"}，exit code 非 0

為什麼是 H.264 + AAC：Facebook／Instagram／Threads 都只穩定吃這個組合，
所以挑格式時優先找 avc1 + mp4a，找不到才退回最佳，由上傳端再提醒。
"""
import argparse
import json
import os
import shutil
import sys

# 不下載超過這個大小的檔案（Graph API 單次上傳約 1 GB，留餘裕）
MAX_BYTES = 900 * 1024 * 1024
FORMAT = (
    "bv*[vcodec^=avc1][height<=1080]+ba[acodec^=mp4a]"
    "/b[vcodec^=avc1][ext=mp4][height<=1080]"
    "/bv*[height<=1080]+ba"
    "/b[height<=1080]/b"
)


def out(obj, code=0):
    sys.stdout.write(json.dumps(obj, ensure_ascii=False) + "\n")
    sys.stdout.flush()
    sys.exit(code)


def need_ytdlp():
    try:
        import yt_dlp  # noqa: F401
    except ImportError:
        out(
            {
                "error": "no_ytdlp",
                "message": "還沒安裝 yt-dlp。執行：py -m pip install -U yt-dlp",
            },
            2,
        )


def cmd_check():
    info = {"ytdlp": False, "ffmpeg": shutil.which("ffmpeg") is not None, "version": ""}
    try:
        import yt_dlp

        info["ytdlp"] = True
        info["version"] = yt_dlp.version.__version__
    except ImportError:
        pass
    out(info)


def cmd_download(url, out_dir):
    need_ytdlp()
    import yt_dlp

    os.makedirs(out_dir, exist_ok=True)
    opts = {
        "format": FORMAT,
        "merge_output_format": "mp4",
        "outtmpl": os.path.join(out_dir, "%(id).80B.%(ext)s"),
        "noplaylist": True,
        "quiet": True,
        "no_warnings": True,
        "noprogress": True,
        "max_filesize": MAX_BYTES,
        "retries": 3,
        "restrictfilenames": True,
        "windowsfilenames": True,
        "socket_timeout": 30,
    }
    try:
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = ydl.extract_info(url, download=True)
            if info is None:
                out({"error": "no_info", "message": "yt-dlp 沒有取得影片資訊"}, 1)
            if "entries" in info and info["entries"]:
                info = info["entries"][0]
            path = None
            for d in info.get("requested_downloads") or []:
                if d.get("filepath"):
                    path = d["filepath"]
            if not path:
                path = ydl.prepare_filename(info)
                base, _ = os.path.splitext(path)
                if os.path.exists(base + ".mp4"):
                    path = base + ".mp4"
    except Exception as e:  # yt-dlp 的錯誤類型很多，統一回報原因
        msg = str(e)
        for tag in ("ERROR: ", "\x1b[0;31mERROR:\x1b[0m "):
            msg = msg.replace(tag, "")
        out({"error": "download_failed", "message": msg.strip()[:400]}, 1)

    if not path or not os.path.exists(path):
        out({"error": "no_file", "message": "下載完成但找不到檔案（可能超過大小上限，或格式需要 ffmpeg 合併）"}, 1)
    out(
        {
            "file": os.path.basename(path),
            "path": path,
            "title": info.get("title") or "",
            "duration": info.get("duration") or 0,
            "width": info.get("width") or 0,
            "height": info.get("height") or 0,
            "vcodec": info.get("vcodec") or "",
            "size": os.path.getsize(path),
        }
    )


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url")
    ap.add_argument("--out")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    if a.check:
        cmd_check()
    if not a.url or not a.out:
        out({"error": "bad_args", "message": "需要 --url 與 --out"}, 2)
    cmd_download(a.url, a.out)


if __name__ == "__main__":
    main()
