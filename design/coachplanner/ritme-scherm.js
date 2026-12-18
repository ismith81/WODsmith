// Lesson types. A new name goes along into the rhythm, so a type is known everywhere.
var typen = s.typen || TYPEN, ritme = s.ritme || T, rooster = s.rooster || ROOSTER, rnBasis = {}, DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']; recepten(T, {}).forEach(function (x) { rnBasis[x.k] = x.l; });
var rn = s.rn || rnBasis, RK = ['typen', 'ritme', 'rooster', 'rn', 'waar'], PROP = [['cat', 'Category'], ['tijd', 'Time']];
// The lessons below the first row, with their row and day as numbers.
var LAAG = Object.keys(rooster).map(function (k) { var x = rooster[k], d = k.split(','); return { key: k, r: +d[0], c: +d[1], id: x.id, met: x.met }; });
var ty = function (x) { return typeVan(x, typen); }, kl = function (x) { return x === GEEN ? 'transparent' : 'var(--' + ty(x).kl + ')'; }, opZet = function (lijst, i, w) { var n = lijst.slice(); n[i] = w; return n; };
var laagOp = function (c, n, zelf) { return LAAG.some(function (x) { return x.key !== zelf && x.c === c && (x.id === n || x.met === n); }); };
// Every lesson of a day that counts, in one list, whatever the row. The turns follow the even and odd weeks.
// shortcut: in a rhythm with an odd number of weeks the turns shift every round and only the first round is counted. Count two rounds when a coach uses that.
var breed = function (R) { return R.map(function (rij, r) { return rij.map(function (n, c) { return [n].concat(LAAG.filter(function (x) { return x.c === c; }).map(function (x) { return x.met && (r + 1) % 2 === 0 ? x.met : x.id; })).filter(function (y) { return ty(y).telt; }); }); }); };
var keer = function (n) { return n + (n === 1 ? ' week' : ' weeks'); }, lt = function (n) { return n === 1 ? '1 class' : n + ' classes'; };
// Renaming types goes along into every row of the rhythm and keeps the letters of the recipes.
var hernoem = function (m) {
var nr = ritme.map(function (r) { return r.map(function (y) { return m[y] || y; }); }), nn = {}, ro = {}; recepten(ritme, rn).forEach(function (y) { nn[sleutel(nr[y.weken[0]])] = y.l; });
LAAG.forEach(function (x) { ro[x.key] = x.met ? { id: m[x.id] || x.id, met: m[x.met] || x.met } : { id: m[x.id] || x.id }; });
return { typen: typen.map(function (x) { return m[x.naam] ? Object.assign({}, x, { naam: m[x.naam] }) : x; }), ritme: nr, rooster: ro, rn: nn, vs: null };
};
var bestaat = function (n, zelf) { n = n.toLowerCase(); return typen.map(function (x) { return x.naam; }).filter(function (x) { return x !== zelf; }).concat(GEEN).some(function (x) { return x.toLowerCase() === n; }); };
var enter = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } };
var focus1 = (el) => { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); } };
// The name of something new. It opens its window right away, so the rest is filled in there.
var nieuwVan = function (id, dub, voegToe) {
var n = (s.ntNaam || '').trim(), fout = n && dub(n), voeg = () => { if (n && !fout) voegToe(n); };
return { open: menu === id, toggle: () => set({ menu: menu === id ? null : id, ntNaam: '' }), naam: s.ntNaam || '', set: (e) => set({ ntNaam: e.target.value }), key: (e) => { if (e.key === 'Enter') voeg(); }, hint: fout ? n + ' already exists.' : 'You fill in the rest after that.', voeg: voeg, ref: focus1 };
};

