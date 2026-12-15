var EIGEN = [
{ naam: 'JADE', sub: 'Hero', text: '5 RFT\n20 jumping lunges\n20 alt DB C&J\n20 DB squats\n20 (elevated) push ups\ncashout: 11 x 250 m run\nTC 40 min' },
{ naam: 'The Suus', sub: 'Hero', text: 'For time\n400 m run\n80 double unders\n70 KB swings\n60 wallballs\n50 sit ups\n40 burpees\n30 clean & jerks\n20 snatches\n10 oh squats\n400 m run' },
{ naam: 'The Nova', sub: 'Hero', text: '20 min amrap\n12 power cleans\n9 pull ups\n6 front squats\n1 rope climb' },
{ naam: 'Woodline 9 jaarswod', sub: 'Jubileum', text: '9 rounds\n3 min amrap\n9 hang clean & jerks 70/55\n9 chest 2 bar pull ups\nmax wallballs\n3 min rest' }
];
// Movements switched off on the Bewegingen screen, with their replacement.
var OFF = Object.keys(ROW).filter(function (n) { return !ROW[n][4]; }).map(function (n) { return [n, ROW[n][3]]; });
var EMPTY = { naam: '', text: '', bron: '' };
var DAYS = [
{ k: 'ma', kort: 'Ma 11', dag: 'maandag', titel: 'Maandag 11 mei', plan: '15–25 OLY' },
{ k: 'di', kort: 'Di 12', dag: 'dinsdag', titel: 'Dinsdag 12 mei', plan: '8–15 GYM' },
{ k: 'wo', kort: 'Wo 13', dag: 'woensdag', titel: 'Woensdag 13 mei', plan: '3–8 LBS' },
{ k: 'do', kort: 'Do 14', dag: 'donderdag', titel: 'Donderdag 14 mei', plan: '0–3 INT', moment: 'Hemelvaart' },
{ k: 'vr', kort: 'Vr 15', dag: 'vrijdag', titel: 'Vrijdag 15 mei', plan: '8–15 UBS' },
{ k: 'za', kort: 'Za 16', dag: 'zaterdag', titel: 'Zaterdag 16 mei', plan: '25–45', weekend: true },
{ k: 'zo', kort: 'Zo 17', dag: 'zondag', titel: 'Zondag 17 mei', plan: 'Buddy', weekend: true }
];
var WODS = {
ma: { naam: 'JADE', text: EIGEN[0].text, bron: 'eigen', voor: '15–25 OLY' },
wo: { naam: '', text: '3 x 8 min amrap\n20 cal row of bike\n15 USA KB swings 24/16\n10 burpess 2 target\n3 min rest', bron: 'getypt', voor: '3–8 LBS' },
do: { naam: 'MURPH', text: '1600 m run\n100 pull ups\n200 push ups\n300 air squats\n1600 m run', bron: 'moment', voor: 'Hemelvaart' },
zo: { naam: '', text: 'Buddy up\n3 x 10 min amrap\n1000 m row\n40 burpee box jumps\n30 push ups\nmax clean & jerks 70/50', bron: 'getypt', voor: 'Buddy' }
};
var PARTS = [];
DAYS.forEach(function (d) {
PARTS.push({ id: d.k + '.kr', k: d.k, slot: 'kracht', base: d.k === 'vr' ? { naam: 'Incline DB row', text: '5 x 8–12, 1 set every 2 min', bron: 'blok' } : EMPTY });
PARTS.push({ id: d.k + '.wod', k: d.k, slot: 'wod', base: WODS[d.k] || EMPTY });
});
// The other lessons: r is the row; row 1 is the lesson of the week rhythm, named by its type. A swap changes only k, the content follows by id.
// Powerlift and Oly change places between Monday and Wednesday every week, so they are two lessons on one row.
var LES = [
{ id: 'ma.50', k: 'ma', r: 2, slot: '50', les: '50+', base: { naam: '', text: '20 min amrap, buddy up\n20 lunges, 20 alt DB C&J\n20 goblet squats, 20 push ups', bron: 'getypt' } },
{ id: 'ma.pl', k: 'ma', r: 3, slot: 'pl', les: 'Powerlift', base: { naam: '', text: '15 min to find a 1RM bench press\nincline DB bench 4 x 8–12', bron: 'getypt' } },
{ id: 'wo.50', k: 'wo', r: 2, slot: '50', les: '50+', base: { naam: '', text: '3 x 5 min amrap\n10 cal, 10 KB swings, 10 burpees\n1 min rest', bron: 'getypt' } },
{ id: 'wo.oly', k: 'wo', r: 3, slot: 'oly', les: 'Oly', base: { naam: '', text: '24 min e2mom to a 1RM snatch', bron: 'getypt' } },
{ id: 'vr.50', k: 'vr', r: 2, slot: '50', les: '50+', base: { naam: '', text: 'DB z press 4 x 8–12\n12 min amrap: 5 deadlifts,\n10 sit ups, 20 m sandbag carry', bron: 'getypt' } },
{ id: 'za.ok', k: 'za', r: 2, slot: 'ok', les: 'Ouder & kind', base: { naam: '', text: 'Skill: KB swings\n12 min amrap: 20 KB swings,\n20 knee raises, 10 burpees\nGame: kat & muis', bron: 'getypt' } }
];
var les = s.les || LES;
PARTS = PARTS.concat(les);
var BLOK_OVER = 'Week 20 overgeslagen. Accessoire loopt nu tot week 24, de blokken erna schuiven mee.';
var K = ['c', 'p', 'plan', 'ign', 'last', 'ken', 'les'], ken = s.ken || {};
var c = s.c || {}, p = s.p || { 'di.wod': { i: 0 }, 'vr.wod': { i: 0 } }, plan = s.plan || {}, ign = s.ign || {}, last = s.last || {}, open = s.own || {};
var editing = s.editing || null, sel = s.sel == null ? null : s.sel, drag = s.drag || null, over = s.over || null, dragLes = s.dragLes || null, moveMode = s.moveMode || 'dag';
var put = function (o, k, val) { var n = Object.assign({}, o); if (val === undefined) delete n[k]; else n[k] = val; return n; };
var cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
var low = function (x) { return x.charAt(0).toLowerCase() + x.slice(1); };
var dayOf = function (k) { return DAYS.filter(function (d) { return d.k === k; })[0]; };
var partOf = function (id) { return PARTS.filter(function (q) { return q.id === id; })[0]; };
var momentOn = function (k) { return !plan[k] && !!dayOf(k).moment; };
var planOf = function (k) { return plan[k] || dayOf(k).moment || dayOf(k).plan; };
var curOf = function (pt) { return c[pt.id] || pt.base; };
var isShort = function (k) { var t = parsePlan(planOf(k)).t; return t === '3–8' || t === '8–15'; };
var POOL = {
ma: isShort('ma') ? ['10 min amrap\n5 power cleans 60/40\n10 DB snatches\n15 air squats', '5 rounds for time, 12 min cap\n10 hang power cleans 50/35\n10 burpees over bar'] : ['20 min amrap\n5 power cleans 60/40\n10 front squats 60/40\n15 cal row', 'For time, 20 min cap\n21-15-9\nhang power snatches 40/30\noverhead squats 40/30\nbar facing burpees'],
di: ['A: 10 min emom\n1. max leg raises\n2. knee tuck hold 30–40 s\nB: for time 18-15-12-9-6-3\npower snatches 40/30\nthrusters 40/30\n15 min cap', 'A: 10 min emom\n1. 3–5 strict toes 2 bar\n2. 20 s hollow hold\nB: 12 min amrap\n10 DB snatches\n10 box jump overs\n10 toes 2 bar'],
wo: ['3 x 6 min amrap\n12 goblet squats 24/16\n12 box jumps\n12 cal bike\n2 min rest', '4 x 4 min amrap\n10 deadlifts 100/70\n15 wallballs\n2 min rest'],
do: ['10 x 1 min on, 1 min off\n15 cal assault bike', '8 rounds Tabata\nair squats / sit ups'],
vr: ['15 min amrap\n5 deadlifts 120/85\n10 HSPU\n20 double unders', '14 min amrap\n7 HSPU\n14 DB C&J\n21 lunges'],
za: isShort('za') ? ['12 min amrap\n12 toes 2 bar\n3 squat cleans 70/55\n200 m run', 'For time, 12 min cap\n50-40-30-20-10 double unders\ngoblet squats 24/16'] : ['In teams of 3, 40 min amrap\n400 m synch run\n15 burpees 2 target\n600 m ski\n30 burpees\n900 m row', 'Chipper, 35 min cap\n50 wallballs\n40 toes 2 bar\n30 box jumps\n20 deadlifts 120/85\n20 pull ups'],
zo: ['Buddy up, 30 min amrap\n800 m run samen\n30 wallballs\n20 KB swings 24/16\n10 pull ups', 'Buddy up, for time, 35 min cap\n100 cal row\n80 burpees\n60 thrusters 40/30\n40 pull ups'],
'50': ['20 min amrap, buddy up\n15 lunges, 15 alt DB C&J\n15 goblet squats, 15 knee push ups', '3 x 6 min amrap\n10 cal row, 10 KB deadlifts\n10 box step ups\n1 min rest'],
pl: ['Back squat 5-5-5-5-5\n1 set every 2 min\nbulgarian split squats 3 x 10', 'Deadlift 5-5-5-5-5\n1 set every 2 min\ngorilla row 4 x 10'],
oly: ['15 min to find a heavy power clean\n3 x 3 front squats 80%', '10 min e2mom\n2 hang snatches + 1 OHS'],
ok: ['Skill: box jumps\n10 min amrap: 10 box jumps,\n10 sit ups, 5 burpees\nGame: estafette', 'Skill: wallballs\n3 rondes: 10 wallballs, 10 lunges\nGame: tikkertje']
};
// The pool follows the type, so a day that became UBS gets UBS proposals.
var poolOf = function (pt) { var t = pt.slot === 'wod' && DAYS.filter(function (d) { return d.plan === planOf(pt.k); })[0]; return pt.slot === 'kracht' ? null : pt.slot === 'wod' ? POOL[t ? t.k : pt.k] : POOL[pt.slot]; };
var propText = function (pt) { var q = p[pt.id]; if (!q) return ''; if (q.as) return q.as.text; var l = poolOf(pt); return l[q.i % l.length]; };
// A proposal that changes day keeps the text the coach saw.
var bevries = function (pt) { var q = p[pt.id]; return !q || q.as ? q : { as: { naam: '', text: propText(pt), bron: 'wodsmith' } }; };
var shown = function (pt) { return p[pt.id] ? propText(pt) : curOf(pt).text; };
// The next proposal, by preference one that stays within the coach's limit per movement.
var nextI = function (pt) {
var q = p[pt.id], l = poolOf(pt), al = q ? l.indexOf(propText(pt)) : -1, nu = al >= 0 ? al : last[pt.id] != null ? last[pt.id] : -1, i, j;
for (j = 1; j < l.length + (nu < 0 ? 1 : 0); j++) { i = (nu + j) % l.length; if (pt.les || movesIn(l[i], ken).every(function (n) { return DAYS.filter(function (d) { return d.k !== pt.k && movesOf(d.k, true).indexOf(n) >= 0; }).length < MAX_KEER; })) return i; }
return (nu + 1) % l.length;
};
var nameOf = function (pt) { var d = dayOf(pt.k).dag; return pt.les ? pt.les + ' op ' + d : pt.slot === 'kracht' ? 'Kracht/Skill op ' + d : 'WOD van ' + d; };
var visible = function (pt) { var cu = curOf(pt); return pt.slot !== 'kracht' || editing === pt.id || (!cu.weg && (!!cu.text || !!p[pt.id] || !!pt.base.text)); };
var KEEP = { eigen: 1, moment: 1, blok: 1 };
var snapK = function () { return { c: s.c, p: s.p, plan: s.plan, ign: s.ign, last: s.last, ken: s.ken, les: s.les }; };
var asProp = function (cu, text) { return { as: { naam: cu.naam, text: text, bron: cu.bron, aang: KEEP[cu.bron] ? true : cu.aang, voor: cu.voor } }; };

