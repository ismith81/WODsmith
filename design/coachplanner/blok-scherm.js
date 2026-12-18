// The blocks part of Setup: the list, the panel of the chosen block, and a new block. Everything saves directly, with one undo.
var ws = s.waar || CATS, catT = function (f) { return toonCat(f, ws); };
if (s.blokken) BL = s.blokken;
(function () {
var BK = ['blokken', 'blk'], lay = layout([], []), en = function (l) { return l.join(', ').replace(/, ([^,]*)$/, ' and $1'); };
var cur = lay.blocks.filter(function (b) { return b.x.id === s.blk; })[0] || lay.blocks.filter(function (b) { return b.nz >= NU; })[0] || lay.blocks[0], X = cur.x, bt = s.bt || {};
// Done, running or still to come. The coach does not have to know which week it is.
var nu = lay.occ[NU], staat = function (b) { return b.nz < NU ? 'done' : b.weken[0] > NU ? 'upcoming' : nu && nu.x === b.x && !nu.gap ? 'now in week ' + nu.i + ' of ' + nu.need : 'now, this week skipped'; };
v.blokSub = lay.blocks.length + ' cycles';
v.blocks = lay.blocks.map(function (b) { return { naam: b.x.n, weken: 'Week ' + wekenTekst(b.weken) + ', ' + staat(b), cls: b === cur ? 'li on' : 'li', pick: () => set({ blk: b.x.id, bt: null }) }; });
// The other blocks that move to other weeks because of a change.
var schuift = function (lijst, id) { return layout([], [], lijst).blocks.filter(function (b) { return b.x.id !== id && lay.blocks.some(function (o) { return o.x.id === b.x.id && (o.weken[0] !== b.weken[0] || o.nz !== b.nz); }); }); };
var bewaar = function (lijst, tekst, id, extra) {
var m = schuift(lijst, id).map(function (b) { return b.x.n; });
act(tekst + (m.length ? '. ' + en(m) + (m.length === 1 ? ' moves along' : ' move along') : ''), Object.assign({ blokken: lijst, blk: id, bt: null }, extra), BK);
};
var metX = function (patch) { return Object.assign({}, X, patch); };
var zetBlok = function (x, tekst) { bewaar(BL.map(function (y) { return y === X ? x : y; }), tekst, X.id); };
// A text saves when the coach leaves the field.
var veld = function (k, nu, klaar, o) {
var w = bt.k === k ? bt.w : nu;
return Object.assign({ w: w, zet: (e) => set({ bt: { k: k, w: e.target.value } }), uit: () => { if (bt.k !== k) return; var n = w.trim(); if (n === nu) set({ bt: null }); else klaar(n); }, key: (e) => { if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); } }, o);
};
var duur = function (n) { return n === 1 ? '1 week' : n + ' weeks'; };
var startOpts = function (l) { return l.map(function (o) { return { v: '' + o.w, t: 'Week ' + wkNr(o.w) + ', ' + wkDatum(o.w) + (o.voor ? ', before ' + o.voor.n : '') }; }); };
var over = lay.blocks.filter(function (b) { return b.nz > 53; });
v.overBlok = over.length > 0; v.overBlokText = over.length ? en(over.map(function (b) { return b.x.n; })) + (over.length === 1 ? ' runs' : ' run') + ' on until week ' + wkNr(over[over.length - 1].nz) + '.' : '';

// The chosen block. A finished block is history, a running block keeps its start and the weeks that are done.
var af = cur.nz < NU, begonnen = cur.weken[0] <= NU, lang = X.rows.length;
// Why it runs later than planned: closed days and longer blocks since the last block that did run as planned.
var ix = lay.blocks.indexOf(cur), van = 0, reden = [];
for (var i = 0; i < ix; i++) if (lay.blocks[i].nz === lay.blocks[i].x.z) van = i + 1;
Object.keys(lay.occ).forEach(function (w) { if (lay.occ[w].gap && +w <= cur.nz && (!van || +w > lay.blocks[van - 1].nz)) reden.push(lay.occ[w].why.name + ' in week ' + wkNr(+w)); });
for (i = Math.max(van, 1); i <= ix; i++) if (lay.blocks[i - 1].x.z >= lay.blocks[i].x.a) reden.push(lay.blocks[i - 1].x.n);
var perT = function (n) { return n ? n + (n === 1 ? ' class' : ' classes') + ' a week' : 'every class with room'; };
var rest = BL.filter(function (y) { return y !== X; }), starts = startWeken(rest, NU + 1).l, start = cur.weken[0];
if (!starts.some(function (o) { return o.w === start; })) starts = [{ w: start }].concat(starts);
var zetRijen = function (rows, tekst) { zetBlok(metRijen(X, X.a, rows), tekst); };
v.blk = { naam: X.n, af: af, open: !af, begonnen: begonnen, weken: 'Week ' + wekenTekst(cur.weken) + ' (' + duur(lang) + ')',
titel: veld('n', X.n, function (n) { if (n) zetBlok(metX({ n: n }), X.n + ' is now called ' + n); else set({ bt: null }); }),
start: '' + start, starts: startOpts(starts), setStart: (e) => { var x = metRijen(X, +e.target.value, X.rows), l = plaatsBlok(rest, x); bewaar(l, X.n + ' now starts in week ' + wkNr(layout([], [], l).blocks.filter(function (b) { return b.x === x; })[0].weken[0]), X.id); },
later: cur.nz !== X.z, gepland: 'Week ' + X.a + ' to ' + wkNr(X.z) + '. Moved up by ' + en(reden) + '.',
per: '' + (X.per || 0), perOpts: [1, 2, 3, 0].map(function (n) { return { v: '' + n, t: n ? perT(n) : 'Every class with room' }; }), setPer: (e) => zetBlok(metX({ per: +e.target.value }), X.n + ' now lands in ' + perT(+e.target.value)),
perHint: 'The planner takes the first classes with room in the week' + (function (n) { return n.length ? ', but not ' + en(n.map(catT)) : ''; })(BLOK_NIET.filter(function (f) { return catIds(ws).indexOf(f) >= 0; })) + '. Drag the part in the week to give it another class.',
lift: veld('l', (X.lift || []).join(', '), function (n) { zetBlok(metX({ lift: n.split(',').map(function (x) { return x.trim(); }).filter(Boolean) }), 'Exercises of ' + X.n + ' changed'); }),
// One row is one week. A week that is over stays as it was, the week that runs keeps its place. A test stands on the first class only.
rows: X.rows.map(function (r, i) {
var w = cur.weken[i], wk = wkNr(w), weg = w > NU && lang > 1, dagen = blokDagen(X, w).slice(0, testVan(X, i + 1) ? 1 : 5).map(function (d) { return DG[d]; });
var metRij = function (k, t) { return X.rows.map(function (y, j) { var o = y.slice(); if (j === i) o[k] = t; return o; }); };
return { wk: wk, dagen: dagen.join(', ') || 'No class with room', af: w < NU, sAria: 'Scheme of week ' + wk, bAria: 'Load of week ' + wk,
schema: veld('s' + i, r[0], function (t) { zetRijen(metRij(0, t), 'Scheme of week ' + wk + ' changed'); }),
last: veld('b' + i, r[1], function (t) { zetRijen(metRij(1, t), 'Load of week ' + wk + ' changed'); }),
wegCls: weg ? 'ib' : 'ib off', wegDis: weg ? 'false' : 'true', wegAria: 'Delete week ' + wk, wegTitel: weg ? 'Delete' : af ? 'This cycle is done' : lang === 1 ? 'A cycle has at least one week' : w < NU ? 'This week is already over' : 'This week already runs',
weg: () => { if (weg) zetRijen(X.rows.filter(function (y, j) { return j !== i; }), 'Week ' + wk + ' removed from ' + X.n); } };
}),
regel: () => zetRijen(X.rows.concat([['', '']]), X.n + ' now takes ' + duur(lang + 1)),
opnieuw: () => set({ menu: 'nb', nb: { van: '' + X.id } }),
wegCls: begonnen ? 'ib off' : 'ib', wegDis: begonnen ? 'true' : 'false', wegTitel: af ? 'This cycle is done' : begonnen ? 'This cycle already runs. Delete the weeks you do not want.' : 'Delete cycle', weg: () => { if (!begonnen) bewaar(rest, X.n + ' deleted', null); } };

// A new block: empty, or from a block the coach already has. It starts after the last block unless the coach picks another week.
var nb = s.nb || {}, zetNb = function (p) { set({ nb: Object.assign({}, nb, p) }); }, bron = BL.filter(function (x) { return '' + x.id === nb.van; })[0], vrij = startWeken(BL, NU + 1), nw = nb.weken || 8;
var nStart = nb.start || vrij.na, nNaam = (nb.naam || '').trim() || (bron ? bron.n + ' (2)' : 'New cycle');
var leeg = []; while (leeg.length < nw) leeg.push(['', '']);
var nx = metRijen(Object.assign({ per: 0, lift: [] }, bron, { id: BL.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1, n: nNaam }), nStart, bron ? bron.rows : leeg);
var nl = plaatsBlok(BL, nx), nWeken = layout([], [], nl).blocks.filter(function (b) { return b.x === nx; })[0].weken;
var voeg = () => bewaar(nl, nNaam + ' added in week ' + wekenTekst(nWeken), nx.id, { nb: null });
v.nb = { open: menu === 'nb', toggle: () => set({ menu: menu === 'nb' ? null : 'nb', nb: null }), naam: nb.naam || '', ph: nNaam, setNaam: (e) => zetNb({ naam: e.target.value }), key: (e) => { if (e.key === 'Enter') voeg(); },
van: bron ? nb.van : '', bron: [{ v: '', t: 'An empty scheme' }].concat(BL.map(function (x) { return { v: '' + x.id, t: 'Copy of ' + x.n + ', ' + duur(x.rows.length) }; })), setVan: (e) => zetNb({ van: e.target.value }), leeg: !bron,
weken: '' + nw, wOpts: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return { v: '' + n }; }), setWeken: (e) => zetNb({ weken: +e.target.value }),
start: '' + nStart, starts: startOpts(vrij.l), setStart: (e) => zetNb({ start: +e.target.value }),
tekst: 'Runs week ' + wekenTekst(nWeken) + '.' + schuift(nl, nx.id).map(function (b) { return ' ' + b.x.n + ' goes to week ' + wekenTekst(b.weken) + '.'; }).join(''), voeg: voeg };
})();
