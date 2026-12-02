# Agent pro Microsoft 365 Copilot: předávací dokument

Tento soubor shrnuje práci na pilotním agentovi „Přestup a hostování ČF (pilot)“ v Agent Builderu a slouží k navázání v novém chatu. Začni tady a pak čti `NAVOD.md`.

## Cíl
Pilotní agent v Copilotu, kterého si kolegové ČF s licencí Microsoft 365 Copilot vyzkouší: ptají se na přestupy, hostování, střídavý start, střídavé hostování a změnu oddílové příslušnosti a dostávají textové odpovědi podle řádů (Edice 2026) a upřesnění ČF z webového průvodce. Kolegové se podle příkladu mají naučit postavit vlastní agenty. Pilot spravuje koordinátor IT, který agenta také prezentuje kolegům.

## Rozhodnutí
- Cílová skupina: interní kolegové s licencí M365 Copilot (ne hráči, rodiče ani kluby, ti nemají licenci a mají webový průvodce).
- Nejdřív jen textové odpovědi. Grafika (časová osa, schéma, grafy) je další fáze.
- Zdroj pravdy je web průvodce (`config.js`, `podklady.html`, `index.html`). Agent z něj dostává podklady generátorem, nic se nepíše ručně dvakrát.
- Rozdělení obsahu: **Pokyny** (chování), **Dovednosti** (postup a čísla, aby se načetly spolehlivě), **Znalosti** (referenční dokumenty ze SharePointu). Každá informace je jen na jednom místě.
- Pracovní obsah (Outlook, Týmy, web) vypnutý, aby agent nehledal v poště a chatech. Cloudové soubory jen s vybranou SharePointovou složkou.
- Testovací otázky jsou záměrně jiné než vzorové případy ve znalostech a agent je nesmí vidět.
- Do repozitáře patří jen textové zdroje. ZIPy dovedností a Word dokumenty se generují mimo repozitář.

## Stav (k 2. 12. 2026)
Hotovo:
- Znalostní soubory, tři dovednosti, pokyny (5 500 znaků), nastavení agenta, návod, 14 testovacích otázek, generátor.
- V Agent Builderu nastaveno: název, Pokyny, tři Dovednosti (nahrány), Znalosti ze SharePointu, vypnutý web, Outlook a Týmy, čtyři navrhované výzvy.
- První nahrání dovednosti `prestup-rozhodovaci-postup` selhalo na YAML (dvojtečka v popisu). Opraveno uvozovkami v `generator/sestav-dovednosti.py`, jednotlivé dovednosti už jsou nahrány.

Nehotovo:
- Z Pracovního obsahu odebrat zdroj `3-testovani` (agent by viděl očekávané odpovědi). Testy přesunout do složky Správa.
- Doplnit popis agenta (pole pod názvem), stisknout Vytvořit.
- Zkouška v Náhledu (tři rychlé otázky v `NAVOD.md`, pak 14 testů z `zdroj-md/testovaci-otazky.md`) a zápis výsledků.
- Sdílení pilotní skupině, sběr zpětné vazby.
- Prezentace pro kolegy (osnova v `NAVOD.md`).
- Grafika (další fáze).

## Co kde je
| Cesta | Obsah |
|---|---|
| `agent/instrukce-agenta.txt` | Pokyny pro agenta (vložit do pole Pokyny) |
| `agent/nastaveni-agenta.txt` | název, popis, přepínače, úvodní náměty |
| `agent/dovednosti/` | tři dovednosti (`SKILL.md`), vznikají z `zdroj-md/` generátorem |
| `agent/zdroj-md/` | Markdown zdroje: 01, 03, 05 jsou generované, 04, 07, 08 psané ručně, 00, 02, 06 generované |
| `agent/zdroj-md/testovaci-otazky.md` | testovací sada (nesmí do znalostí) |
| `agent/generator/` | `build.js` (z webu vytvoří md), `sestav-dovednosti.py` (z md sestaví ZIPy), `README.txt` |
| `agent/NAVOD.md` | postup nasazení, testování, aktualizace a prezentace |

Znalosti na SharePointu (složka `2-znalosti`): Word z `00`, `02`, `06`, `07`, `08` a PDF Přestupního a Registračního řádu z `rady/`.
Dovednosti: `prestup-rozhodovaci-postup` (z 04, vzorové případy z 05 jako `references/`), `kategorie-obdobi-poplatky` (z 01), `stridave-hostovani-a-start` (z 03).

## Aktualizace po změně pravidel
1. Uprav web průvodce podle `CLAUDE.md` (včetně `dataUpdated` a testů).
2. `node agent/generator/build.js "$(pwd)" agent/zdroj-md`
3. `python3 agent/generator/sestav-dovednosti.py agent/zdroj-md <složka-mimo-repozitář>` a nahraj nové ZIPy do Agent Builderu.
4. Znalosti převeď do Wordu (`pandoc -f markdown-smart -t docx`) a přepiš na SharePointu stejnými názvy.
5. Znovu proveď testy. Ručně psané soubory (04, 07, 08, pokyny) uprav jen ručně.

## Otevřené body a rizika
- **Rozpor na webu:** průvodce u nového hráče říká, že registraci vyřídí klub, ale Registrační řád čl. 2.1 říká, že přihlášku člena vyplňuje hráč (u dětí zákonný zástupce) a klub s ní souhlasí. Agent uvádí znění řádu a že se to upřesňuje. Oprava webu čeká na rozhodnutí zadavatelky.
- Sezónní přechod (1. 5. vs. 1. 7.) není vyřešen, agent říká, ze které sezóny vychází. Stav dat je z 5. 11. 2026.
- Pravidla „Upřesnění ČF“ a „Předpoklad“ čekají na potvrzení matrikou (soubor `06`).
- **Neověřeno z oficiální dokumentace** (domény Microsoftu byly v relaci nedostupné, informace jsou z vyhledávání): limity dovedností (až 8, 50 MB), licence pro dovednosti (Copilot s licencí), limity zdrojů znalostí (cca 20 položek), podporované typy souborů (Word a PDF by měly fungovat), chování a načítání dovedností. Ověřit při pilotu.
- Skripty v dovednostech nepoužity (nevíme, zda se spouštějí). Možná druhá fáze: skript na počítání termínů, ověřený proti webu.
- Chování agenta na reálných dotazech zatím neověřeno, nejsou výsledky testů.
- Formát dovedností: ZIP se `SKILL.md` v kořeni se nahrál. V YAML hlavičce musí být popis v uvozovkách, pokud obsahuje dvojtečku.

## Jak navázat v novém chatu
Napiš: „Navazuji na práci na agentovi pro Copilot. Přečti `agent/PREDANI.md` a `agent/NAVOD.md`. Stav: <např. testy hotové, výsledky níže>.“ Pak vlož výsledky testů (bez osobních údajů). Podle `CLAUDE.md` Claude před změnou pravidel nebo textu průvodce napíše, co upraví, a počká na souhlas.
