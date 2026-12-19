// The bell collects the notices of the open week and of every week from now to the end of the year. Runs after week-acties.js.
// Another week runs through this same logic with its own stored state. Its notices are kept until that week, the cycles or the rules change.
var BEL = [];
// Reminders: every event and every workout with a fixed day shows in the bell from two weeks before its date, so nothing that comes back each year is forgotten.
if (!s.alleen) {
var vandaag = maandagVan(NU), herIgn = s.herIgn || {}, dagMs = 864e5, weekVanDatum = function (dt) { return Math.floor(Math.round((dt - maandagVan(1)) / dagMs) / 7) + 1; }; // whole days, so summer time does not shift the week
var komt = [];
[vandaag.getFullYear(), vandaag.getFullYear() + 1].forEach(function (j) { EVDATA.concat(evVanWods(WODS)).forEach(function (x) { var dt = evDatum(x, j), over = dt ? Math.round((dt - vandaag) / dagMs) : -1; if (over >= 0 && over <= 14 && !herIgn[x.id + ':' + j]) komt.push({ x: x, dt: dt, sleutel: x.id + ':' + j }); }); });
komt.sort(function (a, b) { return a.dt - b.dt; });
if (komt.length) BEL.push({ n: 0, kop: 'Coming up', items: komt.map(function (r) { var n = weekVanDatum(r.dt); return { title: evWanneer(r.x) + ', ' + evOpDag(r.dt), text: evWat(r.x), wk: n, hasFix: n !== wk, fixLabel: 'Open week ' + n, fix: () => ga(n), hasLink: false, hasIgn: true, ign: () => set({ herIgn: put0(herIgn, r.sleutel, true) }) }; }) });
}
if (!s.alleen) {
var belCache = this.belCache = this.belCache || {}, rond = JSON.stringify([jaar.skips, jaar.force, s.ken, s.nums, s.rules]);
var groep = function (n, items) { if (items.length) BEL.push({ n: n, kop: 'Week ' + n + (n === NU ? ', this week' : ''), items: items }); };
var hier = warns.map(function (w) { return { title: w.title, text: w.text, hasFix: !!w.fixLabel, fixLabel: w.fixLabel, fix: w.fix, hasLink: false, hasIgn: true, ign: w.ign }; });
var elders = function (n, w) {
return { title: w.title, text: w.text, hasFix: true, fixLabel: 'Open week ' + n, fix: () => ga(n), hasLink: false, hasIgn: true,
ign: () => set({ weken: put0(weken, n, Object.assign({}, weken[n], { ign: Object.assign({}, (weken[n] || {}).ign, w.ignKey) })) }) };
};
if (wk < NU) groep(wk, hier);
for (var n = NU; n <= LAATSTE; n++) {
if (n === wk) { groep(n, hier); continue; }
var doel = weken[n] || {}, st = { wk: n, weken: weken, ken: s.ken, nums: s.nums, rules: s.rules, alleen: true }, sleutel = JSON.stringify(doel) + rond;
WK.forEach(function (x) { st[x] = doel[x]; });
if (!belCache[n] || belCache[n].sleutel !== sleutel) belCache[n] = { sleutel: sleutel, l: this.renderVals(st).warns };
groep(n, belCache[n].l.map(elders.bind(null, n)));
}
}
var nBel = BEL.reduce(function (m, g) { return m + g.items.length; }, 0);
v.bel = BEL; v.attN = nBel > 9 ? '9+' : nBel; v.attShow = nBel > 0; v.attLeeg = !nBel; v.attLeegText = 'No notices from this week to the end of the year.'; v.attLabel = nBel ? 'Notices, ' + nBel : 'Notices, none';
