"""Length and typical pitch of each voice, to pick voices that really differ. usage: python -I pitch.py dir"""
import array, pathlib, statistics, subprocess, sys
for v in sorted(p for p in pathlib.Path(sys.argv[1]).iterdir() if p.is_dir()):
    row = [v.name]
    for lang in ("en", "hi"):
        secs, pit = 0, []
        for f in (v / lang).glob("*.mp3"):
            a = array.array("h", subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ar", "8000", "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout)
            secs += len(a) / 8000
            for i in range(0, len(a) - 640, 1200):
                w = a[i:i + 640]; e = sum(x * x for x in w)
                if e / 640 < 1e6: continue
                s, lag = max((sum(w[k] * w[k + L] for k in range(0, 640 - L, 2)) / (640 - L), L) for L in range(20, 115))
                if s * 2 * 640 > .5 * e: pit.append(8000 / lag)
        row.append(f"{lang} {secs:.1f}s {statistics.median(pit):.0f}Hz")
    print(*row)
