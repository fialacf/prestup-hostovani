# Návod: jak z balíčku postavit agenta v Copilotu a představit ho kolegům

Balíček obsahuje všechno, co potřebuješ k pilotnímu agentovi „Přestup a hostování“. Agent odpovídá jen textově, grafika přijde v další fázi. Návod odpovídá obrazovce Agent Builderu v češtině: záložky **Nakonfigurovat** a **Náhled**, části **Pokyny**, **Dovednosti**, **Znalosti**, **Pracovní obsah**, tlačítko **Vytvořit**.

## 1. Co je v balíčku

| Složka nebo soubor | Co to je | Kam patří |
|---|---|---|
| `1-dovednosti/` | tři ZIP balíčky dovedností | **Agent Builder → Dovednosti** |
| `instrukce-agenta.txt` | pokyny, jak se agent chová (5 500 znaků) | **Agent Builder → Pokyny** |
| `nastaveni-agenta.txt` | název, popis, úvodní náměty, přepínače | **Agent Builder** (ostatní pole) |
| `2-znalosti/` | Word a PDF dokumenty | **SharePoint**, odtud do **Znalostí** |
| `3-testovani/` | 14 testovacích otázek s očekávanými výsledky | **mimo agenta** (SharePoint, složka Správa) |
| `generator/` | skripty, které dovednosti a znalosti vytvoří z webu přestupů | **mimo agenta** (u správce) |

## 2. Co kam a proč

Agent Builder má tři místa pro obsah a každé má jinou roli:

| Místo | Role | Co sem patří | Proč |
|---|---|---|---|
| **Pokyny** | vždy platí | role, tón, formát odpovědi, pravidla pravdivosti, ochrana osobních údajů | agent je má na paměti při každé odpovědi |
| **Dovednosti** | načtou se, když se hodí k dotazu | postup, jak se ptát a rozhodovat, kategorie a poplatky, úrovně soutěží | jádro odpovědí musí být spolehlivé, ne jen „nalezené“ |
| **Znalosti** | vyhledávají se podle dotazu | pravidla každé možnosti, nejistoty, slovník, řády | objemný referenční materiál, který se mění |

Praktická pravidla:
- **Každá informace je jen na jednom místě.** Poplatky a ročníky jsou jen v dovednosti `kategorie-obdobi-poplatky`, úrovně soutěží jen v `stridave-hostovani-a-start`. V obou Znalostech a Pokynech je nenajdeš, jinak by se mohly rozejít.
- **Dovednosti** mají podle dostupných informací omezení: až 8 dovedností na agenta a balíček do 50 MB. Používají je jen uživatelé s licencí Microsoft 365 Copilot (ne Copilot Chat zdarma). Ověř to před nasazením (viz část 7).
- **Skripty v dovednostech** jsou technicky možné, ale pro první verzi je nepoužíváme. Jejich spouštění je potřeba nejdřív v tvém prostředí vyzkoušet. Hlídat data (30 dnů, konce období) tedy musí agent podle popsaných pravidel.
- **Pracovní obsah vypni celý.** Na screenshotu máš zapnuté Cloudové soubory, Outlook, Týmy a Vyhledávání na webu, vše „Vyhledávat vše“. Agent by pak hledal odpovědi v poště, v chatech a ve všech souborech, ke kterým má kolega přístup. To je riziko pro soukromí a odpovědi by byly nepřesné. U tohoto agenta vypni všechny čtyři přepínače (Cloudové soubory, Outlook, Týmy, Vyhledávání na webu). Fabric a Konektory Copilota nech vypnuté.
- **Co do agenta nepatří:** testovací otázky (agent by znal odpovědi), návod, generátor a osobní údaje.

## 3. Postup krok za krokem

### A. SharePoint (pro Znalosti)
1. Vytvoř SharePoint web nebo knihovnu „Agent – přestupy“ se dvěma složkami: **Znalosti agenta** a **Správa**.
2. Vytvoř skupinu pilotu (Entra admin center → Groups / Skupiny, např. „Pilot agent přestupy“). Skupina má čtení na „Znalosti agenta“. Složka „Správa“ jen pro správce.
3. Nahraj obsah `2-znalosti/` do „Znalosti agenta“. Do „Správa“ nahraj testovací otázky, návod a kopii instrukcí.

### B. Agent
1. V Microsoft 365 Copilot zvol Agent Builder (podle vyhledávání: Copilot Chat → Plugins / Zásuvné moduly → Nový agent). Pracuj na záložce **Nakonfigurovat**.
2. Název a popis z `nastaveni-agenta.txt`.
3. **Pokyny:** vlož celý obsah `instrukce-agenta.txt`.
4. **Dovednosti → Přidat:** šipka vedle tlačítka nabídne způsoby přidání (například nahrání balíčku). Nahraj postupně tři ZIPy z `1-dovednosti/`. Každý ZIP má `SKILL.md` v kořeni, název dovednosti je v hlavičce souboru. Pokud nahrání selže na struktuře, rozbal ZIP do složky stejného názvu jako dovednost (`prestup-rozhodovaci-postup`) a zabal celou složku.
5. **Znalosti → Přidat znalosti:** vlož odkaz na SharePointovou složku „Znalosti agenta“ (v SharePointu: složka → Kopírovat odkaz).
6. **Pracovní obsah:** vypni všechny přepínače (viz část 2).
7. Úvodní náměty z `nastaveni-agenta.txt`.
8. Vyzkoušej v **Náhledu**, pak **Vytvořit**.
9. Sdílej jen pilotní skupině, ne celé organizaci. V Microsoft 365 admin center → Copilot → Agents / Agenti zkontroluj, jestli není sdílení agentů omezené.

