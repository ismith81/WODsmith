// The blocks part of Setup: the list, the side sheet of the open block, and a new block. Everything saves directly, with one undo.
// Shared with the other Setup screens, which run after this one.
// Something new opens its sheet with the name selected; left unchanged, it is dropped again.
var focusSel = (el) => { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); if (el.select) el.select(); } };
var markeer = (el) => { if (el) el.setAttribute('data-open', '1'); };
var ws = s.waar || CATS, catT = function (f) { return toonCat(f, ws); };
if (s.blokken) BL = s.blokken;
(function () {
var BK = ['blokken', 'blk'], lay = layout([], []), en = function (l) { return l.join(', ').replace(/, ([^,]*)$/, ' and $1'); };
var open = lay.blocks.filter(function (b) { return b.x.id === s.blk; })[0], cur = open || lay.blocks.filter(function (b) { return b.nz >= NU; })[0] || lay.blocks[0], X = cur.x, bt = s.bt || {};
// Done, running or still to come. The coach does not have to know which week it is.
var nu = lay.occ[NU], staat = function (b) { return b.nz < NU ? 'done' : b.weken[0] > NU ? 'upcoming' : nu && nu.x === b.x && !nu.gap ? 'now in week ' + nu.i + ' of ' + nu.need : 'now, this week skipped'; };
v.blokSub = lay.blocks.length + ' cycles';
v.blocks = lay.blocks.map(function (b) { return { naam: b.x.n, wekenT: 'Week ' + wekenTekst(b.weken), staat: staat(b), weken: 'Week ' + wekenTekst(b.weken) + ', ' + staat(b), cls: (b === open ? 'on ' : '') + 'klik', pick: () => set({ blk: b.x.id, bt: null }) }; });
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
return Object.assign({ w: w, zet: (e) => set({ bt: { k: k, w: e.target.value } }), uit: () => { if (bt.k !== k) return; var n = w.trim(); if (n === nu) set({ bt: null }); else klaar(n); }, key: (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } } }, o);
};
var nieuwId = function () { return BL.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1; };
var duur = function (n) { return n === 1 ? '1 week' : n + ' weeks'; };
// Each start says up front which cycles it moves along, so the choice holds no surprise.
var startOpts = function (l, gevolg) { return l.map(function (o) { var m = gevolg ? gevolg(o.w) : []; return { v: '' + o.w, t: 'Week ' + wkNr(o.w) + ', ' + wkDatum(o.w) + (m.length ? ' \u00b7 ' + en(m) + (m.length === 1 ? ' moves along' : ' move along') : o.voor ? ', before ' + o.voor.n : '') }; }); };
// Only a cycle pushed into next year is news; one the coach put at the end of the year is not.
var over = lay.blocks.filter(function (b) { return b.nz > 53 && b.nz > b.x.z; });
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
// A new cycle stays a draft until the coach changes something in it.
var pakVers = function (x) { return JSON.stringify(Object.assign({}, x, { vers: undefined })); };
var leeg = !!open && !!X.vers && pakVers(X) === X.vers;
var zetRijen = function (rows, tekst) { zetBlok(metRijen(X, X.a, rows), tekst); };
v.blk = { naam: X.n, af: af, open: !af, begonnen: begonnen, weken: 'Week ' + wekenTekst(cur.weken) + ' (' + duur(lang) + ')',
titel: veld('n', X.n, function (n) { if (n) zetBlok(metX({ n: n }), leeg ? n + ' added' : X.n + ' is now called ' + n); else set({ bt: null }); }),
start: '' + start, starts: startOpts(starts, function (w) { return w === start ? [] : schuift(plaatsBlok(rest, metRijen(X, w, X.rows)), X.id).map(function (b) { return b.x.n; }); }), setStart: (e) => { var x = metRijen(X, +e.target.value, X.rows), l = plaatsBlok(rest, x); bewaar(l, X.n + ' now starts in week ' + wkNr(layout([], [], l).blocks.filter(function (b) { return b.x === x; })[0].weken[0]), X.id); },
lengte: '' + lang, lengtes: (function (l) { for (var n = 1; n <= Math.max(16, lang); n++) l.push({ v: '' + n, t: duur(n) }); return l; })([]),
setLengte: (e) => { var n = +e.target.value, rows = X.rows.slice(0, n); while (rows.length < n) rows.push(['', '']); zetRijen(rows, X.n + ' now takes ' + duur(n)); },
later: cur.nz !== X.z, gepland: 'Week ' + X.a + ' to ' + wkNr(X.z) + '. Pushed back by ' + en(reden) + '.',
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
// Use again: a copy after the last cycle, open in its own sheet; Starts in moves it.
opnieuw: () => { var c = metRijen(Object.assign({}, X, { id: nieuwId(), n: X.n + ' (2)', vers: null }), startWeken(BL, NU + 1).na, X.rows), l = plaatsBlok(BL, c); bewaar(l, c.n + ' added in week ' + wekenTekst(layout([], [], l).blocks.filter(function (b) { return b.x === c; })[0].weken), c.id); },
wegCls: begonnen ? 'ib off' : 'ib', wegDis: begonnen ? 'true' : 'false', wegTitel: af ? 'This cycle is done' : begonnen ? 'This cycle already runs. Delete the weeks you do not want.' : 'Delete cycle', weg: () => { if (!begonnen) bewaar(rest, X.n + ' deleted', null); } };

// New cycle: eight empty weeks, twice a week, after the last cycle, open in its sheet. Closed unchanged, it is dropped again.
v.nieuwBlok = () => { var rijen = []; while (rijen.length < 8) rijen.push(['', '']); var x = metRijen({ per: 2, lift: [], id: nieuwId(), n: 'New cycle' }, startWeken(BL, NU + 1).na, rijen); x.vers = pakVers(x); set({ blokken: plaatsBlok(BL, x), blk: x.id, bt: null, menu: null }); };
// The sheet: closing keeps a text that is still being typed.
var velden = [v.blk.titel, v.blk.lift].concat([].concat.apply([], v.blk.rows.map(function (r) { return [r.schema, r.last]; })));
var sluit = () => { if (bt.k) velden.forEach(function (f) { f.uit(); }); set(leeg && !bt.k ? { blokken: BL.filter(function (y) { return y !== X; }), blk: null, bt: null } : { blk: null, bt: null }); };
// Weeks first. Weeks that are over fold into one line; a done cycle reads as text with only Use again.
var oud = v.blk.rows.filter(function (r) { return r.af; }), toonOud = !!s.bkOud;
v.bk = Object.assign({}, v.blk, { open: !!open, kan: !af, kiesStart: !begonnen, kanOpnieuw: !leeg,
perT: (function (t) { return t.charAt(0).toUpperCase() + t.slice(1); })(perT(X.per || 0)),
oud: oud, rijen: v.blk.rows.filter(function (r) { return !r.af; }), heeftOud: !af && oud.length > 0, toonOud: toonOud, oudKnop: toonOud ? 'Hide' : 'Show', flipOud: () => set({ bkOud: !toonOud }),
oudT: oud.length ? 'Week ' + oud[0].wk + (oud.length > 1 ? ' to ' + oud[oud.length - 1].wk + ' are' : ' is') + ' done' : '', titel: X.n, naamVeld: v.blk.titel, sluit: sluit, key: (e) => { if (e.key === 'Escape') sluit(); },
ref: leeg ? markeer : function (el) { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); } }, naamRef: leeg ? focusSel : markeer,
wegOff: begonnen ? 'off' : '', wegWaarom: begonnen ? v.blk.wegTitel : '' });
})();
