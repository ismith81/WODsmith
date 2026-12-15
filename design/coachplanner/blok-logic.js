// The year plan: template rotation, closed days and strength blocks. Jaar, Opzet and Week read the same data.
var T = [
'3–8 LBS|8–15 UBS|15–25 OLY|8–15 GYM|0–3 INT|25–45|Buddy',
'8–15 UBS|0–3 INT|8–15 LBS|25–45 GYM|3–8 OLY|Buddy|15–25',
'15–25 GYM|8–15 LBS|0–3 INT|3–8 UBS|8–15 OLY|25–45|Buddy',
'3–8 OLY|0–3 INT|8–15 UBS|8–15 LBS|25–45 GYM|Buddy|15–25',
'15–25 OLY|8–15 GYM|3–8 LBS|0–3 INT|8–15 UBS|25–45|Buddy',
'8–15 LBS|25–45 GYM|8–15 UBS|3–8 OLY|0–3 INT|Buddy|15–25',
'3–8 UBS|15–25 OLY|0–3 INT|8–15 LBS|8–15 GYM|25–45|Buddy',
'0–3 INT|8–15 LBS|8–15 UBS|25–45 GYM|3–8 OLY|Buddy|15–25',
'8–15 GYM|15–25 OLY|3–8 LBS|0–3 INT|8–15 UBS|25–45|Buddy',
'0–3 INT|8–15 LBS|25–45 GYM|8–15 UBS|3–8 OLY|Buddy|15–25',
'8–15 LBS|0–3 INT|8–15 UBS|3–8 GYM|15–25 OLY|25–45|Buddy',
'25–45 GYM|8–15 UBS|3–8 OLY|0–3 INT|8–15 LBS|Buddy|15–25'
].map(function (x) { return x.split('|'); });
var tplOf = function (n) { return T[(((n - 16) % 12) + 12) % 12]; };
// How week 20 stands on the Week screen, per day. wcheck.js compares it with that screen.
var WEEK20 = ['vast', 'voorstel', 'vast', 'vast', 'voorstel', 'leeg', 'vast'];
var DG = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];
var DI = { '1-3': 'Nieuwjaar', '15-0': 'Paasmaandag', '18-0': 'Koningsdag', '22-0': 'Pinkstermaandag', '52-4': 'Eerste kerstdag', '52-5': 'Tweede kerstdag' };
// Moments: name on the year screen, label on the day.
var EV = { '9-4': ['Open 26.1', 'Open 26.1'], '10-4': ['Open 26.2', 'Open 26.2'], '11-4': ['Open 26.3', 'Open 26.3'], '20-3': ['MURPH', 'Hemelvaart'], '22-5': ['Box Throwdown', 'Box Throwdown'], '36-1': ['Woodline 9 jaarswod', 'Jubileum'], '49-5': ['Pietenwod', 'Pietenwod'], '52-3': ['Kerst WOD', 'Kerst WOD'] };
// a and z are the planned weeks, t = has a test and retest, f = training days, lift = the lifts that take turns on such a day, uit = the day that takes over when that type is a long WOD without room for a skill. Rows: planned weeks, schema, load.
var LIFT = { LBS: ['Back squat', 'Deadlift'], UBS: ['Bench press', 'Strict press'] };
var BL = [
{ a: 6, z: 15, n: '5x5 naar 5x2', t: 1, f: ['LBS', 'UBS'], lift: LIFT, rows: [[6, 6, '45 min to find a 1RM', 'Test: front squat, bench press, sumo deadlift'], [7, 7, '5 x 5', '60 / 65 / 70 / 70 / 70+ %'], [8, 8, '5 x 5', '65 / 70 / 75 / 75 / 75+ %'], [9, 9, '5 x 5', '70 / 75 / 80 / 80 / 80+ %'], [10, 11, '5 x 4', '75 / 80 / 85 / 85 / 85+ %'], [12, 13, '5 x 3', '80 / 85 / 90 / 90 / 90+ %'], [14, 14, '5 x 2', '85 / 90 / 95 / 95 / 95+ %'], [15, 15, '45 min to find a 1RM', 'Retest']] },
{ a: 16, z: 22, n: 'Accessoire', t: 0, f: ['UBS'], lift: { UBS: ['Incline DB row'] }, rows: [[16, 22, 'incline DB row 5 x 8–12', '1 set every 2 min']] },
{ a: 23, z: 33, n: '8-8-8-8-8 naar 2-2-2-2-2', t: 1, f: ['LBS', 'UBS'], lift: LIFT, rows: [[23, 23, '1k row for time', 'Test'], [24, 26, '8-8-8-8-8', 'Every 2 min'], [27, 28, '6-6-6-6-6', 'Every 2 min'], [29, 30, '4-4-4-4-4', 'Every 2 min'], [31, 32, '2-2-2-2-2', 'Every 2 min'], [33, 33, '1k row for time', 'Retest']] },
{ a: 34, z: 43, n: 'Powerblock 5RM', t: 1, f: ['LBS', 'UBS'], lift: LIFT, rows: [[34, 34, '45 min to find a 5RM', 'Test: backsquat, bench press, deadlift'], [35, 36, '4 x 5–6', 'Op of net onder 5RM'], [37, 38, '4 x 6–7', '5RM + 3 / 5 kg'], [39, 40, '4 x 7–8', '5RM + 3 / 5 kg'], [41, 42, '4 x 5–6', '5RM + 5 / 8 kg'], [43, 43, '5RM', 'Retest']] },
{ a: 44, z: 50, n: 'Pull-up blok', t: 1, f: ['UBS', 'GYM'], uit: { GYM: 'INT' }, rows: [[44, 44, '5 sets max (banded) strict pull ups', 'Test, score is totaal'], [45, 46, '5 x 3–5 (banded) negatives', '1 set every 2 min'], [47, 48, '5 x 5–15 kipping pull ups of swings', '1 set every 2 min'], [49, 50, '10 min emom, 1–5 strict pull ups', 'Laatste week is de retest']] }
];
// A closed day that falls on one of the block's training days skips that week, unless the coach counts it anyway.
var blokDagen = function (x, w) {
return x.f.map(function (f) { var lang = tplOf(w).some(function (d) { return d.split(' ')[1] === f && /^(15|25)/.test(d); }); return lang && x.uit && x.uit[f] ? x.uit[f] : f; });
};
var closedFor = function (x, w) {
for (var i = 0; i < 5; i++) { var f = tplOf(w)[i].split(' ')[1]; if (DI[w + '-' + i] && blokDagen(x, w).indexOf(f) >= 0) return { name: DI[w + '-' + i], f: f, dag: DG[i].toLowerCase() }; }
return null;
};
// Blocks share the strength slot, so a skipped week pushes the block and every block after it that would overlap.
var layout = function (skip, force) {
var occ = {}, end = 0, out = BL.map(function (x) {
var need = x.z - x.a + 1, w = Math.max(x.a, end + 1), weken = [];
while (weken.length < need) { var why = force.indexOf(w) < 0 ? closedFor(x, w) : null; if (skip.indexOf(w) >= 0 || why) occ[w] = { x: x, gap: true, why: why }; else { weken.push(w); occ[w] = { x: x, i: weken.length, need: need }; } w++; }
end = w - 1; return { x: x, weken: weken, nz: end };
});
return { occ: occ, blocks: out };
};
// [16, 17, 18, 20] reads as "16 t/m 20, zonder 19".
var wekenTekst = function (l) {
var a = l[0], z = l[l.length - 1], mis = [];
for (var w = a; w <= z; w++) if (l.indexOf(w) < 0) mis.push(w);
return a === z ? '' + a : a + (z === a + 1 ? ' en ' : ' t/m ') + z + (mis.length ? ', zonder ' + mis.join(' en ') : '');
};