// Categories: the third thing on the same screen, with the same row and window.
var dubC = function (n, id) { n = n.toLowerCase(); return n && ws.filter(function (x) { return x.id !== id && (x.naam.toLowerCase() === n || x.kort.toLowerCase() === n); })[0]; };
var voegC = function (n) { var id = n; while (catIds(ws).indexOf(id) >= 0) id += '·'; return { id: id, ws: ws.concat([{ id: id, naam: n, kort: '', uit: '' }]) }; };
var wt = s.wt || {};
v.cats = ws.map(function (x, ci) {
var cid = 'ca:' + ci, oud = toonCat(x.id, ws), hier = typen.filter(function (y) { return y.cat === x.id; }).length, vast = hier > 0;
var veld = function (f) {
var aan = wt.id === cid && wt.f === f, nu = aan ? wt.w : x[f], klaar = function () {
if (!aan) return;
var n = nu.trim(); if (n === x[f] || (f === 'naam' && !n) || (f !== 'uit' && dubC(n, x.id))) return set({ wt: null });
var patch = {}; patch[f] = n; var y2 = Object.assign({}, x, patch), nieuw = y2.kort || y2.naam, m = {}, aantal = 0;
// "3–8 LBS" follows when LBS gets another abbreviation.
if (nieuw !== oud) typen.forEach(function (y) { var t = y.naam.split(' ').map(function (w) { return w === oud ? nieuw : w; }).join(' '); if (y.cat === x.id && t !== y.naam && !bestaat(t, y.naam)) { m[y.naam] = t; aantal++; } });
var ook = aantal ? ', also in ' + lt(aantal) : '';
act(f === 'uit' ? 'Description of ' + oud + ' changed' : f === 'kort' ? (n ? 'Abbreviation of ' + x.naam + ' is now ' + n : x.naam + ' no longer has an abbreviation') + ook : x.naam + ' is now called ' + n + ook, Object.assign({ waar: opZet(ws, ci, y2), wt: null, menu: menu }, aantal ? hernoem(m) : {}), RK);
};
return { w: nu, zet: (e) => set({ wt: { id: cid, f: f, w: e.target.value } }), uit: klaar, key: enter };
};
var d = wt.id === cid && wt.f !== 'uit' ? dubC(wt.w.trim(), x.id) : null;
return { naam: x.naam, kortT: x.kort, uitT: x.uit, v: { naam: veld('naam'), kort: veld('kort'), uit: veld('uit') }, hint: d ? wt.w.trim() + ' already exists.' : '', open: menu === cid, pick: toggle(cid), sluit: () => set({ menu: null }), ref: focus1,
gebruik: hier ? lt(hier) : 'Not yet', wegCls: vast ? 'ib off' : 'ib', wegDis: vast ? 'true' : 'false', wegTitel: vast ? 'Still in use' : 'Delete', weg: () => { if (!vast) act(oud + ' deleted', { waar: ws.filter(function (y) { return y !== x; }), wt: null }, RK); } };
});
v.nc = nieuwVan('nt:c', dubC, function (n) { act(n + ' added', { waar: voegC(n).ws, ntNaam: '', menu: 'ca:' + ws.length }, RK); });

