"""Make caller clips with Google Cloud Text-to-Speech (Chirp 3: HD). Runs on dock.
usage: <access token on stdin> | python -I gen.py lines.json out_dir Voice1,Voice2 [rate]
lines.json: [{"id","en","hi"}]. Existing clips are kept, so a rerun only fills gaps."""
import base64, json, pathlib, subprocess, sys, time, urllib.error, urllib.request

token = sys.stdin.readline().strip()  # memory only, never written to disk
lines = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
out, voices, rate = pathlib.Path(sys.argv[2]), sys.argv[3].split(","), float(sys.argv[4]) if len(sys.argv) > 4 else 0.92
# Cut silence at both ends, then the same loudness for every clip.
FX = ("silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03,areverse,"
      "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12,areverse,loudnorm=I=-15:TP=-1.5:LRA=7")

def speak(text, locale, voice):
    body = json.dumps({"input": {"text": text}, "voice": {"languageCode": locale, "name": f"{locale}-Chirp3-HD-{voice}"},
                       "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": 24000, "speakingRate": rate}}).encode()
    req = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize", body, {
        "Authorization": "Bearer " + token, "x-goog-user-project": "teejayproject", "Content-Type": "application/json"})
    for attempt in range(4):
        try:
            return base64.b64decode(json.load(urllib.request.urlopen(req, timeout=60))["audioContent"])
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 503) or attempt == 3:
                sys.exit(f"{voice} {locale}: HTTP {e.code} {e.read()[:300]}")
            time.sleep(8 * (attempt + 1))

flat = "samples" not in sys.argv[1]  # the audition page wants en/ and hi/ folders, the app wants one folder a voice
chars = 0
for v in voices:
    for line in lines:
        for lang in ("en", "hi"):
            f = out / v / (f"{line['id']}.mp3" if flat else f"{lang}/{line['id']}.mp3")
            if lang not in line or f.exists():
                continue
            f.parent.mkdir(parents=True, exist_ok=True)
            wav = speak(line[lang], lang + "-IN", v)
            chars += len(line[lang])
            part = f.with_suffix(".part.mp3")  # a stopped run never leaves half a clip
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "-", "-af", FX, "-ar", "24000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "40k", str(part)], input=wav, check=True)
            part.replace(f)
print("characters sent", chars)
