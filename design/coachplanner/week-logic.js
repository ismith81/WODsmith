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
zo: { naam: 'Buddy up', text: '3 x 10 min amrap\n1000 m row\n40 burpee box jumps\n30 push ups\nmax clean & jerks 70/50', bron: 'getypt', voor: 'Buddy' }
};
var PARTS = [];
DAYS.forEach(function (d) {
PARTS.push({ id: d.k + '.kr', k: d.k, slot: 'kracht', base: d.k === 'vr' ? { naam: 'Incline DB row', text: '5 x 8–12, 1 set every 2 min', bron: 'blok' } : EMPTY });
PARTS.push({ id: d.k + '.wod', k: d.k, slot: 'wod', base: WODS[d.k] || EMPTY });
});
PARTS.push(
{ id: 'ma.50', k: 'ma', slot: '50', les: '50+', van: 'ma.wod', base: { naam: '', text: '20 min amrap, buddy up\n20 lunges, 20 alt DB C&J\n20 goblet squats, 20 push ups', bron: 'afgeleid', vanText: EIGEN[0].text } },
{ id: 'ma.oly', k: 'ma', slot: 'oly', les: 'Powerlift / Oly', base: { naam: '', text: '15 min to find a 1RM bench press\nincline DB bench 4 x 8–12', bron: 'getypt' } },
{ id: 'wo.50', k: 'wo', slot: '50', les: '50+', base: { naam: '', text: '3 x 5 min amrap\n10 cal, 10 KB swings, 10 burpees\n1 min rest', bron: 'getypt' } },
{ id: 'wo.oly', k: 'wo', slot: 'oly', les: 'Powerlift / Oly', base: { naam: '', text: '24 min e2mom to a 1RM snatch', bron: 'getypt' } },
{ id: 'vr.50', k: 'vr', slot: '50', les: '50+', base: { naam: '', text: 'DB z press 4 x 8–12\n12 min amrap: 5 deadlifts,\n10 sit ups, 20 m sandbag carry', bron: 'getypt' } },
{ id: 'za.ok', k: 'za', slot: 'ok', les: 'Ouder & kind', base: { naam: '', text: 'Skill: KB swings\n12 min amrap: 20 KB swings,\n20 knee raises, 10 burpees\nGame: kat & muis', bron: 'getypt' } }
);
var K = ['c', 'p', 'plan', 'ign', 'last', 'ken'], ken = s.ken || {};
var c = s.c || {}, p = s.p || { 'di.wod': { i: 0 }, 'vr.wod': { i: 0 } }, plan = s.plan || {}, ign = s.ign || {}, last = s.last || {}, open = s.own || {};
var editing = s.editing || null, sel = s.sel == null ? null : s.sel, drag = s.drag || null, over = s.over || null, moveMode = s.moveMode || 'dag';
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
ma: ['20 min amrap\n5 power cleans 60/40\n10 front squats 60/40\n15 cal row', 'For time, 20 min cap\n21-15-9\nhang power snatches 40/30\noverhead squats 40/30\nbar facing burpees'],
di: ['A: 10 min emom\n1. max leg raises\n2. knee tuck hold 30–40 s\nB: for time 18-15-12-9-6-3\npower snatches 40/30\nthrusters 40/30\n15 min cap', 'A: 10 min emom\n1. 3–5 strict toes 2 bar\n2. 20 s hollow hold\nB: 12 min amrap\n10 DB snatches\n10 box jump overs\n10 toes 2 bar'],
wo: ['3 x 6 min amrap\n12 goblet squats 24/16\n12 box jumps\n12 cal bike\n2 min rest', '4 x 4 min amrap\n10 deadlifts 100/70\n15 wallballs\n2 min rest'],
do: ['10 x 1 min on, 1 min off\n15 cal assault bike', '8 rounds Tabata\nair squats / sit ups'],
vr: ['15 min amrap\n5 deadlifts 120/85\n10 HSPU\n20 double unders', '14 min amrap\n7 HSPU\n14 DB C&J\n21 lunges'],
za: isShort('za') ? ['12 min amrap\n12 toes 2 bar\n3 squat cleans 70/55\n200 m run', 'For time, 12 min cap\n50-40-30-20-10 double unders\ngoblet squats 24/16'] : ['In teams of 3, 40 min amrap\n400 m synch run\n15 burpees 2 target\n600 m ski\n30 burpees\n900 m row', 'Chipper, 35 min cap\n50 wallballs\n40 toes 2 bar\n30 box jumps\n20 deadlifts 120/85\n20 pull ups'],
zo: ['Buddy up, 30 min amrap\n800 m run samen\n30 wallballs\n20 KB swings 24/16\n10 pull ups', 'Buddy up, for time, 35 min cap\n100 cal row\n80 burpees\n60 thrusters 40/30\n40 pull ups'],
'50': ['20 min amrap, buddy up\n15 lunges, 15 alt DB C&J\n15 goblet squats, 15 knee push ups', '3 x 6 min amrap\n10 cal row, 10 KB deadlifts\n10 box step ups\n1 min rest'],
oly: ['15 min to find a heavy power clean\n3 x 3 front squats 80%', '10 min e2mom\n2 hang snatches + 1 OHS'],
ok: ['Skill: box jumps\n10 min amrap: 10 box jumps,\n10 sit ups, 5 burpees\nGame: estafette', 'Skill: wallballs\n3 rondes: 10 wallballs, 10 lunges\nGame: tikkertje']
};
var poolOf = function (pt) { return pt.slot === 'kracht' ? null : pt.slot === 'wod' ? POOL[pt.k] : POOL[pt.slot]; };
var propText = function (pt) { var q = p[pt.id]; if (!q) return ''; if (q.as) return q.as.text; var l = poolOf(pt); return l[q.i % l.length]; };
var shown = function (pt) { return p[pt.id] ? propText(pt) : curOf(pt).text; };
var nextI = function (pt) { var q = p[pt.id]; return ((q && q.i != null ? q.i : last[pt.id] != null ? last[pt.id] : -1) + 1) % poolOf(pt).length; };
var nameOf = function (pt) { var d = dayOf(pt.k).dag; return pt.les ? pt.les + ' op ' + d : pt.slot === 'kracht' ? 'Kracht op ' + d : 'WOD van ' + d; };
var visible = function (pt) { var cu = curOf(pt); return pt.slot !== 'kracht' || (!cu.weg && (!!cu.text || !!p[pt.id] || !!pt.base.text || editing === pt.id)); };
var KEEP = { eigen: 1, moment: 1, blok: 1 };
var snapK = function () { return { c: s.c, p: s.p, plan: s.plan, ign: s.ign, last: s.last, ken: s.ken }; };
var asProp = function (cu, text) { return { as: { naam: cu.naam, text: text, bron: cu.bron, aang: KEEP[cu.bron] ? true : cu.aang, voor: cu.voor, vanText: cu.vanText } }; };

