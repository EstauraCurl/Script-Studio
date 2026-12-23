#!/usr/bin/env python3
"""Render frames from web/index.html using headless Chromium via Selenium.

Usage:
  python3 render.py <outdir> <frames: "a-b" or "1,2,3"> [step] [quality] [workers]
"""
import base64
import multiprocessing as mp
import os
import sys
import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service


def parse_frames(spec, step=1):
    frames = []
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            a, b = map(int, part.split("-"))
            frames.extend(range(a, b + 1, step))
        else:
            frames.append(int(part))
    return frames


def render_worker(args):
    wid, outdir, frames, qual, resume, web_root, hash_frag = args
    opts = Options()
    opts.binary_location = "/usr/bin/chromium"
    opts.add_argument("--headless=new")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--use-angle=swiftshader")
    opts.add_argument("--enable-unsafe-swiftshader")
    opts.add_argument("--ignore-gpu-blocklist")
    opts.add_argument("--allow-file-access-from-files")
    opts.add_argument("--disable-web-security")
    opts.add_argument("--window-size=540,960")

    drv = webdriver.Chrome(service=Service("/usr/bin/chromedriver"), options=opts)
    try:
        index_path = os.path.join(web_root, "index.html")
        drv.get(f"file://{index_path}{hash_frag}")
        t0 = time.time()
        for _ in range(300):
            if drv.execute_script("return Boolean(window.ready || window.err);"):
                break
            time.sleep(0.1)
        err = drv.execute_script("return window.err || null;")
        if err:
            print(f"[w{wid}] PAGE ERR: {err}", flush=True)
            sys.exit(1)
        print(f"[w{wid}] ready in {time.time() - t0:.2f}s ({len(frames)} frames)", flush=True)

        t1 = time.time()
        rendered = 0
        for idx, f in enumerate(frames):
            out_path = os.path.join(outdir, f"f{f:04d}.jpg")
            if resume and os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
                continue
            data = drv.execute_script(
                "if (window.location.hash==='#nd') window.DEBUG_ND=1;"
                "if (window.location.hash==='#e') window.DEBUG_E=1;"
                "window.renderFrame(arguments[0]);"
                "return document.getElementById('c').toDataURL('image/jpeg', arguments[1]);",
                f,
                qual,
            )
            with open(out_path, "wb") as fp:
                fp.write(base64.b64decode(data.split(",")[1]))
            rendered += 1
            if rendered % 25 == 0 or rendered == 1:
                el = time.time() - t1
                print(
                    f"[w{wid}] frame {f} ({idx+1}/{len(frames)}) avg {el/rendered:.2f}s/f",
                    flush=True,
                )
        if rendered:
            print(
                f"[w{wid}] done {rendered} frames, {(time.time()-t1)/rendered:.2f} s/frame",
                flush=True,
            )
        return rendered
    finally:
        drv.quit()


def main():
    outdir = sys.argv[1]
    spec = sys.argv[2]
    step = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    qual = float(sys.argv[4]) if len(sys.argv) > 4 else 0.94
    workers = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    os.makedirs(outdir, exist_ok=True)
    frames = parse_frames(spec, step)
    resume = bool(os.environ.get("RESUME"))
    web_root = os.path.abspath(os.environ.get("WEB", "web"))
    hash_frag = os.environ.get("HASH", "")

    t_start = time.time()
    if workers <= 1 or len(frames) < 4:
        render_worker((0, outdir, frames, qual, resume, web_root, hash_frag))
    else:
        chunks = [frames[i::workers] for i in range(workers)]
        tasks = [
            (i, outdir, chunks[i], qual, resume, web_root, hash_frag)
            for i in range(workers)
            if chunks[i]
        ]
        with mp.Pool(len(tasks)) as pool:
            pool.map(render_worker, tasks)
    print(f"TOTAL elapsed: {time.time() - t_start:.1f}s for {len(frames)} frames", flush=True)


if __name__ == "__main__":
    main()
