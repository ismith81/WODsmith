// Lesson types. A new name goes along into the rhythm, so a type is known everywhere.
var typen = s.typen || TYPEN, ritme = s.ritme || T, rooster = s.rooster || ROOSTER, DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
var RK = ['typen', 'ritme', 'rooster', 'waar'], PROP = [['cat', 'Category'], ['tijd', 'Time']];
// The lessons below the first row, with their row and day as numbers.
var LAAG = Object.keys(rooster).map(function (k) { var x = rooster[k], d = k.split(','); return { key: k, r: +d[0], c: +d[1], id: x.id, met: x.met, n: x.n }; });
var ty = function (x) { return typeVan(x, typen); }, kl = function (x) { return x === GEEN ? 'transparent' : 'var(--' + ty(x).kl + ')'; }, opZet = function (lijst, i, w) { var n = lijst.slice(); n[i] = w; return n; };
var laagOp = function (c, n, zelf) { return LAAG.some(function (x) { return x.key !== zelf && x.c === c && (x.id === n || x.met === n); }); };
// Every lesson of a day that counts, in one list, whatever the row. The turns follow the even and odd weeks.
// shortcut: in a rhythm with an odd number of weeks the turns shift every round and only the first round is counted. Count two rounds when a coach uses that.
var breed = function (R) { return R.map(function (rij, r) { return rij.map(function (n, c) { return [n].concat(LAAG.filter(function (x) { return x.c === c; }).map(function (x) { return beurt(x, r); })).filter(function (y) { return y && ty(y).telt; }); }); }); };
var keer = function (n) { return n + (n === 1 ? ' week' : ' weeks'); }, lt = function (n) { return n === 1 ? '1 class' : n + ' classes'; };
// Renaming types goes along into every row of the rhythm.
var hernoem = function (m) {
var nr = ritme.map(function (r) { return r.map(function (y) { return m[y] || y; }); }), ro = {};
LAAG.forEach(function (x) { ro[x.key] = Object.assign({}, rooster[x.key], { id: m[x.id] || x.id }, x.met ? { met: m[x.met] || x.met } : {}); });
return { typen: typen.map(function (x) { return m[x.naam] ? Object.assign({}, x, { naam: m[x.naam] }) : x; }), ritme: nr, rooster: ro };
};
var bestaat = function (n, zelf) { n = n.toLowerCase(); return typen.map(function (x) { return x.naam; }).filter(function (x) { return x !== zelf; }).concat(GEEN).some(function (x) { return x.toLowerCase() === n; }); };
var enter = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } };
var focus1 = (el) => { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); } };
// Something new opens its sheet with the name selected; left unchanged, it is dropped again.
var focusSel = (el) => { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); if (el.select) el.select(); } };
var markeer = (el) => { if (el) el.setAttribute('data-open', '1'); };
var nieuweKlas = function (n) { return { naam: n, tijd: '', cat: '', kl: 'wk', uit: '', telt: true, nieuw: true, vers: n }; };
var vrijNaam = function (basis, dub) { var n = basis, i = 1; while (dub(n)) n = basis + ' ' + (++i); return n; };