// Whole day = dagtype + kracht + WOD. Other classes keep their weekday; a moment stays on its date.
var effPlan = function (k) { return plan[k] || dayOf(k).plan; };
var swapDays = function (a, b) {
var np = put(put(plan, a, effPlan(b) === dayOf(a).plan ? undefined : effPlan(b)), b, effPlan(a) === dayOf(b).plan ? undefined : effPlan(a));
var nc = Object.assign({}, c), npr = Object.assign({}, p);
['kr', 'wod'].forEach(function (sl) {
var A = partOf(a + '.' + sl), B = partOf(b + '.' + sl), ca = curOf(A), cb = curOf(B);
nc[A.id] = Object.assign({}, cb, { weg: sl === 'kr' && !cb.text }); nc[B.id] = Object.assign({}, ca, { weg: sl === 'kr' && !ca.text });
var pa = p[A.id], pb = p[B.id]; if (pb) npr[A.id] = pb; else delete npr[A.id]; if (pa) npr[B.id] = pa; else delete npr[B.id];
});
var full = PARTS.some(function (q) { return q.k === b && !q.les && (curOf(q).text || p[q.id]); });
act(cap(dayOf(a).dag) + (full ? ' en ' + dayOf(b).dag + ' gewisseld' : ' verplaatst naar ' + dayOf(b).dag), { c: nc, p: npr, plan: np, drag: null, over: null, note: null }, K);
};
var canDay = function (k) { return !dayOf(k).moment || !momentOn(k); };
var momentNote = function (k) { var d = dayOf(k); return d.moment + ' hoort bij ' + d.dag + '. Een dag met een moment verplaats je niet als geheel. De WOD zelf kan wel, via het ⋯ menu.'; };

