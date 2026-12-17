// Builds any week of the year: types from the template, closed days and moments, the running block, the fixed lessons, and sample content for the weeks that are already done.
var EIGEN = [
{ naam: 'JADE', sub: 'Hero', text: '5 RFT\n20 jumping lunges\n20 alt DB C&J\n20 DB squats\n20 (elevated) push ups\ncashout: 11 x 250 m run\nTC 40 min' },
{ naam: 'The Suus', sub: 'Hero', text: 'For time\n400 m run\n80 double unders\n70 KB swings\n60 wallballs\n50 sit ups\n40 burpees\n30 clean & jerks\n20 snatches\n10 oh squats\n400 m run' },
{ naam: 'The Nova', sub: 'Hero', text: '20 min amrap\n12 power cleans\n9 pull ups\n6 front squats\n1 rope climb' },
{ naam: 'Woodline 9 jaarswod', sub: 'Jubileum', text: '9 rounds\n3 min amrap\n9 hang clean & jerks 70/55\n9 chest 2 bar pull ups\nmax wallballs\n3 min rest' }
];
var EMPTY = { naam: '', text: '', bron: '' };
var KS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'], DAGEN = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
var MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
// shortcut: the sample starts at week 19, the real planner has every week of the year.
var EERSTE = 19, LAATSTE = 53;
// Content of weeks that are done. A key is a day, or a day with .kr, .50, .pl, .oly or .ok.
var VAST = {
19: {
ma: '15 min, every 1.30 min\n1 deadlift + 1 power clean + 1 hang power clean + 1 push jerk\n3 RFT\n30 wallballs\n15 sit ups\n8 min cap',
di: '20 min emom\n1. 30-50 double unders\n2. 9-12 burpees\n3. max power snatches 50/35\n4. rest',
wo: '15 min amrap\n10 shuttle sprints\n10 DB clean & jerks\n10 DB thrusters\n10 OH DB lunges',
do: '5 rounds\n3 min amrap\n4 squat cleans 80/55\n8 burpees o/ bar\nmax cal assbike\n3 min rest',
vr: '3 rounds\n800 m run\n20 pull ups\n40 push ups\n60 air squats\n36 min cap',
za: '24 min amrap, u go i go\n12 USA KB swings\n8 KB push press\n1 rope climb',
zo: '20 min amrap\n16/12 cal ski/bike/row\n12 toes 2 bar\n8 box jump overs\n2 bar muscle ups',
'ma.50': '15 min to find a 1RM deadlift\n12 min amrap\n5 wallballs, 5 sit ups\n10 wallballs, 10 sit ups\netc.',
'ma.oly': 'low hang power snatch 2 x 3\npower snatch 5 x 1\nsnatch pull 3 x 2',
'wo.50': '15 min to find a 1RM bench press\n12 min emom\n1. shuttle sprints\n2. DB C&J\n3. lunges\n4. rest',
'wo.pl': '15 min to find a 1RM backsquat\nbulg split squats 4 x 8-12',
'vr.50': '15 min to find a 1RM box squat\n15 min amrap\n10 jumping pull ups\n15 push ups\n20 air squats\n200 m run',
'za.ok': '**Skill:** wallballs\n10 min amrap: 10 wallballs,\n10 lunges, 10 sit ups\n**Game:** tikkertje'
},
20: {
ma: EIGEN[0],
wo: '3 x 8 min amrap\n20 cal row of bike\n15 USA KB swings 24/16\n10 burpess 2 target\n3 min rest',
zo: 'Buddy up\n3 x 10 min amrap\n1000 m row\n40 burpee box jumps\n30 push ups\nmax clean & jerks 70/50',
'ma.50': '20 min amrap, buddy up\n20 lunges, 20 alt DB C&J\n20 goblet squats, 20 push ups',
'ma.pl': '15 min to find a 1RM bench press\nincline DB bench 4 x 8–12',
'wo.50': '3 x 5 min amrap\n10 cal, 10 KB swings, 10 burpees\n1 min rest',
'wo.oly': '24 min e2mom to a 1RM snatch',
'vr.50': 'DB z press 4 x 8–12\n12 min amrap: 5 deadlifts,\n10 sit ups, 20 m sandbag carry',
'za.ok': '**Skill:** KB swings\n12 min amrap: 20 KB swings,\n20 knee raises, 10 burpees\n**Game:** kat & muis'
},
21: {
ma: 'The Manon\n3 rounds\n30/20 cal row\n30 medball sit ups\n30 C&J 50/35\n2: 20,20,20 3: 10,10,10',
di: '34 min emom\n10 min: 1. cal row 2. max toes 2 bar\n10 min: 1. cal assault bike 2. max hspu\n10 min: 1. cal ski 2. max rope climbs\n2 min rest',
wo: '15 min amrap\n15 wallballs\n9 snatches 50/35\n3 strict pull ups',
do: '15 min emom\n1 power snatch + 1 hang power snatch\n8 min amrap\n8 burpees 2 plate\n8 plate ground 2 overhead\n16 OH plate lunges',
vr: '5 rounds\n3 min amrap\n2 thrusters 60/40\n4 HRPU\n6 burpees o/ bar\n1 min rest',
za: 'For time, 26 min cap\n400 m synch run\n36-30-24-18\ndeadlifts 100/70\npush ups',
zo: 'TC 30 min\n100 double unders\n40 burpee box jumps\n100 double unders\n20 squat cleans 80/55\n100 double unders\n10 bar muscle ups',
'ma.50': '3 rounds\n30/20 cal row\n30 sit ups\n30 DB C&J\n2: 20,20,20 3: 10,10,10',
'ma.oly': '24 min e2mom to a 1RM clean & jerk',
'wo.50': 'DB bench press 4 x 8-12\n12 min amrap\n10 wallballs\n10 DB snatches\n10 jumping pull ups',
'wo.pl': 'Deadlifts 5-5-amrap\nstrict press 5-5-amrap\nincline DB row 3 x 8-12',
'vr.50': '20 min amrap, buddy up\n20 wallballs\n10 burpees\n20 push ups\n20 cal row',
'za.ok': '**Skill:** box jump\n12 min amrap: 30 air squats,\n20 sit ups, 10 push ups\n**Game:** pizza game'
},
22: {
di: '21 min amrap\n3 power cleans 90/65\n9 burpees o/ bar\n15 wallballs',
wo: '3 rounds\n2 min amrap\n12/9 cal ski\n9 power snatches 40/30\nmax oh squats\n2 min rest',
'do.kr': 'back squat\n8-8-8-8-8\n1 set every 2 min',
do: '6 RFT\n200 m run\n12 DB C&J 22.5/15\n15 min cap',
vr: '12 min amrap\n21 KB swings\n15 box jumps\n9 thrusters 60/40',
zo: '20 min emom\n1. cal row\n2. burpees\n3. cal bike\n4. double unders\n5. rest',
'wo.50': '20 min amrap, buddy up\n20 cal row\n20 DB snatches\n20 goblet squats\n20 cal ski',
'wo.oly': 'squat snatch 4 x 3\nback squat 3 x 3\nsnatch pull 3 x 3',
'vr.50': 'incline DB row 4 x 8-12\n12 min amrap\n21 KB swings\n15 step ups\n9 thrusters',
'za.ok': 'Box Throwdown, geen les'
}
};
// What stands on a moment. The text of a moment without one follows later.
var MOMENTWOD = { '20-3': { naam: 'MURPH', text: '1600 m run\n100 pull ups\n200 push ups\n300 air squats\n1600 m run' }, '22-5': { naam: 'Box Throwdown', text: 'Wedstrijd, hele dag' }, '36-1': EIGEN[3] };
var maandagVan = function (n) { return new Date(2025, 11, 29 + (n - 1) * 7); };
var datumVan = function (n) { var a = maandagVan(n), z = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6); return a.getDate() + (a.getMonth() === z.getMonth() ? '' : ' ' + MAAND[a.getMonth()]) + ' – ' + z.getDate() + ' ' + MAAND[z.getMonth()]; };
// With the year, also when the week runs into the next one.
var datumJaar = function (n) { var a = maandagVan(n).getFullYear(), m = maandagVan(n), z = new Date(a, m.getMonth(), m.getDate() + 6).getFullYear(), t = datumVan(n); return (a === z ? t : t.replace(' –', ' ' + a + ' –')) + ' ' + z; };
var tplNr = function (n) { return ((n - 16) % 12 + 12) % 12 + 1; };
// The part a block puts on its j-th lesson of the week. A test stands on the first lesson only.
var blokDeel = function (o, j, f) {
var w = o.x.a + o.i - 1, r = o.x.rows.filter(function (x) { return w >= x[0] && w <= x[1]; })[0], L = o.x.lift || [], test = /^(Test|Retest)/.test(r[3]);
var rij = L.length == null ? L[f] || Object.keys(L).reduce(function (l, k) { return l.concat(L[k]); }, []) : L, lift = rij.length ? rij[(o.i - 1 + (L.length ? j : 0)) % rij.length] : '';
if (test) return j ? EMPTY : { naam: '', text: r[2] + (L.length ? '\n' + L.join('\n').toLowerCase() : ''), bron: 'blok' };
return { naam: lift, text: r[2].replace(/^incline DB row /, '') + (/^Laatste/.test(r[3]) ? '' : ', ' + r[3]), bron: 'blok' };
};
// occ is the block layout for the year, so a week skipped earlier changes this week too.
var weekVan = function (n, occ) {
var t = tplOf(n), a = maandagVan(n), inh = VAST[n] || {}, o = occ[n], blok = o && !o.gap ? o : null, bd = blok ? blokDagen(blok.x, n) : [];
var days = KS.map(function (k, i) {
var d = new Date(a.getFullYear(), a.getMonth(), a.getDate() + i), key = n + '-' + i;
return { k: k, kort: cap(k) + ' ' + d.getDate(), dag: DAGEN[i], titel: cap(DAGEN[i]) + ' ' + d.getDate() + ' ' + MAAND[d.getMonth()], plan: t[i], weekend: i > 4, moment: DI[key] ? 'Dicht' : EV[key] ? EV[key][1] : '', dicht: DI[key] || '' };
});
var maak = function (x, voor) { return !x ? EMPTY : x.naam ? { naam: x.naam, text: x.text, bron: 'eigen', voor: voor } : { naam: '', text: x, bron: 'getypt', voor: voor }; };
var parts = [];
days.forEach(function (d, i) {
var m = MOMENTWOD[n + '-' + i], j = bd.indexOf(i);
parts.push({ id: d.k + '.kr', k: d.k, slot: 'kracht', base: j >= 0 && !EV[n + '-' + i] ? blokDeel(blok, j, typeVan(d.plan).cat) : maak(inh[d.k + '.kr']) });
parts.push({ id: d.k + '.wod', k: d.k, slot: 'wod', base: m ? { naam: m.naam, text: m.text, bron: 'moment', voor: d.moment } : maak(inh[d.k], d.plan) });
});
// Lessons that take turns change places every week. No Powerlift and Oly in the holiday weeks.
var les = Object.keys(ROOSTER).filter(function (key) { return +key[0] < 3 || n < 30 || n > 33; }).map(function (key) {
var x = ROOSTER[key], t = typeVan(x.met && tplNr(n) % 2 === 0 ? x.met : x.id), k = KS[+key[2]], slot = t.slot || 'r' + key[0];
return { id: k + '.' + slot, k: k, r: +key[0], slot: slot, les: t.naam, base: maak(inh[k + '.' + slot]) };
});
var p = {}; if (n === 20) { p['di.wod'] = { i: 0 }; p['vr.wod'] = { i: 0 }; } else if (n > 22 && n < 29) KS.forEach(function (k, i) { if (!days[i].moment) p[k + '.wod'] = { i: n % 2 }; });
return { n: n, days: days, parts: parts, les: les, p: p, blok: blok };
};
// Walks the opened weeks in order: a block week counts as skipped when no block part is left in it, on any row. A closed day the coach opened counts again.
var jaarVan = function (weken) {
var skips = [], ns = Object.keys(weken).map(Number).sort(function (a, b) { return a - b; });
var force = ns.filter(function (n) { var pl = weken[n].plan || {}; return KS.some(function (k, i) { return pl[k] && DI[n + '-' + i]; }); });
ns.forEach(function (n) {
var c = weken[n].c || {}, kr = weekVan(n, layout(skips, force).occ).parts.filter(function (q) { return q.slot === 'kracht'; });
if (kr.some(function (q) { return q.base.bron === 'blok'; }) && !kr.some(function (q) { var x = c[q.id] || q.base; return x.bron === 'blok' && x.text; }) && !Object.keys(c).some(function (id) { return c[id].bron === 'blok' && c[id].text; })) skips.push(n);
});
return { skips: skips, force: force };
};
