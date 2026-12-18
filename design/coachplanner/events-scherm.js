// Events: what comes before the rotation on a day. A workout with a fixed date lives in Workouts and shows here read-only.
var EVSOORT = ['Workout', 'Closed', 'Keep class open', 'Holiday schedule'], EVMAAND = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var EVDATA = [
{ id: 'e1', wanneer: 'Ascension Day', soort: 'Workout', wat: 'MURPH', herhaal: 'Every year' },
{ id: 'e2', wanneer: 'Open, three Fridays', soort: 'Keep class open', wat: 'Follows after the announcement', herhaal: 'Every year' },
{ id: 'e3', wanneer: 'Public holidays', soort: 'Closed', wat: '', herhaal: 'Every year' },
{ id: 'e4', wanneer: 'Week 30 to 33', soort: 'Holiday schedule', wat: 'No Powerlift and Oly', herhaal: 'This year only' }
];
var evEd = s.evEd || {}, evWeg = s.evWeg || {}, evExtra = s.evNieuw || [], evM = s.evM || null;
var evPut = function (o, k, val) { var n = Object.assign({}, o); n[k] = val; return n; };
var evLijst = EVDATA.concat(evExtra).filter(function (x) { return !evWeg[x.id]; }).map(function (x) { return Object.assign({}, x, evEd[x.id] || {}); });
// A new event that still has no day is dropped once the coach leaves it, as a new workout without a name.
var evLos = function () { var leeg = evExtra.filter(function (x) { return x.id === evM && !((evEd[x.id] || {}).wanneer || '').trim(); }).length; return leeg ? { evNieuw: evExtra.filter(function (x) { return x.id !== evM; }) } : {}; };
var vanWods = WODS.filter(function (w) { return w.jaar; }).sort(function (a, c) { return a.jaar.m - c.jaar.m || a.jaar.d - c.jaar.d; });
v.evSub = (evLijst.length + vanWods.length) + ' events';
v.events = evLijst.map(function (x) {
var open = evM === x.id, zet = function (k) { return (e) => set({ evEd: evPut(evEd, x.id, Object.assign({}, evEd[x.id] || {}, evPut({}, k, e.target.value))) }); };
return { naam: x.wanneer || 'New event', wanneer: x.wanneer, soort: x.soort, wat: x.wat, watT: x.wat || '\u2013', herhaal: x.herhaal, cls: open ? 'on' : '', open: open,
pick: () => set(Object.assign({ evM: open ? null : x.id }, open ? evLos() : {})), sluit: () => set(Object.assign({ evM: null }, evLos())), ref: function (el) { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); } },
wegCls: 'ib', wegTitel: 'Delete', wegDis: 'false', weg: () => act((x.wanneer || 'The new event') + ' deleted', { evWeg: evPut(evWeg, x.id, true), evM: null }, ['evWeg']),
setWanneer: zet('wanneer'), setSoort: zet('soort'), setWat: zet('wat'), setHerhaal: zet('herhaal'), soorten: EVSOORT.map(function (k) { return { v: k }; }) };
});
v.vanWods = vanWods.map(function (w) { return { wanneer: w.jaar.d + ' ' + EVMAAND[w.jaar.m - 1], wat: w.naam, label: 'Edit ' + w.naam + ' in Workouts' }; });
v.nieuwEvent = () => { var los = evLos().evNieuw || evExtra, id = 'en' + (Date.now() % 100000); set({ evNieuw: los.concat([{ id: id, wanneer: '', soort: 'Workout', wat: '', herhaal: 'Every year' }]), evM: id }); };