// The first lesson = type + kracht/skill + WOD. The other lessons of the day stay; a moment stays on its date.
var effPlan = function (k) { return plan[k] || dayOf(k).plan; };
var swapDays = function (a, b) {
var np = put(put(plan, a, effPlan(b) === dayOf(a).plan ? undefined : effPlan(b)), b, effPlan(a) === dayOf(b).plan ? undefined : effPlan(a));
var nc = Object.assign({}, c), npr = Object.assign({}, p);
['kr', 'wod'].forEach(function (sl) {
var A = partOf(a + '.' + sl), B = partOf(b + '.' + sl), ca = curOf(A), cb = curOf(B);
nc[A.id] = Object.assign({}, cb, { weg: sl === 'kr' && !cb.text }); nc[B.id] = Object.assign({}, ca, { weg: sl === 'kr' && !ca.text });
var pa = bevries(A), pb = bevries(B); if (pb) npr[A.id] = pb; else delete npr[A.id]; if (pa) npr[B.id] = pa; else delete npr[B.id];
});
var full = PARTS.some(function (q) { return q.k === b && !q.les && (curOf(q).text || p[q.id]); });
act(effPlan(a) + ' op ' + dayOf(a).dag + (full ? ' gewisseld met ' + effPlan(b) + ' op ' + dayOf(b).dag : ' verplaatst naar ' + dayOf(b).dag), { c: nc, p: npr, plan: np, drag: null, over: null, note: null }, K);
};
var canDay = function (k) { return !dayOf(k).moment || !momentOn(k); };
var momentNote = function (k) { var d = dayOf(k); return d.moment + ' hoort bij ' + d.dag + '. Die les verplaats je niet als geheel. De WOD zelf kan wel, via het ⋯ menu.'; };
// Every other lesson swaps with the lesson on the same row of another day, or moves there when that place is free.
var lesOp = function (k, r) { return les.filter(function (x) { return x.k === k && x.r === r; })[0]; };
var rijVrij = function (k) { var n = 2; while (lesOp(k, n)) n++; return n; };
var swapLes = function (x, k) {
var o = lesOp(k, x.r), naar = dayOf(k).dag;
act(nameOf(x) + (o ? ' gewisseld met ' + nameOf(o) : ' verplaatst naar ' + naar), { les: les.map(function (y) { return y === x ? Object.assign({}, y, { k: k }) : y === o ? Object.assign({}, y, { k: x.k }) : y; }), drag: null, over: null, note: null }, K);
};

