// Lesson types. A new name goes along into the rhythm, so a type is known everywhere.
var typen = s.typen || TYPEN, ritme = s.ritme || T, rnBasis = {}; recepten(T, {}).forEach(function (x) { rnBasis[x.k] = x.l; });
var spec = s.spec || SPEC, rooster = s.rooster || ROOSTER, alle = typen.concat(spec), DN = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'];
var rn = s.rn || rnBasis, RK = ['typen', 'spec', 'ritme', 'rooster', 'rn', 'waar'], PROP = [['vorm', 'Lesvorm'], ['tijd', 'Tijd'], ['cat', 'Categorie']];
// The lessons below the first row, with their row and day as numbers.
var LAAG = Object.keys(rooster).map(function (k) { var x = rooster[k], d = k.split(','); return { key: k, r: +d[0], c: +d[1], id: x.id, met: x.met }; });
var isSpec = function (n) { return spec.some(function (x) { return x.naam === n; }); }, laagOp = function (c, n, zelf) { return LAAG.some(function (x) { return x.key !== zelf && x.c === c && (x.id === n || x.met === n); }); };
// Every lesson of a day in one list, whatever the row, because a WOD counts on every row. The turns follow the even and odd weeks.
// shortcut: in a rhythm with an odd number of weeks the turns shift every round and only the first round is counted. Count two rounds when a coach uses that.
var breed = function (R) { return R.map(function (rij, r) { return rij.map(function (n, c) { return [n].concat(LAAG.filter(function (x) { return x.c === c; }).map(function (x) { return x.met && (r + 1) % 2 === 0 ? x.met : x.id; })); }); }); };
var propNaam = function (p) { return PROP.filter(function (x) { return x[0] === p; })[0][1]; };
var ty = function (x) { return typeVan(x, alle); }, kl = function (x) { return x === GEEN ? 'transparent' : 'var(--' + ty(x).kl + ')'; }, opZet = function (lijst, i, w) { var n = lijst.slice(); n[i] = w; return n; };
var keer = function (n) { return n + (n === 1 ? ' week' : ' weken'); };
// The colour most types of a format have. A new type of that format takes it.
var kleurBij = function (vorm, i) {
var l = typen.filter(function (x, j) { return j !== i && vorm && x.vorm === vorm; }).map(function (x) { return x.kl; }), n = function (k) { return l.filter(function (y) { return y === k; }).length; };
return l.slice().sort(function (a, b) { return n(b) - n(a); })[0] || null;
};
var vrijeKleur = function () { return PALET.map(function (k) { return k[0]; }).filter(function (k) { return !typen.some(function (x) { return x.kl === k; }); })[0] || 'wk'; };
// Renaming types goes along into every row of the rhythm and keeps the letters of the recipes.
var hernoem = function (m) {
var nr = ritme.map(function (r) { return r.map(function (y) { return m[y] || y; }); }), nn = {}, ro = {}, naam = function (x) { return m[x.naam] ? Object.assign({}, x, { naam: m[x.naam] }) : x; }; recepten(ritme, rn).forEach(function (y) { nn[sleutel(nr[y.weken[0]])] = y.l; });
LAAG.forEach(function (x) { ro[x.key] = x.met ? { id: m[x.id] || x.id, met: m[x.met] || x.met } : { id: m[x.id] || x.id }; });
return { typen: typen.map(naam), spec: spec.map(naam), ritme: nr, rooster: ro, rn: nn, vs: null };
};
// A name is used once, for WODs and specialties together. A specialty never has the name of a category either.
var bestaat = function (n, zelf, sp) { n = n.toLowerCase(); return alle.map(function (x) { return x.naam; }).filter(function (x) { return x !== zelf; }).concat(GEEN, sp ? waarden('cat', ws).map(function (c) { return toonW('cat', c, ws); }) : []).some(function (x) { return x.toLowerCase() === n; }); };
// The values of a property. They change rarely, so they sit behind the column header.
var dubW = function (p, n, id) { n = n.toLowerCase(); return n && ws[p].filter(function (x) { return x.id !== id && (x.naam.toLowerCase() === n || x.kort.toLowerCase() === n); })[0]; };
var voegW = function (p, n) {
var id = n; while (waarden(p, ws).indexOf(id) >= 0) id += '·';
var o = {}; o[p] = ws[p].concat([{ id: id, naam: n, kort: '', uit: '' }]); return { id: id, ws: Object.assign({}, ws, o) };
};
var wt = s.wt || {}, wk = function (n) { return n === 1 ? '1 lestype' : n + ' lestypen'; };
var weVan = function (p, x) {
var oud = x.kort || x.naam, hier = typen.filter(function (y) { return y[p] === x.id; }).length, blok = p === 'cat' && BL.some(function (y) { return y.op.indexOf(x.id) >= 0; });
var zetW = function (patch, tekst, extra) { var o = {}; o[p] = ws[p].map(function (y) { return y === x ? Object.assign({}, x, patch) : y; }); act(tekst, Object.assign({ waar: Object.assign({}, ws, o), menu: menu, wt: null }, extra), RK); };
var veld = function (f) {
var nu = wt.f === f ? wt.w : x[f], klaar = function () {
var n = nu.trim(); if (n === x[f] || (f === 'naam' && !n) || (f !== 'uit' && dubW(p, n, x.id))) return set({ wt: null });
var patch = {}; patch[f] = n; var nieuw = (f === 'kort' ? n : x.kort) || (f === 'naam' ? n : x.naam), m = {}, aantal = 0;
// "3–8 LBS" follows when LBS gets another abbreviation.
if (nieuw !== oud) typen.forEach(function (y) { var t = y.naam.split(' ').map(function (w) { return w === oud ? nieuw : w; }).join(' '); if (y[p] === x.id && t !== y.naam && !bestaat(t, y.naam)) { m[y.naam] = t; aantal++; } });
zetW(patch, f === 'uit' ? 'Omschrijving van ' + oud + ' aangepast' : f === 'kort' ? (n ? 'Afkorting van ' + x.naam + ' is nu ' + n : x.naam + ' heeft geen afkorting meer') + (aantal ? ', ook in ' + wk(aantal) : '') : x.naam + ' heet nu ' + n + (aantal ? ', ook in ' + wk(aantal) : ''), aantal ? hernoem(m) : {});
};
return { w: nu, zet: (e) => set({ wt: { f: f, w: e.target.value } }), uit: klaar, key: (e) => { if (e.key === 'Escape' || (e.key === 'Enter' && f !== 'uit')) e.target.blur(); } };
};
var d = wt.f && wt.f !== 'uit' ? dubW(p, wt.w.trim(), x.id) : null;
return { kop: propNaam(p), naam: veld('naam'), kort: veld('kort'), uit: veld('uit'), hint: d ? wt.w.trim() + ' bestaat al.' : '',
isVorm: p === 'vorm', krCls: x.kr ? 'sw on' : 'sw', krOn: x.kr ? 'true' : 'false', krZet: () => zetW({ kr: !x.kr }, oud + (x.kr ? ' krijgt geen blokken meer' : ' krijgt nu blokken')),
gebruik: hier ? 'In ' + wk(hier) : blok ? 'In een trainingsblok' : 'Nog niet gebruikt', wegCls: hier || blok ? 'b g off' : 'b g', wegDis: hier || blok ? 'true' : 'false', weg: () => { if (hier || blok) return; var o = {}; o[p] = ws[p].filter(function (y) { return y !== x; }); act(oud + ' verwijderd', { waar: Object.assign({}, ws, o) }, RK); } };
};
v.we = weVan('vorm', ws.vorm[0]);
v.koppen = PROP.map(function (q) {
var p = q[0], kid = 'kp:' + p, wn = (s.wn || '').trim(), dub = dubW(p, wn), voeg = () => { if (!wn || dub) return; var n = voegW(p, wn); act(wn + ' toegevoegd', { waar: n.ws, wn: '', menu: 'wa:' + p + ':' + n.id }, RK); };
var open = ws[p].filter(function (x) { return menu === 'wa:' + p + ':' + x.id; })[0]; if (open) v.we = weVan(p, open);
return { label: q[1], aria: 'Pas ' + { vorm: 'lesvormen', tijd: 'tijden', cat: 'categorieën' }[p] + ' aan', st: 'width: ' + { vorm: 20, tijd: 9, cat: 11 }[p] + '%; position: relative', open: !!open || menu === kid, isLijst: menu === kid, isWaarde: !!open, pick: () => set({ menu: open || menu === kid ? null : kid, wn: '', wt: null }), terug: () => set({ menu: kid, wn: '', wt: null }),
lijst: ws[p].map(function (x) { return { label: x.kort || x.naam, sub: x.kort ? x.naam : '', go: () => set({ menu: 'wa:' + p + ':' + x.id, wt: null }) }; }),
nAria: 'Nieuwe ' + q[1].toLowerCase(), nNaam: s.wn || '', nSet: (e) => set({ wn: e.target.value }), nKey: (e) => { if (e.key === 'Enter') voeg(); }, nHint: dub ? wn + ' bestaat al.' : '', nVoeg: voeg };
});
// Where a type stands in the rhythm: the weeks of the first row, and the fixed days below it.
var gebruikVan = function (n) {
var w = ritme.filter(function (r) { return r.indexOf(n) >= 0; }).length, l = LAAG.filter(function (x) { return x.id === n || x.met === n; }), ds = DN.filter(function (d, c) { return l.some(function (x) { return x.c === c; }); }).map(function (d) { return d.slice(0, 2).toLowerCase(); });
return [w ? keer(w) : '', ds.length ? (w ? 'elke ' : '') + ds.join(l.some(function (x) { return x.met; }) ? ' of ' : ', ') : ''].filter(Boolean).join(' en ');
};
var enter = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } };
// A row is only for reading. The pencil opens one window with everything of that lesson type. It stays open while the coach edits.
var rijVan = function (lijst, i, wod) {
var x = lijst[i], bid = (wod ? 'be:w:' : 'be:s:') + i, tn = s.tn && s.tn.id === bid ? s.tn : null, gb = gebruikVan(x.naam), typ = function (p) { return !!tn && tn.p === p; };
var zetX = function (patch, tekst, extra) { var o = {}; o[wod ? 'typen' : 'spec'] = opZet(lijst, i, Object.assign({}, x, patch)); act(tekst, Object.assign(o, { tn: null, vs: null, menu: menu }, extra), RK); };
var zetV = function (p, w, nieuw) {
// The colour goes along with the format, unless the coach gave this type its own.
var o = {}, bij = kleurBij(x.vorm, i); o[p] = w; if (p === 'vorm' && w && (!x.vorm || !bij || bij === x.kl)) o.kl = kleurBij(w, i) || (x.vorm ? x.kl : vrijeKleur());
zetX(o, x.naam + ': ' + propNaam(p).toLowerCase() + ' is nu ' + (w ? toonW(p, w, nieuw || ws) : 'leeg'), { waar: nieuw || ws });
};
var anders = typen.filter(function (y) { return wod && x.vorm && y.vorm === x.vorm && y.kl !== x.kl; }), vNaam = wod ? waarde('vorm', x.vorm, ws).naam : '', kNaam = PALET.filter(function (k) { return k[0] === x.kl; })[0][1];
var deel = typen.filter(function (y) { return wod && y.kl === x.kl && y.vorm !== x.vorm; }).map(function (y) { return y.naam; }), uit = x.uit || '', basis = wod ? omschrijf(x, ws) : '';
return { naam: x.naam, col: kl(x.naam), uitleg: uitlegVan(x, ws), uitToon: uit || basis, uitSt: uit ? 'color: var(--tx2)' : 'color: var(--tx3)', gebruik: gb || 'Nog niet', open: menu === bid, pick: toggle(bid), sluit: () => set({ menu: null }), ref: focus1,
wegCls: gb ? 'ib off' : 'ib', wegDis: gb ? 'true' : 'false', wegTitel: gb ? 'Staat nog in het weekritme' : 'Verwijder', weg: () => { if (gb) return; var o = { tn: null }; o[wod ? 'typen' : 'spec'] = lijst.filter(function (y) { return y !== x; }); act(x.naam + ' verwijderd', o, RK); },
naamNu: typ('naam') ? tn.w : x.naam, setNaam: (e) => set({ tn: { id: bid, p: 'naam', w: e.target.value } }), naamKey: enter, naamHint: typ('naam') && bestaat(tn.w.trim(), x.naam, !wod) ? tn.w.trim() + ' bestaat al.' : '',
naamUit: () => { if (!typ('naam')) return; var n = tn.w.trim(), m = {}; if (!n || n === x.naam || bestaat(n, x.naam, !wod)) return set({ tn: null }); m[x.naam] = n; act(x.naam + ' heet nu ' + n, Object.assign(hernoem(m), { tn: null, menu: menu }), RK); },
uitNu: typ('uit') ? tn.w : uit, uitPh: basis || 'Voeg een omschrijving toe', setUit: (e) => set({ tn: { id: bid, p: 'uit', w: e.target.value } }), uitKey: enter,
uitKlaar: () => { if (!typ('uit')) return; var w = tn.w.trim(); if (w === uit) set({ tn: null }); else zetX({ uit: w }, 'Omschrijving van ' + x.naam + ' aangepast'); },
kleuren: PALET.map(function (k) { return { col: 'var(--' + k[0] + ')', cls: 'vk' + (x.kl === k[0] ? ' on' : ''), on: x.kl === k[0], label: k[1].charAt(0).toUpperCase() + k[1].slice(1), go: () => { if (x.kl !== k[0]) zetX({ kl: k[0] }, x.naam + ' is nu ' + k[1]); } }; }),
ookToon: anders.length > 0, ookTekst: 'Ook voor ' + (anders.length === 1 ? anders[0].naam : 'de ' + anders.length + ' andere met ' + vNaam), ookZet: () => act(vNaam + ' is nu ' + kNaam, { typen: typen.map(function (y) { return anders.indexOf(y) >= 0 ? Object.assign({}, y, { kl: x.kl }) : y; }), menu: menu }, RK),
klHint: deel.length ? 'Deze kleur heeft ook ' + (deel.length > 3 ? deel.length + ' lestypen met een andere lesvorm' : deel.join(', ').replace(/, ([^,]*)$/, ' en $1')) + '.' : '',
velden: !wod ? [] : PROP.map(function (p) {
return { toon: x[p[0]] ? toonW(p[0], x[p[0]], ws) : '', titel: x[p[0]] ? waarde(p[0], x[p[0]], ws).naam : '', naam: p[1], kies: !typ(p[0]), typ: typ(p[0]), label: p[1] + ' van ' + x.naam, val: x[p[0]], opts: ws[p[0]].map(function (y) { return { v: y.id, t: y.kort || y.naam }; }), zet: (e) => e.target.value === '+' ? set({ tn: { id: bid, p: p[0] } }) : zetV(p[0], e.target.value),
klaar: (e) => { var w = e.target.value.trim(); var d = dubW(p[0], w), n = w && !d ? voegW(p[0], w) : null; if (w) zetV(p[0], d ? d.id : n.id, n && n.ws); else set({ tn: null }); }, key: enter, ref: focus1 };
}) };
};
var focus1 = (el) => { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); } };
v.typen = typen.map(function (x, i) { return rijVan(typen, i, true); }); v.specs = spec.map(function (x, i) { return rijVan(spec, i, false); });
v.typSub = typen.length + ' WODs, ' + spec.length + (spec.length === 1 ? ' specialty' : ' specialties');
// Each group has its own button. A new type opens its window, so the rest is filled in right away.
var nieuwVan = function (wod) {
var id = wod ? 'nt:w' : 'nt:s', n = (s.ntNaam || '').trim(), dub = n && bestaat(n, null, !wod), lijst = wod ? typen : spec;
var voeg = () => { if (!n || dub) return; var o = { ntNaam: '', menu: (wod ? 'be:w:' : 'be:s:') + lijst.length }; o[wod ? 'typen' : 'spec'] = lijst.concat([wod ? { naam: n, vorm: '', tijd: '', cat: '', kl: 'wk' } : { naam: n, slot: 'vrij', uit: '', kl: 'wk' }]); act(n + ' toegevoegd', o, RK); };
return { open: menu === id, toggle: () => set({ menu: menu === id ? null : id, ntNaam: '' }), naam: s.ntNaam || '', set: (e) => set({ ntNaam: e.target.value }), key: (e) => { if (e.key === 'Enter') voeg(); }, hint: dub ? n + ' bestaat al.' : 'Kleur, omschrijving en de rest kies je daarna.', voeg: voeg, ref: focus1 };
};
v.nw = nieuwVan(true); v.ns = nieuwVan(false);

