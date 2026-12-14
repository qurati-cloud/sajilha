"""Render promo/video.html to an MP4 (1080x1920, 30 fps), or a few stills.

python promo/render.py out.mp4
python promo/render.py --stills 2.5,7,11,15,18.5 stills_dir
"""
import pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
FPS = 30


def main():
    args = sys.argv[1:]
    stills = None
    if args and args[0] == "--stills":
        stills = [float(x) for x in args[1].split(",")]
        out = pathlib.Path(args[2])
        out.mkdir(parents=True, exist_ok=True)
    else:
        out = pathlib.Path(args[0] if args else "promo.mp4")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.goto((HERE / __import__("os").environ.get("PAGE","video.html")).as_uri())
        page.wait_for_timeout(500)
        page.evaluate("document.fonts.ready")
        dur = page.evaluate("window.DURATION")
        if stills:
            for t in stills:
                page.evaluate(f"render({t})")
                page.screenshot(path=str(out / f"t{t:05.2f}.png"))
            return
        tmp = out.with_name(out.stem + ".part.mp4")
        ff = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(tmp)],
            stdin=subprocess.PIPE)
        for i in range(int(dur * FPS)):
            page.evaluate(f"render({i / FPS})")
            ff.stdin.write(page.screenshot(type="jpeg", quality=92))
        ff.stdin.close()
        if ff.wait() != 0:
            sys.exit("ffmpeg failed")
        tmp.rename(out)
        browser.close()


if __name__ == "__main__":
    main()
