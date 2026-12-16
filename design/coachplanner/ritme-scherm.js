// Lesson types. A new name goes along into the rhythm, so a type is known everywhere.
var typen = s.typen || TYPEN, ritme = s.ritme || T, rnBasis = {}; recepten(T, {}).forEach(function (x) { rnBasis[x.k] = x.l; });
var spec = s.spec || SPEC;
var rn = s.rn || rnBasis, RK = ['typen', 'ritme', 'rn', 'waar'], PROP = [['vorm', 'Lesvorm'], ['tijd', 'Tijd'], ['cat', 'Categorie']];
var propNaam = function (p) { return PROP.filter(function (x) { return x[0] === p; })[0][1]; };
var ty = function (x) { return typeVan(x, typen); }, kl = function (x) { return 'var(--' + ty(x).kl + ')'; }, opZet = function (lijst, i, w) { var n = lijst.slice(); n[i] = w; return n; };
var keer = function (n) { return n + (n === 1 ? ' week' : ' weken'); };
// The colour most types of a format have. A new type of that format takes it.
var kleurBij = function (vorm, i) {
var l = typen.filter(function (x, j) { return j !== i && vorm && x.vorm === vorm; }).map(function (x) { return x.kl; }), n = function (k) { return l.filter(function (y) { return y === k; }).length; };
return l.slice().sort(function (a, b) { return n(b) - n(a); })[0] || null;
};
var vrijeKleur = function () { return PALET.map(function (k) { return k[0]; }).filter(function (k) { return !typen.some(function (x) { return x.kl === k; }); })[0] || 'wk'; };
// Renaming types goes along into the rhythm and keeps the letters of the recipes.
var hernoem = function (m) {
var nr = ritme.map(function (r) { return r.map(function (y) { return m[y] || y; }); }), nn = {}; recepten(ritme, rn).forEach(function (y) { nn[sleutel(nr[y.weken[0]])] = y.l; });
return { typen: typen.map(function (x) { return m[x.naam] ? Object.assign({}, x, { naam: m[x.naam] }) : x; }), ritme: nr, rn: nn, vs: null };
};
v.typeOpts = typen.map(function (x) { return { v: x.naam }; });
// A name is used once, for WODs and specialties together.
var bezet = function (n, zelf) { n = n.toLowerCase(); return typen.map(function (x) { return x.naam; }).concat(waarden('cat', ws).map(function (c) { return toonW('cat', c, ws); }), spec.filter(function (x) { return x.id !== zelf; }).map(function (x) { return x.naam; })).some(function (x) { return x.toLowerCase() === n; }); };
// The ten colours behind the block in front of a name.
var kleurKeuze = function (naam, nu, kid, zet) { return { klOpen: menu === kid, klPick: toggle(kid), klAria: 'Kleur van ' + naam + ', nu ' + PALET.filter(function (k) { return k[0] === nu; })[0][1], kleuren: PALET.map(function (k) { return { col: 'var(--' + k[0] + ')', cls: 'vk' + (nu === k[0] ? ' on' : ''), on: nu === k[0], label: k[1].charAt(0).toUpperCase() + k[1].slice(1), go: () => { if (nu !== k[0]) zet(k); } }; }) }; };
var bestaat = function (n, i) { return typen.some(function (x, j) { return j !== i && x.naam.toLowerCase() === n.toLowerCase(); }) || spec.some(function (x) { return x.naam.toLowerCase() === n.toLowerCase(); }); };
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
if (nieuw !== oud) typen.forEach(function (y, i) { var t = y.naam.split(' ').map(function (w) { return w === oud ? nieuw : w; }).join(' '); if (y[p] === x.id && t !== y.naam && !bestaat(t, i)) { m[y.naam] = t; aantal++; } });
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
return { label: q[1], aria: 'Pas ' + { vorm: 'lesvormen', tijd: 'tijden', cat: 'categorieën' }[p] + ' aan', st: 'width: ' + { vorm: 21, tijd: 11, cat: 11 }[p] + '%; position: relative', open: !!open || menu === kid, isLijst: menu === kid, isWaarde: !!open, pick: () => set({ menu: open || menu === kid ? null : kid, wn: '', wt: null }), terug: () => set({ menu: kid, wn: '', wt: null }),
lijst: ws[p].map(function (x) { return { label: x.kort || x.naam, sub: x.kort ? x.naam : '', go: () => set({ menu: 'wa:' + p + ':' + x.id, wt: null }) }; }),
nAria: 'Nieuwe ' + q[1].toLowerCase(), nNaam: s.wn || '', nSet: (e) => set({ wn: e.target.value }), nKey: (e) => { if (e.key === 'Enter') voeg(); }, nHint: dub ? wn + ' bestaat al.' : '', nVoeg: voeg };
});
v.typen = typen.map(function (x, i) {
var wk = ritme.filter(function (r) { return r.indexOf(x.naam) >= 0; }).length, tn = s.tn && s.tn.i === i ? s.tn : null;
var zet = function (p, w, nieuw) { var o = Object.assign({}, x); o[p] = w;
// The colour goes along with the format, unless the coach gave this type its own.
var bij = kleurBij(x.vorm, i); if (p === 'vorm' && w && (!x.vorm || !bij || bij === x.kl)) o.kl = kleurBij(w, i) || (x.vorm ? x.kl : vrijeKleur());
act(x.naam + ': ' + propNaam(p).toLowerCase() + ' is nu ' + (w ? toonW(p, w, nieuw || ws) : 'leeg'), { typen: opZet(typen, i, o), waar: nieuw || ws, tn: null, vs: null }, RK); };
var naamKlaar = function () {
var n = (tn ? tn.w : x.naam).trim(); if (!n || n === x.naam || bestaat(n, i)) return set({ tn: null });
var m = {}; m[x.naam] = n; act(x.naam + ' heet nu ' + n, Object.assign(hernoem(m), { tn: null }), RK);
};
var zelfde = typen.filter(function (y) { return x.vorm && y !== x && y.vorm === x.vorm; }), anders = zelfde.filter(function (y) { return y.kl !== x.kl; }), vNaam = waarde('vorm', x.vorm, ws).naam, kNaam = PALET.filter(function (k) { return k[0] === x.kl; })[0][1];
var deel = typen.filter(function (y) { return y.kl === x.kl && y.vorm !== x.vorm; }).map(function (y) { return y.naam; });
return Object.assign(kleurKeuze(x.naam, x.kl, 'kl:' + i, function (k) { act(x.naam + ' is nu ' + k[1], { typen: opZet(typen, i, Object.assign({}, x, { kl: k[0] })), menu: menu }, RK); }), { naam: x.naam, uitleg: uitlegVan(x, ws),
ookToon: anders.length > 0, ookTekst: 'Ook voor ' + (anders.length === 1 ? anders[0].naam : 'de ' + anders.length + ' andere met ' + vNaam), ookZet: () => act(vNaam + ' is nu ' + kNaam, { typen: typen.map(function (y) { return anders.indexOf(y) >= 0 ? Object.assign({}, y, { kl: x.kl }) : y; }) }, RK),
klHint: deel.length ? 'Deze kleur heeft ook ' + (deel.length > 3 ? deel.length + ' lestypen met een andere lesvorm' : deel.join(', ').replace(/, ([^,]*)$/, ' en $1')) + '.' : '',
uitNu: tn && tn.p === 'uit' ? tn.w : x.uit || '', uitPh: omschrijf(x, ws) || 'Voeg een omschrijving toe', setUit: (e) => set({ tn: { i: i, p: 'uit', w: e.target.value } }), uitKey: (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } },
uitKlaar: () => { if (!tn || tn.p !== 'uit') return; var w = tn.w.trim(); if (w === (x.uit || '')) set({ tn: null }); else act('Omschrijving van ' + x.naam + ' aangepast', { typen: opZet(typen, i, Object.assign({}, x, { uit: w })), tn: null }, RK); },
naamNu: tn && tn.p === 'naam' ? tn.w : x.naam, col: kl(x.naam), gebruik: wk ? keer(wk) : 'Nog niet',
naamAan: () => set({ tn: { i: i, p: 'naam', w: x.naam } }), setNaam: (e) => set({ tn: { i: i, p: 'naam', w: e.target.value } }), naamUit: naamKlaar, naamKey: (e) => { if (e.key === 'Enter') e.target.blur(); },
velden: PROP.map(function (p) {
var typ = !!tn && tn.p === p[0];
return { kies: !typ, typ: typ, label: p[1] + ' van ' + x.naam, val: x[p[0]], opts: ws[p[0]].map(function (y) { return { v: y.id, t: y.kort || y.naam }; }), zet: (e) => e.target.value === '+' ? set({ tn: { i: i, p: p[0] } }) : zet(p[0], e.target.value),
klaar: (e) => { var w = e.target.value.trim(); var d = dubW(p[0], w), n = w && !d ? voegW(p[0], w) : null; if (w) zet(p[0], d ? d.id : n.id, n && n.ws); else set({ tn: null }); }, key: (e) => { if (e.key === 'Enter') e.target.blur(); }, ref: (el) => { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); } } };
}),
wegCls: wk ? 'ib off' : 'ib', wegDis: wk ? 'true' : 'false', wegTitel: wk ? 'Staat in ' + keer(wk) + ' van het ritme' : 'Verwijder', weg: () => { if (!wk) act(x.naam + ' verwijderd', { typen: typen.filter(function (y) { return y !== x; }), tn: null }, RK); } });
});
// One button for both groups.
var ntN = (s.ntNaam || '').trim(), ntSp = s.ntSoort === 'spec', ntDub = ntSp ? bezet(ntN) : bestaat(ntN, -1);
v.ntSoorten = [['wod', 'WOD'], ['spec', 'Specialty']].map(function (x) { var on = ntSp === (x[0] === 'spec'); return { label: x[1], cls: on ? 'on' : '', on: on, go: () => set({ ntSoort: x[0] }) }; });
v.typSub = typen.length + ' voor de WODs, ' + spec.length + (spec.length === 1 ? ' specialty' : ' specialties');
v.ntOpen = menu === 'nt'; v.ntToggle = toggle('nt'); v.ntNaam = s.ntNaam || ''; v.ntSet = (e) => set({ ntNaam: e.target.value }); v.ntKey = (e) => { if (e.key === 'Enter') v.ntVoeg(); };
v.ntHint = ntDub ? ntN + ' bestaat al.' : ntSp ? 'Een vaste les naast de WOD. Daarna kies je in Weekritme op welke dag.' : 'Lesvorm, tijd en categorie vul je daarna in, als je ze gebruikt.';
v.ntVoeg = () => { if (!ntN || ntDub) return; if (ntSp) { var id = ntN; while (spec.some(function (x) { return x.id === id; })) id += '·'; return act(ntN + ' toegevoegd. Kies in Weekritme een dag', { spec: spec.concat([{ id: id, naam: ntN, slot: 'vrij', uit: '', kl: 'wk' }]), ntNaam: '' }, ['spec', 'rooster']); } act(ntN + ' toegevoegd', { typen: typen.concat([{ naam: ntN, vorm: '', tijd: '', cat: '', kl: 'wk' }]), ntNaam: '' }, RK); };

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
var DN = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'];
var rec = recepten(ritme, rn), vs = s.vs || null, lang = ritme.length, nuRij = (20 - 16) % lang;
var letter = function (r) { return rec.filter(function (x) { return x.weken.indexOf(r) >= 0; })[0].l; };
var zetRitme = function (tekst, nieuw, extra, houd) { var n = Object.assign({}, rn, extra || {}), uit = {}; recepten(nieuw, n).forEach(function (x) { uit[x.k] = x.l; }); act(tekst, { ritme: nieuw, rn: Object.assign(n, uit), vs: null, menu: houd ? menu : null }, RK); };
var volgNr = {}; typen.forEach(function (x, i) { volgNr[x.naam] = i; });
v.ritmeSub = lang === 1 ? 'Elke week hetzelfde' : lang + ' weken, begint in week 16 en herhaalt zich';
v.recepten = rec.map(function (x) {
var tel = {}, les = x.rij.slice().sort(function (a, b) { return volgNr[a] - volgNr[b]; });
les.forEach(function (n) { var w = ty(n).vorm ? toonW('vorm', ty(n).vorm, ws) : 'zonder lesvorm'; tel[w] = (tel[w] || 0) + 1; });
return { l: x.l, weken: lang === 1 ? 'Gebruikt in elke week' : 'Gebruikt in week ' + x.weken.map(function (i) { return i + 1; }).join(', ').replace(/, ([^,]*)$/, ' en $1'), telling: Object.keys(tel).map(function (w) { return tel[w] + '×\u00a0' + w; }).join(', '),
hint: x.weken.length === 1 ? 'Geldt voor week ' + (x.weken[0] + 1) + ' van het ritme' + '. De dag blijft gelijk.' : 'Geldt voor alle ' + x.weken.length + ' weken met recept ' + x.l + '. De dagen blijven gelijk.',
les: les.map(function (n, j) {
var id = 'rc:' + x.l + ':' + j;
return { label: n, uitleg: uitlegVan(ty(n), ws), col: kl(n), open: menu === id, pick: toggle(id), aria: n + ' in recept ' + x.l, zet: (e) => {
var w = e.target.value, nieuw = ritme.map(function (r, i) { return x.weken.indexOf(i) < 0 ? r : opZet(r, r.indexOf(n), w); }), k = sleutel(nieuw[x.weken[0]]), zelfde = rec.filter(function (y) { return y.k === k && y !== x; })[0], o = {};
if (!zelfde) o[k] = x.l;
zetRitme('Recept ' + x.l + ': ' + n + ' is nu ' + w + (zelfde ? '. Dat is gelijk aan recept ' + zelfde.l : ''), nieuw, o);
} };
}) };
});
// The count is shown once when it is the same for every recipe.
var tel1 = v.recepten.every(function (x) { return x.telling === v.recepten[0].telling; }); v.recTel = tel1 ? 'Elke week: ' + v.recepten[0].telling : ''; v.recepten.forEach(function (x) { x.telShow = !tel1; });
var toon = vs || ritme, catVan = function (n) { return ty(n).cat; }, kracht = function (n) { return !!waarde('vorm', ty(n).vorm, ws).kr; };
v.rows = toon.map(function (rij, r) {
var rid = 'rij:' + r, nm = 'Week ' + (r + 1) + ' van het ritme', L = letter(r);
var buur = regel('wod') ? [0, 1, 2, 3].filter(function (c) { return !kracht(rij[c]) && !kracht(rij[c + 1]); }).map(function (c) { return DN[c] + ' en ' + DN[c + 1].toLowerCase(); }) : [];
return { nr: r + 1, l: L, nrSt: r === nuRij ? 'color: var(--tx); background: var(--hv)' : 'color: var(--tx3)', aria: nm + ', recept ' + L, open: menu === rid, pick: toggle(rid),
sein: buur.length > 0, seinText: buur.join(', ') + ' zijn allebei zonder kracht/skill.',
kies: rec.map(function (x) { var hier = x.l === L; return { l: x.l, sub: hier ? 'nu' : x.rij.filter(function (n) { return rij.indexOf(n) < 0; }).join(', '), cls: hier ? 'mi off' : 'mi', dis: hier ? 'true' : 'false', go: () => { if (!hier) zetRitme(nm + ' heeft nu recept ' + x.l, opZet(ritme, r, zetRecept(ritme[r], x.rij))); } }; }),
wegCls: lang === 1 ? 'mi off' : 'mi', wegDis: lang === 1 ? 'true' : 'false', weg: () => { if (lang > 1) zetRitme(nm + ' is uit het ritme. Het ritme is nu ' + keer(lang - 1), ritme.filter(function (x, i) { return i !== r; })); },
cells: rij.map(function (l, c) {
var id = 'cel:' + r + ':' + c, open = !vs && menu === id, dag = DN[c].toLowerCase(), sl = s.sleep;
var wissel = function (j) { var n = ritme[r].slice(), a = n[c], b = n[j]; n[c] = b; n[j] = a; zetRitme(nm + ': ' + a + ' op ' + dag + ' gewisseld met ' + b + ' op ' + DN[j].toLowerCase(), opZet(ritme, r, n)); };
var twin = regel('cat') && c < 5 && catVan(l) ? DN.slice(0, 5).filter(function (d, j) { return j !== c && catVan(rij[j]) === catVan(l); }) : [];
return { label: l, uitleg: uitlegVan(ty(l), ws), col: kl(l), open: open, cls: 'cell' + (open ? ' on' : '') + (vs && l !== ritme[r][c] ? ' vs' : ''), aria: nm + ', ' + dag + ', ' + l, sleep: vs ? 'false' : 'true',
pick: () => { if (!vs) set({ menu: open ? null : id }); },
start: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', l); } set({ sleep: [r, c], sleepSp: null, menu: null }); },
over: (e) => { if (sl && sl[0] === r && e && e.preventDefault) e.preventDefault(); }, drop: (e) => { if (e && e.preventDefault) e.preventDefault(); if (sl && sl[0] === r && sl[1] !== c) wissel(sl[1]); },
wissel: DN.map(function (d, j) { return { dag: d.toLowerCase(), label: rij[j], col: kl(rij[j]), j: j, go: () => wissel(j) }; }).filter(function (o) { return o.j !== c; }),
zet: (e) => zetRitme(nm + ', ' + dag + ' is nu ' + e.target.value, opZet(ritme, r, opZet(ritme[r], c, e.target.value)), null, true),
dup: twin.length > 0, dupText: toonW('cat', catVan(l), ws) + ' staat deze week ook op ' + twin.join(' en ').toLowerCase() + '. Je regel is elk één keer.',
side: c >= 4 ? 'right: 0; left: auto;' : 'left: 0; right: auto;' };
}) };
});
// A new week goes on where the rhythm would go on: after A, B comes A.
v.weekErbij = () => { var i = lang > 1 ? lang - 2 : 0; zetRitme('Week ' + (lang + 1) + ' van het ritme toegevoegd met recept ' + letter(i), ritme.concat([ritme[i].slice()])); };
v.beginOpen = menu === 'begin'; v.beginToggle = toggle('begin');
v.begin = [['Elke week hetzelfde', 'Begint met de lessen van week 20', [ritme[nuRij]]], ['Twee weken om en om', 'Begint met de lessen van week 20 en 21', [ritme[nuRij], ritme[(nuRij + 1) % lang]]], ['Voorbeeld van 12 weken', 'Vijf recepten met wisselende dagen', T]].map(function (x) { return { label: x[0], sub: x[1], go: () => zetRitme('Nieuw weekritme: ' + x[0].toLowerCase(), x[2]) }; });