// Rules: off, a signal, or also followed by what WODsmith proposes.
var RULES = [['max', 'Dezelfde beweging hoogstens', ' keer per week, blokken tellen niet mee', '' + MAX_KEER, 2], ['cat', 'Elke categorie één keer van maandag tot en met vrijdag', '', null, 2], ['lang', 'Eén lang stuk doordeweeks en één in het weekend', '', null, 2], ['wod', 'Niet twee dagen zonder kracht/skill naast elkaar', '', null, 2], ['gat', 'Een categorie blijft op een weekdag niet langer weg dan', ' weken', '8', 2], ['zwaar', 'Niet twee dagen achter elkaar dezelfde zware beweging', '', null, 0]];
var ru = s.rules || {}, nums = s.nums || {}, STAND = ['Uit', 'Signaal', 'Ook in voorstellen'];
var regelVan = function (id) { return RULES.filter(function (x) { return x[0] === id; })[0]; }, regel = function (id) { return ru[id] == null ? regelVan(id)[4] : ru[id]; }, numVan = function (x) { return nums[x[0]] == null ? x[3] : nums[x[0]]; };
var gatMax = parseInt(numVan(regelVan('gat')), 10) || 8;
v.rules = RULES.map(function (x) {
var st = regel(x[0]), nm = numVan(x), zin = x[1] + (nm ? ' ' + nm : '') + x[2];
return { a: x[1], b: x[2], hasNum: x[3] != null, num: nm || '', stand: st, col: st ? 'var(--tx)' : 'var(--tx3)', label: zin,
setNum: (e) => { var n = Object.assign({}, nums); n[x[0]] = e.target.value.replace(/[^0-9]/g, ''); set({ nums: n }); }, numOn: editOn('num', ['nums']), numOff: editOff('Regel aangepast naar ' + nm + x[2].split(',')[0], ['nums']),
st: STAND.map(function (w, j) { return { label: w, cls: st === j ? 'on' : '', on: st === j, go: () => { var o = Object.assign({}, ru); o[x[0]] = j; act(w + ': ' + zin.charAt(0).toLowerCase() + zin.slice(1), { rules: o }, ['rules']); } }; }) };
});