var wods = PARTS.filter(function (q) { return q.slot === 'wod'; });
var after = function (n) { return menu === 'att' && n > 1 ? 'att' : null; };
// With tel, only what counts for the weekly maximum: a block repeats its movement on purpose.
var movesOf = function (k, tel) {
var out = [];
PARTS.filter(function (q) { return q.k === k && !q.les && visible(q) && !(tel && curOf(q).bron === 'blok'); }).forEach(function (q) {
movesIn((q.slot === 'kracht' ? curOf(q).naam + '\n' : '') + shown(q), ken).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); });
});
return out;
};
var moves = function (k) { return movesOf(k).join(', ') || 'Nog niets'; };
var dagen = function (ks, extra) { return ks.map(function (k) { return dayOf(k).dag + (extra ? extra(k) : ''); }).join(', ').replace(/, ([^,]*)$/, ' en $1'); };
var aantal = function (n) { return ['', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven'][n]; };
// Sets a new plan for one day. The coach's own WOD then no longer fits, so a proposal goes on top of it.
var replan = function (k, label) {
var w = partOf(k + '.wod'), l = label === dayOf(k).plan ? undefined : label, own = curOf(w);
var patch = { plan: put(plan, k, l), undo: { text: cap(dayOf(k).dag) + ' is nu ' + label, snap: snapK() } };
if (own.text && !p[w.id] && own.voor !== label) patch.p = put(p, w.id, { i: nextI(w) });
return patch;
};
var warns = [];

// Rule 1: a movement at most MAX_KEER days a week. Only swaps that keep the reps sensible; otherwise ask for a whole new proposal.
var SWAP = { 'push ups': 'ring rows', 'pull ups': 'ring rows', wallballs: 'goblet squat', 'box jumps': 'box step ups', run: 'row', row: 'ski' };
var perDag = {}, teVaak = {};
DAYS.forEach(function (d) { movesOf(d.k, true).forEach(function (n) { (perDag[n] = perDag[n] || []).push(d.k); }); });
Object.keys(perDag).forEach(function (n) {
var ks = perDag[n], key = 'max:' + n, o = {};
if (ks.length <= MAX_KEER || ks.length <= (ign[key] || 0)) return;
teVaak[n] = 1; o[key] = ks.length;
var inWod = ks.filter(function (k) { return movesIn(shown(partOf(k + '.wod')), ken).indexOf(n) >= 0; }), vrij = inWod.filter(function (k) { return !momentOn(k); });
var k = (vrij.length ? vrij : inWod.length ? inWod : ks).slice(-1)[0], pt = partOf(k + (inWod.length ? '.wod' : '.kr')), naar = SWAP[n], kan = naar && (perDag[naar] || []).length < MAX_KEER;
warns.push({ k: k, title: cap(n) + (/s$/.test(n) && !/press$/.test(n) ? ' staan' : ' staat') + ' er ' + ks.length + ' keer in', text: cap(dagen(ks)) + '. Jouw regel is hoogstens ' + MAX_KEER + '.',
fixLabel: !inWod.length ? 'Bewerk kracht/skill op ' + dayOf(k).dag : kan ? 'Stel ' + schrijf(naar) + ' voor op ' + dayOf(k).dag : 'Vraag voorstel voor ' + dayOf(k).dag,
fix: function () { return !inWod.length ? { editing: pt.id, af: pt.id, esnap: snapK() } : { p: put(p, pt.id, kan ? asProp(curOf(pt), swapIn(shown(pt), ken, function (x) { return x.naam === n; }, schrijf(naar))) : { i: nextI(pt) }) }; }, ign: o });
});

// Rule 2: every focus once from Monday to Friday. A moment may cost a focus, so only doubles are reported.
var DW = DAYS.slice(0, 5), WE = DAYS.slice(5), focusVan = function (d) { return momentOn(d.k) ? '' : parsePlan(planOf(d.k)).f; };
FOCUS_WEEK.forEach(function (f) {
var ks = DW.filter(function (d) { return focusVan(d) === f; }).map(function (d) { return d.k; }), key = 'focus:' + f + ':' + ks.join(), o = {};
if (ks.length < 2 || ign[key]) return;
o[key] = true;
var mist = FOCUS_WEEK.filter(function (m) { return !DW.some(function (d) { return focusVan(d) === m || (momentOn(d.k) && parsePlan(d.plan).f === m); }); });
var eigen = ks.filter(function (k) { return plan[k] && parsePlan(dayOf(k).plan).f !== f; }), k = (eigen.length ? eigen : ks).slice(-1)[0], t = parsePlan(dayOf(k).plan);
var label = !mist.length || mist.indexOf(t.f) >= 0 ? dayOf(k).plan : planLabel(mist[0], fitIn(tijdFor(mist[0]), parsePlan(planOf(k)).t));
warns.push({ k: k, title: f + ' staat er ' + aantal(ks.length) + ' keer in', text: cap(dagen(ks)) + '.' + (mist.length ? ' ' + mist.join(' en ') + ' ontbreekt.' : '') + ' Jouw regel is elk één keer.', fixLabel: 'Maak ' + dayOf(k).dag + ' ' + label, fix: function () { return replan(k, label); }, ign: o });
});

// Rule 3: one long piece from Monday to Friday and one in the weekend. Murph counts as long.
var isLang = function (label) { var t = parsePlan(label).t; return t === '15–25' || t === '25–45'; };
[[DW, 'doordeweeks'], [WE, 'in het weekend']].forEach(function (g) {
var L = g[0].filter(function (d) { return momentOn(d.k) ? curOf(partOf(d.k + '.wod')).naam === 'MURPH' : isLang(planOf(d.k)); }), key = 'lang:' + g[1] + ':' + L.map(function (d) { return d.k; }).join(), o = {};
if (L.length === 1 || ign[key]) return;
o[key] = true;
var vrij = L.filter(function (d) { return !momentOn(d.k); }), anders = vrij.filter(function (d) { return !isLang(d.plan); });
var d = L.length ? (anders.length ? anders : vrij).slice(-1)[0] : g[0].filter(function (x) { return isLang(x.plan) && !momentOn(x.k); })[0];
if (!d) return;
// Keep the focus of the day where the time domain allows it, so this fix does not break rule 2.
var f = parsePlan(planOf(d.k)).f, t = parsePlan(d.plan).t, label = L.length ? (g[0] === WE && anders.length ? d.plan : planLabel(f, '8–15')) : tijdFor(f).indexOf(t) >= 0 ? planLabel(f, t) : d.plan;
warns.push({ k: d.k, title: L.length ? cap(aantal(L.length)) + ' lange stukken ' + g[1] : 'Geen lang stuk ' + g[1], text: (L.length ? cap(dagen(L.map(function (x) { return x.k; }), function (k) { return momentOn(k) ? ' (MURPH)' : ''; })) + '. ' : '') + 'Jouw regel is één.', fixLabel: 'Maak ' + d.dag + ' ' + label, fix: function () { return replan(d.k, label); }, ign: o });
});
wods.forEach(function (q) {
var cu = curOf(q), now = planOf(q.k), key = 'mm:' + q.id + ':' + cu.voor + '>' + now;
if (cu.text && cu.voor && cu.voor !== now && !p[q.id] && !ign[key]) {
var o = {}; o[key] = true;
warns.push({ k: q.k, title: cap(dayOf(q.k).dag) + ' is nu ' + now, text: 'De WOD is gemaakt voor ' + cu.voor + '.', fixLabel: 'Vraag voorstel voor ' + now,
fix: function () { return { p: put(p, q.id, { i: nextI(q) }) }; }, ign: o });
}
});
PARTS.forEach(function (q) {
var cu = curOf(q);
if (!cu.text || p[q.id] || !visible(q)) return;
OFF.forEach(function (m) {
var key = 'off:' + q.id + ':' + m[0];
if (movesIn(cu.text, ken).indexOf(m[0]) < 0 || ign[key]) return;
var o = {}; o[key] = true;
warns.push({ k: q.k, title: cap(m[0]) + ' staat uit', text: 'Je hebt ' + m[0] + ' uitgezet bij Bewegingen. Vervanger: ' + m[1] + '.', fixLabel: 'Stel ' + m[1] + ' voor',
fix: function () { return { p: put(p, q.id, asProp(cu, swapIn(cu.text, ken, function (x) { return x.naam === m[0]; }, schrijf(m[1])))) }; }, ign: o });
});
});
var nW = warns.length;
warns = warns.map(function (w) { return { k: w.k, title: w.title, text: w.text, fixLabel: w.fixLabel,
fix: () => set(Object.assign(w.fix(), { menu: after(nW) })),
ign: () => set({ ign: Object.assign({}, ign, w.ign), menu: after(nW) }) }; });

// Amber marks a rule of the coach, grey marks a piece that does not count.
var seg = function (line, on, id) {
return segsOf(line, ken, function (x) { return x.vraag ? 'q' : on && teVaak[x.naam] ? 'u' : ''; }, function (x) { return (e) => { if (e && e.stopPropagation) e.stopPropagation(); set({ menu: menu === 'ask:' + id + ':' + x.key ? null : 'ask:' + id + ':' + x.key }); }; });
};
var asksOf = function (pt) {
var cu = curOf(pt);
return p[pt.id] || !visible(pt) ? [] : asksIn(cu.text, ken).map(function (x) { return askOf(x, ken, act, K, function (to) {
act('“' + x.vraag + '” is nu ' + to, { c: put(c, pt.id, Object.assign({}, cu, { text: swapIn(cu.text, ken, function (y) { return y.key === x.key; }, to), aang: KEEP[cu.bron] ? true : cu.aang })) }, K);
}); });
};
// Where a whole day can go. The ⋯ menu lists the days, the type button in the header lists the same days by type.
var dagDoelen = function (k) {
return DAYS.filter(function (o) { return o.k !== k; }).map(function (o) {
var okk = canDay(k) && canDay(o.k), full = PARTS.some(function (x) { return x.k === o.k && !x.les && (curOf(x).text || p[x.id]); });
return { naam: cap(o.dag), dag: o.dag, type: planOf(o.k), cm: planCol(parsePlan(planOf(o.k)).t, !!o.weekend), sub: !okk ? 'moment' : full ? 'wisselen' : 'leeg', cls: okk ? 'mi' : 'mi off', go: okk ? () => swapDays(k, o.k) : () => set({ note: { text: momentNote(momentOn(k) ? k : o.k) }, undo: null, menu: null }) };
});
};
var partVals = function (pt, col) {
var id = pt.id, k = pt.k, d = dayOf(k), cu = curOf(pt), q = p[id], ed = editing === id, isProp = !!q && !ed;
var leeg = !cu.text && !q, pool = poolOf(pt), lbl = nameOf(pt), blok = cu.bron === 'blok';
var tag = { eigen: 'eigen WOD', moment: 'moment', blok: 'blok Accessoire' }[cu.bron] || '';
if (tag && cu.aang) tag += ', aangepast';
var notes = [];
if (cu.bron === 'eigen' && cu.text) notes.push(cu.naam + ' komt uit Eigen WODs. Wat je hier doet, geldt alleen voor deze dag.');
if (cu.bron === 'moment' && cu.text) notes.push(cu.naam + ' is een moment. Wat je hier doet, geldt alleen voor deze week.');
if (blok) notes.push('Komt uit blok Accessoire. Bewerk geldt alleen voor deze week. Sla je de week over, dan schuift het blok een week op, met de blokken erna. Het blok zelf pas je aan in Opzet.');
var dayMove = !pt.les, mode = dayMove ? moveMode : 'deel';
var partTargets = pt.les ? [] : PARTS.filter(function (o) { return o.slot === pt.slot && o.id !== id; });
var dis = { regen: !pool, pick: pt.slot === 'kracht', move: false, wis: leeg && !ed };
var st = isProp ? 'Voorstel' + (cu.text ? ', je eigen versie staat eronder' : '') : ed ? 'Wordt bewerkt' : leeg ? (pt.base.bron === 'blok' && !cu.weg ? 'Week overgeslagen, blok schuift op' : 'Leeg')
: ({ getypt: 'Vast', wodsmith: 'Vast, voorstel overgenomen', eigen: 'Eigen WOD ' + cu.naam, moment: 'Moment ' + DAYS.filter(function (x) { return x.moment && WODS[x.k].naam === cu.naam; }).map(function (x) { return x.moment; }).join(''), blok: 'Blok Accessoire' }[cu.bron] || 'Vast') + (cu.aang ? ', aangepast' : '');
var accept = function () {
var nc = q.as ? Object.assign({}, q.as) : { naam: '', text: propText(pt), bron: 'wodsmith' };
nc.voor = planOf(k);
act('Voorstel overgenomen: ' + low(lbl), { c: put(c, id, nc), p: put(p, id, undefined), last: q.i != null ? put(last, id, q.i) : last }, K);
};
var off = function (o) { return o ? 'mi off' : 'mi'; };
var write = function (t, pos) { set({ tpos: pos, c: put(c, id, t ? Object.assign({}, cu, { text: t, weg: false, voor: planOf(k), naam: KEEP[cu.bron] ? cu.naam : '', bron: KEEP[cu.bron] ? cu.bron : 'getypt', aang: KEEP[cu.bron] ? true : cu.aang }) : Object.assign({}, EMPTY, { voor: '' })) }); };
var help = typeHelp(cu.text, ed ? s.tpos : null, ken, function (t) { write(t, null); }, function () { set({ tpos: null }); });
var targets = pt.les ? DAYS.filter(function (o) { return o.k !== k; }).sort(function (a, b) { return !!lesOp(b.k, pt.r) - !!lesOp(a.k, pt.r); }).map(function (o) { var x = lesOp(o.k, pt.r); return { naam: x ? x.les : 'Vrije plek', sub: o.dag, cls: 'mi', go: () => swapLes(pt, o.k) }; }) : mode === 'dag' ? dagDoelen(k) : partTargets.map(function (o) {
var oc = curOf(o), od = dayOf(o.k), full = !!oc.text || !!p[o.id];
return { naam: cap(od.dag), sub: full ? 'wisselen' : 'leeg', cls: 'mi', go: () => {
var nc = put(put(c, id, Object.assign({}, oc, { weg: pt.slot === 'kracht' && !oc.text })), o.id, Object.assign({}, cu, { weg: false })), np = put(put(p, id, bevries(o)), o.id, bevries(pt));
act(full ? lbl + ' gewisseld met ' + od.dag : lbl + ' verplaatst naar ' + od.dag, { c: nc, p: np }, K);
} };
});
return {
id: id, kop: pt.les || '', hasKop: !!pt.les, kopLabel: 'Wissel ' + lbl, extra: !!pt.extra, moveKop: pt.les ? 'Wissel met' : 'Verplaats naar', dragHint: pt.les ? 'Of sleep de naam van de les naar een andere dag.' : 'Of sleep de kop van de dag naar een andere dag.',
dragStart: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); } set({ drag: k, dragLes: id, menu: null }); },
vastLabel: 'Zet op elke ' + d.dag, zetVast: () => act(pt.les + ' staat nu elke ' + d.dag + '. Aanpassen kan in Opzet, bij Lessen.', { les: les.map(function (y) { return y === pt ? Object.assign({}, y, { extra: false }) : y; }) }, K),
wegLabel: pt.extra ? 'Haal les weg' : 'Haal les weg, alleen deze week', haalWeg: () => act(lbl + ' weggehaald', { les: les.filter(function (y) { return y !== pt; }) }, K), show: visible(pt), partCls: isProp ? 'part prop' : 'part', menuLabel: 'Acties voor ' + low(lbl),
menuOpen: menu === 'menu:' + id, toggleMenu: toggle('menu:' + id), popCls: col < 4 ? 'pop pl' : 'pop',
pickOpen: menu === 'pick:' + id, togglePick: dis.pick ? () => {} : toggle('pick:' + id),
moveOpen: menu === 'move:' + id, toggleMove: dis.move ? () => {} : toggle('move:' + id),
hasModes: dayMove, segDag: mode === 'dag' ? 'on' : '', segDeel: mode === 'deel' ? 'on' : '', deelLabel: pt.slot === 'kracht' ? 'Alleen kracht/skill' : 'Alleen WOD',
setDag: () => set({ moveMode: 'dag' }), setDeel: () => set({ moveMode: 'deel' }),
moveNote: pt.les ? 'Je wisselt op dezelfde lesregel. De les gaat met inhoud mee.' : mode === 'dag' ? 'Type, kracht/skill en WOD gaan samen. De andere lessen van de dag blijven staan.' : 'Het type blijft staan. Past het onderdeel daar niet, dan krijg je een melding.',
eigen: EIGEN.map(function (e) { return { naam: e.naam, sub: e.sub, go: () => act(e.naam + ' staat nu op ' + d.dag, { c: put(c, id, { naam: e.naam, text: e.text, bron: 'eigen', voor: planOf(k) }), p: put(p, id, undefined) }, K) }; }),
targets: targets,
isVast: !!cu.text && !isProp && !ed, hasNaam: !!cu.naam, naam: cu.naam, hasTag: !!tag && !!cu.text && !isProp && !ed, tag: tag,
lines: cu.text.split('\n').map(function (l) { return seg(l, !pt.les && !blok, id); }), editLabel: 'Bewerk ' + low(lbl),
isProp: isProp, propText: propText(pt), hasUnder: isProp && !!cu.text, ownText: cu.text, ownOpen: !!open[id],
toggleOwn: () => set({ own: put(open, id, open[id] ? undefined : true) }), ownCls: open[id] ? 'chev' : 'chev rot',
accept: q ? accept : () => {},
regen: dis.regen ? () => {} : () => set({ p: put(p, id, { i: nextI(pt) }), editing: null, menu: null }),
reject: () => set({ p: put(p, id, undefined), last: q && q.i != null ? put(last, id, q.i) : last, menu: null }),
isEd: ed || leeg, isLeeg: leeg && !ed, draft: cu.text, rows: Math.max(3, cu.text.split('\n').length + (ed ? 1 : 0)), edLabel: lbl,
placeholder: pt.slot === 'kracht' ? 'Typ een lift of skill…' : pt.les ? 'Typ de les…' : 'Typ een WOD…',
hasEdNote: ed && !!KEEP[cu.bron], edNote: 'Alleen ' + (cu.bron === 'eigen' ? 'deze dag. ' + cu.naam + ' in Eigen WODs blijft gelijk.' : cu.bron === 'moment' ? 'deze week. ' + cu.naam + ' blijft een moment.' : 'deze week. Typ je een andere beweging, dan slaat het blok deze week over.'),
setDraft: (e) => write(e.target.value, e.target.selectionStart), hasSug: help.hasSug, sugs: help.sugs, key: help.key,
askOpen: asksOf(pt).filter(function (x) { return menu === 'ask:' + id + ':' + x.key; }),
focus: editOn(id, K), af: ed && s.af === id ? focusOnce : noFocus,
// The name stays while more than half of the named WOD's movements are left, so JADE never stands above a different workout.
blur: () => {
// Typed over the block, also when the field was emptied first. Other sets stay the block; another movement is the coach's own part and the block skips this week.
var was0 = ((s.esnap || {}).c || {})[id] || pt.base;
if (was0.bron === 'blok' && was0.text && cu.text !== was0.text) {
var typt = movesIn(cu.text, ken), zelfde = cu.text && (!typt.length || typt.some(function (n) { return movesIn(was0.naam, ken).indexOf(n) >= 0; }));
return set({ editing: null, esnap: null, c: put(c, id, zelfde ? Object.assign({}, was0, { text: cu.text, aang: true }) : Object.assign({}, cu, { naam: '', bron: cu.text ? 'getypt' : '', aang: false })), undo: { text: zelfde ? lbl + ' aangepast' : cu.text ? was0.naam + ' is vervangen. Blok Accessoire slaat week 20 over en schuift een week op.' : BLOK_OVER, snap: s.esnap || snapK() } });
}
var van = (cu.bron === 'eigen' || cu.bron === 'moment') && cu.aang && cu.text ? EIGEN.concat(WODS.do).filter(function (e) { return e.naam === cu.naam; })[0] : null, nu = movesIn(cu.text, ken), was = van ? movesIn(van.text, ken) : [];
if (!van || was.filter(function (n) { return nu.indexOf(n) >= 0; }).length > was.length / 2) return editOff(lbl + ' aangepast', K)();
set({ editing: null, esnap: null, c: put(c, id, Object.assign({}, cu, { naam: '', bron: 'getypt', aang: false })), undo: { text: cu.naam + ' is vervangen door je eigen WOD', snap: s.esnap || snapK() } });
},
addKr: () => set({ editing: k + '.kr', af: k + '.kr', esnap: snapK(), menu: null }), canKr: pt.slot === 'wod' && !visible(partOf(k + '.kr')),
edit: () => set({ editing: id, af: id, esnap: snapK(), c: q ? put(c, id, { naam: '', text: propText(pt), bron: 'getypt', voor: planOf(k) }) : c, p: put(p, id, undefined), menu: null }),
wisLabel: blok ? 'Sla week over' : 'Wis', wisDis: dis.wis ? 'true' : 'false', wisCls: off(dis.wis),
regenIb: dis.regen ? 'ib off' : 'ib', pickIb: dis.pick ? 'ib off' : 'ib', regenCls: off(dis.regen), regenDis: dis.regen ? 'true' : 'false', pickCls: off(dis.pick), pickDis: dis.pick ? 'true' : 'false', moveCls: off(dis.move), moveDis: dis.move ? 'true' : 'false',
wis: dis.wis ? () => {} : () => act(blok ? BLOK_OVER : lbl + ' gewist', { c: put(c, id, Object.assign({}, EMPTY, { voor: '' })), p: put(p, id, undefined) }, K),
hasNote: notes.length > 0, note: notes.join(' '),
status: st, label: pt.les || (pt.slot === 'kracht' ? 'Kracht/Skill' : 'WOD')
};
};