// Where a type stands in the rhythm: the weeks of the first row, and the fixed days below it.
var gebruikVan = function (n) {
var w = ritme.filter(function (r) { return r.indexOf(n) >= 0; }).length, l = LAAG.filter(function (x) { return x.id === n || x.met === n; }), ds = DN.filter(function (d, c) { return l.some(function (x) { return x.c === c; }); }).map(function (d) { return d.slice(0, 3); });
return [w ? keer(w) : '', ds.length ? (w ? 'every ' : '') + ds.join(l.some(function (x) { return x.met; }) ? ' or ' : ', ') : ''].filter(Boolean).join(' and ');
};
// The order of the list is the order of every menu, so the coach decides it. The open window moves along with its row.
var zetPlek = function (van, naar) { var l = typen.slice(), x = l.splice(van, 1)[0]; l.splice(naar, 0, x); act(x.naam + ' is now ' + (naar ? 'below ' + l[naar - 1].naam : 'at the top'), { typen: l, sleepTy: null, overTy: null, menu: menu === 'be:' + van ? 'be:' + naar : null }, RK); };
var sleepTy = s.sleepTy == null ? -1 : s.sleepTy, overTy = s.overTy == null ? -1 : s.overTy;
// A row is only for reading. The pencil opens one window with everything of that lesson type. It stays open while the coach edits.
v.typen = typen.map(function (x, i) {
var bid = 'be:' + i, open = menu === bid, tn = s.tn && s.tn.id === bid ? s.tn : null, gb = gebruikVan(x.naam), typ = function (p) { return !!tn && tn.p === p; }, basis = omschrijf(x, ws);
var zetX = function (patch, tekst, extra) { act(tekst, Object.assign({ typen: opZet(typen, i, Object.assign({}, x, patch)), tn: null, vs: null, menu: menu }, extra), RK); };
var zetV = function (p, naam, w, cs) { var o = {}; o[p] = w; zetX(o, x.naam + ': ' + naam.toLowerCase() + ' is now ' + (w ? (p === 'cat' ? toonCat(w, cs || ws) : w) : 'empty'), { waar: cs || ws }); };
return { naam: x.naam, col: kl(x.naam), uitleg: uitlegVan(x, ws), uitToon: x.uit || basis, uitSt: x.uit ? 'color: var(--tx2)' : 'color: var(--tx3)', gebruik: gb || 'Not yet', telt: !!x.telt, open: open, pick: toggle(bid), sluit: () => set({ menu: null }), ref: focus1,
catT: x.cat ? toonCat(x.cat, ws) : '', catTitel: x.cat ? catVanId(x.cat, ws).naam : '', tijdT: x.tijd,
wegCls: gb ? 'ib off' : 'ib', wegDis: gb ? 'true' : 'false', wegTitel: gb ? 'Still in the rotation' : x.nieuw ? 'Delete' : 'Delete from the list, old weeks keep this class', weg: () => { if (!gb) act(x.naam + (x.nieuw ? ' deleted' : ' deleted from the list, old weeks keep this class'), { typen: typen.filter(function (y) { return y !== x; }), tn: null }, RK); },
naamNu: typ('naam') ? tn.w : x.naam, setNaam: (e) => set({ tn: { id: bid, p: 'naam', w: e.target.value } }), naamKey: enter, naamHint: typ('naam') && bestaat(tn.w.trim(), x.naam) ? tn.w.trim() + ' already exists.' : 'A new name also counts for old weeks.', naamSt: typ('naam') && bestaat(tn.w.trim(), x.naam) ? 'color: var(--at)' : '',
naamUit: () => { if (!typ('naam')) return; var n = tn.w.trim(), m = {}; if (!n || n === x.naam || bestaat(n, x.naam)) return set({ tn: null }); m[x.naam] = n; act(x.naam + ' is now called ' + n, Object.assign(hernoem(m), { tn: null, menu: menu }), RK); },
uitNu: typ('uit') ? tn.w : x.uit, uitPh: basis || 'Add a description', setUit: (e) => set({ tn: { id: bid, p: 'uit', w: e.target.value } }), uitKey: enter,
uitKlaar: () => { if (!typ('uit')) return; var w = tn.w.trim(); if (w === x.uit) set({ tn: null }); else zetX({ uit: w }, 'Description of ' + x.naam + ' changed'); },
kleuren: PALET.map(function (k) { return { col: 'var(--' + k[0] + ')', cls: 'vk' + (x.kl === k[0] ? ' on' : ''), on: x.kl === k[0], label: k[1].charAt(0).toUpperCase() + k[1].slice(1), go: () => { if (x.kl !== k[0]) zetX({ kl: k[0] }, x.naam + ' is now ' + k[1]); } }; }),
velden: PROP.map(function (p) {
var q = p[0], opts = q === 'cat' ? ws.map(function (y) { return { v: y.id, t: y.kort || y.naam }; }) : TIJDEN.concat(typen.map(function (y) { return y.tijd; }).filter(function (w, j, l) { return w && TIJDEN.indexOf(w) < 0 && l.indexOf(w) === j; })).map(function (w) { return { v: w, t: w }; });
return { naam: p[1], kies: !typ(q), typ: typ(q), label: p[1] + ' of ' + x.naam, ph: q === 'tijd' ? 'For example 45–60' : 'Name', val: x[q], opts: opts, zet: (e) => e.target.value === '+' ? set({ tn: { id: bid, p: q } }) : zetV(q, p[1], e.target.value),
klaar: (e) => { var w = e.target.value.trim(), d = q === 'cat' && dubC(w), n = q === 'cat' && w && !d ? voegC(w) : null; if (!w) set({ tn: null }); else zetV(q, p[1], d ? d.id : n ? n.id : w, n && n.ws); }, key: enter, ref: focus1 };
}),
standen: [['telt', 'Follows the rules', 'The rules and the balance count this class.', ' now follows the rules', ' no longer follows the rules']].map(function (y) { return { naam: y[1], uit: y[2], cls: x[y[0]] ? 'sw on' : 'sw', on: x[y[0]] ? 'true' : 'false', zet: () => { var o = {}; o[y[0]] = !x[y[0]]; zetX(o, x.naam + (x[y[0]] ? y[4] : y[3])); } }; }),
hoogCls: i ? 'b' : 'b off', hoogDis: i ? 'false' : 'true', hoger: () => { if (i) zetPlek(i, i - 1); }, laagCls: i < typen.length - 1 ? 'b' : 'b off', laagDis: i < typen.length - 1 ? 'false' : 'true', lager: () => { if (i < typen.length - 1) zetPlek(i, i + 1); },
// With the window open the mouse selects text in it, so the row does not drag.
sleep: open ? 'false' : 'true', rijCls: 'tr' + (sleepTy === i ? ' weg' : sleepTy >= 0 && overTy === i ? (sleepTy < i ? ' na' : ' voor') : ''), start: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', x.naam); } set({ sleepTy: i, overTy: null, menu: null }); },
over: (e) => { if (sleepTy < 0) return; e.preventDefault(); if (overTy !== i) set({ overTy: i }); }, drop: (e) => { if (sleepTy < 0) return; e.preventDefault(); if (sleepTy === i) set({ sleepTy: null, overTy: null }); else zetPlek(sleepTy, i); }, einde: () => set({ sleepTy: null, overTy: null }) };
});
v.typSub = lt(typen.length);
v.nw = nieuwVan('nt', bestaat, function (n) { act(n + ' added', { typen: typen.concat([{ naam: n, tijd: '', cat: '', kl: 'wk', uit: '', telt: true, nieuw: true }]), ntNaam: '', menu: 'be:' + typen.length }, RK); });

