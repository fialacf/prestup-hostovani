# Agent pro Microsoft 365 Copilot: předávací dokument

Tento soubor shrnuje práci na pilotním agentovi „Přestup a hostování ČF (pilot)“ v Agent Builderu a slouží k navázání v novém chatu. Začni tady a pak čti `NAVOD.md`. Stav je k 3. 12. 2026.

## Cíl
Pilotní agent v Copilotu, kterého si kolegové ČF s licencí Microsoft 365 Copilot vyzkouší: ptají se na přestupy, hostování, střídavý start, střídavé hostování a změnu oddílové příslušnosti a dostávají textové odpovědi podle řádů (Edice 2026) a upřesnění ČF z webového průvodce. Kolegové se podle příkladu mají naučit postavit vlastní agenty. Pilot spravuje koordinátor IT, který agenta také prezentuje kolegům.

## Rozhodnutí
- Cílová skupina: interní kolegové s licencí M365 Copilot (ne hráči, rodiče ani kluby, ti nemají licenci a mají webový průvodce).
- Nejdřív jen textové odpovědi. Grafika (časová osa, schéma, grafy) je další fáze.
- Zdroj pravdy je web průvodce (`config.js`, `podklady.html`, `index.html`). Agent z něj dostává podklady generátorem, nic se nepíše ručně dvakrát.
- Rozdělení obsahu: **Pokyny** (chování), **Dovednosti** (postup a čísla, aby se načetly spolehlivě), **Znalosti** (referenční dokumenty ze SharePointu). Každá informace je jen na jednom místě.
- Pracovní obsah (Outlook, Týmy, Fabric, Konektory, web) vypnutý, aby agent nehledal v poště a chatech. Cloudové soubory jen s vybranými SharePointovými složkami.
- Testovací otázky jsou záměrně jiné než vzorové případy v dovednostech a agent je nesmí vidět. Testuje se v chatu v Náhledu, každá otázka v novém chatu, testovací soubor se do Znalostí nikdy nevrací.
- Do repozitáře patří jen textové zdroje. ZIPy dovedností a Word dokumenty se generují mimo repozitář.
- **Režim e-mail** (pokyny): na „napiš odpověď“ agent vrátí hotový text e-mailu a zvlášť poznámky pro kontrolu. Agent z Copilotu v Outlooku vidí otevřený e-mail, do okna odpovědi ale text sám nevloží, kolega ho zkopíruje. Odkaz na webového průvodce se v pokynech ani ve znalostech neuvádí, agent odkazuje jen na matriku ČF. Po změně pokynů přepsat Pokyny v Agent Builderu a znalost „Použití a rozsah“ na SharePointu.
- **Dovednosti a znalosti se zatím neupravují.** Kombinace „přestup → střídavé hostování“ a „přestup → střídavý start“ je pokrytá: PŘ čl. 1.4 c) říká, že tříměsíční čekací doba po přestupu se netýká střídavého hostování ani střídavého startu, a průvodce to tak vyhodnocuje (ověřeno spuštěním). Věta je ve znalostech Možnosti a pravidla i v dovednosti `prestup-rozhodovaci-postup`. Příklady do dovednosti se doplní jen tehdy, když agent v testu odpoví špatně.

## Stav
Hotovo:
- Znalostní soubory, tři dovednosti, pokyny (cca 5 500 znaků), nastavení agenta, návod, 14 testovacích otázek, generátor.
- V Agent Builderu nastaveno (podle snímků obrazovky): název „Přestup a hostování ČF (pilot)“, Pokyny, tři Dovednosti (`kategorie-obdobi-poplatky`, `prestup-rozhodovaci-postup`, `stridave-hostovani-a-start`, všechny nahrány), Znalosti ze SharePointu, vypnutý web, Outlook, Týmy, Fabric a Konektory, čtyři navrhované výzvy.
- První nahrání dovednosti `prestup-rozhodovaci-postup` selhalo na YAML (dvojtečka v popisu). Opraveno uvozovkami v `generator/sestav-dovednosti.py` a dovednost je nahrána.
- Podklady jsou v repozitáři na větvi `claude/hopeful-tesla-r5wrj7` (ne na `main`, web na GitHub Pages se tím nemění).

Nehotovo:
- Z Pracovního obsahu → Cloudové soubory → SharePoint odebrat zdroj `3-testovani` (agent by viděl očekávané odpovědi). Ponechat jen `2-znalosti`. Testovací soubor přesunout do složky Správa.
- Doplnit popis agenta (pole pod názvem, text v `nastaveni-agenta.txt`) a stisknout Vytvořit. Na snímku byl popis ještě prázdný.
- Zkouška v Náhledu: tři rychlé otázky z `NAVOD.md`, dvě otázky na kombinaci po přestupu (viz níže), pak 14 testů z `zdroj-md/testovaci-otazky.md`. Výsledky se zatím neznají.
- Sdílení pilotní skupině, sběr zpětné vazby.
- Prezentace pro kolegy (osnova v `NAVOD.md`).
- Grafika (další fáze).