v.days = DAYS.map(function (d, i) {
var k = d.k, now = planOf(k), mo = momentOn(k), pl = parsePlan(plan[k] || d.plan), dw = warns.filter(function (w) { return w.k === k; });
var setPlan = function (f, t) { var l = planLabel(f, fitIn(tijdFor(f), t)); act(cap(d.dag) + ' is nu ' + l, { plan: put(plan, k, l), menu: menu }, K); };
var mine = PARTS.filter(function (q) { return q.k === k && !q.les; }).map(function (q) { return partVals(q, i); });
var kr = curOf(partOf(k + '.kr'));
var asks = []; PARTS.filter(function (q) { return q.k === k; }).forEach(function (q) { asks = asks.concat(asksOf(q)); });
var sleept = dragLes ? partOf(dragLes) : null, okDrop = drag && drag !== k && (!!sleept || (canDay(drag) && canDay(k)));
// A dragged lesson lands on its own row, wherever in the column the mouse is.
var celCls = function (r) { return 'col' + (r === 1 && sel === i ? ' sel' : '') + (r !== (sleept ? sleept.r : 1) ? '' : (drag === k ? ' drag' : '') + (over === k && drag && drag !== k ? (okDrop ? ' drop' : ' nodrop') : '')); };
return {
k: k, kort: d.kort, titel: d.titel, label: now, cm: planCol(pl.t, !!d.weekend), pin: mo, noPin: !mo,
cls: celCls(1), celCls: celCls,
typeOpen: menu === 'type:' + k, toggleType: toggle('type:' + k), typeLabel: 'Wissel type van ' + d.dag + ', nu ' + now, doelen: dagDoelen(k),
pick: () => set({ sel: sel === i ? null : i, menu: null }),
dragAttr: canDay(k) ? 'true' : 'false', dragTitle: canDay(k) ? 'Sleep om de les te verplaatsen' : d.moment + ' is een moment en blijft op deze dag.',
dragStart: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', k); } set({ drag: k, dragLes: null, menu: null }); },
dragOver: (e) => { if (e && e.preventDefault) e.preventDefault(); if (drag && over !== k) set({ over: k }); },
drop: (e) => { if (e && e.preventDefault) e.preventDefault(); if (!drag || drag === k) return set({ drag: null, over: null }); if (sleept) return swapLes(sleept, k); if (!okDrop) return set({ drag: null, over: null, undo: null, note: { text: momentNote(canDay(drag) ? k : drag) } }); swapDays(drag, k); },
warn: dw.length > 0, warns: dw, warnOpen: dw.length > 0 && menu === 'warn:' + k, toggleWarn: toggle('warn:' + k), popCls: i < 4 ? 'pop pl' : 'pop',
f: pl.f, t: pl.t, tOpts: optsOf(tijdFor(pl.f)), hint: planHint(pl.f),
setF: (e) => setPlan(e.target.value, pl.t), setT: (e) => setPlan(pl.f, e.target.value),
planNote: (d.moment && mo ? d.moment + ' is een moment. Kies je een dagtype, dan vervangt dat ' + d.moment + ' alleen deze week. ' : '') + 'Geldt alleen deze week. Template 5 heeft ' + d.plan + '.',
custom: !!plan[k], reset: () => act(cap(d.dag) + ' terug naar template', { plan: put(plan, k, undefined) }, K),
parts: mine.filter(function (q) { return q.show; }),
lessen: les.filter(function (q) { return q.k === k; }).sort(function (a, b) { return a.r - b.r; }).map(function (q) { return partVals(q, i); }),
dagtype: mo ? 'Moment ' + d.moment + ' (template: ' + d.plan + ')' : now + (plan[k] ? ', aangepast deze week' : ''),
blok: kr.bron === 'blok' && kr.text ? 'Accessoire, week 5 van 7' : partOf(k + '.kr').base.bron === 'blok' && !PARTS.some(function (q) { return curOf(q).bron === 'blok' && curOf(q).text; }) ? 'Accessoire, week overgeslagen' : 'Geen', bew: moves(k), asks: asks, hasAsks: asks.length > 0, krShow: !mo && i < 5 && (isShort(k) || pl.f === 'INT') && !visible(partOf(k + '.kr')), addKr: () => set({ editing: k + '.kr', af: k + '.kr', esnap: snapK(), menu: null }), krLabel: 'Voeg kracht/skill toe op ' + d.dag, askText: asks.length === 1 ? '1 beweging' : asks.length + ' bewegingen'
};
});
v.days.forEach(function (d) { d.all = d.parts.concat(d.lessen); });