### C. Test
1. Otázky ze `3-testovani/testovaci-otazky.docx` zadávej po jedné do nového chatu v Náhledu.
2. Zhodnoť: správně / částečně / špatně. Správně znamená: souhlasí verdikt, poplatek a termín, agent uvedl zdroj a nic nevymyslel.
3. Výsledky ulož do složky Správa.
4. Opravy podle typu chyby:

| Chyba | Co upravit |
|---|---|
| Nenačetl dovednost (odpovídá obecně) | popis dovednosti v hlavičce `SKILL.md`: napiš do něj slova, která kolegové používají |
| Špatné číslo (poplatek, datum, ročník) | zkontroluj dovednosti `kategorie-obdobi-poplatky` a `stridave-hostovani-a-start` |
| Ptá se na moc věcí najednou | Pokyny, část Jak vedeš rozhovor |
| Nezná výraz kolegy | doplň do Slovníku pojmů |
| Vymýšlí pravidlo | zesil Pokyny, část Pravdivost, a ověř, zda pravidlo je v Možnostech a pravidlech |
| Špatný verdikt u složitého případu | přidej podobný případ do skriptu `build.js` |

### D. Aktualizace
1. Změní-li se pravidla, uprav nejdřív webového průvodce podle `CLAUDE.md`.
2. Spusť generátor a sestavení dovedností (jsou v `generator/README.txt`).
3. Znalosti přepiš v SharePointu stejnými názvy. Dovednosti v Agent Builderu nahraď novými ZIPy.
4. Počkej na indexaci SharePointu a znovu proveď testy.

## 4. Prezentace pro kolegy (cca 20 minut)

1. **Proč (2 min).** Hráči a funkcionáři se ptají na stále stejné věci, pravidla jsou rozptýlená v několika řádech a část z nich není v řádech vůbec.
2. **Živá ukázka (6 min).** Tři otázky: (a) jednoduchá: „Je mi 30 a chci přestoupit, je prosinec“, (b) taková, kde „teď to nejde“: „Chci přestoupit v dubnu“, (c) nejistá, kde agent přizná nejistotu: nový hráč nebo střídavé hostování.
3. **Jak je postavený (5 min).** Čtyři vrstvy: zdroj pravdy (web přestupů) → dovednosti a znalosti → pokyny → testy. Ukaž jednu dovednost a pár řádků pokynů.
4. **Co z toho plyne (3 min).** Agent je orientační. U každého pravidla je zdroj. Neřeší osobní údaje. Kde chybuje a proč.
5. **Vyzkoušejte (4 min).** Kolegové zkouší vlastní otázky a zapisují chyby.

## 5. Recept: jak si kolega udělá vlastního agenta

1. **Vyber jedno téma** a deset otázek, na které se opravdu ptají.
2. **Shromáždi zdroje** a u každého si ujasni jeho váhu (oficiální dokument, výklad, předpoklad).
3. **Rozděl obsah na tři vrstvy:** pravidla chování do Pokynů, postupy a klíčové tabulky do Dovedností, objemné podklady do Znalostí na SharePointu.
4. **Piš samostatné věty** se zdrojem a názvem tématu. Copilot dokumenty dělí na části a tabulky ztrácí záhlaví.
5. **Sestav testovací otázky**, které nejsou ve znalostech ani v dovednostech, a vyhodnoť je.
6. **Pilot a správa:** urči správce, kdo schvaluje změny a jak se soubory aktualizují.

## 6. Rizika a co říct kolegům
- Odpovědi jsou orientační a závazné jsou řády. Agent může udělat chybu, zvlášť u výpočtu dat.
- Nepsat do agenta jména ani rodná čísla hráčů, zvlášť nezletilých. Agent o ně nežádá.
- Pravidla označená „Upřesnění ČF“ a „Předpoklad“ nejsou potvrzena matrikou.
- Agent vychází ze stavu dat k datu uvedenému ve znalostech Použití a rozsah. Po změně pravidel se musí podklady aktualizovat.
- Agent používá jen to, co mají kolegové oprávnění vidět na SharePointu.

## 7. Co jsem neověřil
- **Dovednosti v Agent Builderu.** Informace (balíček `SKILL.md` v ZIPu, až 8 dovedností, 50 MB, jen s licencí Copilot) jsou z vyhledávání na webu, ne z oficiální dokumentace, protože domény Microsoftu v mé relaci nejsou povolené. Přesný formát balíčku a to, kdy agent dovednost načte, ověř na zkoušku s prvním ZIPem.
- Přesné názvy tlačítek a nabídek (Microsoft je často mění).
- Limity zdrojů znalostí a podporované typy souborů (Word a PDF by měly fungovat).
- Zda agent s dovednostmi používají i kolegové s Business Basic bez licence Copilot. Předpokládám, že ne.
- Chování agenta na reálných dotazech. Proto jsou v balíčku testovací otázky.

## 8. Další fáze: grafika
Až bude textová odpověď spolehlivá, přidáme předpřipravené schéma nebo časovou osu, případně schopnost vytvářet grafy. Doporučuji nejdřív textovou verzi odzkoušet na pilotní skupině.
