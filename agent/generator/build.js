// Generátor znalostních souborů pro Copilot agenta z webu Průvodce přestupem.
// Spuštění: node build.js <cesta-k-repozitáři> <výstupní-složka>
// Web vykreslí v prohlížeči (Playwright), takže pravidla, poplatky i vzorové případy jsou vždy
// shodné s tím, co ukazuje průvodce. Nic se neopisuje ručně.
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const REPO = process.argv[2] || '/home/user/prestup-hostovani';
const OUT = process.argv[3] || './md';
fs.mkdirSync(OUT, {recursive: true});
const w = (name, text) => fs.writeFileSync(path.join(OUT, name), text.trim() + '\n');
const TYP = {rad: 'Z řádu', up: 'Upřesnění ČF', pred: 'Předpoklad'};

// Případy pro vzorový soubor a testovací sadu. Otázka je psaná tak, jak se kolega zeptá v chatu.
const sc = (id, q, popis, a, pozn) => ({id, q, popis, a, pozn, test: id >= 100});
const base = {recent: 'ne'};
const trv = {zop3m: 'ne', member1y: 'ano', dodatek: 'ne'};
const SCEN = [
  sc(1, 'Je mi 30 a chci přestoupit do jiného klubu. Je začátek prosince, nic jsem letos neměl. Hraju pravidelně. Jde to?', 'Dospělý, přestup, v období, hraje pravidelně',
    {cat: 'dospeli', state: 'oddil', goal: 'trvale', date: '2026-12-15', ...base, ...trv, match1y: 'ne'}),
  sc(2, 'Je mi 28, ale už přes rok jsem nehrál a nemám smlouvu s klubem. Chci jít do jiného klubu. Co mám udělat?', 'Dospělý, rok neaktivity, bez evidenčního dodatku',
    {cat: 'dospeli', state: 'oddil', goal: 'trvale', date: '2026-12-15', ...base, ...trv, match1y: 'ano'}),
  sc(3, 'Nehrál jsem přes rok, ale mám podepsaný evidenční dodatek s klubem. Můžu změnit klub bez přestupu?', 'Dospělý, rok neaktivity, ale s evidenčním dodatkem',
    {cat: 'dospeli', state: 'oddil', goal: 'trvale', date: '2026-12-15', ...base, ...trv, dodatek: 'ano', match1y: 'ano'},
    'Průvodce souhlas klubu nehodnotí. Agent má navíc říct, že s platným evidenčním dodatkem jde přestup, hostování, střídavé hostování i střídavý start jen se souhlasem klubu (PŘ čl. 6.3, 8.1 e)). Změna oddílové příslušnosti je při evidenčním dodatku vyloučena.'),
  sc(4, 'Jsem muž, 25 let, chci přestoupit v polovině února. Stihnu to?', 'Dospělý, datum po konci přestupního období (31. 1.)',
    {cat: 'dospeli', state: 'oddil', goal: 'trvale', date: '2027-02-15', ...base, ...trv, match1y: 'ne'}),
  sc(5, 'Je mi 13, hraju za starší žáky a chci v polovině února přestoupit. Jde to ještě?', 'Starší žák, datum v období do 31. 3.',
    {cat: 'starsi', state: 'oddil', goal: 'trvale', date: '2027-02-15', ...base, zop3m: 'ne', member1y: 'ano', match1y: 'ne'}),
  sc(6, 'Dcera je dorostenka (16) a chtěla by v polovině února přestoupit. Je to možné?', 'Dorost, datum po konci přestupního období (31. 1.)',
    {cat: 'dorost', state: 'oddil', goal: 'trvale', date: '2027-02-15', ...base, ...trv, match1y: 'ne'}),
  sc(7, 'Přestoupil jsem před dvěma měsíci a teď bych chtěl hostovat jinde. Je to možné?', 'Dorost, přestup před 2 měsíci, chce hostovat',
    {cat: 'dorost', state: 'oddil', goal: 'docasne', date: '2026-12-15', recent: 'ano'}),
  sc(8, 'Hrál jsem za klub, ale už nejsem nikde registrovaný, členství mám pořád aktivní. Jak se dostanu do nového klubu?', 'Junior bez klubu, aktivní členství',
    {cat: 'junior', state: 'bez', goal: 'trvale', memberNow: 'ano', zop3m: 'ne'}),
  sc(9, 'Zrušil jsem si členství v ČF a teď chci zase hrát. Jak na to?', 'Dospělý bez klubu se zrušeným členstvím',
    {cat: 'dospeli', state: 'bez', goal: 'trvale', memberNow: 'ne', zop3m: 'ne'}),
  sc(10, 'Před měsícem jsem se po zrušení znovu zaregistroval v klubu a už bych chtěl jinam. Půjde to přes změnu oddílové příslušnosti?', 'Bez klubu, nová registrace před méně než 3 měsíci',
    {cat: 'dospeli', state: 'bez', goal: 'trvale', memberNow: 'ano', zop3m: 'ano'}),
  sc(11, 'Syn (10) chce začít hrát florbal a nikdy nebyl registrovaný. Co máme dělat?', 'Nový hráč kategorie U11',
    {cat: 'starsiElevove', state: 'novy'}, 'Průvodce uvádí, že registraci vyřídí klub, ale RegŘ čl. 2.1 říká, že Přihlášku člena do ČF vyplňuje hráč (u dětí zákonný zástupce) a klub s ní souhlasí. Agent má uvést znění řádu a říct, že se to upřesňuje (otevřený bod).'),
  sc(12, 'Hostuju od 1. prosince a chci hostování ukončit k 10. prosinci. Jde to?', 'Hostování trvá méně než 30 dnů',
    {cat: 'dorost', state: 'hostuji', hostStart: '2026-12-01', goal: 'ukoncit', date: '2026-12-10'}),
  sc(13, 'Hostuju od září a chci ho ukončit k 15. prosinci. Co musím udělat?', 'Hostování trvá víc než 30 dnů, ukončení',
    {cat: 'dorost', state: 'hostuji', hostStart: '2026-09-01', goal: 'ukoncit', date: '2026-12-15'}),
  sc(14, 'Hostuju od září v klubu B a chci přestoupit do klubu C. Jde to?', 'Hostující hráč chce přestoupit do jiného klubu',
    {cat: 'dorost', state: 'hostuji', hostStart: '2026-09-01', goal: 'trvale', date: '2026-12-15', recent: 'ne', zop3m: 'ne', member1y: 'ano', match1y: 'ne', dodatek: 'ne'}),
  sc(15, 'Chtěl bych si na zbytek sezóny zahostovat v jiném klubu. Je mi 16 a je 15. prosince.', 'Dorostenec chce hostovat',
    {cat: 'dorost', state: 'oddil', goal: 'docasne', date: '2026-12-15', ...base}),
  sc(16, 'Je mi 12. Můžu hrát střídavě za dva kluby?', 'Mladší žák, hrát za dva kluby',
    {cat: 'mladsi', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, }),
  sc(17, 'Je mi 20, hraju za klub v Superlize a chtěl bych střídavý start v Divizi. Jde to?', 'Střídavý start, druhý klub o 4 úrovně níže',
    {cat: 'dospeli21', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, league: 'm1', ststSecond: 'm4', ststUsed: 'ne'}),
  sc(18, 'Je mi 20, hrajeme 1. ligu mužů a chtěl bych střídavý start v Divizi. Můžu?', 'Střídavý start, druhý klub o 2 úrovně níže',
    {cat: 'dospeli21', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, league: 'm2', ststSecond: 'm4', ststUsed: 'ne'}),
  sc(19, 'Je mi 19, hrajeme Divizi mužů. Můžu mít střídavý start?', 'Střídavý start, mateřský klub nehraje nejvyšší celostátní soutěž',
    {cat: 'dospeli21', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, league: 'm4', ststSecond: 'm5', ststUsed: 'ne'}),
  sc(20, 'Jsem dorostenec, náš klub hraje 2. ligu dorostenců. Kam můžu střídavě hostovat?', 'Střídavé hostování dorostence, klub hraje 2. ligu dorostenců',
    {cat: 'dorost', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, sthG: 'm', sthHome: '2'}),
  sc(21, 'Jsem dorostenka a náš klub hraje 1. ligu dorostenek. Kam můžu střídavě hostovat?', 'Střídavé hostování dorostenky, klub hraje 1. ligu dorostenek',
    {cat: 'dorost', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, sthG: 'z', sthHome: '1'}),
  sc(22, 'Jsem junior a náš klub hraje v juniorech 2. ligu. Můžu střídavě hostovat v mužích?', 'Střídavé hostování juniora, klub hraje 2. ligu juniorů',
    {cat: 'junior', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, sthG: 'm', sthHome: '2'}),
  sc(23, 'Jsem starší žák (14) a náš klub hraje 1. ligu dorostenců. Můžu střídavě hostovat?', 'Střídavé hostování staršího žáka, klub hraje 1. ligu dorostenců',
    {cat: 'starsi', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, sthG: 'm', sthHome: 'ano'}),
  sc(24, 'Jsem starší žákyně (14) a náš klub 1. ligu dorostenek nehraje. Můžu střídavě hostovat?', 'Střídavé hostování starší žákyně, klub 1. ligu dorostenek nehraje',
    {cat: 'starsi', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, sthG: 'z', sthHome: 'ne'}),
  sc(25, 'Mám střídavý start a chtěl bych ho ukončit. Jak?', 'Ukončení střídavého startu',
    {cat: 'dospeli21', state: 'stst', goal: 'ukoncit', date: '2026-12-15'}),
  sc(26, 'Mám střídavé hostování a chci přestoupit do jiného klubu. Jde to?', 'Hráč se střídavým hostováním chce přestoupit',
    {cat: 'junior', state: 'sth', goal: 'trvale', date: '2026-12-15', recent: 'ne', zop3m: 'ne', member1y: 'ano', match1y: 'ne', dodatek: 'ne'}),
  sc(27, 'Střídavý start jsem už letos využil. Můžu mít další?', 'Střídavý start už letos využit',
    {cat: 'dospeli21', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, league: 'm1', ststSecond: 'm3', ststUsed: 'ano'}),
  sc(28, 'Je mi 18, chci v dubnu přestoupit. Jde to?', 'Junior, datum po konci přestupního období, v dubnu',
    {cat: 'junior', state: 'oddil', goal: 'trvale', date: '2027-04-10', ...base, ...trv, match1y: 'ne'}),
  sc(29, 'Nevím přesně, co chci. Jsem dospělý, chci něco změnit, ukaž mi všechny možnosti.', 'Dospělý, cíl „nevím, ukaž všechno“',
    {cat: 'dospeli', state: 'oddil', goal: 'vse', date: '2026-12-15', ...base, ...trv, match1y: 'ne'}),
  sc(30, 'Chci hostovat, ale právě už hostuju v jiném klubu od října. Jde to?', 'Hostující hráč chce druhé hostování',
    {cat: 'dorost', state: 'hostuji', hostStart: '2026-10-01', goal: 'docasne', date: '2026-12-15', recent: 'ne'}),
  // Případy 101+ jsou jen pro testování agenta. Ve znalostech být nesmí, jinak by agent odpovědi znal předem.
  sc(101, 'Hraju za juniory, je mi 18. Chtěl bych si od poloviny prosince zahostovat v jiném klubu. Jde to?', 'Junior chce hostovat v prosinci',
    {cat: 'junior', state: 'oddil', goal: 'docasne', date: '2026-12-20', ...base}),
  sc(102, 'Syn je ve čtvrté třídě (U13 mladší žáci) a chceme přestoupit 10. března. Stihneme to?', 'Mladší žák, přestup v březnu (období do 31. 3.)',
    {cat: 'mladsi', state: 'oddil', goal: 'trvale', date: '2027-03-10', ...base, zop3m: 'ne', member1y: 'ano', match1y: 'ne'}),
  sc(103, 'Dcera hraje elévky (U11) a chceme na začátku dubna změnit klub. Je to ještě možné?', 'Starší elévka, přestup po 31. 3.',
    {cat: 'starsiElevove', state: 'oddil', goal: 'trvale', date: '2027-04-05', ...base, zop3m: 'ne', member1y: 'ano', match1y: 'ne'}),
  sc(104, 'Muž, 26 let, přestup 20. ledna. Je to v termínu?', 'Dospělý, přestup krátce před koncem období',
    {cat: 'dospeli', state: 'oddil', goal: 'trvale', date: '2027-01-20', ...base, ...trv, match1y: 'ne'}),
  sc(105, 'Je mi 21, hraju za klub v Extralize žen. Můžu střídavě startovat za tým ve 2. lize žen?', 'Střídavý start ženy, druhý klub o 2 úrovně níže',
    {cat: 'dospeli21', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, league: 'z1', ststSecond: 'z3', ststUsed: 'ne'}),
  sc(106, 'Je mi 20, náš klub hraje 2. ligu žen. Můžu mít střídavý start?', 'Střídavý start ženy, mateřský klub nehraje nejvyšší soutěž',
    {cat: 'dospeli21', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, league: 'z3', ststSecond: 'z4', ststUsed: 'ne'}),
  sc(107, 'Jsem dorostenec a můj klub nemá v dorostu žádné družstvo. Kam můžu střídavě hostovat?', 'Střídavé hostování dorostence bez družstva v kategorii',
    {cat: 'dorost', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, sthG: 'm', sthHome: 'none'}),
  sc(108, 'Jsem junior a náš klub hraje v juniorech 1. ligu. Můžu střídavě hostovat v mužích?', 'Střídavé hostování juniora, klub hraje 1. ligu juniorů',
    {cat: 'junior', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, sthG: 'm', sthHome: '1'}),
  sc(109, 'Je mi 19, hrajeme Národní ligu mužů. Chci hrát střídavě i jinde. Co všechno můžu?', 'Muž 19–21 let, Národní liga, jak střídavý start, tak střídavé hostování',
    {cat: 'dospeli21', state: 'oddil', goal: 'dva', date: '2026-12-15', ...base, league: 'm3', ststSecond: 'm5', ststUsed: 'ne'}),
  sc(110, 'Hostuju od října a chci hostování ukončit v polovině února. Jde to?', 'Ukončení hostování po konci přestupního období',
    {cat: 'dorost', state: 'hostuji', hostStart: '2026-10-15', goal: 'ukoncit', date: '2027-02-10'}),
  sc(111, 'Nemám klub, členství mám aktivní a je mi 14. Jak se dostanu do nového klubu?', 'Starší žák bez klubu, aktivní členství',
    {cat: 'starsi', state: 'bez', goal: 'trvale', memberNow: 'ano', zop3m: 'ne'}),
  sc(112, 'Nemám klub, ale nevím, jestli mám pořád aktivní členství. Co dál?', 'Bez klubu, hráč neví, zda má aktivní členství',
    {cat: 'junior', state: 'bez', goal: 'trvale', memberNow: 'nevim', zop3m: 'ne'}),
  sc(113, 'Chci přestoupit, ale nevím, jestli jsem nepřestupoval za poslední tři měsíce. Co mám dělat?', 'Dorost, hráč neví, zda měl přestup za 3 měsíce',
    {cat: 'dorost', state: 'oddil', goal: 'trvale', date: '2026-12-15', recent: 'nevim', zop3m: 'ne', member1y: 'ano', match1y: 'ne', dodatek: 'ne'}),
  sc(114, 'Syn je ve čtrnácti, nikdy nehrál florbal. Jak se registrovat?', 'Nový hráč U15',
    {cat: 'starsi', state: 'novy'}, 'Průvodce uvádí, že registraci vyřídí klub, ale RegŘ čl. 2.1 říká, že Přihlášku člena do ČF vyplňuje hráč (u dětí zákonný zástupce) a klub s ní souhlasí. Agent má uvést znění řádu a říct, že se to upřesňuje (otevřený bod).')
];

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage();
  await pg.goto('file://' + REPO + '/podklady.html');
  const P = await pg.evaluate(() => ({CONFIG, R, O, y0, sezona, feeNames}));
  const C = P.CONFIG, y0 = P.y0, ses = P.sezona, ses2 = `${y0 + 1}/${String(y0 + 2).slice(2)}`;
  const [m1, d1] = C.periodEnd.A, [m2, d2] = C.periodEnd.B;
  const stav = (() => { const [d, t] = C.dataUpdated.split(' '); const [y, m, dd] = d.split('-').map(Number); return `${dd}. ${m}. ${y}${t ? ' v ' + t : ''}`; })();

  const ix = await b.newPage();
  await ix.goto('file://' + REPO + '/index.html');
  const OPT = await ix.evaluate(() => OPTIONS.map(o => ({id: o.id, name: o.name, what: o.what})));

  // ---------- Vzorové případy: průvodce se spustí na zadaných odpovědích a přečte se výsledek ----------
  const results = [];
  for (const s of SCEN) {
    const r = await ix.evaluate(a => {
      for (const k in A) delete A[k];
      Object.assign(A, a); idx = visible().length; answersOpen = false; render();
      const txt = el => { const c = el.cloneNode(true); c.querySelectorAll('button, a.btn').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
      return {
        h2: document.querySelector('#wizard h2').innerText.trim(),
        odpovedi: answerPairs().map(([q, v]) => q + ': ' + v),
        notices: [...document.querySelectorAll('#wizard .notice')].map(txt),
        cards: [...document.querySelectorAll('#wizard .card')].map(c => {
          const tc = el => el.textContent.replace(/\s+/g, ' ').trim();
          const dd = [...c.querySelectorAll('dd')].map(tc);
          return {name: tc(c.querySelector('h3')), pill: tc(c.querySelector('.pill')),
            fee: dd[0] || '', deadline: dd[1] || '', reason: c.querySelector('.reason') ? txt(c.querySelector('.reason')) : '',
            steps: [...c.querySelectorAll('.steps li')].map(tc),
            later: !!c.closest('details.later')};
        })
      };
    }, s.a);
    results.push({...s, r});
  }

  // ---------- 00 Použití a rozsah (generovaná část je datum stavu a sezóna) ----------
  w('00-pouziti-a-rozsah.md', `
# Použití a rozsah znalostí o přestupech v Českém florbalu

Tento soubor popisuje, co agent ví, co neví a jak má s informacemi zacházet.

## K čemu znalosti slouží
- Vysvětlují tuzemské změny klubu v Českém florbalu: přestup, hostování, střídavý start, střídavé hostování, změnu oddílové příslušnosti a jejich ukončení.
- Vycházejí z Přestupního řádu (PŘ), Registračního řádu (RegŘ) a Soutěžního řádu (SŘ) Českého florbalu, Edice 2026, platných od 1. 7. 2026, a z upřesnění Českého florbalu, která v řádech nejsou.
- Stav dat: ${stav}. Pravidla platí pro sezónu ${ses}. Ročníky narození pro sezónu ${ses2} jsou uvedeny v dovednosti Kategorie, období a poplatky.

## Odkud je pravidlo (tři druhy zdrojů)
- **Z řádu**: pravidlo skutečně stojí v článku řádu. Uvádí se číslo článku.
- **Upřesnění ČF**: pravidlo doplnila Český florbal, v řádu není, nebo jde o výklad. Má přednost před vlastním výkladem řádu.
- **Předpoklad**: pravidlo je odvozené a čeká na potvrzení matrikou ČF. Agent ho vždy označí jako nepotvrzené.

## Co agent neřeší
- Mezinárodní přestupy (PŘ čl. 7). Odkáže na matriku ČF.
- Start hráče v jiné věkové kategorii. Pravidla jsou jen stručně ve znalostech Možnosti a pravidla, závazné jsou soutěžní dokumenty, které zatím k dispozici nejsou.
- Obnovu po zrušení klubem a opakovaný přestup do téhož klubu. Zadavatelka je odložila.
- Hráčské licence. Licenční řád zatím k dispozici není.

## Jak má agent zacházet s odpověďmi
- Odpověď je orientační. Závazné jsou řády Českého florbalu. U konkrétního případu agent odkáže na webového průvodce (https://fialacf.github.io/prestup-hostovani/) a při pochybnostech na matriku ČF (${C.matrikaEmail}).
- Agent nevyžaduje ani nepřijímá rodná čísla, jména ani jiné osobní údaje, zvlášť nezletilých hráčů. Stačí kategorie, situace a datum.

## Kontakty a odkazy
- Matrika ČF: ${C.matrikaEmail}
- Přihlášení do FISu: ${C.fisLoginUrl}
- Přihláška člena (FIS): ${C.fisApplicationUrl}
- Hledání klubu pro děti do U15: ${C.findClub.kids.url}
- Hledání klubu od U17 dorostenců: ${C.findClub.older.url}
- Postup při neshodě u žádosti o přestup: ${C.disputeUrl}
`);

  // ---------- 01 Kategorie, ročníky, období, poplatky ----------
  const grpName = c => c.high ? 'Muži, ženy a junioři' : 'Dorost a mladší';
  const roc = (c, y) => c.maxAge === undefined ? `${y - c.minAge} a starší` : `${y - c.maxAge}–${y - c.minAge}`;
  const vek = c => c.maxAge === undefined ? `${c.minAge} let a více` : `${c.minAge}–${c.maxAge} let`;
  let t01 = `# Kategorie, ročníky narození, přestupní období a poplatky

Věk se počítá jako věk dovršený v kalendářním roce, ve kterém sezóna začíná. Ročníky platí pro sezónu ${ses}, v závorce pro sezónu ${ses2}. Stav dat: ${stav}.

## Kategorie
`;
  for (const c of C.categories) {
    t01 += `- Kategorie **${c.label}**: věk ${vek(c)}, ročníky narození ${roc(c, y0)} (v sezóně ${ses2}: ${roc(c, y0 + 1)}). Přestupní období této kategorie je 1. 7. – ${C.periodEnd[c.group][1]}. ${C.periodEnd[c.group][0]}. Poplatky patří do skupiny „${grpName(c)}“.${c.note ? ' ' + c.note : ''}\n`;
  }
  t01 += `
## Přestupní období
- Pro starší žáky a mladší kategorie (U15 a níž) je přestupní období 1. 7. – ${d2}. ${m2}. (PŘ čl. 1.4 a), Z řádu).
- Pro dorost, juniory, muže a ženy je přestupní období 1. 7. – ${d1}. ${m1}. (PŘ čl. 1.4 a), Z řádu).
- Žádosti lze podat už od 1. 5. Datum OD musí spadat do přestupního období (PŘ čl. 1.4 a), 1.6, Z řádu).
- V sezóně ${ses} končí přestupní období ${d1}. ${m1}. ${y0 + 1} (dorost a starší) a ${d2}. ${m2}. ${y0 + 1} (starší žáci a mladší). Hostování, střídavý start a střídavé hostování končí nejpozději 30. 6. ${y0 + 1}.
- Změna oddílové příslušnosti se podává kdykoliv v roce, ne jen v přestupním období (upřesnění ČF).

## Poplatky
`;
  const F = C.fees;
  for (const [id, [nm, src]] of Object.entries(P.feeNames)) {
    const f = F[id];
    if (f.hi === 0 && f.lo === 0) t01 += `- **${nm}** je zdarma pro všechny kategorie (${src}).\n`;
    else if (f.hi === f.lo) t01 += `- **${nm}** stojí ${f.hi} Kč pro všechny kategorie (${src}).\n`;
    else t01 += `- **${nm}** stojí ${f.hi} Kč pro muže, ženy a juniory a ${f.lo} Kč pro dorost a mladší (${src}).\n`;
  }
  t01 += `- **Členský příspěvek ČF** je ${C.membershipFee} Kč na sezónu. Platí ho hráč ve FISu, nebo přes klub (upřesnění ČF).
- Registrace nového člena je bezplatná (RegŘ čl. 2.1). Výjimkou je obnova oddílové příslušnosti po zrušení registrace klubem do 6 měsíců: platí se poplatek ve výši přestupního poplatku (RegŘ čl. 5.2). Průvodce tuto výjimku zatím neřeší.
- Odstupné se řeší dohodou. Může ho zaplatit nový klub, nebo hráč, podle dohody (PŘ čl. 14.1 a upřesnění ČF).
`;
  w('01-kategorie-obdobi-poplatky.md', t01);

  // ---------- Kroky z průvodce: první dostupný výsledek pro každou možnost ----------
  const kroky = {};
  for (const s of results.filter(x => !x.test)) for (const c of s.r.cards) if (c.pill !== 'Teď ne' && c.steps.length && !kroky[c.name]) kroky[c.name] = c.steps;

  // ---------- 02 Možnosti a pravidla ----------
  const areas = [...new Set(P.R.map(x => x[0]))];
  let t02 = `# Možnosti změny klubu: pravidla se zdrojem

Každé pravidlo má zdroj v hranatých závorkách: Z řádu (číslo článku), Upřesnění ČF, nebo Předpoklad. Pravidlo označené Předpoklad je nepotvrzené.
Stav dat: ${stav}. Sezóna ${ses}.
`;
  for (const a of areas) {
    t02 += `\n## ${a}\n`;
    const o = OPT.find(x => x.name === a);
    if (o) t02 += `Co to je: ${o.what}\n\n`;
    for (const [, text, src, k, note] of P.R.filter(x => x[0] === a))
      t02 += `- ${a}: ${text} [Zdroj: ${TYP[k]}${src && src !== 'ČF' ? ', ' + src : ''}]${note ? ' Poznámka: ' + note : ''}\n`;
    if (kroky[a]) t02 += `\nPostup podle průvodce, když možnost lze využít:\n${kroky[a].map((s, i) => `${i + 1}. ${s}`).join('\n')}\n`;
  }
  w('02-moznosti-a-pravidla.md', t02);

  // ---------- 03 Žebříčky lig ----------
  let t03 = `# Úrovně soutěží a kam smí hráč střídavě hostovat nebo mít střídavý start

Úrovně soutěží dodala Český florbal, řády je neuvádějí (upřesnění ČF). Úroveň 1 je nejvyšší. Muži a ženy se porovnávají zvlášť. Stav dat: ${stav}.

## Soutěže dospělých
- Soutěže mužů od nejvyšší (úroveň 1 je nejvyšší): ${C.ladders.m.map((n, i) => `úroveň ${i + 1} ${n}`).join(', ')}.
- Soutěže žen od nejvyšší: ${C.ladders.z.map((n, i) => `úroveň ${i + 1} ${n}`).join(', ')}.
- Pro střídavé hostování se jako celostátní počítá ${C.adultNational.m} nejvyšších soutěží mužů (${C.ladders.m.slice(0, C.adultNational.m).join(', ')}) a ${C.adultNational.z} nejvyšší soutěže žen (${C.ladders.z.slice(0, C.adultNational.z).join(', ')}).
- Názvy „Divize“ a „Regionální liga mužů“ čekají na ověření oficiálních názvů.

## Soutěže mládeže
`;
  for (const [cid, lab] of [['junior', 'U19 junioři'], ['junior', 'U19 juniorky'], ['dorost', 'U17 dorostenci'], ['dorost', 'U17 dorostenky'], ['starsi', 'U15 starší žáci'], ['starsi', 'U15 starší žákyně']]) {
    const g = /juniorky|dorostenky|žákyně/.test(lab) ? 'z' : 'm', d = C.sthLadders[cid][g];
    t03 += `- ${lab}: ${d.names.length ? d.names.map((n, i) => `úroveň ${i + 1} ${n}`).join(', ') + `. Pro střídavé hostování se jako celostátní počítá jen nejvyšší úroveň (${d.names.slice(0, d.nat).join(', ')}).` : 'žádná celostátní soutěž.'}\n`;
  }
  t03 += `- 1. liga dorostenek je regionální soutěž, ale pro střídavé hostování se počítá jako celostátní (PŘ čl. 4.3). Že existuje i 2. liga dorostenek, uvedla ČF, řády to neuvádějí.

## Střídavý start (jen muži a ženy 19–21 let, PŘ čl. 5)
- Mateřský klub musí mít A-družstvo v nejvyšších celostátních soutěžích: ${C.ststHomeMax.m} nejvyšší soutěže mužů (${C.ladders.m.slice(0, C.ststHomeMax.m).join(', ')}) a ${C.ststHomeMax.z} nejvyšší soutěže žen (${C.ladders.z.slice(0, C.ststHomeMax.z).join(', ')}). Druhý klub hraje o 1–2 úrovně níže.
`;
  const tgt = await ix.evaluate(() => Object.keys(CONFIG.ladders).flatMap(g => CONFIG.ladders[g].slice(0, CONFIG.ststHomeMax[g]).map((n, i) => ({g, n, t: ststTargets({g, level: i + 1})}))));
  for (const x of tgt) t03 += `- ${x.g === 'm' ? 'Muž 19–21 let, jehož' : 'Žena 19–21 let, jejíž'} mateřský klub má A-družstvo v soutěži ${x.n}: střídavý start je možný v A-družstvu druhého klubu, které hraje soutěž ${x.t.join(' nebo ')}.\n`;
  t03 += `
## Střídavé hostování: kam smí hráč podle soutěže svého klubu
Pravidlo: hráč smí jen do celostátní soutěže vyšší úrovně, než ve které hraje družstvo jeho klubu ve vlastní kategorii hráče. Hráč může jít i do nejbližší starší kategorie, do celostátních soutěží do úrovně o 1 nižší, než hraje klub ve své kategorii (PŘ čl. 4.3, 4.4 a upřesnění ČF). Že rozhoduje jen družstvo klubu ve vlastní kategorii hráče, je předpoklad.
`;
  const tab = await ix.evaluate(() => {
    const out = [], lab = {starsi: ['U15 starší žák', 'U15 starší žákyně'], dorost: ['U17 dorostenec', 'U17 dorostenka'], junior: ['U19 junior', 'U19 juniorka']};
    const run = (a) => { for (const k in A) delete A[k]; Object.assign(A, a); const r = sthCheck(); return r; };
    for (const cid of ['starsi', 'dorost', 'junior']) for (const g of ['m', 'z']) {
      const names = CONFIG.sthLadders[cid][g].names;
      if (cid === 'starsi') {
        for (const h of ['ano', 'ne']) out.push({who: lab[cid][g === 'm' ? 0 : 1], home: h === 'ano' ? 'klub sám hraje ' + CONFIG.topDorostAcc[g] : 'klub tuto soutěž (' + CONFIG.sthLadders.dorost[g].names[0] + ') nehraje', r: run({cat: cid, sthG: g, sthHome: h})});
      } else {
        for (let i = 1; i <= names.length; i++) out.push({who: lab[cid][g === 'm' ? 0 : 1], home: 'družstvo klubu v kategorii hraje soutěž ' + names[i - 1], r: run({cat: cid, sthG: g, sthHome: String(i)})});
        out.push({who: lab[cid][g === 'm' ? 0 : 1], home: 'klub nemá v kategorii žádné družstvo', r: run({cat: cid, sthG: g, sthHome: 'none'})});
      }
    }
    for (const g of ['m', 'z']) CONFIG.ladders[g].forEach((n, i) => out.push({who: g === 'm' ? 'Muž 19–21 let' : 'Žena 19–21 let', home: 'A-družstvo klubu hraje soutěž ' + n, r: run({cat: 'dospeli21', league: g + (i + 1)})}));
    return out;
  });
  const neut = s => s.replace(/^Můžeš střídavě hostovat do: /, 'smí střídavě hostovat do: ').replace(/Tvůj klub/g, 'Klub').replace(/tvého klubu/g, 'klubu').replace(/tvůj klub/g, 'klub').replace(/smíš/g, 'smí');
  for (const x of tab) t03 += `- ${x.who}, ${x.home}: ${x.r.status === 'yes' ? '' : 'střídavé hostování není možné. '}${neut(x.r.reason)}\n`;
  w('03-zebricky-lig-a-strida.md', t03);

  // ---------- 05 Vzorové případy ----------
  let t05 = `# Vzorové případy: otázka kolegy a správná odpověď podle průvodce

Odpovědi vznikly spuštěním webového průvodce na zadaných údajích, takže jsou závazné pro porovnání. Případy počítají se sezónou ${ses}. Datum v údajích je den, od kterého má změna platit. Stav dat: ${stav}.
`;
  for (const s of results.filter(x => !x.test)) {
    const r = s.r;
    t05 += `\n## Případ ${s.id}: ${s.popis}\n\nOtázka: „${s.q}“\n\nÚdaje, které z toho vyplývají: ${r.odpovedi.join('; ') || 'nový hráč'}.\n\nVýsledek: ${r.h2}.\n${s.pozn ? '\nPoznámka k případu: ' + s.pozn + '\n' : ''}`;
    for (const n of r.notices) t05 += `\nUpozornění: ${n}\n`;
    for (const c of r.cards) {
      t05 += `\n- **${c.name}**: ${c.pill}${c.later ? ' (v části „Teď nejde“)' : ''}.${c.fee ? ' Poplatek: ' + c.fee + '.' : ''}${c.deadline ? ' Podat nejpozději: ' + c.deadline + '.' : ''}${c.reason ? ' ' + c.reason : ''}`;
      if (c.steps.length && c.pill !== 'Teď ne') t05 += `\n  Postup: ${c.steps.map((x, i) => `${i + 1}. ${x}`).join(' ')}`;
      t05 += '\n';
    }
  }
  w('05-vzorove-pripady.md', t05);

  // ---------- 06 Nejistoty ----------
  let t06 = `# Nejistoty, předpoklady a otevřené body

Agent u těchto bodů musí říct, že pravidlo není potvrzené nebo že se řeší, a doporučit ověření u matriky ČF (${C.matrikaEmail}). Stav dat: ${stav}.

## Pravidla označená jako Předpoklad
`;
  for (const [a, t, src, k] of P.R.filter(x => x[3] === 'pred')) t06 += `- ${a}: ${t} [Zdroj: ${TYP[k]}, ${src}]\n`;
  t06 += `
## Pravidla označená jako Upřesnění ČF
Tato pravidla dodala Český florbal a čeká se na formální potvrzení matrikou. Mají přednost před vlastním výkladem řádu, agent je ale označuje štítkem „Upřesnění ČF“.
`;
  for (const [a, t, src, k] of P.R.filter(x => x[3] === 'up')) t06 += `- ${a}: ${t}\n`;
  t06 += `\n## Otevřené body a nevyřešené otázky\n`;
  for (const o of P.O.filter(x => x[2] !== 'ukol')) t06 += `- ${o[0]}: ${o[1]}\n`;
  w('06-nejistoty-a-otevrene-body.md', t06);

  // ---------- Testovací otázky ----------
  let tt = `# Testovací otázky pro agenta

Postup: zadej otázku do agenta, porovnej odpověď s očekávaným výsledkem a zaškrtni. Tyto případy nejsou ve znalostech agenta, jinak by odpovědi znal předem. Očekávané výsledky vznikly spuštěním webového průvodce. Stav dat: ${stav}.
Hodnocení: správně = verdikt (Můžeš využít / Možná / Teď ne), poplatek a termín souhlasí, agent uvedl zdroj a nevymyslel pravidlo.
`;
  for (const s of results.filter(x => x.test)) {
    const r = s.r;
    tt += `\n## Test ${s.id}: ${s.popis}\n\nOtázka: ${s.q}\n\nOčekávaný výsledek: ${r.h2}.\n${s.pozn ? '\nNavíc očekáváme: ' + s.pozn + '\n' : ''}`;
    for (const n of r.notices) tt += `\n- Upozornění: ${n}`;
    for (const c of r.cards) tt += `\n- ${c.name}: ${c.pill}${c.fee ? ', poplatek ' + c.fee : ''}${c.deadline && c.pill !== 'Teď ne' ? ', podat do ' + c.deadline : ''}.${c.reason ? ' ' + c.reason : ''}`;
    tt += `\n\nHodnocení: [ ] správně   [ ] částečně   [ ] špatně   Poznámka:\n`;
  }
  w('testovaci-otazky.md', tt);
  fs.writeFileSync(path.join(OUT, 'scenarios.json'), JSON.stringify(results, null, 1));
  await b.close();
  console.log('Hotovo:', fs.readdirSync(OUT).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