// The rhythm. Recipes are read from the weeks, so there is one source.
var rec = recepten(ritme, rn), vs = s.vs || null, lang = ritme.length, nuRij = (20 - 16) % lang;
var letter = function (r) { return rec.filter(function (x) { return x.weken.indexOf(r) >= 0; })[0].l; };
var zetRitme = function (tekst, nieuw, extra, houd) { var n = Object.assign({}, rn, extra || {}), uit = {}; recepten(nieuw, n).forEach(function (x) { uit[x.k] = x.l; }); act(tekst, { ritme: nieuw, rn: Object.assign(n, uit), vs: null, menu: houd ? menu : null }, RK); };
var volgNr = {}; volgNr[GEEN] = 99; alle.forEach(function (x, i) { volgNr[x.naam] = i; });
// What a select offers: both groups, without a specialty that already stands on that day below the first row.
var namen = function (l) { return l.map(function (x) { return { v: x.naam }; }); }, specVrij = function (cs) { return namen(spec.filter(function (y) { return !cs.some(function (c) { return laagOp(c, y.naam); }); })); };
v.wodOpts = namen(typen);
v.ritmeSub = lang === 1 ? 'Elke week hetzelfde' : lang + ' weken, begint in week 16 en herhaalt zich';
v.recepten = rec.map(function (x) {
var tel = {}, les = x.rij.slice().sort(function (a, b) { return volgNr[a] - volgNr[b]; });
les.forEach(function (n) { if (n === GEEN) return; var w = isSpec(n) ? 'Specialty' : ty(n).vorm ? toonW('vorm', ty(n).vorm, ws) : 'zonder lesvorm'; tel[w] = (tel[w] || 0) + 1; });
return { l: x.l, weken: lang === 1 ? 'Gebruikt in elke week' : 'Gebruikt in week ' + x.weken.map(function (i) { return i + 1; }).join(', ').replace(/, ([^,]*)$/, ' en $1'), telling: Object.keys(tel).map(function (w) { return tel[w] + '×\u00a0' + w; }).join(', '),
hint: x.weken.length === 1 ? 'Geldt voor week ' + (x.weken[0] + 1) + ' van het ritme' + '. De dag blijft gelijk.' : 'Geldt voor alle ' + x.weken.length + ' weken met recept ' + x.l + '. De dagen blijven gelijk.',
les: les.map(function (n, j) {
var id = 'rc:' + x.l + ':' + j;
return { label: n, uitleg: uitlegVan(ty(n), ws), col: kl(n), open: menu === id, pick: toggle(id), aria: n + ' in recept ' + x.l, specs: menu === id ? specVrij(x.weken.map(function (i) { return ritme[i].indexOf(n); })) : [], zet: (e) => {
var w = e.target.value, nieuw = ritme.map(function (r, i) { return x.weken.indexOf(i) < 0 ? r : opZet(r, r.indexOf(n), w); }), k = sleutel(nieuw[x.weken[0]]), zelfde = rec.filter(function (y) { return y.k === k && y !== x; })[0], o = {};
if (!zelfde) o[k] = x.l;
zetRitme('Recept ' + x.l + ': ' + n + ' is nu ' + w + (zelfde ? '. Dat is gelijk aan recept ' + zelfde.l : ''), nieuw, o);
} };
}) };
});
// The count is shown once when it is the same for every recipe.
var tel1 = v.recepten.every(function (x) { return x.telling === v.recepten[0].telling; }); v.recTel = tel1 ? 'Elke week: ' + v.recepten[0].telling : ''; v.recepten.forEach(function (x) { x.telShow = !tel1; });
var toon = vs || ritme, alles = breed(toon), heeft = function (l, p, w) { return l.some(function (n) { return ty(n)[p] === w; }); }, catVan = function (n) { return ty(n).cat; }, kracht = function (n) { return !!waarde('vorm', ty(n).vorm, ws).kr; };
v.rows = toon.map(function (rij, r) {
var rid = 'rij:' + r, nm = 'Week ' + (r + 1) + ' van het ritme', L = letter(r);
var buur = regel('wod') ? [0, 1, 2, 3].filter(function (c) { return !alles[r][c].some(kracht) && !alles[r][c + 1].some(kracht); }).map(function (c) { return DN[c] + ' en ' + DN[c + 1].toLowerCase(); }) : [];
return { nr: r + 1, l: L, nrSt: r === nuRij ? 'color: var(--tx); background: var(--hv)' : 'color: var(--tx3)', aria: nm + ', recept ' + L, open: menu === rid, pick: toggle(rid),
sein: buur.length > 0, seinText: buur.join(', ') + ' zijn allebei zonder kracht/skill.',
kies: rec.map(function (x) { var hier = x.l === L; return { l: x.l, sub: hier ? 'nu' : x.rij.filter(function (n) { return rij.indexOf(n) < 0; }).join(', '), cls: hier ? 'mi off' : 'mi', dis: hier ? 'true' : 'false', go: () => { if (!hier) zetRitme(nm + ' heeft nu recept ' + x.l, opZet(ritme, r, zetRecept(ritme[r], x.rij))); } }; }),
wegCls: lang === 1 ? 'mi off' : 'mi', wegDis: lang === 1 ? 'true' : 'false', weg: () => { if (lang > 1) zetRitme(nm + ' is uit het ritme. Het ritme is nu ' + keer(lang - 1), ritme.filter(function (x, i) { return i !== r; })); },
cells: rij.map(function (l, c) {
var id = 'cel:' + r + ':' + c, open = !vs && menu === id, dag = DN[c].toLowerCase(), sl = s.sleep, mag = function (i) { return ![[i, c], [c, i]].some(function (x) { return isSpec(rij[x[0]]) && laagOp(x[1], rij[x[0]]); }); };
var wissel = function (j) { var n = ritme[r].slice(), a = n[c], b = n[j]; n[c] = b; n[j] = a; zetRitme(nm + ': ' + a + ' op ' + dag + ' gewisseld met ' + b + ' op ' + DN[j].toLowerCase(), opZet(ritme, r, n)); };
var twin = regel('cat') && c < 5 && catVan(l) ? DN.slice(0, 5).filter(function (d, j) { return j !== c && heeft(alles[r][j], 'cat', catVan(l)); }) : [];
return { label: l, uitleg: uitlegVan(ty(l), ws), col: kl(l), open: open, cls: 'cell' + (open ? ' on' : '') + (vs && l !== ritme[r][c] ? ' vs' : ''), aria: nm + ', ' + dag + ', ' + l, sleep: vs ? 'false' : 'true',
pick: () => { if (!vs) set({ menu: open ? null : id }); },
start: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', l); } set({ sleep: [r, c], sleepSp: null, menu: null }); },
over: (e) => { if (sl && sl[0] === r && mag(sl[1]) && e && e.preventDefault) e.preventDefault(); }, drop: (e) => { if (e && e.preventDefault) e.preventDefault(); if (sl && sl[0] === r && sl[1] !== c && mag(sl[1])) wissel(sl[1]); },
wissel: DN.map(function (d, j) { return { dag: d.toLowerCase(), label: rij[j], col: kl(rij[j]), j: j, go: () => wissel(j) }; }).filter(function (o) { return o.j !== c && mag(o.j); }),
specs: open ? specVrij([c]) : [], zet: (e) => zetRitme(nm + ', ' + dag + ' is nu ' + e.target.value, opZet(ritme, r, opZet(ritme[r], c, e.target.value)), null, true),
dup: twin.length > 0, dupText: toonW('cat', catVan(l), ws) + ' staat deze week ook op ' + twin.join(' en ').toLowerCase() + '. Je regel is elk één keer.',
side: c >= 4 ? 'right: 0; left: auto;' : 'left: 0; right: auto;' };
}) };
});
// A new week goes on where the rhythm would go on: after A, B comes A.
v.weekErbij = () => { var i = lang > 1 ? lang - 2 : 0; zetRitme('Week ' + (lang + 1) + ' van het ritme toegevoegd met recept ' + letter(i), ritme.concat([ritme[i].slice()])); };
v.beginOpen = menu === 'begin'; v.beginToggle = toggle('begin');
v.begin = [['Elke week hetzelfde', 'Begint met de lessen van week 20', [ritme[nuRij]]], ['Twee weken om en om', 'Begint met de lessen van week 20 en 21', [ritme[nuRij], ritme[(nuRij + 1) % lang]]], ['Voorbeeld van 12 weken', 'Vijf recepten met wisselende dagen', T]].map(function (x) { return { label: x[0], sub: x[1], go: () => zetRitme('Nieuw weekritme: ' + x[0].toLowerCase(), x[2]) }; });