var PU = 'push ups', wods = PARTS.filter(function (q) { return q.slot === 'wod'; });
var after = function (n) { return menu === 'att' && n > 1 ? 'att' : null; };
var warns = [];
var puParts = wods.filter(function (q) { return movesIn(shown(q), ken).indexOf(PU) >= 0; });
var puOn = puParts.length > 2 && puParts.length > (ign.pu || 0);
if (puOn) {
var fp = puParts[puParts.length - 1], fc = curOf(fp);
warns.push({ k: fp.k, title: 'Push ups staan er ' + puParts.length + ' keer in', text: puParts.map(function (q) { return dayOf(q.k).dag; }).join(', ') + '. Jouw regel is hoogstens 2.',
fixLabel: 'Stel ring rows voor op ' + dayOf(fp.k).dag, fix: function () { return { p: put(p, fp.id, asProp(fc, swapIn(shown(fp), ken, function (x) { return x.naam === PU; }, 'ring rows'))) }; }, ign: { pu: puParts.length } });
}
var murph = curOf(partOf('do.wod')).bron === 'moment' && !p['do.wod'] && momentOn('do');
if (!ign.long && murph && parsePlan(planOf('za')).t === '25–45') {
warns.push({ k: 'za', title: 'Twee lange stukken', text: 'Murph op donderdag en 25–45 op zaterdag. Je template heeft er één.', fixLabel: 'Maak zaterdag 8–15',
fix: function () { return { plan: put(plan, 'za', '8–15'), undo: { text: 'Zaterdag is nu 8–15', snap: snapK() } }; }, ign: { long: true } });
}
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
if (cu.bron !== 'afgeleid' || !q.van) return;
var src = curOf(partOf(q.van)).text, key = 'van:' + q.id + ':' + src;
if (src !== cu.vanText && !p[q.id] && !ign[key]) {
var o = {}; o[key] = true;
warns.push({ k: q.k, title: q.les + ' is gemaakt van de oude WOD', text: 'De WOD van ' + dayOf(partOf(q.van).k).dag + (src ? ' is gewijzigd.' : ' is gewist.'), fixLabel: 'Vraag nieuwe ' + q.les + ' versie',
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
return segsOf(line, ken, function (x) { return x.vraag ? 'q' : on && x.naam === PU ? 'u' : ''; }, function (x) { return (e) => { if (e && e.stopPropagation) e.stopPropagation(); set({ menu: menu === 'ask:' + id + ':' + x.key ? null : 'ask:' + id + ':' + x.key }); }; });
};
var asksOf = function (pt) {
var cu = curOf(pt);
return p[pt.id] || !visible(pt) ? [] : asksIn(cu.text, ken).map(function (x) { return askOf(x, ken, act, K, function (to) {
act('“' + x.vraag + '” is nu ' + to, { c: put(c, pt.id, Object.assign({}, cu, { text: swapIn(cu.text, ken, function (y) { return y.key === x.key; }, to), aang: KEEP[cu.bron] ? true : cu.aang })) }, K);
}); });
};
var moves = function (k) {
var out = [];
PARTS.filter(function (q) { return q.k === k && !q.les && visible(q); }).forEach(function (q) {
movesIn((q.slot === 'kracht' ? curOf(q).naam + '\n' : '') + shown(q), ken).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); });
});
return out.length ? out.join(', ') : 'Nog niets';
};

