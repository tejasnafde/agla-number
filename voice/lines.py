"""Write voice/lines.json: every clip a caller needs. Clip names match clipsFor() and fixedClip() in src/logic.ts."""
import json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "src/logic.ts").read_text()
hi = re.search(r"HI='([^']+)'", src)[1].split()
nick = [s.replace("\\'", "'") for s in re.findall(r"'((?:[^'\\]|\\.)*)'", re.search(r"NICK=\[(.*?)\];", src)[1])]
ones = re.search(r"ONES='([^']+)'", src)[1].split()
tens = re.search(r"TENS='([^']+)'", src)[1].split()
assert len(hi) == len(nick) == 90
def en(n): return ones[n - 1] if n < 20 else tens[n // 10 - 2] + ("-" + ones[n % 10 - 1] if n % 10 else "")
dig = lambda d: ones[d - 1] if d else "zero"
out = {}
for n in range(1, 91):
    out[f"nick-{n}"] = ("en", nick[n - 1] + ".")
    out[f"en-{n}"] = ("en", en(n).capitalize() + ".")
    if n > 9: out[f"end-{n}"] = ("en", f"{dig(n // 10).capitalize()} {dig(n % 10)}. {en(n).capitalize()}.")
    out[f"hi-{n}"] = ("hi", hi[n - 1] + "।")
fixed = {
    "start": ("Is everyone ready? Here comes the first number.", "सब तैयार हैं? पहला नंबर आ रहा है।"),
    "empty": ("That was the last number. The bag is empty!", "यह आख़िरी नंबर था। थैली खाली हो गई!"),
    "early": ("Early five! We have a winner!", "पहले पाँच! बधाई हो!"),
    "corners": ("Four corners! We have a winner!", "चारों कोने! बधाई हो!"),
    "top": ("Top line! We have a winner!", "ऊपर की लाइन! बधाई हो!"),
    "middle": ("Middle line! We have a winner!", "बीच की लाइन! बधाई हो!"),
    "bottom": ("Bottom line! We have a winner!", "नीचे की लाइन! बधाई हो!"),
    "full": ("Full house! We have a winner!", "फुल हाउस! बधाई हो!"),
}
for k, (e, h) in fixed.items(): out[f"en-{k}"] = ("en", e); out[f"hi-{k}"] = ("hi", h)
lines = [{"id": k, lang: text} for k, (lang, text) in out.items()]
(root / "voice/lines.json").write_text(json.dumps(lines, ensure_ascii=False, indent=0))
print(len(lines), "clips a voice,", sum(len(t) for _, t in out.values()), "characters")