// Balance: how often a value stands on a weekday, and how long a member with fixed days goes without it.
var bp = s.balP || 'cat', bw = waarden(bp, ws).filter(function (w) { return alles.some(function (r) { return r.some(function (l) { return heeft(l, bp, w); }); }); });
var dagIx = bp === 'cat' && !alles.some(function (r) { return r[5].concat(r[6]).some(catVan); }) ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6], lid = (s.lid || [0, 2, 4]).filter(function (d) { return dagIx.indexOf(d) >= 0; });
if (!lid.length) lid = [0];
v.balOpts = ['cat', 'tijd', 'vorm'].map(function (p) { return { label: propNaam(p), cls: bp === p ? 'on' : '', on: bp === p, go: () => set({ balP: p }) }; }); v.balKop = propNaam(bp);
v.balDagen = dagIx.map(function (d) { var on = lid.indexOf(d) >= 0; return { label: DN[d].slice(0, 2), cls: on ? 'on' : '', on: on, st: on ? 'color: var(--tx)' : '', go: () => { var n = on ? lid.filter(function (x) { return x !== d; }) : lid.concat([d]).sort(); if (n.length) set({ lid: n }); } }; });
var zonder = function (R, dagen, w, p) { return langstZonder(R, dagen, function (l) { return heeft(l, p, w); }); }, seinGat = bp === 'cat' && regel('gat') > 0, erg = { g: -1 };
v.balans = bw.map(function (w) {
var g = zonder(alles, lid, w, bp), nooit = !alles.some(function (r) { return lid.some(function (d) { return heeft(r[d], bp, w); }); }); if (g > erg.g) erg = { g: g, w: w, nooit: nooit };
return { naam: toonW(bp, w, ws), titel: waarde(bp, w, ws).naam, gat: nooit ? 'nooit' : g ? keer(g) : 'elke week', st: seinGat && (nooit || g > gatMax) ? 'color: var(--at); font-weight: 500' : '',
cellen: dagIx.map(function (d) { var n = alles.filter(function (r) { return heeft(r[d], bp, w); }).length, z = zonder(alles, [d], w, bp); return { n: n + '×', st: seinGat && d < 5 && (!n || z > gatMax) ? 'color: var(--at); font-weight: 500' : lid.indexOf(d) >= 0 ? '' : 'color: var(--tx3)', titel: toonW(bp, w, ws) + ' op ' + DN[d].toLowerCase() + ': ' + (n ? 'langst ' + keer(z) + ' niet' : 'nooit') }; }) };
});
var lidT = 'Wie op ' + lid.map(function (d) { return DN[d].toLowerCase(); }).join(', ').replace(/, ([^,]*)$/, ' en $1') + ' traint, ';
v.balTekst = (erg.g < 0 ? 'Geen enkel lestype in het ritme heeft een ' + propNaam(bp).toLowerCase() + '.' : lidT + (erg.nooit ? 'krijgt nooit ' + toonW(bp, erg.w, ws) + '.' : erg.g ? 'mist ' + toonW(bp, erg.w, ws) + ' het langst: ' + keer(erg.g) + ' achter elkaar.' : 'krijgt elke week alles.')) + (seinGat && erg.g >= 0 ? ' Oranje is langer dan ' + keer(gatMax) + ' weg. Die grens stel je in bij Regels.' : '');

