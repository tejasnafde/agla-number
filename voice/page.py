"""Build design/voices.html from sample clips. usage: python3 voice/page.py clips_dir"""
import base64, json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
clips = pathlib.Path(sys.argv[1])
lines = json.loads((root / "voice/samples.json").read_text())
VOICES = [("Sulafat", "Warm woman", "Bright and friendly, the highest of the four"),
          ("Gacrux", "Older woman", "Lower and steadier, like an aunty running the game"),
          ("Algieba", "Smooth man", "Low and calm, the deepest in English"),
          ("Sadachbia", "Lively man", "Quicker and more excited, a party host")]
fonts = re.findall(r"@font-face\{[^}]+\}", (root / "design/screens.html").read_text())
b64 = lambda v, l, i: base64.b64encode((clips / v / l / f"{i}.mp3").read_bytes()).decode()
audio = {v: {l: {x["id"]: b64(v, l, x["id"]) for x in lines} for l in ("en", "hi")} for v, _, _ in VOICES}
html = r"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pick the caller's voice</title><style>__FONTS__
*{box-sizing:border-box;margin:0}body{background:#B5124F;color:#FFF6E3;font:500 17px/1.4 Anek,Yatra,sans-serif;padding:36px 20px 120px}
main{max-width:1080px;margin:auto}h1,h2{font-family:Yatra,serif;font-weight:400;line-height:1.1}h1{font-size:46px}main>p{max-width:62ch;margin:10px 0 26px;font-size:18px}
#v{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,470px),1fr));gap:18px}
article{background:#FFF6E3;color:#2A0A20;border-radius:26px;padding:22px}article.reject{background:#E9D3CB}article.keep{box-shadow:0 0 0 6px #FFB71B}
h2{font-size:31px}article>p{margin:3px 0 14px}button,textarea{font:inherit;color:inherit;border:0;border-radius:14px}button{cursor:pointer;min-height:48px;font-weight:700;background:#2A0A2014;padding:6px 14px}
button:focus-visible,textarea:focus-visible{outline:3px solid #1C6B43;outline-offset:2px}button:active{transform:scale(.97)}
.r{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}.r button{text-align:left;font-weight:600;line-height:1.25;padding:10px 12px;font-size:16px}
.r .on,.all .on{background:#FFB71B}.all,.k{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}.all button{background:#2A0A20;color:#FFF6E3}.all .on{color:#2A0A20}
.k{margin:14px 0 8px}.k [aria-pressed=true]{background:#1C6B43;color:#fff}.k .no[aria-pressed=true]{background:#8C0A3A}
textarea{width:100%;background:#fff;padding:10px 12px;min-height:50px;resize:vertical;display:block}
#bar{position:fixed;left:0;right:0;bottom:0;background:#2A0A20;padding:14px 20px;display:flex;gap:16px;align-items:center;justify-content:center}#bar button{background:#FFB71B;color:#2A0A20;min-width:190px}
</style></head><body><main><h1>Pick the caller's voice</h1><p>Four voices say the same six calls in English and Hindi. Listen on the speaker you would use on Tambola night. Mark each one, add a note if the speed or a word is wrong, then copy your choices back into the chat.</p><div id="v"></div></main>
<div id="bar"><span id="sum" role="status"></span><button id="copy">Copy my choices</button></div>
<script>
const L=__LINES__,V=__VOICES__,A=__AUDIO__,K='nabbe-voices';let S={};try{S=JSON.parse(localStorage[K])||{}}catch{}
const $=q=>document.querySelector(q),au=new Audio();let q=[];
V.forEach(([v])=>S[v]??={pick:'',note:''});
$('#v').innerHTML=V.map(([v,t,d],i)=>`<article data-v="${v}"><h2>${'ABCD'[i]}. ${t}</h2><p>${d}</p><div class="all"><button data-all="en">Play all, English</button><button data-all="hi">Play all, Hindi</button></div>${L.map(x=>`<div class="r"><button data-l="en" data-i="${x.id}">${x.en}</button><button data-l="hi" data-i="${x.id}" lang="hi">${x.hi}</button></div>`).join('')}<div class="k"><button data-p="keep">Keep</button><button class="no" data-p="reject">Reject</button></div><textarea aria-label="Note about ${t}" placeholder="Note, for example: too slow, good for Hindi only"></textarea></article>`).join('');
const paint=()=>{V.forEach(([v])=>{const a=$(`[data-v=${v}]`);a.className=S[v].pick;a.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===S[v].pick));const t=a.querySelector('textarea');if(t.value!==S[v].note)t.value=S[v].note});$('#sum').textContent=V.filter(([v])=>S[v].pick).length+' of '+V.length+' marked';try{localStorage[K]=JSON.stringify(S)}catch{}};
const off=()=>document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));
const next=()=>{off();const n=q.shift();if(!n)return;const[v,l,i]=n;$(`[data-v=${v}] [data-l=${l}][data-i=${i}]`).classList.add('on');au.src='data:audio/mpeg;base64,'+A[v][l][i];au.play()};au.onended=()=>setTimeout(next,350);
document.onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.closest('article')?.dataset.v,d=b.dataset;
if(d.all){q=L.map(x=>[v,d.all,x.id]);next()}else if(d.l){q=[[v,d.l,d.i]];next()}else if(d.p){S[v].pick=S[v].pick===d.p?'':d.p;paint()}
else if(b.id==='copy'){const t='Tambola voices\n'+V.map(([v,n],i)=>`${'ABCD'[i]}. ${n} (${v}): ${S[v].pick||'not marked'}${S[v].note?', note: '+S[v].note:''}`).join('\n');const ok=()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy my choices',1600)};const old=()=>{const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();document.execCommand('copy');x.remove();ok()};navigator.clipboard?navigator.clipboard.writeText(t).then(ok,old):old()}};
document.oninput=e=>{const v=e.target.closest('article')?.dataset.v;if(v){S[v].note=e.target.value;paint()}};paint();
</script></body></html>"""
for k, val in {"FONTS": "".join(fonts), "LINES": json.dumps(lines, ensure_ascii=False), "VOICES": json.dumps(VOICES), "AUDIO": json.dumps(audio)}.items():
    html = html.replace(f"__{k}__", val)
(root / "design/voices.html").write_text(html)
print(len(html) // 1024, "KB")
