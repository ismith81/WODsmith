// The blocks part of Opzet: the list, the panel of the chosen block, and a new block. Everything saves directly, with one undo.
var ws = s.waar || WAARDEN, catT = function (f) { return toonW('cat', f, ws); };
if (s.blokken) BL = s.blokken;
(function () {
var BK = ['blokken', 'blk'], lay = layout([], []), en = function (l) { return l.join(', ').replace(/, ([^,]*)$/, ' en $1'); }, dagenVan = function (x) { return x.op.length ? en(x.op.map(catT)) : 'alle kracht/skill'; };
var cur = lay.blocks.filter(function (b) { return b.x.id === s.blk; })[0] || lay.blocks.filter(function (b) { return b.nz >= NU; })[0] || lay.blocks[0], X = cur.x, bt = s.bt || {};
v.blocks = lay.blocks.map(function (b) { return { naam: b.x.n, weken: 'Week ' + wekenTekst(b.weken) + ', ' + dagenVan(b.x), cls: b === cur ? 'li on' : 'li', pick: () => set({ blk: b.x.id, bt: null }) }; });
// The other blocks that move to other weeks because of a change.
var schuift = function (lijst, id) { return layout([], [], lijst).blocks.filter(function (b) { return b.x.id !== id && lay.blocks.some(function (o) { return o.x.id === b.x.id && (o.weken[0] !== b.weken[0] || o.nz !== b.nz); }); }); };
var bewaar = function (lijst, tekst, id, extra) {
var m = schuift(lijst, id).map(function (b) { return b.x.n; });
act(tekst + (m.length ? '. ' + en(m) + (m.length === 1 ? ' schuift mee' : ' schuiven mee') : ''), Object.assign({ blokken: lijst, blk: id, bt: null }, extra), BK);
};
var metX = function (patch) { return Object.assign({}, X, patch); };
var zetBlok = function (x, tekst) { bewaar(BL.map(function (y) { return y === X ? x : y; }), tekst, X.id); };
// A text saves when the coach leaves the field.
var veld = function (k, nu, klaar, o) {
var w = bt.k === k ? bt.w : nu;
return Object.assign({ w: w, zet: (e) => set({ bt: { k: k, w: e.target.value } }), uit: () => { if (bt.k !== k) return; var n = w.trim(); if (n === nu) set({ bt: null }); else klaar(n); }, key: (e) => { if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); } }, o);
};
var duur = function (n) { return n === 1 ? '1 week' : n + ' weken'; };
var startOpts = function (l) { return l.map(function (o) { return { v: '' + o.w, t: 'Week ' + wkNr(o.w) + ', ' + wkDatum(o.w) + (o.voor ? ', vóór ' + o.voor.n : '') }; }); };
var over = lay.blocks.filter(function (b) { return b.nz > 53; });
v.overBlok = over.length > 0; v.overBlokText = over.length ? en(over.map(function (b) { return b.x.n; })) + (over.length === 1 ? ' loopt' : ' lopen') + ' door tot week ' + wkNr(over[over.length - 1].nz) + '.' : '';

// The chosen block. A finished block is history, a running block keeps its start and the weeks that are done.
var af = cur.nz < NU, begonnen = cur.weken[0] <= NU, gedaan = cur.weken.filter(function (w) { return w <= NU; }).length, lang = X.z - X.a + 1;
// Why it runs later than planned: closed days and longer blocks since the last block that did run as planned.
var ix = lay.blocks.indexOf(cur), van = 0, reden = [];
for (var i = 0; i < ix; i++) if (lay.blocks[i].nz === lay.blocks[i].x.z) van = i + 1;
Object.keys(lay.occ).forEach(function (w) { if (lay.occ[w].gap && +w <= cur.nz && (!van || +w > lay.blocks[van - 1].nz)) reden.push(lay.occ[w].why.name + ' in week ' + wkNr(+w)); });
for (i = Math.max(van, 1); i <= ix; i++) if (lay.blocks[i - 1].x.z >= lay.blocks[i].x.a) reden.push(lay.blocks[i - 1].x.n);
var zetOp = function (l) { zetBlok(metX({ op: l }), X.n + ' loopt nu op ' + (l.length ? en(l.map(catT)) : 'alle lessen met kracht/skill')); };
var uitT = X.op.filter(function (f) { return X.uit && X.uit[f]; }).map(function (f) { return 'Is ' + catT(f) + ' die week alleen een WOD, dan gaat het naar ' + catT(X.uit[f]) + '.'; }).join(' ');
// Two or more categories each have their own exercises, otherwise there is one list.
var lf = X.lift || [], alleLift = Array.isArray(lf) ? lf : Object.keys(lf).reduce(function (l, k) { return l.concat(lf[k]); }, []), liftVan = function (f) { return Array.isArray(lf) ? lf : lf[f] || alleLift; };
var rest = BL.filter(function (y) { return y !== X; }), starts = startWeken(rest, NU + 1).l, start = cur.weken[0];
if (!starts.some(function (o) { return o.w === start; })) starts = [{ w: start }].concat(starts);
var isTest = function (r) { return /^(test|retest)/i.test(r[3]); }, kan = function (n) { return n >= Math.max(1, gedaan); };
var zetRijen = function (rows, tekst, patch) { zetBlok(Object.assign(metRijen(X, X.a, rows), patch), tekst); };
v.blk = { naam: X.n, af: af, open: !af, begonnen: begonnen, weken: 'Week ' + wekenTekst(cur.weken) + ' (' + duur(lang) + ')',
titel: veld('n', X.n, function (n) { if (n) zetBlok(metX({ n: n }), X.n + ' heet nu ' + n); else set({ bt: null }); }),
start: '' + start, starts: startOpts(starts), setStart: (e) => { var x = metRijen(X, +e.target.value, X.rows), l = plaatsBlok(rest, x); bewaar(l, X.n + ' begint nu in week ' + wkNr(layout([], [], l).blocks.filter(function (b) { return b.x === x; })[0].weken[0]), X.id); },
later: cur.nz !== X.z, gepland: 'Week ' + X.a + ' t/m ' + wkNr(X.z) + '. Opgeschoven door ' + en(reden) + '.',
op: [{ label: 'Alle met kracht/skill', cls: 'ch' + (X.op.length ? '' : ' on'), on: !X.op.length, go: () => zetOp([]) }].concat(waarden('cat', ws).map(function (f) { var on = X.op.indexOf(f) >= 0; return { label: catT(f), cls: on ? 'ch on' : 'ch', on: on, go: () => zetOp(waarden('cat', ws).filter(function (y) { return y === f ? !on : X.op.indexOf(y) >= 0; })) }; })),
hint: X.op.length ? 'Alleen op deze categorieën, als die les kracht/skill heeft. ' + uitT : 'Elke les met kracht/skill telt, ongeacht de categorie.',
liften: (X.op.length > 1 ? X.op : ['']).map(function (f) {
var t = f ? catT(f) : '', nu = f || X.op.length ? liftVan(f || X.op[0]) : alleLift;
return veld('l' + f, nu.join(', '), function (n) {
var l = n.split(',').map(function (x) { return x.trim(); }).filter(Boolean), o = l;
if (f) { o = {}; X.op.forEach(function (g) { o[g] = g === f ? l : liftVan(g); }); }
zetBlok(metX({ lift: o }), 'Oefeningen van ' + X.n + (t ? ' op ' + t : '') + ' aangepast');
}, { label: t, aria: 'Oefeningen' + (t ? ' op ' + t : '') });
}),
tCls: X.t ? 'sw on' : 'sw', tOn: X.t ? 'true' : 'false', tTitel: begonnen ? 'Dit blok is al begonnen' : 'De eerste week is de test, de laatste de retest', tZet: () => {
if (begonnen) return;
var r = X.rows.filter(function (y) { return !isTest(y); }); if (!r.length) r = [[0, 0, '', '']];
if (X.t) zetRijen(r, X.n + ' heeft geen test en retest meer', { t: 0 }); else zetRijen([[0, 0, '', 'Test']].concat(r, [[0, 0, '', 'Retest']]), X.n + ' heeft nu een test en een retest', { t: 1 });
},
rows: X.rows.map(function (r, i) {
var n = r[1] - r[0] + 1, nr = 'regel ' + (i + 1), wk = wekenTekst(cur.weken.slice(r[0] - X.a, r[1] - X.a + 1)), weg = !af && X.rows.length > 1 && kan(lang - n), opts = [];
var metRij = function (k, w) { var o = r.slice(); o[k] = w; return X.rows.map(function (y) { return y === r ? o : y; }); };
for (var j = 1; j <= Math.max(12, n); j++) if (j === n || kan(lang - n + j)) opts.push({ v: '' + j });
return { wk: wk, n: '' + n, nOpts: opts, nAria: 'Aantal weken van ' + nr, sAria: 'Schema van ' + nr, bAria: 'Belasting van ' + nr,
zetN: (e) => { var m = +e.target.value; zetRijen(metRij(1, r[0] + m - 1), X.n + ' duurt nu ' + duur(lang - n + m)); },
schema: veld('s' + i, r[2], function (t) { zetRijen(metRij(2, t), 'Schema van week ' + wk + ' aangepast'); }),
last: veld('b' + i, r[3], function (t) { zetRijen(metRij(3, t), 'Belasting van week ' + wk + ' aangepast'); }),
wegCls: weg ? 'ib' : 'ib off', wegDis: weg ? 'false' : 'true', wegAria: 'Verwijder ' + nr, wegTitel: weg ? 'Verwijder' : af ? 'Dit blok is klaar' : X.rows.length > 1 ? 'Deze weken zijn al geweest' : 'Een blok heeft minstens één regel',
weg: () => { if (weg) zetRijen(X.rows.filter(function (y) { return y !== r; }), 'Week ' + wk + ' uit ' + X.n + ' gehaald'); } };
}),
// A new row goes before the retest.
regel: () => { var k = X.rows.length; if (X.t && k > 1 && isTest(X.rows[k - 1])) k--; zetRijen(X.rows.slice(0, k).concat([[0, 0, '', '']], X.rows.slice(k)), X.n + ' duurt nu ' + duur(lang + 1)); },
opnieuw: () => set({ menu: 'nb', nb: { van: '' + X.id } }),
wegCls: begonnen ? 'ib off' : 'ib', wegDis: begonnen ? 'true' : 'false', wegTitel: af ? 'Dit blok is klaar' : begonnen ? 'Dit blok loopt al. Maak het korter in het schema.' : 'Verwijder blok', weg: () => { if (!begonnen) bewaar(rest, X.n + ' verwijderd', null); } };

// A new block: empty, or from a block the coach already has. It starts after the last block unless the coach picks another week.
var nb = s.nb || {}, zetNb = function (p) { set({ nb: Object.assign({}, nb, p) }); }, bron = BL.filter(function (x) { return '' + x.id === nb.van; })[0], vrij = startWeken(BL, NU + 1), nw = nb.weken || 8, nt = nb.t !== false;
var nStart = nb.start || vrij.na, nNaam = (nb.naam || '').trim() || (bron ? bron.n + ' (2)' : 'Nieuw blok');
var nx = metRijen(Object.assign({ op: [], lift: [], t: nt ? 1 : 0 }, bron, { id: BL.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1, n: nNaam }), nStart, bron ? bron.rows : nt ? [[0, 0, '', 'Test'], [1, nw - 2, '', ''], [0, 0, '', 'Retest']] : [[1, nw, '', '']]);
var nl = plaatsBlok(BL, nx), nWeken = layout([], [], nl).blocks.filter(function (b) { return b.x === nx; })[0].weken;
var voeg = () => bewaar(nl, nNaam + ' toegevoegd in week ' + wekenTekst(nWeken), nx.id, { nb: null });
v.nb = { open: menu === 'nb', toggle: () => set({ menu: menu === 'nb' ? null : 'nb', nb: null }), naam: nb.naam || '', ph: nNaam, setNaam: (e) => zetNb({ naam: e.target.value }), key: (e) => { if (e.key === 'Enter') voeg(); },
van: bron ? nb.van : '', bron: [{ v: '', t: 'Een leeg schema' }].concat(BL.map(function (x) { return { v: '' + x.id, t: 'Kopie van ' + x.n + ', ' + duur(x.z - x.a + 1) }; })), setVan: (e) => zetNb({ van: e.target.value }), leeg: !bron,
weken: '' + nw, wOpts: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return { v: '' + n }; }), setWeken: (e) => zetNb({ weken: +e.target.value }), t: nt, setT: () => zetNb({ t: !nt }),
start: '' + nStart, starts: startOpts(vrij.l), setStart: (e) => zetNb({ start: +e.target.value }),
tekst: 'Loopt week ' + wekenTekst(nWeken) + '.' + schuift(nl, nx.id).map(function (b) { return ' ' + b.x.n + ' gaat naar week ' + wekenTekst(b.weken) + '.'; }).join(''), voeg: voeg };
})();
