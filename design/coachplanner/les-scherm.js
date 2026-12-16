// The lessons next to the week rhythm: which one stands on which row and day, and the list of lessons. The roster points at ids, so a rename breaks nothing. One empty row is always left, so a next lesson always fits.
(function () {
var LK = ['rooster', 'lessen'], WISSEL = ['Powerlift', 'Oly'];
var rooster = s.rooster || { '2,0': '50+', '2,2': '50+', '2,4': '50+', '2,5': 'Ouder & kind', '3,0': 'Powerlift / Oly', '3,2': 'Oly / Powerlift' };
var lessen = s.lessen || [['50+', 'WOD, soms met kracht'], ['Powerlift', 'Eigen blokken met percentages'], ['Oly', 'Eigen blokken met percentages'], ['Ouder & kind', 'Warming-up, skill, WOD en game']].map(function (x) { return { id: x[0], naam: x[0], uit: x[1] }; });
var naamVan = function (id) { return id.split(' / ').map(function (p) { return lessen.filter(function (x) { return x.id === p; })[0].naam; }).join(' / '); };
var paar = WISSEL.every(function (p) { return lessen.some(function (x) { return x.id === p; }); }) ? [WISSEL.join(' / '), WISSEL.slice().reverse().join(' / ')] : [];
var pn = paar.map(naamVan), px = WISSEL.map(function (p) { return paar.length ? naamVan(p) : ''; });
v.wisselUitleg = paar.length ? ' “' + pn[0] + '” wisselt per week: in week 1, 3, 5 enzovoort van het ritme is het ' + px[0] + ', in 2, 4, 6 enzovoort ' + px[1] + '. “' + pn[1] + '” begint andersom.' : '';
v.lesOpts = [{ v: '', t: 'Geen' }].concat(lessen.map(function (x) { return x.id; }).concat(paar).map(function (id) { return { v: id, t: naamVan(id) }; }));
// Row 1 is read from the rhythm: it changes every week, so here it only shows the week that runs now. A click opens that day in Weekritme, the one place where it is set.
v.lesEen = ritme[nuRij].map(function (l, c) { return { label: l, col: kl(l), uitleg: uitlegVan(ty(l), ws), aria: 'Les 1 op ' + DN[c].toLowerCase() + ', ' + l + '. Pas aan in Weekritme', go: () => set({ sec: 'ritme', menu: 'cel:' + nuRij + ':' + c }) }; });
v.lesEenUitleg = lang === 1 ? 'Regel 1 is je weekritme, elke week hetzelfde.' : 'Regel 1 is je weekritme en wisselt per week. Je ziet week ' + (nuRij + 1) + ' van het ritme, die loopt nu.';
var rMax = Object.keys(rooster).reduce(function (m, k) { return Math.max(m, +k.split(',')[0]); }, 1) + 1; v.lesRijen = [];
for (var q = 2; q <= rMax; q++) (function (q) { v.lesRijen.push({ nr: q, cellen: DN.map(function (d, c) { var key = q + ',' + c, val = rooster[key] || ''; return { val: val, st: val ? 'min-width: 0' : 'min-width: 0; color: var(--tx3)', label: 'Les ' + q + ' op ' + d.toLowerCase(), zet: (e) => { var n = Object.assign({}, rooster), nu = e.target.value; if (nu) n[key] = nu; else delete n[key]; act(nu ? naamVan(nu) + ' staat nu elke ' + d.toLowerCase() : naamVan(val) + ' staat niet meer op ' + d.toLowerCase(), { rooster: n }, LK); } }; }) }); })(q);
// A lesson cannot have the name of another lesson, a lesson type or a category.
var bestaat = function (n, zelf) { n = n.toLowerCase(); return waarden('cat', ws).map(catT).concat(typen.map(function (x) { return x.naam; }), lessen.filter(function (x) { return x !== zelf; }).map(function (x) { return x.naam; })).some(function (x) { return x.toLowerCase() === n; }); };
var lt = s.lt || {}, wie = function (x, p) { return lt.id === x.id && lt.p === p; };
v.lesHint = lt.p === 'naam' && bestaat(lt.w.trim(), lessen.filter(function (x) { return x.id === lt.id; })[0]) ? lt.w.trim() + ' bestaat al.' : '';
v.lesLijst = lessen.map(function (x) {
var om = false, ds = DN.filter(function (d, c) { return Object.keys(rooster).some(function (k) { var ok = +k.split(',')[1] === c && rooster[k].split(' / ').indexOf(x.id) >= 0; if (ok && rooster[k] !== x.id) om = true; return ok; }); }).map(function (d) { return d.slice(0, 2).toLowerCase(); });
var veld = function (p, tekst, mag) { return { w: wie(x, p) ? lt.w : x[p], zet: (e) => set({ lt: { id: x.id, p: p, w: e.target.value } }), key: (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } },
uit: () => { if (!wie(x, p)) return; var n = lt.w.trim(), o = Object.assign({}, x); if (n === x[p] || !mag(n)) return set({ lt: null }); o[p] = n; act(tekst(n), { lessen: lessen.map(function (y) { return y === x ? o : y; }), lt: null }, LK); } }; };
var vast = ds.length > 0;
return { naam: x.naam, dagen: vast ? ds.join(om ? ' of ' : ', ') : 'Nog geen dag', titel: veld('naam', function (n) { return x.naam + ' heet nu ' + n; }, function (n) { return n && !bestaat(n, x); }), uit: veld('uit', function () { return 'Omschrijving van ' + x.naam + ' aangepast'; }, function () { return true; }),
wegCls: vast ? 'ib off' : 'ib', wegDis: vast ? 'true' : 'false', wegTitel: vast ? 'Staat nog in het rooster' : 'Verwijder', weg: () => { if (!vast) act(x.naam + ' verwijderd', { lessen: lessen.filter(function (y) { return y !== x; }), lt: null }, LK); } };
});
var nlN = (s.nlNaam || '').trim(), nlDub = !!nlN && bestaat(nlN), voeg = () => {
if (!nlN || nlDub) return;
var id = nlN.replace(/ \/ /g, '-'); while (lessen.some(function (x) { return x.id === id; })) id += '·';
act(nlN + ' toegevoegd. Kies nu een dag in het rooster.', { lessen: lessen.concat([{ id: id, naam: nlN, uit: '' }]), nlNaam: '' }, LK);
};
v.nlOpen = menu === 'nl'; v.nlToggle = toggle('nl'); v.nlNaam = s.nlNaam || ''; v.nlSet = (e) => set({ nlNaam: e.target.value }); v.nlVoeg = voeg; v.nlKey = (e) => { if (e.key === 'Enter') voeg(); };
v.nlHint = nlDub ? nlN + ' bestaat al. Kies de les in het rooster.' : 'Daarna kies je in het rooster op welke dag.';
})();