var partVals = function (pt, col) {
var id = pt.id, k = pt.k, d = dayOf(k), cu = curOf(pt), q = p[id], ed = editing === id, isProp = !!q && !ed;
var leeg = !cu.text && !q, pool = poolOf(pt), lbl = nameOf(pt), blok = cu.bron === 'blok';
var srcDag = pt.van ? dayOf(partOf(pt.van).k).dag : '';
var tag = { eigen: 'eigen WOD', moment: 'moment', blok: 'blok Accessoire', afgeleid: 'afgeleid van ' + srcDag }[cu.bron] || '';
if (tag && cu.aang) tag += ', aangepast';
var notes = [];
if (cu.bron === 'eigen' && cu.text) notes.push(cu.naam + ' komt uit Eigen WODs. Wat je hier doet, geldt alleen voor deze dag.');
if (cu.bron === 'moment' && cu.text) notes.push(cu.naam + ' is een moment. Wat je hier doet, geldt alleen voor deze week.');
if (blok) notes.push('Komt uit blok Accessoire. Bewerk geldt alleen voor deze week. Sla je de week over, dan schuift het blok een week op, met de blokken erna. Het blok zelf pas je aan in Opzet.');
if (cu.bron === 'afgeleid') notes.push('Afgeleid van de WOD van ' + srcDag + '.');
var dayMove = !pt.les, mode = dayMove ? moveMode : 'deel';
var partTargets = PARTS.filter(function (o) { return o.slot === pt.slot && o.id !== id; });
var dayTargets = DAYS.filter(function (o) { return o.k !== k; });
var dis = { regen: !pool, pick: pt.slot === 'kracht', move: !partTargets.length, wis: leeg && !ed };
var st = isProp ? 'Voorstel' + (cu.text ? ', je eigen versie staat eronder' : '') : ed ? 'Wordt bewerkt' : leeg ? (pt.base.bron === 'blok' && !cu.weg ? 'Week overgeslagen, blok schuift op' : 'Leeg')
: ({ getypt: 'Vast', wodsmith: 'Vast, voorstel overgenomen', eigen: 'Eigen WOD ' + cu.naam, moment: 'Moment ' + (cu.voor || ''), blok: 'Blok Accessoire', afgeleid: 'Afgeleid van ' + srcDag }[cu.bron] || 'Vast') + (cu.aang ? ', aangepast' : '');
var accept = function () {
var nc = q.as ? Object.assign({}, q.as) : { naam: '', text: propText(pt), bron: pt.van ? 'afgeleid' : 'wodsmith' };
nc.voor = planOf(k); if (nc.bron === 'afgeleid') nc.vanText = curOf(partOf(pt.van)).text;
act('Voorstel overgenomen: ' + low(lbl), { c: put(c, id, nc), p: put(p, id, undefined), last: q.i != null ? put(last, id, q.i) : last }, K);
};
var off = function (o) { return o ? 'mi off' : 'mi'; };
var write = function (t, pos) { set({ tpos: pos, c: put(c, id, t ? Object.assign({}, cu, { text: t, weg: false, voor: planOf(k), bron: KEEP[cu.bron] ? cu.bron : 'getypt', aang: KEEP[cu.bron] ? true : cu.aang }) : Object.assign({}, EMPTY, { voor: '' })) }); };
var help = typeHelp(cu.text, ed ? s.tpos : null, ken, function (t) { write(t, null); }, function () { set({ tpos: null }); });
var targets = mode === 'dag' ? dayTargets.map(function (o) {
var okk = canDay(k) && canDay(o.k), full = PARTS.some(function (x) { return x.k === o.k && !x.les && (curOf(x).text || p[x.id]); });
return { naam: cap(o.dag), sub: !okk ? 'moment' : full ? 'wisselen' : 'leeg', cls: okk ? 'mi' : 'mi off', go: okk ? () => swapDays(k, o.k) : () => set({ note: { text: momentNote(dayOf(k).moment && momentOn(k) ? k : o.k) }, undo: null, menu: null }) };
}) : partTargets.map(function (o) {
var oc = curOf(o), od = dayOf(o.k), full = !!oc.text || !!p[o.id];
return { naam: cap(od.dag), sub: full ? 'wisselen' : 'leeg', cls: 'mi', go: () => {
var nc = put(put(c, id, Object.assign({}, oc, { weg: pt.slot === 'kracht' && !oc.text })), o.id, Object.assign({}, cu, { weg: false })), np = put(put(p, id, p[o.id]), o.id, q);
act(full ? lbl + ' gewisseld met ' + od.dag : lbl + ' verplaatst naar ' + od.dag, { c: nc, p: np }, K);
} };
});
return {
id: id, kop: pt.les || '', hasKop: !!pt.les, show: visible(pt), partCls: isProp ? 'part prop' : 'part', menuLabel: 'Acties voor ' + low(lbl),
menuOpen: menu === 'menu:' + id, toggleMenu: toggle('menu:' + id), popCls: col < 4 ? 'pop pl' : 'pop',
pickOpen: menu === 'pick:' + id, togglePick: dis.pick ? () => {} : toggle('pick:' + id),
moveOpen: menu === 'move:' + id, toggleMove: dis.move ? () => {} : toggle('move:' + id),
hasModes: dayMove, segDag: mode === 'dag' ? 'on' : '', segDeel: mode === 'deel' ? 'on' : '', deelLabel: pt.slot === 'kracht' ? 'Alleen kracht' : 'Alleen WOD',
setDag: () => set({ moveMode: 'dag' }), setDeel: () => set({ moveMode: 'deel' }),
moveNote: mode === 'dag' ? 'Dagtype, kracht en WOD gaan samen. Andere lessen blijven op hun dag.' : 'Het dagtype blijft staan. Past het onderdeel daar niet, dan krijg je een melding.',
eigen: EIGEN.map(function (e) { return { naam: e.naam, sub: e.sub, go: () => act(e.naam + ' staat nu op ' + d.dag, { c: put(c, id, { naam: e.naam, text: e.text, bron: 'eigen', voor: planOf(k) }), p: put(p, id, undefined) }, K) }; }),
targets: targets,
isVast: !!cu.text && !isProp && !ed, hasNaam: !!cu.naam, naam: cu.naam, hasTag: !!tag && !!cu.text && !isProp && !ed, tag: tag,
lines: cu.text.split('\n').map(function (l) { return seg(l, puOn && pt.slot === 'wod', id); }), editLabel: 'Bewerk ' + low(lbl),
isProp: isProp, propText: propText(pt), hasUnder: isProp && !!cu.text, ownText: cu.text, ownOpen: !!open[id],
toggleOwn: () => set({ own: put(open, id, open[id] ? undefined : true) }), ownCls: open[id] ? 'chev' : 'chev rot',
accept: q ? accept : () => {},
regen: dis.regen ? () => {} : () => set({ p: put(p, id, { i: nextI(pt) }), editing: null, menu: null }),
reject: () => set({ p: put(p, id, undefined), last: q && q.i != null ? put(last, id, q.i) : last, menu: null }),
isEd: ed || leeg, isLeeg: leeg && !ed, draft: cu.text, rows: Math.max(3, cu.text.split('\n').length + (ed ? 1 : 0)), edLabel: lbl,
placeholder: pt.slot === 'kracht' ? 'Typ kracht of skill…' : 'Typ een WOD…',
hasEdNote: ed && !!KEEP[cu.bron], edNote: 'Alleen ' + (cu.bron === 'eigen' ? 'deze dag. ' + cu.naam + ' in Eigen WODs blijft gelijk.' : cu.bron === 'moment' ? 'deze week. ' + cu.naam + ' blijft een moment.' : 'deze week. Het blok blijft gelijk.'),
setDraft: (e) => write(e.target.value, e.target.selectionStart), hasSug: help.hasSug, sugs: help.sugs, key: help.key,
askOpen: asksOf(pt).filter(function (x) { return menu === 'ask:' + id + ':' + x.key; }),
focus: editOn(id, K), blur: editOff(lbl + ' aangepast', K),
edit: () => set({ editing: id, esnap: snapK(), c: q ? put(c, id, { naam: '', text: propText(pt), bron: 'getypt', voor: planOf(k) }) : c, p: put(p, id, undefined), menu: null }),
wisLabel: blok ? 'Sla week over' : 'Wis', wisDis: dis.wis ? 'true' : 'false', wisCls: off(dis.wis),
regenIb: dis.regen ? 'ib off' : 'ib', pickIb: dis.pick ? 'ib off' : 'ib', regenCls: off(dis.regen), regenDis: dis.regen ? 'true' : 'false', pickCls: off(dis.pick), pickDis: dis.pick ? 'true' : 'false', moveCls: off(dis.move), moveDis: dis.move ? 'true' : 'false',
wis: dis.wis ? () => {} : () => act(blok ? 'Week 20 overgeslagen. Accessoire loopt nu tot week 24, de blokken erna schuiven mee.' : lbl + ' gewist', { c: put(c, id, Object.assign({}, EMPTY, { voor: '' })), p: put(p, id, undefined) }, K),
hasNote: notes.length > 0, note: notes.join(' '),
status: st, label: pt.les || (pt.slot === 'kracht' ? 'Kracht' : 'WOD')
};
};