// Rules: off, a signal, or also followed by what WODsmith proposes.
var RULES = [['max', 'The same movement at most', ' times a week, cycles do not count', '' + MAX_KEER, 2], ['cat', 'Every category once from Monday to Friday', '', null, 2], ['lang', 'One long workout on weekdays and one in the weekend', '', null, 2], ['wod', 'No two days without a cycle next to each other', '', null, 2], ['ruimte', 'A cycle fits next to a workout of at most', ' minutes', '' + BLOK_MIN, 2], ['gat', 'A category stays away from a weekday no longer than', ' weeks', '8', 2], ['zwaar', 'No two days in a row with the same heavy movement', '', null, 0]];
var ru = s.rules || {}, nums = s.nums || {}, STAND = ['Off', 'Signal', 'Also in suggestions'];
var regelVan = function (id) { return RULES.filter(function (x) { return x[0] === id; })[0]; }, regel = function (id) { return ru[id] == null ? regelVan(id)[4] : ru[id]; }, numVan = function (x) { return nums[x[0]] == null ? x[3] : nums[x[0]]; };
var gatMax = parseInt(numVan(regelVan('gat')), 10) || 8;
// With the rule off the time does not count: every class with a time has room.
var blokMin = regel('ruimte') ? parseInt(numVan(regelVan('ruimte')), 10) || BLOK_MIN : Infinity;
v.rules = RULES.map(function (x) {
var st = regel(x[0]), nm = numVan(x), zin = x[1] + (nm ? ' ' + nm : '') + x[2];
return { a: x[1], b: x[2], hasNum: x[3] != null, num: nm || '', stand: st, col: st ? 'var(--tx)' : 'var(--tx3)', label: zin,
setNum: (e) => { var n = Object.assign({}, nums); n[x[0]] = e.target.value.replace(/[^0-9]/g, ''); set({ nums: n }); }, numOn: editOn('num', ['nums']), numOff: editOff('Rule changed to ' + nm + x[2].split(',')[0], ['nums']),
st: STAND.map(function (w, j) { return { label: w, cls: st === j ? 'on' : '', on: st === j, go: () => { var o = Object.assign({}, ru); o[x[0]] = j; act(w + ': ' + zin.charAt(0).toLowerCase() + zin.slice(1), { rules: o }, ['rules']); } }; }) };
});

