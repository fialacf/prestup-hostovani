#!/usr/bin/env python3
"""Sestaví z Markdown souborů tři dovednosti (skills) pro Agent Builder jako ZIP balíčky.
Použití: python3 sestav-dovednosti.py <složka-s-md> <výstupní-složka>
V každém ZIPu je SKILL.md v kořeni (název složky = name). Spusť po každém běhu build.js."""
import sys, zipfile, os, re, json
md, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
rd = lambda n: open(os.path.join(md, n), encoding='utf-8').read().strip()
strip_h1 = lambda t: re.sub(r'^# .*\n+', '', t, count=1)

SKILLS = [
 ("prestup-rozhodovaci-postup",
  "Určuje, jakou změnu klubu může hráč v Českém florbalu využít (přestup, hostování, střídavý start, střídavé hostování, změna oddílové příslušnosti, ukončení hostování, obnovení členství). Použij vždy, když se kolega ptá na konkrétního hráče: říká, na co se ptát, v jakém pořadí a jak z odpovědí vyjde výsledek Můžeš využít, Možná – ověř nebo Teď ne.",
  "# Rozhodovací postup: změna klubu hráče\n\n" + strip_h1(rd("04-rozhodovaci-postup.md")) +
  "\n\n## Další materiály\n- Vzorové případy (otázka kolegy a správná odpověď) jsou v souboru references/vzorove-pripady.md. Načti je u složitých nebo sporných případů a drž se jejich formy odpovědi.\n- Kategorie, ročníky, období a poplatky najdeš v dovednosti kategorie-obdobi-poplatky.\n- Kam smí hráč střídavě hostovat nebo mít střídavý start najdeš v dovednosti stridave-hostovani-a-start.\n",
  {"references/vzorove-pripady.md": rd("05-vzorove-pripady.md")}),
 ("kategorie-obdobi-poplatky",
  "Obsahuje kategorie a ročníky narození, přestupní období a poplatky českého florbalu. Použij, když potřebuješ zařadit hráče do kategorie podle věku nebo ročníku, zjistit konec přestupního období, nebo říct cenu přestupu, hostování, střídavého startu či střídavého hostování.",
  "# Kategorie, období a poplatky\n\nČíselné údaje ber vždy z této dovednosti, nikdy z paměti.\n\n" + strip_h1(rd("01-kategorie-obdobi-poplatky.md")) + "\n", {}),
 ("stridave-hostovani-a-start",
  "Obsahuje úrovně soutěží a přesná pravidla, kam smí hráč střídavě hostovat nebo mít střídavý start v Českém florbalu. Použij při dotazech na hraní za dva kluby zároveň, na střídavé hostování (starší žáci až juniory a muži a ženy 19–21 let) a na střídavý start (muži a ženy 19–21 let).",
  "# Střídavé hostování a střídavý start\n\n" + strip_h1(rd("03-zebricky-lig-a-strida.md")) + "\n", {}),
]
for name, desc, body, refs in SKILLS:
    assert len(desc) <= 1024 and re.fullmatch(r'[a-z0-9-]{1,64}', name)
    # popis v uvozovkách: dvojtečky a jiné speciální znaky v YAML bez nich nejsou povolené
    skill = f"---\nname: {name}\ndescription: {json.dumps(desc, ensure_ascii=False)}\n---\n\n{body}"
    with zipfile.ZipFile(os.path.join(out, name + ".zip"), "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("SKILL.md", skill)
        for p, t in refs.items(): z.writestr(p, t + "\n")
    print("OK", name, len(skill), "znaků v SKILL.md")