// Balance: how often a value stands on a weekday, and how long a member with fixed days goes without it.
var bp = s.balP || 'cat', bw = waarden(bp, ws).filter(function (w) { return toon.some(function (r) { return r.some(function (n) { return ty(n)[bp] === w; }); }); });
var dagIx = bp === 'cat' && !toon.some(function (r) { return catVan(r[5]) || catVan(r[6]); }) ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6], lid = (s.lid || [0, 2, 4]).filter(function (d) { return dagIx.indexOf(d) >= 0; });
if (!lid.length) lid = [0];
v.balOpts = ['cat', 'tijd', 'vorm'].map(function (p) { return { label: propNaam(p), cls: bp === p ? 'on' : '', on: bp === p, go: () => set({ balP: p }) }; }); v.balKop = propNaam(bp);
v.balDagen = dagIx.map(function (d) { var on = lid.indexOf(d) >= 0; return { label: DN[d].slice(0, 2), cls: on ? 'on' : '', on: on, st: on ? 'color: var(--tx)' : '', go: () => { var n = on ? lid.filter(function (x) { return x !== d; }) : lid.concat([d]).sort(); if (n.length) set({ lid: n }); } }; });
var zonder = function (R, dagen, w, p) { return langstZonder(R, dagen, function (n) { return ty(n)[p] === w; }); }, seinGat = bp === 'cat' && regel('gat') > 0, erg = { g: -1 };
v.balans = bw.map(function (w) {
var g = zonder(toon, lid, w, bp), nooit = !toon.some(function (r) { return lid.some(function (d) { return ty(r[d])[bp] === w; }); }); if (g > erg.g) erg = { g: g, w: w, nooit: nooit };
return { naam: toonW(bp, w, ws), titel: waarde(bp, w, ws).naam, gat: nooit ? 'nooit' : g ? keer(g) : 'elke week', st: seinGat && (nooit || g > gatMax) ? 'color: var(--at); font-weight: 500' : '',
cellen: dagIx.map(function (d) { var n = toon.filter(function (r) { return ty(r[d])[bp] === w; }).length, z = zonder(toon, [d], w, bp); return { n: n + '×', st: seinGat && d < 5 && (!n || z > gatMax) ? 'color: var(--at); font-weight: 500' : lid.indexOf(d) >= 0 ? '' : 'color: var(--tx3)', titel: toonW(bp, w, ws) + ' op ' + DN[d].toLowerCase() + ': ' + (n ? 'langst ' + keer(z) + ' niet' : 'nooit') }; }) };
});
var lidT = 'Wie op ' + lid.map(function (d) { return DN[d].toLowerCase(); }).join(', ').replace(/, ([^,]*)$/, ' en $1') + ' traint, ';
v.balTekst = (erg.g < 0 ? 'Geen enkel lestype in het ritme heeft een ' + propNaam(bp).toLowerCase() + '.' : lidT + (erg.nooit ? 'krijgt nooit ' + toonW(bp, erg.w, ws) + '.' : erg.g ? 'mist ' + toonW(bp, erg.w, ws) + ' het langst: ' + keer(erg.g) + ' achter elkaar.' : 'krijgt elke week alles.')) + (seinGat && erg.g >= 0 ? ' Oranje is langer dan ' + keer(gatMax) + ' weg. Die grens stel je in bij Regels.' : '');