Dvě otázky na kombinaci po přestupu (zatím nejsou v `testovaci-otazky.md`, lze je přidat):
1. „Před měsícem jsem přestoupil. Je mi 17 (dorostenec), klub hraje 2. ligu dorostenců. Můžu teď střídavě hostovat?“ Správně: přestup a hostování „Teď ne“ (3 měsíce po přestupu), střídavé hostování „Můžeš využít“ do 1. ligy dorostenců a 1. ligy juniorů (PŘ čl. 1.4 c).
2. „Je mi 20, před měsícem jsem přestoupil, hrajeme 1. ligu mužů. Můžu mít střídavý start v Divizi?“ Správně: střídavý start „Můžeš využít“, střídavé hostování do Superligy, přestup a hostování „Teď ne“.

## Co kde je
| Cesta | Obsah |
|---|---|
| `agent/instrukce-agenta.txt` | Pokyny pro agenta (vložit do pole Pokyny) |
| `agent/nastaveni-agenta.txt` | název, popis, přepínače, úvodní náměty |
| `agent/dovednosti/` | tři dovednosti (`SKILL.md`), vznikají z `zdroj-md/` generátorem |
| `agent/zdroj-md/` | Markdown zdroje: 00, 01, 02, 03, 05, 06 jsou generované, 04, 07, 08 psané ručně |
| `agent/zdroj-md/testovaci-otazky.md` | testovací sada (nesmí do znalostí ani dovedností) |
| `agent/generator/` | `build.js` (z webu vytvoří md), `sestav-dovednosti.py` (z md sestaví ZIPy), `README.txt` |
| `agent/NAVOD.md` | postup nasazení, testování, aktualizace a prezentace |

Znalosti na SharePointu (složka `2-znalosti`): Word z `00`, `02`, `06`, `07`, `08` a PDF Přestupního a Registračního řádu z `rady/`.
Dovednosti: `prestup-rozhodovaci-postup` (z 04, vzorové případy z 05 jako `references/`), `kategorie-obdobi-poplatky` (z 01), `stridave-hostovani-a-start` (z 03).
Generátor nemusí být nahrán nikam do Copilotu, zůstává v repozitáři (volitelně záloha ve složce Správa).

## Aktualizace po změně pravidel
1. Uprav web průvodce podle `CLAUDE.md` (včetně `dataUpdated` a testů).
2. `node agent/generator/build.js "$(pwd)" agent/zdroj-md`
3. `python3 agent/generator/sestav-dovednosti.py agent/zdroj-md <složka-mimo-repozitář>` a nahraj nové ZIPy do Agent Builderu.
4. Znalosti převeď do Wordu (`pandoc -f markdown-smart -t docx`) a přepiš na SharePointu stejnými názvy.
5. Znovu proveď testy. Ručně psané soubory (04, 07, 08, pokyny) uprav jen ručně.

## Otevřené body a rizika
- **Rozpor na webu:** průvodce u nového hráče říká, že registraci vyřídí klub, ale Registrační řád čl. 2.1 říká, že přihlášku člena vyplňuje hráč (u dětí zákonný zástupce) a klub s ní souhlasí. Agent uvádí znění řádu a že se to upřesňuje. Oprava webu čeká na rozhodnutí zadavatelky.
- **Možné doplnění (k rozhodnutí):** PŘ čl. 2.2 ukládá hráči, který střídavě startuje, při podání přestupu informovat oddíl, ve kterém střídavě startuje. Web ani agent to neříkají (web uvádí jen, že střídavý start k datu přestupu zanikne zdarma, PŘ čl. 5.7 b). Doplnit až po souhlasu zadavatelky, nejdřív do webu, pak do podkladů agenta.
- Sezónní přechod (1. 5. vs. 1. 7.) není vyřešen, agent říká, ze které sezóny vychází. Stav dat je z 5. 11. 2026.
- Pravidla „Upřesnění ČF“ a „Předpoklad“ čekají na potvrzení matrikou (soubor `06`).
- **Neověřeno z oficiální dokumentace** (domény Microsoftu byly v relaci nedostupné, informace jsou z vyhledávání): limity dovedností (až 8, 50 MB), licence pro dovednosti (Copilot s licencí), limity zdrojů znalostí (cca 20 položek), podporované typy souborů (Word a PDF by měly fungovat), chování a načítání dovedností. Ověřit při pilotu.
- Skripty v dovednostech nepoužity (nevíme, zda se spouštějí). Možná druhá fáze: skript na počítání termínů, ověřený proti webu.
- Chování agenta na reálných dotazech zatím neověřeno, nejsou výsledky testů.
- Formát dovedností: ZIP se `SKILL.md` v kořeni se nahrál. V YAML hlavičce musí být popis v uvozovkách, pokud obsahuje dvojtečku.

## Jak navázat v novém chatu
Napiš: „Navazuji na práci na agentovi pro Copilot. Přečti `agent/PREDANI.md` a `agent/NAVOD.md` (větev `claude/hopeful-tesla-r5wrj7`). Stav: <např. testy hotové, výsledky níže>.“ Pak vlož výsledky testů (bez osobních údajů). Podle `CLAUDE.md` Claude před změnou pravidel nebo textu průvodce napíše, co upraví, a počká na souhlas.
