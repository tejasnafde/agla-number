"""List the clips in assets/voice for the app: writes src/voices/index.ts. Change a name or drop a voice here, then run it."""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
VOICES = [("Sulafat", "asha", "Asha", "आशा", "Warm and bright", "प्यारी और साफ़ आवाज़"),
          ("Gacrux", "kamla", "Kamla Aunty", "कमला आंटी", "Steady and wise", "ठहरी हुई, अनुभवी आवाज़"),
          ("Algieba", "kabir", "Kabir", "कबीर", "Deep and smooth", "गहरी और शांत आवाज़"),
          ("Sadachbia", "bunty", "Bunty", "बंटी", "Lively party host", "जोशीला अंदाज़")]
want = [x["id"] for x in json.loads((root / "voice/lines.json").read_text())]
out = ["// Written by voice/pack.py. Do not edit.", "export interface Voice { id: string; name: string; nameHi: string; about: string; aboutHi: string; clips: Record<string, number> }", "export const VOICES: Voice[] = ["]
for _, id, name, hi, about, about_hi in VOICES:
    d = root / "assets/voice" / id
    lost = [w for w in want if not (d / f"{w}.mp3").exists()]
    if lost: sys.exit(f"{id}: {len(lost)} clips missing, first {lost[:3]}")
    out.append(f"  {{ id: '{id}', name: '{name}', nameHi: '{hi}', about: '{about}', aboutHi: '{about_hi}', clips: {{")
    out += [f"    '{w}': require('../../assets/voice/{id}/{w}.mp3')," for w in want]
    out.append("  } },")
(root / "src/voices/index.ts").write_text("\n".join(out + ["];", ""]))
print("ok", len(VOICES), "voices,", len(want), "clips each")