// WODsmith proposes another order, the coach takes it or leaves it. Only rules set to "Ook in voorstellen" count.
var opt = { gat: regel('gat') === 2, wod: regel('wod') === 2 }, kan = opt.gat || opt.wod;
var ergst = function (R) { return [0, 1, 2, 3, 4].reduce(function (m, d) { return waarden('cat', ws).reduce(function (k, w) { return R.some(function (r) { return r.slice(0, 5).some(function (n) { return catVan(n) === w; }); }) ? Math.max(k, zonder(R, [d], w, 'cat')) : k; }, m); }, 0); };
v.vsCls = kan ? 'b' : 'b off'; v.vsDis = kan ? 'false' : 'true'; v.vsTitel = kan ? 'Verdeelt dezelfde lessen anders over maandag tot en met vrijdag' : 'Zet bij Regels een van de regels over dagen op Ook in voorstellen';
v.vsMaak = () => { if (!kan) return; var n = stelVoor(ritme, catVan, kracht, opt); set(JSON.stringify(n) === JSON.stringify(ritme) ? { vs: null, vsGeen: true, menu: null, undo: null } : { vs: n, vsGeen: false, menu: null, undo: null }); };
var nV = vs ? vs.reduce(function (t, r, i) { return t + r.filter(function (x, j) { return x !== ritme[i][j]; }).length; }, 0) : 0, gA = vs ? ergst(ritme) : 0, gN = vs ? ergst(vs) : 0;
v.vsAan = !!vs; v.vsTekst = !vs ? '' : nV + ' lessen staan op een andere dag. De recepten blijven gelijk.' + (gN < gA ? ' Een categorie blijft op een vaste weekdag hoogstens ' + gN + ' weken weg, nu is dat ' + gA + '.' : '');
v.vsLeeg = !!s.vsGeen && !vs && !s.undo; v.vsNeem = () => zetRitme('Nieuwe volgorde overgenomen', vs); v.vsWeg = () => set({ vs: null });