// The rhythm. Recipes are read from the weeks, so there is one source.
var rec = recepten(ritme, rn), vs = s.vs || null, lang = ritme.length, nuRij = (20 - 16) % lang;
var letter = function (r) { return rec.filter(function (x) { return x.weken.indexOf(r) >= 0; })[0].l; };
var zetRitme = function (tekst, nieuw, extra, houd) { var n = Object.assign({}, rn, extra || {}), uit = {}; recepten(nieuw, n).forEach(function (x) { uit[x.k] = x.l; }); act(tekst, { ritme: nieuw, rn: Object.assign(n, uit), vs: null, menu: houd ? menu : null }, RK); };
var volgNr = {}; volgNr[GEEN] = 99; typen.forEach(function (x, i) { volgNr[x.naam] = i; });
// What a place can hold. A lesson that does not count stands once on a day, so it is not on offer where it already stands below the first row.
var eenmaal = function (n) { return !!n && n !== GEEN && !ty(n).telt; };
var vrijOp = function (cs) { return typen.filter(function (y) { return y.telt || !cs.some(function (c) { return laagOp(c, y.naam); }); }).map(function (y) { return { v: y.naam }; }); };
v.ritmeSub = lang === 1 ? 'Every week the same' : lang + ' weeks, starts in week 16 and repeats';
// The rotation shows where a cycle can land. Which cycle runs depends on the week of the year, so only the running one is named.
var nuB = layout([], [], s.blokken || BL).occ[NU], nuN = nuB ? (/cycle$/i.test(nuB.x.n) ? nuB.x.n : nuB.x.n + ' cycle') : '';
v.nuBlok = !nuB ? 'Now: no cycle' : nuB.gap ? 'Now: ' + nuN + ', week skipped' : 'Now: ' + nuN + ', week ' + nuB.i + ' of ' + nuB.need; v.naarBlok = () => set({ sec: 'blokken', menu: null });
v.krUitleg = blokMin === Infinity ? 'A cycle can land here. The rule on the time of a workout is off in Rules.' : 'A cycle can land here: the workout is at most ' + blokMin + ' minutes. You set that in Rules.';
v.recepten = rec.map(function (x) {
var les = x.rij.slice().sort(function (a, b) { return volgNr[a] - volgNr[b]; });
return { l: x.l, weken: lang === 1 ? 'Used in every week' : 'Used in week ' + x.weken.map(function (i) { return i + 1; }).join(', ').replace(/, ([^,]*)$/, ' and $1'),
hint: x.weken.length === 1 ? 'Counts for week ' + (x.weken[0] + 1) + ' of the rotation' + '. The day stays the same.' : 'Counts for all ' + x.weken.length + ' weeks with recipe ' + x.l + '. The days stay the same.',
les: les.map(function (n, j) {
var id = 'rc:' + x.l + ':' + j;
return { label: n, uitleg: uitlegVan(ty(n), ws), col: kl(n), open: menu === id, pick: toggle(id), aria: n + ' in recipe ' + x.l, opts: menu === id ? vrijOp(x.weken.map(function (i) { return ritme[i].indexOf(n); })) : [], zet: (e) => {
var w = e.target.value, nieuw = ritme.map(function (r, i) { return x.weken.indexOf(i) < 0 ? r : opZet(r, r.indexOf(n), w); }), k = sleutel(nieuw[x.weken[0]]), zelfde = rec.filter(function (y) { return y.k === k && y !== x; })[0], o = {};
if (!zelfde) o[k] = x.l;
zetRitme('Recipe ' + x.l + ': ' + n + ' is now ' + w + (zelfde ? '. That is the same as recipe ' + zelfde.l : ''), nieuw, o);
} };
}) };
});
var toon = vs || ritme, alles = breed(toon), heeft = function (l, p, w) { return l.some(function (n) { return ty(n)[p] === w; }); }, catVan = function (n) { return ty(n).telt ? ty(n).cat : ''; }, kracht = function (n) { return krVan(ty(n), blokMin); };
v.rows = toon.map(function (rij, r) {
var rid = 'rij:' + r, nm = 'Week ' + (r + 1) + ' of the rotation', L = letter(r);
var buur = regel('wod') ? [0, 1, 2, 3].filter(function (c) { return !alles[r][c].some(kracht) && !alles[r][c + 1].some(kracht); }).map(function (c) { return DN[c] + ' and ' + DN[c + 1]; }) : [];
return { nr: r + 1, l: L, nrSt: r === nuRij ? 'color: var(--tx); background: var(--hv)' : 'color: var(--tx3)', aria: nm + ', recipe ' + L, open: menu === rid, pick: toggle(rid),
sein: buur.length > 0, seinText: buur.join(', ') + ' are both without a cycle.',
kies: rec.map(function (x) { var hier = x.l === L; return { l: x.l, sub: hier ? 'now' : x.rij.filter(function (n) { return rij.indexOf(n) < 0; }).join(', '), cls: hier ? 'mi off' : 'mi', dis: hier ? 'true' : 'false', go: () => { if (!hier) zetRitme(nm + ' now has recipe ' + x.l, opZet(ritme, r, zetRecept(ritme[r], x.rij))); } }; }),
wegCls: lang === 1 ? 'mi off' : 'mi', wegDis: lang === 1 ? 'true' : 'false', weg: () => { if (lang > 1) zetRitme(nm + ' is out of the rotation. The rotation is now ' + keer(lang - 1), ritme.filter(function (x, i) { return i !== r; })); },
cells: rij.map(function (l, c) {
var id = 'cel:' + r + ':' + c, open = !vs && menu === id, dag = DN[c], sl = s.sleep, mag = function (i) { return ![[i, c], [c, i]].some(function (x) { return eenmaal(rij[x[0]]) && laagOp(x[1], rij[x[0]]); }); };
var wissel = function (j) { var n = ritme[r].slice(), a = n[c], b = n[j]; n[c] = b; n[j] = a; zetRitme(nm + ': ' + a + ' on ' + dag + ' swapped with ' + b + ' on ' + DN[j], opZet(ritme, r, n)); };
var twin = regel('cat') && c < 5 && catVan(l) ? DN.slice(0, 5).filter(function (d, j) { return j !== c && heeft(alles[r][j], 'cat', catVan(l)); }) : [];
return { label: l, uitleg: uitlegVan(ty(l), ws), col: kl(l), open: open, cls: 'cell' + (open ? ' on' : '') + (vs && l !== ritme[r][c] ? ' vs' : ''), kr: c < 5 && kracht(l), aria: nm + ', ' + dag + ', ' + l + (c < 5 && kracht(l) ? ', a cycle can land here' : ''), sleep: vs ? 'false' : 'true',
pick: () => { if (!vs) set({ menu: open ? null : id }); },
start: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', l); } set({ sleep: [r, c], sleepSp: null, menu: null }); },
over: (e) => { if (sl && sl[0] === r && mag(sl[1]) && e && e.preventDefault) e.preventDefault(); }, drop: (e) => { if (e && e.preventDefault) e.preventDefault(); if (sl && sl[0] === r && sl[1] !== c && mag(sl[1])) wissel(sl[1]); },
wissel: DN.map(function (d, j) { return { dag: d, label: rij[j], col: kl(rij[j]), j: j, go: () => wissel(j) }; }).filter(function (o) { return o.j !== c && mag(o.j); }),
opts: open ? vrijOp([c]) : [], zet: (e) => zetRitme(nm + ', ' + dag + ' is now ' + e.target.value, opZet(ritme, r, opZet(ritme[r], c, e.target.value)), null, true),
dup: twin.length > 0, dupText: toonCat(catVan(l), ws) + ' is also on ' + twin.join(' and ') + ' this week. Your rule is each one once.',
side: c >= 4 ? 'right: 0; left: auto;' : 'left: 0; right: auto;' };
}) };
});
// A new week goes on where the rhythm would go on: after A, B comes A.
v.weekErbij = () => { var i = lang > 1 ? lang - 2 : 0; zetRitme('Week ' + (lang + 1) + ' of the rotation added with recipe ' + letter(i), ritme.concat([ritme[i].slice()])); };
v.beginOpen = menu === 'begin'; v.beginToggle = toggle('begin');
v.begin = [['Every week the same', 'Starts with the classes of week 20', [ritme[nuRij]]], ['Two weeks taking turns', 'Starts with the classes of week 20 and 21', [ritme[nuRij], ritme[(nuRij + 1) % lang]]], ['Example of 12 weeks', 'Five recipes with changing days', T]].map(function (x) { return { label: x[0], sub: x[1], go: () => zetRitme('New rotation: ' + x[0].toLowerCase(), x[2]) }; });

