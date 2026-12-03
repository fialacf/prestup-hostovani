Generátor podkladů pro Copilot agenta (Agent Builder)

Spouštět z kořene repozitáře:
1) node agent/generator/build.js "$(pwd)" agent/zdroj-md
   Z webu průvodce vytvoří 00, 01, 02, 03, 05, 06 a testovací otázky.
   Soubory 04, 07 a 08 jsou psané ručně, generátor je nepřepisuje.
2) python3 agent/generator/sestav-dovednosti.py agent/zdroj-md /cesta/mimo/repozitar/dovednosti
   Sestaví tři ZIP balíčky dovedností (SKILL.md v kořeni) k nahrání do Agent Builderu.
3) Znalosti (00, 02, 06, 07, 08) do Wordu: pandoc -f markdown-smart -t docx soubor.md -o soubor.docx
   a nahrát do SharePointu. ZIPy ani Word do repozitáře nepatří.
Po každé změně pravidel v průvodci proveď kroky 1 až 3 a aktualizuj dataUpdated podle CLAUDE.md.
Vyžaduje Node.js s Playwrightem, Python 3 a pandoc.