// Row 2 and further. The first free place of a day offers "+ Les", so there is no limit on lessons.
var SOORT = [['50+', '50'], ['Powerlift', 'pl'], ['Oly', 'oly'], ['Ouder & kind', 'ok']];
LES.concat(les).forEach(function (x) { if (!SOORT.some(function (y) { return y[0] === x.les; })) SOORT.push([x.les, x.slot]); });
var voegLes = function (k, naam) {
naam = (naam || '').trim(); if (!naam) return;
var so = SOORT.filter(function (y) { return y[0].toLowerCase() === naam.toLowerCase(); })[0] || [cap(naam), 'vrij'], nr = (s.lesNr || 0) + 1, id = k + '.n' + nr;
var nl = les.concat([{ id: id, k: k, r: rijVrij(k), slot: so[1], les: so[0], extra: true, base: EMPTY }]);
act(so[0] + ' toegevoegd op ' + dayOf(k).dag, { les: nl, lesNr: nr, lesNaam: '', editing: id, af: id, esnap: Object.assign(snapK(), { les: nl }) }, K);
};
var rMax = DAYS.reduce(function (m, d) { return Math.max(m, rijVrij(d.k)); }, les.reduce(function (m, x) { return Math.max(m, x.r); }, 2));
v.rijen = [];
for (var rr = 2; rr <= rMax; rr++) v.rijen.push({ cellen: v.days.map(function (d) {
var x = lesOp(d.k, rr), hier = les.filter(function (y) { return y.k === d.k; });
return { k: d.k, cls: d.celCls(rr), dragOver: d.dragOver, drop: d.drop, lessen: x ? d.lessen.filter(function (q) { return q.id === x.id; }) : [],
plus: rijVrij(d.k) === rr, plusLabel: 'Voeg een les toe op ' + dayOf(d.k).dag, plusOpen: menu === 'les:' + d.k, togglePlus: () => set({ menu: menu === 'les:' + d.k ? null : 'les:' + d.k, lesNaam: '' }), popCls: d.popCls,
soorten: SOORT.filter(function (y) { return !hier.some(function (z) { return z.les === y[0]; }); }).map(function (y) { return { naam: y[0], go: () => voegLes(d.k, y[0]) }; }),
naam: s.lesNaam || '', setNaam: (e) => set({ lesNaam: e.target.value }), naamKey: (e) => { if (e.key === 'Enter') voegLes(d.k, s.lesNaam); }, voeg: () => voegLes(d.k, s.lesNaam) };
}) });
v.dragEnd = () => set({ drag: null, dragLes: null, over: null });
v.noteShow = !!s.note && !s.undo; v.noteText = s.note ? s.note.text : ''; v.closeNote = () => set({ note: null });