// Balance: how often a value stands on a weekday, and how long a member with fixed days goes without it.
var bp = s.balP || 'cat', toonP = function (w) { return bp === 'cat' ? toonCat(w, ws) : w; }, propNaam = function (p) { return PROP.filter(function (x) { return x[0] === p; })[0][1]; };
var bw = (bp === 'cat' ? catIds(ws) : v.typen[0].velden[1].opts.map(function (o) { return o.v; })).filter(function (w) { return alles.some(function (r) { return r.some(function (l) { return heeft(l, bp, w); }); }); });
var dagIx = bp === 'cat' && !alles.some(function (r) { return r[5].concat(r[6]).some(catVan); }) ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6], lid = (s.lid || [0, 2, 4]).filter(function (d) { return dagIx.indexOf(d) >= 0; });
if (!lid.length) lid = [0];
v.balOpts = ['cat', 'tijd'].map(function (p) { return { label: propNaam(p), cls: bp === p ? 'on' : '', on: bp === p, go: () => set({ balP: p }) }; }); v.balKop = propNaam(bp);
v.balDagen = dagIx.map(function (d) { var on = lid.indexOf(d) >= 0; return { label: DN[d].slice(0, 3), cls: on ? 'on' : '', on: on, st: on ? 'color: var(--tx)' : '', go: () => { var n = on ? lid.filter(function (x) { return x !== d; }) : lid.concat([d]).sort(); if (n.length) set({ lid: n }); } }; });
var zonder = function (R, dagen, w, p) { return langstZonder(R, dagen, function (l) { return heeft(l, p, w); }); }, seinGat = bp === 'cat' && regel('gat') > 0, erg = { g: -1 };
v.balans = bw.map(function (w) {
var g = zonder(alles, lid, w, bp), nooit = !alles.some(function (r) { return lid.some(function (d) { return heeft(r[d], bp, w); }); }); if (g > erg.g) erg = { g: g, w: w, nooit: nooit };
return { naam: toonP(w), titel: bp === 'cat' ? catVanId(w, ws).naam : w + ' minutes', gat: nooit ? 'never' : g ? keer(g) : 'every week', st: seinGat && (nooit || g > gatMax) ? 'color: var(--at); font-weight: 500' : '',
cellen: dagIx.map(function (d) { var n = alles.filter(function (r) { return heeft(r[d], bp, w); }).length, z = zonder(alles, [d], w, bp); return { n: n + '×', st: seinGat && d < 5 && (!n || z > gatMax) ? 'color: var(--at); font-weight: 500' : lid.indexOf(d) >= 0 ? '' : 'color: var(--tx3)', titel: toonP(w) + ' on ' + DN[d] + ': ' + (n ? 'longest ' + keer(z) + ' without' : 'never') }; }) };
});
var lidT = 'A member who trains on ' + lid.map(function (d) { return DN[d]; }).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' ';
v.balTekst = (erg.g < 0 ? 'No class in the rotation has a ' + propNaam(bp).toLowerCase() + '.' : lidT + (erg.nooit ? 'never gets ' + toonP(erg.w) + '.' : erg.g ? 'misses ' + toonP(erg.w) + ' the longest: ' + keer(erg.g) + ' in a row.' : 'gets everything every week.')) + (seinGat && erg.g >= 0 ? ' Orange is away longer than ' + keer(gatMax) + '. You set that limit in Rules.' : '');

