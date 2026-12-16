// Specialties: the lesson types beside the WODs. They have no format, time or category. In the rhythm they stand on a fixed day, on the rows under the WOD, like in the week. A place points at an id, so a rename breaks nothing.
(function () {
var SK = ['rooster', 'spec'], rooster = s.rooster || ROOSTER;
var sp = function (id) { return spec.filter(function (x) { return x.id === id; })[0]; }, dagVan = function (c) { return DN[c].toLowerCase(); };
var metR = function (m) { var n = Object.assign({}, rooster); Object.keys(m).forEach(function (k) { if (m[k]) n[k] = m[k]; else delete n[k]; }); return n; };
var keys = Object.keys(rooster), rijVrij = function (c) { var n = 2; while (rooster[n + ',' + c]) n++; return n; }, opDag = function (c, id, zelf) { return keys.some(function (k) { return k !== zelf && +k.split(',')[1] === c && (rooster[k].id === id || rooster[k].met === id); }); };
// Two lessons that change places every week know each other. A lesson without a partner in the rhythm takes turns on its own place.
var maat = function (key) { var x = rooster[key]; return x.met ? keys.filter(function (k) { return k !== key && rooster[k].id === x.met && rooster[k].met === x.id; })[0] : null; };
var los = function (key) { var m = maat(key), o = {}; if (m) o[m] = { id: rooster[m].id }; return o; };
var een = function (key, x) { var o = los(key); o[key] = x; return o; };
var sl = s.sleepSp && rooster[s.sleepSp] ? s.sleepSp : null;
// A lesson never stands twice on one day, so not every day can take it.
var kanNaar = function (key, c) { var r = key.split(',')[0], d = +key.split(',')[1], naar = r + ',' + c, y = rooster[naar]; return d !== c && !opDag(c, rooster[key].id, naar) && !(y && (y.id === rooster[key].id || opDag(d, y.id, key))); };
var verplaats = function (key, c) {
var r = key.split(',')[0], naar = r + ',' + c, o = {}; o[key] = rooster[naar]; o[naar] = rooster[key];
act(sp(rooster[key].id).naam + (rooster[naar] ? ' gewisseld met ' + sp(rooster[naar].id).naam + ' op ' : ' staat nu elke week op ') + dagVan(c), { rooster: metR(o), sleepSp: null }, SK);
};
var rMax = DN.reduce(function (m, d, c) { return Math.max(m, rijVrij(c)); }, keys.reduce(function (m, k) { return Math.max(m, +k.split(',')[0]); }, 2));
v.spRijen = [];
for (var q = 2; q <= rMax; q++) (function (r) {
v.spRijen.push({ kop: r === 2 ? 'Elke week' : '', cellen: DN.map(function (d, c) {
var key = r + ',' + c, x = rooster[key], t = x ? sp(x.id) : null, id = 'sp:' + key, dag = dagVan(c), open = menu === id, b = x && x.met ? sp(x.met) : null;
return { vol: !!x, plus: !x && rijVrij(c) === r, naam: t ? t.naam : '', col: t ? 'var(--' + t.kl + ')' : '', uitleg: t ? t.uit : '', aria: t ? t.naam + ' op ' + dag + (b ? ', om en om met ' + b.naam : '') : 'Zet een specialty op ' + dag, open: open && !!x, kies: open && !x, cls: 'cell' + (open ? ' on' : ''), pick: () => set({ menu: open ? null : id }),
side: c >= 4 ? 'right: 0; left: auto;' : 'left: 0; right: auto;', omEnOm: !!b, omTitel: b ? 'Om en om met ' + b.naam : '',
start: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', key); } set({ sleepSp: key, sleep: null, menu: null }); },
over: (e) => { if (sl && kanNaar(sl, c) && e && e.preventDefault) e.preventDefault(); }, drop: (e) => { if (e && e.preventDefault) e.preventDefault(); if (sl && kanNaar(sl, c)) verplaats(sl, c); },
doelen: !x || !open ? [] : DN.map(function (e, j) { var y = rooster[r + ',' + j]; return { j: j, dag: dagVan(j), label: y ? sp(y.id).naam : 'Vrije plek', col: y ? 'var(--' + sp(y.id).kl + ')' : 'transparent', go: () => verplaats(key, j) }; }).filter(function (o) { return kanNaar(key, o.j); }),
val: x ? x.id : '', soorten: spec.filter(function (y) { return !opDag(c, y.id, key); }).map(function (y) { return { v: y.id, t: y.naam, col: 'var(--' + y.kl + ')', go: () => act(y.naam + ' staat nu elke week op ' + dag, { rooster: metR(een0(key, y.id)) }, SK) }; }),
zet: (e) => { var w = e.target.value; act(DN[c] + ' is nu ' + sp(w).naam + ' in plaats van ' + t.naam, { rooster: metR(een(key, { id: w })), menu: menu }, SK); },
met: b ? b.id : '', metOpts: [{ v: '', t: 'Nee' }].concat(spec.filter(function (y) { return x && y.id !== x.id && !opDag(c, y.id, key); }).map(function (y) { return { v: y.id, t: 'Met ' + y.naam }; })),
zetMet: (e) => {
var w = e.target.value, o = een(key, w ? { id: x.id, met: w } : { id: x.id }), ander = w ? keys.filter(function (k) { return k !== key && rooster[k].id === w && !rooster[k].met && !opDag(+k.split(',')[1], x.id, k); }).sort(function (a, z) { return (+z.split(',')[0] === r) - (+a.split(',')[0] === r); })[0] || (maat(key) && rooster[maat(key)].id === w ? maat(key) : null) : null;
if (ander) o[ander] = { id: w, met: x.id };
act(w ? t.naam + ' en ' + sp(w).naam + ' wisselen nu om en om' : t.naam + ' wisselt niet meer', { rooster: metR(o), menu: menu }, SK);
},
metUitleg: !b ? 'Elke week op dezelfde dag.' : maat(key) ? t.naam + ' en ' + b.naam + ' wisselen elke week van dag.' : 'De ene week ' + t.naam + ', de andere week ' + b.naam + '.',
weg: () => act(t.naam + ' staat niet meer op ' + dag, { rooster: metR(een(key, null)) }, SK) };
}) });
})(q);
function een0(key, id) { var o = {}; o[key] = { id: id }; return o; }
v.spHint = keys.some(function (k) { return rooster[k].met; }) ? 'Je ziet week ' + NU + '. Lessen met pijltjes zijn om en om: in week ' + (NU + 1) + ' staan ze andersom. ' : '';
v.spNieuw = () => set({ sec: 'typen', menu: 'nt', ntSoort: 'spec' });

// The list on the Lestypen screen, with the same fields as a WOD where they make sense.
var lt = s.lt || {}, wie = function (x, p) { return lt.id === x.id && lt.p === p; };
var zetSpec = function (x, p, w, tekst, extra) { var o = Object.assign({}, x); o[p] = w; act(tekst, Object.assign({ spec: spec.map(function (y) { return y === x ? o : y; }), lt: null }, extra), SK); };
v.specDub = lt.p === 'naam' && bezet(lt.w.trim(), lt.id) ? lt.w.trim() + ' bestaat al.' : '';
v.specs = spec.map(function (x) {
var om = false, ds = DN.filter(function (d, c) { return keys.some(function (k) { var y = rooster[k], ok = +k.split(',')[1] === c && (y.id === x.id || y.met === x.id); if (ok && y.met) om = true; return ok; }); }).map(function (d) { return d.slice(0, 2).toLowerCase(); }), vast = ds.length > 0;
var zet = function (p) { return (e) => set({ lt: { id: x.id, p: p, w: e.target.value } }); }, key = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } };
return Object.assign(kleurKeuze(x.naam, x.kl, 'ks:' + x.id, function (k) { zetSpec(x, 'kl', k[0], x.naam + ' is nu ' + k[1], { menu: menu }); }), { naam: x.naam, col: 'var(--' + x.kl + ')', klHint: '', ookToon: false, ookTekst: '', ookZet: () => {},
naamNu: wie(x, 'naam') ? lt.w : x.naam, naamAan: () => {}, setNaam: zet('naam'), naamKey: key, naamUit: () => { if (!wie(x, 'naam')) return; var n = lt.w.trim(); if (!n || n === x.naam || bezet(n, x.id)) return set({ lt: null }); zetSpec(x, 'naam', n, x.naam + ' heet nu ' + n); },
uitPh: 'Voeg een omschrijving toe', uitNu: wie(x, 'uit') ? lt.w : x.uit, setUit: zet('uit'), uitKey: key, uitKlaar: () => { if (!wie(x, 'uit')) return; var n = lt.w.trim(); if (n === x.uit) return set({ lt: null }); zetSpec(x, 'uit', n, 'Omschrijving van ' + x.naam + ' aangepast'); },
gebruik: vast ? ds.join(om ? ' of ' : ', ') : 'Nog niet', wegCls: vast ? 'ib off' : 'ib', wegDis: vast ? 'true' : 'false', wegTitel: vast ? 'Staat nog in het weekritme' : 'Verwijder', weg: () => { if (!vast) act(x.naam + ' verwijderd', { spec: spec.filter(function (y) { return y !== x; }), lt: null }, SK); } });
});
})();
