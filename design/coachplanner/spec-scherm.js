// The rows below the first one: the same every week, on a fixed day. Every lesson type can stand here.
(function () {
var dagVan = function (c) { return DN[c]; };
var metR = function (m) { var n = Object.assign({}, rooster); Object.keys(m).forEach(function (k) { if (m[k]) n[k] = m[k]; else delete n[k]; }); return n; };
var keys = Object.keys(rooster), rijVrij = function (c) { var n = 2; while (rooster[n + ',' + c]) n++; return n; };
// A lesson that does not count never stands twice on one day, also not in the first row. Another one can come back there, because that row changes every week.
var opDag = function (c, n, zelf) { return laagOp(c, n, zelf) || (eenmaal(n) && ritme.some(function (r) { return r[c] === n; })); };
// Two lessons that change places every week know each other. A lesson without a partner in the rhythm takes turns on its own place.
var maat = function (key) { var x = rooster[key]; return x.met ? keys.filter(function (k) { return k !== key && rooster[k].id === x.met && rooster[k].met === x.id; })[0] : null; };
var los = function (key) { var m = maat(key), o = {}; if (m) o[m] = { id: rooster[m].id }; return o; };
var een = function (key, x) { var o = los(key); o[key] = x; return o; };
var sl = s.sleepSp && rooster[s.sleepSp] ? s.sleepSp : null;
// A lesson never stands twice on one day, so not every day can take it.
var kanNaar = function (key, c) { var r = key.split(',')[0], d = +key.split(',')[1], naar = r + ',' + c, y = rooster[naar]; return d !== c && !opDag(c, rooster[key].id, naar) && !(y && (y.id === rooster[key].id || opDag(d, y.id, key))); };
var verplaats = function (key, c) {
var r = key.split(',')[0], naar = r + ',' + c, o = {}; o[key] = rooster[naar]; o[naar] = rooster[key];
act(rooster[key].id + (rooster[naar] ? ' swapped with ' + rooster[naar].id + ' on ' : ' is now every week on ') + dagVan(c), { rooster: metR(o), sleepSp: null }, RK);
};
var rMax = DN.reduce(function (m, d, c) { return Math.max(m, rijVrij(c)); }, keys.reduce(function (m, k) { return Math.max(m, +k.split(',')[0]); }, 2));
v.spRijen = [];
for (var q = 2; q <= rMax; q++) (function (r) {
v.spRijen.push({ kop: 'Class ' + r, cellen: DN.map(function (d, c) {
var key = r + ',' + c, x = rooster[key], n = x ? x.id : '', met = x && x.met || '', id = 'sp:' + key, dag = dagVan(c), open = menu === id;
var vrij = !open ? [] : typen.filter(function (y) { return !opDag(c, y.naam, key); });
return { vol: !!x, plus: !x && rijVrij(c) === r, naam: n, col: n ? kl(n) : '', uitleg: n ? uitlegVan(ty(n), ws) : '', aria: n ? n + ' on ' + dag + (met ? ', taking turns with ' + met : '') : 'Put a class on ' + dag, open: open && !!x, kies: open && !x, cls: 'cell' + (open ? ' on' : ''), pick: () => set({ menu: open ? null : id }),
side: c >= 4 ? 'right: 0; left: auto;' : 'left: 0; right: auto;', omEnOm: !!met, omTitel: met ? 'Taking turns with ' + met : '',
start: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', key); } set({ sleepSp: key, sleep: null, menu: null }); },
over: (e) => { if (sl && kanNaar(sl, c) && e && e.preventDefault) e.preventDefault(); }, drop: (e) => { if (e && e.preventDefault) e.preventDefault(); if (sl && kanNaar(sl, c)) verplaats(sl, c); },
doelen: !x || !open ? [] : DN.map(function (e, j) { var y = rooster[r + ',' + j]; return { j: j, dag: dagVan(j), label: y ? y.id : 'Free place', col: y ? kl(y.id) : 'transparent', go: () => verplaats(key, j) }; }).filter(function (o) { return kanNaar(key, o.j); }),
keuze: vrij.map(function (y) { return { naam: y.naam, col: kl(y.naam), titel: uitlegVan(y, ws), cls: 'mi', on: false, go: () => act(y.naam + ' is now every week on ' + dag, { rooster: metR(een0(key, y.naam)) }, RK) }; }),
zet: (e) => { var w = e.target.value; act('Class ' + r + ' on ' + dag + ' is now ' + w + ' instead of ' + n, { rooster: metR(een(key, { id: w })), menu: menu }, RK); },
met: met, opts: vrij.map(function (y) { return { v: y.naam }; }), metOpts: vrij.filter(function (y) { return y.naam !== n; }).map(function (y) { return { v: y.naam }; }),
zetMet: (e) => {
var w = e.target.value, o = een(key, w ? { id: x.id, met: w } : { id: x.id }), ander = w ? keys.filter(function (k) { return k !== key && rooster[k].id === w && !rooster[k].met && !opDag(+k.split(',')[1], x.id, k); }).sort(function (a, z) { return (+z.split(',')[0] === r) - (+a.split(',')[0] === r); })[0] || (maat(key) && rooster[maat(key)].id === w ? maat(key) : null) : null;
if (ander) o[ander] = { id: w, met: x.id };
act(w ? n + ' and ' + w + ' now take turns' : n + ' no longer takes turns', { rooster: metR(o), menu: menu }, RK);
},
metUitleg: !met ? 'Every week on the same day.' : maat(key) ? n + ' and ' + met + ' swap days every week.' : 'One week ' + n + ', the other week ' + met + '.',
weg: () => act(n + ' is no longer on ' + dag, { rooster: metR(een(key, null)) }, RK) };
}) });
})(q);
function een0(key, id) { var o = {}; o[key] = { id: id }; return o; }
v.spHint = keys.some(function (k) { return rooster[k].met; }) ? 'You see week ' + NU + '. Classes with arrows take turns: in week ' + (NU + 1) + ' they are the other way round. ' : '';
v.spNieuw = () => set({ sec: 'typen', menu: null });
})();