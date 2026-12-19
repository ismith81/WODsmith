// Events in Setup: every year on a date or a holiday. The list shows the date this year and sorts on it; workouts with a fixed day come from Workouts, read-only.
var EVJAAR = 2026;
var evEd = s.evEd || {}, evWeg = s.evWeg || {}, evExtra = s.evNieuw || [], evM = s.evM || null;
var evPut = function (o, k, val) { var n = Object.assign({}, o); n[k] = val; return n; };
var evLijst = EVDATA.concat(evExtra).filter(function (x) { return !evWeg[x.id]; }).map(function (x) { return Object.assign({}, x, evEd[x.id] || {}); });
// A new event the coach never changed is dropped once he leaves it.
var evLos = function () { return evExtra.some(function (x) { return x.id === evM && !evEd[x.id]; }) ? { evNieuw: evExtra.filter(function (x) { return x.id !== evM; }) } : {}; };
var evRij = function (x) { var dt = evDatum(x, EVJAAR); return { x: x, dt: dt }; };
var alle = evLijst.concat(evVanWods(WODS)).map(evRij).sort(function (a, b) { return a.dt - b.dt; });
v.evSub = alle.length + ' events';
v.events = alle.map(function (r) {
var x = r.x, open = evM === x.id, zet = function (patch) { set({ evEd: evPut(evEd, x.id, Object.assign({}, evEd[x.id] || {}, patch)) }); };
return { naam: evWanneer(x), datum: evOpDag(r.dt), soort: x.uitWods ? 'From Workouts' : x.soort, watT: x.soort === 'Closed' ? '\u2013' : x.wat || '\u2013', grijs: !!x.uitWods, eigen: !x.uitWods,
cls: open ? 'on' : x.uitWods ? 'uit' : '', open: open, label: 'Edit ' + x.wat + ' in Workouts',
pick: () => set(Object.assign({ evM: open ? null : x.id }, open ? evLos() : {})), sluit: () => set(Object.assign({ evM: null }, evLos())), ref: function (el) { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); } },
wegCls: 'ib', wegTitel: 'Delete', wegDis: 'false', weg: () => act(evWanneer(x) + ' deleted', { evWeg: evPut(evWeg, x.id, true), evM: null }, ['evWeg']),
isFeest: !!x.feest, isDatum: !x.feest, vorm: x.feest ? 'feest' : 'datum', setVorm: (e) => zet(e.target.value === 'feest' ? { feest: x.feest || FEEST[0][0] } : { feest: '', d: x.d || 1, m: x.m || 1 }),
feest: x.feest || '', feesten: FEEST.map(function (f) { return { v: f[0] }; }), setFeest: (e) => zet({ feest: e.target.value }),
dag: '' + (x.d || 1), maand: '' + (x.m || 1), setDag: (e) => zet({ feest: '', d: +e.target.value }), setMaand: (e) => zet({ feest: '', m: +e.target.value }),
soortV: x.soort, soorten: EVSOORT.map(function (k) { return { v: k }; }), setSoort: (e) => zet({ soort: e.target.value }),
isWorkout: x.soort === 'Workout', isNote: x.soort === 'Note', wat: x.wat || '', setWat: (e) => zet({ wat: e.target.value }),
wods: [{ v: '' }].concat(WODS.map(function (w) { return { v: w.naam }; })) };
});
v.evDagen = Array.from({ length: 31 }, function (x, i) { return { v: '' + (i + 1) }; }); v.evMaanden = EVMAAND.map(function (m, i) { return { v: '' + (i + 1), t: m }; });
v.nieuwEvent = () => { var los = evLos().evNieuw || evExtra, id = 'en' + (Date.now() % 100000); set({ evNieuw: los.concat([{ id: id, d: 1, m: 1, soort: 'Note', wat: '' }]), evM: id }); };