// Categories: the third thing on the same screen, with the same row and window.
var dubC = function (n, id) { n = n.toLowerCase(); return n && ws.filter(function (x) { return x.id !== id && (x.naam.toLowerCase() === n || x.kort.toLowerCase() === n); })[0]; };
var voegC = function (n) { var id = n; while (catIds(ws).indexOf(id) >= 0) id += '·'; return { id: id, ws: ws.concat([{ id: id, naam: n, kort: '', uit: '' }]) }; };
var wt = s.wt || {};
v.cats = ws.map(function (x, ci) {
var cid = 'ca:' + ci, oud = toonCat(x.id, ws), hier = typen.filter(function (y) { return y.cat === x.id; }).length, vast = hier > 0, leeg = !!x.vers && x.naam === x.vers && !x.kort && !x.uit && !hier;
var veld = function (f) {
var aan = wt.id === cid && wt.f === f, nu = aan ? wt.w : x[f], klaar = function (dicht) {
if (!aan) return;
var n = nu.trim(); if (n === x[f] || (f === 'naam' && !n) || (f !== 'uit' && dubC(n, x.id))) return set(dicht ? { wt: null, menu: null } : { wt: null });
var patch = {}; patch[f] = n; var y2 = Object.assign({}, x, patch), nieuw = y2.kort || y2.naam, m = {}, aantal = 0;
// "3–8 LBS" follows when LBS gets another abbreviation.
if (nieuw !== oud) typen.forEach(function (y) { var t = y.naam.split(' ').map(function (w) { return w === oud ? nieuw : w; }).join(' '); if (y.cat === x.id && t !== y.naam && !bestaat(t, y.naam)) { m[y.naam] = t; aantal++; } });
var ook = aantal ? ', also in ' + lt(aantal) : '';
act(f === 'naam' && leeg ? n + ' added' : f === 'uit' ? 'Description of ' + oud + ' changed' : f === 'kort' ? (n ? 'Abbreviation of ' + x.naam + ' is now ' + n : x.naam + ' no longer has an abbreviation') + ook : x.naam + ' is now called ' + n + ook, Object.assign({ waar: opZet(ws, ci, y2), wt: null, menu: dicht ? null : menu }, aantal ? hernoem(m) : {}), RK);
};
return { w: nu, zet: (e) => set({ wt: { id: cid, f: f, w: e.target.value } }), uit: () => klaar(false), dicht: () => klaar(true), key: enter };
};
var d = wt.id === cid && wt.f !== 'uit' ? dubC(wt.w.trim(), x.id) : null;
var vs = { naam: veld('naam'), kort: veld('kort'), uit: veld('uit') };
// Closing keeps what is still being typed.
var sluit = () => { if (wt.id === cid && vs[wt.f]) return vs[wt.f].dicht(); if (leeg) return set({ waar: ws.filter(function (y) { return y !== x; }), menu: null, wt: null }); set({ menu: null }); };
return { naam: x.naam, kortT: x.kort, uitT: x.uit, v: vs, hint: d ? wt.w.trim() + ' already exists.' : '', open: menu === cid, pick: toggle(cid), sluit: sluit, ref: x.vers ? markeer : focus1, naamRef: leeg ? focusSel : markeer,
gebruik: hier ? lt(hier) : 'Not yet', wegCls: vast ? 'ib off' : 'ib', wegDis: vast ? 'true' : 'false', wegTitel: vast ? 'Still in use' : 'Delete', weg: () => { if (!vast) act(oud + ' deleted', { waar: ws.filter(function (y) { return y !== x; }), wt: null }, RK); } };
});
v.nieuwCat = () => { var n = vrijNaam('New category', function (y) { return dubC(y); }), c = voegC(n), w2 = c.ws.slice(); w2[w2.length - 1] = Object.assign({}, w2[w2.length - 1], { vers: n }); set({ waar: w2, menu: 'ca:' + ws.length, wt: null }); };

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
var leeg = !!x.vers && JSON.stringify(x) === JSON.stringify(nieuweKlas(x.vers)) && !gb;
// Closing keeps a name that is still being typed.
var hernoemNaar = function (dicht) { var n = tn.w.trim(), m = {}; if (!n || n === x.naam || bestaat(n, x.naam)) return set(dicht ? { tn: null, menu: null } : { tn: null }); m[x.naam] = n; act(leeg ? n + ' added' : x.naam + ' is now called ' + n, Object.assign(hernoem(m), { tn: null, menu: dicht ? null : menu }), RK); };
var zetX = function (patch, tekst, extra) { act(tekst, Object.assign({ typen: opZet(typen, i, Object.assign({}, x, patch)), tn: null, menu: menu }, extra), RK); };
var zetV = function (p, naam, w, cs) { var o = {}; o[p] = w; zetX(o, x.naam + ': ' + naam.toLowerCase() + ' is now ' + (w ? (p === 'cat' ? toonCat(w, cs || ws) : w) : 'empty'), { waar: cs || ws }); };
return { naam: x.naam, col: kl(x.naam), uitleg: uitlegVan(x, ws), uitToon: x.uit || basis, uitSt: x.uit ? 'color: var(--tx2)' : 'color: var(--tx3)', gebruik: gb || 'Not yet', telt: !!x.telt, open: open, pick: toggle(bid), ref: x.vers ? markeer : focus1, naamRef: leeg ? focusSel : markeer,
sluit: () => { if (typ('naam')) return hernoemNaar(true); if (leeg) return set({ typen: typen.filter(function (y) { return y !== x; }), menu: null, tn: null }); set({ menu: null, tn: null }); },
catT: x.cat ? toonCat(x.cat, ws) : '', catTitel: x.cat ? catVanId(x.cat, ws).naam : '', tijdT: x.tijd,
wegCls: gb ? 'ib off' : 'ib', wegDis: gb ? 'true' : 'false', wegTitel: gb ? 'Still in the rotation' : x.nieuw ? 'Delete' : 'Delete from the list, old weeks keep this class', weg: () => { if (!gb) act(x.naam + (x.nieuw ? ' deleted' : ' deleted from the list, old weeks keep this class'), { typen: typen.filter(function (y) { return y !== x; }), tn: null }, RK); },
naamNu: typ('naam') ? tn.w : x.naam, setNaam: (e) => set({ tn: { id: bid, p: 'naam', w: e.target.value } }), naamKey: enter, naamHint: typ('naam') && bestaat(tn.w.trim(), x.naam) ? tn.w.trim() + ' already exists.' : 'A new name also counts for old weeks.', naamSt: typ('naam') && bestaat(tn.w.trim(), x.naam) ? 'color: var(--at)' : '',
naamUit: () => { if (typ('naam')) hernoemNaar(false); },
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
// The open row feeds the one edit sheet: its name as title, Escape closes it, delete can be off with its reason beside it.
var sheetVan = function (l) { var x = l.filter(function (y) { return y.open; })[0]; if (!x) return { open: false }; var uit = x.wegDis === 'true'; return Object.assign({}, x, { titel: x.titel || x.naam, key: (e) => { if (e.key === 'Escape') x.sluit(); }, wegOff: uit ? 'off' : '', wegWaarom: uit ? x.wegTitel : '' }); };
v.typSub = lt(typen.length); v.kl = sheetVan(v.typen); v.ct = sheetVan(v.cats);
v.nieuwKlas = () => set({ typen: typen.concat([nieuweKlas(vrijNaam('New class', function (y) { return bestaat(y); }))]), menu: 'be:' + typen.length, tn: null });

// Rules: on or off. A rule that is on gives a notice and steers what WODsmith proposes.
var RULES = [['max', 'The same movement at most', ' times a week, cycles do not count', '' + MAX_KEER, 2], ['cat', 'Every category once from Monday to Friday', '', null, 2], ['lang', 'One long workout on weekdays and one in the weekend', '', null, 2]];
// Where a cycle lands is a setting of Cycles, not a rule that checks the week; it keeps the same switch and number.
var RUIMTE = ['ruimte', 'A cycle only lands next to a workout of at most', ' minutes', '' + BLOK_MIN, 2];
var ru = s.rules || {}, nums = s.nums || {};
var regelVan = function (id) { return RULES.concat([RUIMTE]).filter(function (x) { return x[0] === id; })[0]; }, regel = function (id) { return ru[id] == null ? regelVan(id)[4] > 0 : !!ru[id]; }, numVan = function (x) { return nums[x[0]] == null ? x[3] : nums[x[0]]; };
// With the rule off the time does not count: every class with a time has room.
var blokMin = regel('ruimte') ? parseInt(numVan(regelVan('ruimte')), 10) || BLOK_MIN : Infinity;
var regelRij = function (x) {
var st = regel(x[0]), nm = numVan(x), zin = x[1] + (nm ? ' ' + nm : '') + x[2];
return { a: x[1], b: x[2], hasNum: x[3] != null, num: nm || '', stand: st, col: st ? 'var(--tx)' : 'var(--tx3)', label: zin,
setNum: (e) => { var n = Object.assign({}, nums); n[x[0]] = e.target.value.replace(/[^0-9]/g, ''); set({ nums: n }); }, numOn: editOn('num', ['nums']), numOff: editOff('Rule changed to ' + nm + x[2].split(',')[0], ['nums']),
aan: st, sw: st ? 'sw on' : 'sw', flip: () => { var o = Object.assign({}, ru); o[x[0]] = !st; act((st ? 'Off: ' : 'On: ') + zin.charAt(0).toLowerCase() + zin.slice(1), { rules: o }, ['rules']); } };
};
v.rules = RULES.map(regelRij); v.ruimte = regelRij(RUIMTE);

// The rhythm: a list of weeks, each with seven lesson types.
var lang = ritme.length;
var zetRitme = function (tekst, nieuw, houd) { act(tekst, { ritme: nieuw, menu: houd ? menu : null }, RK); };
// What a place can hold. A lesson that does not count stands once on a day, so it is not on offer where it already stands below the first row.
var eenmaal = function (n) { return !!n && n !== GEEN && !ty(n).telt; };
var vrijOp = function (cs) { return typen.filter(function (y) { return y.telt || !cs.some(function (c) { return laagOp(c, y.naam); }); }).map(function (y) { return { v: y.naam }; }); };
var toon = ritme, alles = breed(toon), heeft = function (l, p, w) { return l.some(function (n) { return ty(n)[p] === w; }); }, catVan = function (n) { return ty(n).telt ? ty(n).cat : ''; }, kracht = function (n) { return krVan(ty(n), blokMin); };
v.rows = toon.map(function (rij, r) {
var rid = 'rij:' + r, nm = 'Week ' + (r + 1) + ' of the rotation';
return { nr: r + 1, aria: nm, open: menu === rid, pick: toggle(rid),
wegCls: lang === 1 ? 'mi off' : 'mi', wegDis: lang === 1 ? 'true' : 'false', weg: () => { if (lang > 1) zetRitme(nm + ' is out of the rotation. The rotation is now ' + keer(lang - 1), ritme.filter(function (x, i) { return i !== r; })); },
cells: rij.map(function (l, c) {
var id = 'cel:' + r + ':' + c, open = menu === id, dag = DN[c], sl = s.sleep, mag = function (i) { return ![[i, c], [c, i]].some(function (x) { return eenmaal(rij[x[0]]) && laagOp(x[1], rij[x[0]]); }); };
var wissel = function (j) { var n = ritme[r].slice(), a = n[c], b = n[j]; n[c] = b; n[j] = a; zetRitme(nm + ': ' + a + ' on ' + dag + ' swapped with ' + b + ' on ' + DN[j], opZet(ritme, r, n)); };
var twin = regel('cat') && c < 5 && catVan(l) ? DN.slice(0, 5).filter(function (d, j) { return j !== c && heeft(alles[r][j], 'cat', catVan(l)); }) : [];
return { label: l, uitleg: uitlegVan(ty(l), ws) + (c < 5 && kracht(l) ? '\nA cycle can land here' : ''), col: kl(l), open: open, cls: 'cell' + (open ? ' on' : ''), kr: c < 5 && kracht(l), aria: nm + ', ' + dag + ', ' + l + (c < 5 && kracht(l) ? ', a cycle can land here' : ''), sleep: 'true',
pick: () => set({ menu: open ? null : id }), titel: l + ' on ' + dag, sub: nm, dag: dag, sluit: () => set({ menu: null }), ref: focus1, wisselNaar: (e) => { var j = e.target.value; if (j !== '') wissel(+j); },
start: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', l); } set({ sleep: [r, c], sleepSp: null, menu: null }); },
over: (e) => { if (sl && sl[0] === r && mag(sl[1]) && e && e.preventDefault) e.preventDefault(); }, drop: (e) => { if (e && e.preventDefault) e.preventDefault(); if (sl && sl[0] === r && sl[1] !== c && mag(sl[1])) wissel(sl[1]); },
wissel: DN.map(function (d, j) { return { dag: d, label: rij[j], t: d + ' · swap with ' + rij[j], col: kl(rij[j]), j: j, go: () => wissel(j) }; }).filter(function (o) { return o.j !== c && mag(o.j); }),
opts: open ? vrijOp([c]) : [], zet: (e) => zetRitme(nm + ', ' + dag + ' is now ' + e.target.value, opZet(ritme, r, opZet(ritme[r], c, e.target.value)), true),
dup: twin.length > 0, dupText: toonCat(catVan(l), ws) + ' is also on ' + twin.join(' and ') + ' this week. Your rule is each one once.' };
}) };
});
v.cel = sheetVan([].concat.apply([], v.rows.map(function (r) { return r.cells; })));
// A new week goes on where the rhythm would go on: after A, B comes A.
v.weekErbij = () => { var i = lang > 1 ? lang - 2 : 0; zetRitme('Week ' + (lang + 1) + ' of the rotation added, a copy of week ' + (i + 1), ritme.concat([ritme[i].slice()])); };
// Start over keeps week 1 as the only week; the coach clicks the rest together.
v.opnieuw = () => zetRitme('New rotation: every week the same as week 1', [ritme[0].slice()]);