// WODsmith proposes another order, the coach takes it or leaves it. Only rules set to "Ook in voorstellen" count.
var opt = { gat: regel('gat') === 2, wod: regel('wod') === 2 }, kan = opt.gat || opt.wod;
var ergst = function (R) { R = breed(R); return [0, 1, 2, 3, 4].reduce(function (m, d) { return waarden('cat', ws).reduce(function (k, w) { return R.some(function (r) { return r.slice(0, 5).some(function (l) { return heeft(l, 'cat', w); }); }) ? Math.max(k, zonder(R, [d], w, 'cat')) : k; }, m); }, 0); };
v.vsCls = kan ? 'b' : 'b off'; v.vsDis = kan ? 'false' : 'true'; v.vsTitel = kan ? 'Verdeelt dezelfde lessen anders over maandag tot en met vrijdag' : 'Zet bij Regels een van de regels over dagen op Ook in voorstellen';
v.vsMaak = () => { if (!kan) return; var n = stelVoor(ritme, catVan, kracht, opt); set(JSON.stringify(n) === JSON.stringify(ritme) ? { vs: null, vsGeen: true, menu: null, undo: null } : { vs: n, vsGeen: false, menu: null, undo: null }); };
var nV = vs ? vs.reduce(function (t, r, i) { return t + r.filter(function (x, j) { return x !== ritme[i][j]; }).length; }, 0) : 0, gA = vs ? ergst(ritme) : 0, gN = vs ? ergst(vs) : 0;
v.vsAan = !!vs; v.vsTekst = !vs ? '' : nV + ' lessen staan op een andere dag. De recepten blijven gelijk.' + (gN < gA ? ' Een categorie blijft op een vaste weekdag hoogstens ' + gN + ' weken weg, nu is dat ' + gA + '.' : '');
v.vsLeeg = !!s.vsGeen && !vs && !s.undo; v.vsNeem = () => zetRitme('Nieuwe volgorde overgenomen', vs); v.vsWeg = () => set({ vs: null });