v.warns = warns; v.attShow = warns.length > 0; v.attLabel = warns.length === 1 ? '1 aandachtspunt' : warns.length + ' aandachtspunten';
v.attOpen = menu === 'att'; v.toggleAtt = toggle('att');
v.weekOpen = menu === 'week'; v.toggleWeek = toggle('week');
var props = Object.keys(p);
// Proposals never land in a lesson the coach has hidden.
var alleen = !!s.alleen;
v.fillEmpty = () => { var o = Object.assign({}, p), n = 0; PARTS.forEach(function (q) { if ((!alleen || !q.les) && poolOf(q) && !curOf(q).text && !o[q.id] && editing !== q.id) { o[q.id] = { i: nextI(q) }; n++; } }); act(n === 1 ? '1 voorstel toegevoegd' : n + ' voorstellen toegevoegd', { p: o }, K); };
v.acceptAll = () => { var nc = Object.assign({}, c), nl = Object.assign({}, last); props.forEach(function (id) { var pt = partOf(id), q = p[id]; var x = q.as ? Object.assign({}, q.as) : { naam: '', text: propText(pt), bron: 'wodsmith' }; x.voor = planOf(pt.k); nc[id] = x; if (q.i != null) nl[id] = q.i; }); act(props.length + ' voorstellen overgenomen', { c: nc, p: {}, last: nl }, K); };
v.rejectAll = () => act(props.length + ' voorstellen verworpen', { p: {} }, K);
v.propsCls = props.length ? 'mi' : 'mi off';
v.alleLessen = !alleen; v.segAlle = alleen ? '' : 'on'; v.segReg = alleen ? 'on' : ''; v.toonAlle = () => set({ alleen: false }); v.toonReg = () => set({ alleen: true, menu: null });
v.panelOpen = sel !== null; v.d = v.days[sel !== null ? sel : 0]; v.closePanel = () => set({ sel: null });
v.fOpts = optsOf(FOCUS_ALL);