v.days = DAYS.map(function (d, i) {
var k = d.k, now = planOf(k), mo = momentOn(k), pl = parsePlan(plan[k] || d.plan), dw = warns.filter(function (w) { return w.k === k; });
var setPlan = function (f, t) { var l = planLabel(f, fitIn(tijdFor(f), t)); act(cap(d.dag) + ' is nu ' + l, { plan: put(plan, k, l) }, K); };
var mine = PARTS.filter(function (q) { return q.k === k && !q.les; }).map(function (q) { return partVals(q, i); });
var kr = curOf(partOf(k + '.kr'));
var asks = []; PARTS.filter(function (q) { return q.k === k; }).forEach(function (q) { asks = asks.concat(asksOf(q)); });
var okDrop = drag && drag !== k && canDay(drag) && canDay(k);
return {
k: k, kort: d.kort, titel: d.titel, label: now, cm: planCol(pl.t, !!d.weekend), pin: mo, noPin: !mo,
cls: 'col' + (sel === i ? ' sel' : '') + (drag === k ? ' drag' : '') + (over === k && drag && drag !== k ? (okDrop ? ' drop' : ' nodrop') : ''),
pick: () => set({ sel: sel === i ? null : i, menu: null }),
dragAttr: canDay(k) ? 'true' : 'false', dragTitle: canDay(k) ? 'Klik voor details, sleep om de dag te verplaatsen' : 'Klik voor details. ' + d.moment + ' is een moment en blijft op deze dag.',
dragStart: (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', k); } set({ drag: k, menu: null }); },
dragOver: (e) => { if (e && e.preventDefault) e.preventDefault(); if (drag && over !== k) set({ over: k }); },
drop: (e) => { if (e && e.preventDefault) e.preventDefault(); if (!drag || drag === k) return set({ drag: null, over: null }); if (!okDrop) return set({ drag: null, over: null, undo: null, note: { text: momentNote(canDay(drag) ? k : drag) } }); swapDays(drag, k); },
warn: dw.length > 0, warns: dw, warnOpen: dw.length > 0 && menu === 'warn:' + k, toggleWarn: toggle('warn:' + k), popCls: i < 4 ? 'pop pl' : 'pop',
f: pl.f, t: pl.t, tOpts: optsOf(tijdFor(pl.f)), hint: planHint(pl.f),
setF: (e) => setPlan(e.target.value, pl.t), setT: (e) => setPlan(pl.f, e.target.value),
planNote: (d.moment && mo ? d.moment + ' is een moment. Kies je een dagtype, dan vervangt dat ' + d.moment + ' alleen deze week. ' : '') + 'Geldt alleen deze week. Template 5 heeft ' + d.plan + '.',
custom: !!plan[k], reset: () => act(cap(d.dag) + ' terug naar template', { plan: put(plan, k, undefined) }, K),
parts: mine.filter(function (q) { return q.show; }),
lessen: PARTS.filter(function (q) { return q.k === k && q.les; }).map(function (q) { return partVals(q, i); }),
dagtype: mo ? 'Moment ' + d.moment + ' (template: ' + d.plan + ')' : now + (plan[k] ? ', aangepast deze week' : ''),
blok: kr.bron === 'blok' && kr.text ? 'Accessoire, week 5 van 7' : kr.bron === 'blok' ? 'Accessoire, week overgeslagen' : 'Geen', bew: moves(k), asks: asks, hasAsks: asks.length > 0, askText: asks.length === 1 ? '1 beweging' : asks.length + ' bewegingen'
};
});
v.days.forEach(function (d) { d.all = d.parts.concat(d.lessen); });
v.dragEnd = () => set({ drag: null, over: null });
v.noteShow = !!s.note && !s.undo; v.noteText = s.note ? s.note.text : ''; v.closeNote = () => set({ note: null });

v.warns = warns; v.attShow = warns.length > 0; v.attLabel = warns.length === 1 ? '1 aandachtspunt' : warns.length + ' aandachtspunten';
v.attOpen = menu === 'att'; v.toggleAtt = toggle('att');
v.weekOpen = menu === 'week'; v.toggleWeek = toggle('week');
var props = Object.keys(p);
v.fillEmpty = () => { var o = Object.assign({}, p), n = 0; PARTS.forEach(function (q) { if (poolOf(q) && !curOf(q).text && !o[q.id] && editing !== q.id) { o[q.id] = { i: ((last[q.id] != null ? last[q.id] : -1) + 1) % poolOf(q).length }; n++; } }); act(n === 1 ? '1 voorstel toegevoegd' : n + ' voorstellen toegevoegd', { p: o }, K); };
v.acceptAll = () => { var nc = Object.assign({}, c), nl = Object.assign({}, last); props.forEach(function (id) { var pt = partOf(id), q = p[id]; var x = q.as ? Object.assign({}, q.as) : { naam: '', text: propText(pt), bron: pt.van ? 'afgeleid' : 'wodsmith' }; x.voor = planOf(pt.k); if (x.bron === 'afgeleid') x.vanText = curOf(partOf(pt.van)).text; nc[id] = x; if (q.i != null) nl[id] = q.i; }); act(props.length + ' voorstellen overgenomen', { c: nc, p: {}, last: nl }, K); };
v.rejectAll = () => act(props.length + ' voorstellen verworpen', { p: {} }, K);
v.propsCls = props.length ? 'mi' : 'mi off';
var otherOpen = s.other !== false;
v.otherOpen = otherOpen; v.toggleOther = () => set({ other: !otherOpen }); v.chevCls = otherOpen ? 'chev' : 'chev rot';
v.panelOpen = sel !== null; v.d = v.days[sel !== null ? sel : 0]; v.closePanel = () => set({ sel: null });
v.fOpts = optsOf(FOCUS_ALL);
