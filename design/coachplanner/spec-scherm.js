// The rows below the first one: the same every week, on a fixed day. Every lesson type can stand here.
(function () {
var dagVan = function (c) { return DN[c]; };
var metR = function (m) { var n = Object.assign({}, rooster); Object.keys(m).forEach(function (k) { if (m[k]) n[k] = m[k]; else delete n[k]; }); return n; };
var keys = Object.keys(rooster), rijVrij = function (c) { var n = 2; while (rooster[n + ',' + c]) n++; return n; };
// A lesson that does not count never stands twice on one day, also not in the first row. Another one can come back there, because that row changes every week.
var opDag = function (c, n, zelf) { return laagOp(c, n, zelf) || (eenmaal(n) && ritme.some(function (r) { return r[c] === n; })); };
// A place holds one class that repeats every n weeks, with another class or nothing in the weeks between. Places never know each other.
var een = function (key, x) { var o = {}; o[key] = x; return o; };
var nVan = function (y) { return y.n || (y.met ? 2 : 1); }, toonVan = function (y) { return y.met ? y.id + ' / ' + y.met : y.id; };
// Two classes every other week read as "A / B"; any other repeat says how often.
var herhVan = function (y) { var k = nVan(y); return k > 2 || (k === 2 && !y.met) ? k + ' wk' : ''; };
var plekMet = function (y, k, met) { var o = { id: y.id }; if (k > 1) { if (k !== 2 || !met) o.n = k; if (met) o.met = met; } return o; };
var sl = s.sleepSp && rooster[s.sleepSp] ? s.sleepSp : null;
// A lesson never stands twice on one day, so not every day can take it.
var kanNaar = function (key, c) { var r = key.split(',')[0], d = +key.split(',')[1], naar = r + ',' + c, y = rooster[naar]; return d !== c && !opDag(c, rooster[key].id, naar) && !(y && (y.id === rooster[key].id || opDag(d, y.id, key))); };
var verplaats = function (key, c) {
var r = key.split(',')[0], naar = r + ',' + c, o = {}; o[key] = rooster[naar]; o[naar] = rooster[key];
act(toonVan(rooster[key]) + (rooster[naar] ? ' swapped with ' + toonVan(rooster[naar]) + ' on ' : ' is now every week on ') + dagVan(c), { rooster: metR(o), sleepSp: null }, RK);
};
var rMax = DN.reduce(function (m, d, c) { return Math.max(m, rijVrij(c)); }, keys.reduce(function (m, k) { return Math.max(m, +k.split(',')[0]); }, 2));
v.spRijen = [];
for (var q = 2; q <= rMax; q++) (function (r) {
v.spRijen.push({ cellen: DN.map(function (d, c) {
var key = r + ',' + c, x = rooster[key], n = x ? x.id : '', met = x && x.met || '', id = 'sp:' + key, dag = dagVan(c), open = menu === id;
var vrij = !open ? [] : typen.filter(function (y) { return !opDag(c, y.naam, key); });
var k = x ? nVan(x) : 1;
return { vol: !!x, plus: !x && rijVrij(c) === r, naam: n, toon: x ? toonVan(x) : '', herh: x ? herhVan(x) : '', col: n ? kl(n) : '', uitleg: n ? uitlegVan(ty(n), ws) : '', aria: n ? n + ' on ' + dag + (k > 1 ? ', every ' + k + ' weeks' : '') + (met ? ', ' + met + ' in between' : '') : 'Put a class on ' + dag, open: open && !!x, kies: open && !x, cls: 'cell' + (open ? ' on' : ''), pick: () => set({ menu: open ? null : id }), titel: (x ? toonVan(x) : n) + ' on ' + dag, sluit: () => set({ menu: null }), ref: focus1,
side: c >= 4 ? 'right: 0; left: auto;' : 'left: 0; right: auto;',
start: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', key); } set({ sleepSp: key, sleep: null, menu: null }); },
over: (e) => { if (sl && kanNaar(sl, c) && e && e.preventDefault) e.preventDefault(); }, drop: (e) => { if (e && e.preventDefault) e.preventDefault(); if (sl && kanNaar(sl, c)) verplaats(sl, c); },
doelen: !x || !open ? [] : DN.map(function (e, j) { var y = rooster[r + ',' + j]; return { j: j, dag: dagVan(j), label: dagVan(j) + (y ? ' · swap with ' + toonVan(y) : ''), go: () => verplaats(key, j) }; }).filter(function (o) { return kanNaar(key, o.j); }),
// One list of days instead of drag, so a phone and a keyboard can move a class too.
dag: dag, naarDag: (e) => { var j = e.target.value; if (j !== '') verplaats(key, +j); },
keuze: vrij.map(function (y) { return { naam: y.naam, col: kl(y.naam), titel: uitlegVan(y, ws), cls: 'mi', on: false, go: () => act(y.naam + ' is now every week on ' + dag, { rooster: metR(een0(key, y.naam)) }, RK) }; }),
zet: (e) => { var w = e.target.value; act(n + ' on ' + dag + ' is now ' + w, { rooster: metR(een(key, plekMet({ id: w }, k, met !== w ? met : ''))), menu: menu }, RK); },
met: met, opts: vrij.map(function (y) { return { v: y.naam }; }), metOpts: vrij.filter(function (y) { return y.naam !== n; }).map(function (y) { return { v: y.naam }; }),
nKeus: '' + k, herhaalt: k > 1,
zetN: (e) => { var w = +e.target.value; act(w === 1 ? n + ' is now every week on ' + dag : n + ' now repeats every ' + w + ' weeks on ' + dag, { rooster: metR(een(key, plekMet(x, w, met))), menu: menu }, RK); },
zetMet: (e) => { var w = e.target.value; act(w ? n + ' and ' + w + ' now take turns on ' + dag : 'Nothing between ' + n + ' on ' + dag, { rooster: metR(een(key, plekMet(x, k, w))), menu: menu }, RK); },
metUitleg: k === 1 ? 'Every week the same.' : k === 2 && met ? 'One week ' + n + ', the next week ' + met + '.' : n + ' every ' + k + ' weeks, ' + (met ? met : 'nothing') + ' in the weeks between.',
weg: () => act(n + ' is no longer on ' + dag, { rooster: metR(een(key, null)) }, RK) };
}) });
})(q);
v.spc = sheetVan([].concat.apply([], v.spRijen.map(function (r) { return r.cellen; })).filter(function (c) { return c.vol; }));
function een0(key, id) { var o = {}; o[key] = { id: id }; return o; }
v.spNieuw = () => set({ sec: 'typen', menu: null });
})();