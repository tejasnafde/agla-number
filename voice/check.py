"""Find bad takes by length: the generator sometimes adds noise, repeats or swallows a very short line. Runs on dock.
usage: python -I check.py lines.json full_dir [--delete]   (then run gen.py again to make new takes)"""
import json, pathlib, statistics, subprocess, sys
lines = {x["id"]: x.get("en") or x["hi"] for x in json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))}
kind = lambda i: i.split("-")[0] + ("" if i.split("-")[1].isdigit() else "-fixed")
for d in sorted(p for p in pathlib.Path(sys.argv[2]).iterdir() if p.is_dir()):
    dur = {}
    for f in d.glob("*.mp3"):
        dur[f.stem] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout or 0)
    bad = []
    for k in {kind(i) for i in dur}:
        ids = [i for i in dur if kind(i) == k]
        # expected length: a fixed part plus a part for each letter, from the middle of the same kind of clip
        rate = statistics.median(dur[i] / (len(lines[i]) + 5) for i in ids)
        bad += [(i, round(dur[i], 2)) for i in ids if not .55 < dur[i] / (rate * (len(lines[i]) + 5)) < 1.8 or dur[i] < .3]
    print(d.name, len(dur), "clips, odd:", bad)
    if "--delete" in sys.argv:
        for i, _ in bad: (d / f"{i}.mp3").unlink()