// WODsmith proposes another order, the coach takes it or leaves it. Only rules set to "Also in suggestions" count.
var opt = { gat: regel('gat') === 2, wod: regel('wod') === 2 }, kan = opt.gat || opt.wod;
var ergst = function (R) { R = breed(R); return [0, 1, 2, 3, 4].reduce(function (m, d) { return catIds(ws).reduce(function (k, w) { return R.some(function (r) { return r.slice(0, 5).some(function (l) { return heeft(l, 'cat', w); }); }) ? Math.max(k, zonder(R, [d], w, 'cat')) : k; }, m); }, 0); };
v.vsCls = kan ? 'b' : 'b off'; v.vsDis = kan ? 'false' : 'true'; v.vsTitel = kan ? 'Spreads the same classes differently over Monday to Friday' : 'In Rules, set one of the rules about days to Also in suggestions';
v.vsMaak = () => { if (!kan) return; var n = stelVoor(ritme, catVan, kracht, opt); set(JSON.stringify(n) === JSON.stringify(ritme) ? { vs: null, vsGeen: true, menu: null, undo: null } : { vs: n, vsGeen: false, menu: null, undo: null }); };
var nV = vs ? vs.reduce(function (t, r, i) { return t + r.filter(function (x, j) { return x !== ritme[i][j]; }).length; }, 0) : 0, gA = vs ? ergst(ritme) : 0, gN = vs ? ergst(vs) : 0;
v.vsAan = !!vs; v.vsTekst = !vs ? '' : nV + ' classes are on another day. The recipes stay the same.' + (gN < gA ? ' A category stays away from a fixed weekday at most ' + gN + ' weeks, now that is ' + gA + '.' : '');
v.vsLeeg = !!s.vsGeen && !vs && !s.undo; v.vsNeem = () => zetRitme('New order confirmed', vs); v.vsWeg = () => set({ vs: null });
