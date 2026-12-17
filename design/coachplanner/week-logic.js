var put0 = function (o, k, val) { var n = Object.assign({}, o); n[k] = val; return n; };
var cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
// Movements switched off on the Bewegingen screen, with their replacement.
var OFF = Object.keys(ROW).filter(function (n) { return !ROW[n][4]; }).map(function (n) { return [n, ROW[n][3]]; });
// Every week keeps its own state in s.weken; the open week lives in s itself, so an undo only touches the week on screen.
var WK = ['c', 'p', 'plan', 'ign', 'last', 'les', 'delen'], K = WK.concat(['ken']), ken = s.ken || {}, wk = s.wk || NU;
var slice = function () { var o = {}; WK.forEach(function (x) { o[x] = s[x]; }); return o; };
var weken = put0(s.weken || {}, wk, slice()), jaar = jaarVan(weken);
var weekNr = function (n) { return weekVan(n, layout(jaar.skips.filter(function (x) { return x < n; }), jaar.force).occ); };
var W = weekNr(wk), DAYS = W.days, PARTS = W.parts, LES = W.les, blk = W.blok, blokNaam = blk ? blk.x.n : '';
// What the year looks like when this week drops out of the block.
var BLOK_OVER = '', blokOver = '';
if (blk) {
var voor = layout(jaar.skips.filter(function (x) { return x !== wk; }), jaar.force).blocks, na = layout(jaar.skips.filter(function (x) { return x !== wk; }).concat([wk]), jaar.force).blocks, bi = na.map(function (x) { return x.x; }).indexOf(blk.x);
BLOK_OVER = 'Week ' + wk + ' overgeslagen. ' + blokNaam + ' loopt nu tot week ' + na[bi].nz + (na.some(function (x, j) { return j !== bi && x.nz !== voor[j].nz; }) ? ', de blokken erna schuiven mee.' : '.');
blokOver = 'Blok ' + blokNaam + ' slaat week ' + wk + ' over en schuift een week op.';
}
var les = s.les || LES;
PARTS = PARTS.concat(les);
// A lesson has parts. delen holds their order per lesson: K is the part a block fills, M the first part, d1, d2… what the coach added. The key is the day for the first lesson and the id for the others, so added parts follow a lesson that moves.
var delen = s.delen || {};
var volgVan = function (key) { return delen[key] || ['K', 'M']; };
les.forEach(function (x) { PARTS.push({ id: x.id + '.kr', k: x.k, r: x.r, les: x.les, slot: 'kracht', van: x.id, base: EMPTY }); });
Object.keys(delen).forEach(function (key) {
var L = KS.indexOf(key) >= 0 ? { k: key } : les.filter(function (x) { return x.id === key; })[0];
if (L) delen[key].forEach(function (x) { if (x !== 'K' && x !== 'M') PARTS.push({ id: x, k: L.k, r: L.r, les: L.les, slot: 'deel', van: key, base: EMPTY }); });
});
var lesKey = function (pt) { return pt.van || (pt.les ? pt.id : pt.k); };
var letter = function (pt) { return pt.slot === 'deel' ? pt.id : pt.slot === 'kracht' ? 'K' : 'M'; };
var delenVan = function (key) { var dag = KS.indexOf(key) >= 0; return volgVan(key).map(function (x) { return partOf(x === 'K' ? key + '.kr' : x === 'M' ? key + (dag ? '.wod' : '') : x); }); };
var c = s.c || {}, p = s.p || W.p, plan = s.plan || {}, ign = s.ign || {}, last = s.last || {}, open = s.own || {};
var editing = s.editing || null, sel = s.sel == null ? null : s.sel, sleepLes = s.sleepLes || null, over = s.over || null, moveMode = s.moveMode || 'dag';
var put = function (o, k, val) { var n = Object.assign({}, o); if (val === undefined) delete n[k]; else n[k] = val; return n; };
var low = function (x) { return x.charAt(0).toLowerCase() + x.slice(1); };
var dayOf = function (k) { return DAYS.filter(function (d) { return d.k === k; })[0]; };
var partOf = function (id) { return PARTS.filter(function (q) { return q.id === id; })[0]; };
var momentOn = function (k) { return !plan[k] && !!dayOf(k).moment; };
var planOf = function (k) { return plan[k] || dayOf(k).moment || dayOf(k).plan; };
var curOf = function (pt) { return c[pt.id] || pt.base; };
var isDicht = function (k) { return !!dayOf(k).dicht && momentOn(k); };
// Every lesson of the week on its place, whatever the row. The first row is known by its day, the others by their id. A moment holds its place.
var LL = [];
DAYS.forEach(function (d) { if (!isDicht(d.k) && planOf(d.k) !== GEEN) LL.push({ key: d.k, k: d.k, r: 1, type: planOf(d.k), pin: momentOn(d.k) }); });
les.forEach(function (x) { if (!isDicht(x.k)) LL.push({ key: x.id, k: x.k, r: x.r, type: x.les, pin: false, extra: !!x.extra }); });
var lesVan = function (key) { return LL.filter(function (l) { return l.key === key; })[0]; };
var opPlaats = function (k, r) { return LL.filter(function (l) { return l.k === k && l.r === r; })[0]; };
var rijVrij = function (k) { var n = 1; while (opPlaats(k, n)) n++; return n; };
var typeVanDeel = function (pt) { return pt.les || planOf(pt.k); };
var telt = function (l) { return l.pin || isWod(l.type); };
var deelTelt = function (pt) { return pt.les ? isWod(pt.les) : momentOn(pt.k) || isWod(planOf(pt.k)); };
var POOL = {
'OLY': ['10 min amrap\n5 power cleans 60/40\n10 DB snatches\n15 air squats', '5 rounds for time, 12 min cap\n10 hang power cleans 50/35\n10 burpees over bar'],
'OLY lang': ['20 min amrap\n5 power cleans 60/40\n10 front squats 60/40\n15 cal row', 'For time, 20 min cap\n21-15-9\nhang power snatches 40/30\noverhead squats 40/30\nbar facing burpees'],
'GYM': ['A: 10 min emom\n1. max leg raises\n2. knee tuck hold 30–40 s\nB: for time 18-15-12-9-6-3\npower snatches 40/30\nthrusters 40/30\n15 min cap', 'A: 10 min emom\n1. 3–5 strict toes 2 bar\n2. 20 s hollow hold\nB: 12 min amrap\n10 DB snatches\n10 box jump overs\n10 toes 2 bar'],
'GYM lang': ['30 min emom\n1. 12 cal row\n2. 10 toes 2 bar\n3. 8 HSPU\n4. 40 double unders\n5. rest', '4 rounds, 32 min cap\n600 m run\n15 HSPU\n20 knee raises\n3 rope climbs'],
'LBS': ['3 x 6 min amrap\n12 goblet squats 24/16\n12 box jumps\n12 cal bike\n2 min rest', '4 x 4 min amrap\n10 deadlifts 100/70\n15 wallballs\n2 min rest'],
'INT': ['10 x 1 min on, 1 min off\n15 cal assault bike', '8 rounds Tabata\nair squats / sit ups'],
'UBS': ['15 min amrap\n5 deadlifts 120/85\n10 HSPU\n20 double unders', '14 min amrap\n7 HSPU\n14 DB C&J\n21 lunges'],
'Geen focus': ['12 min amrap\n12 toes 2 bar\n3 squat cleans 70/55\n200 m run', 'For time, 12 min cap\n50-40-30-20-10 double unders\ngoblet squats 24/16'],
'Geen focus lang': ['In teams of 3, 40 min amrap\n400 m synch run\n15 burpees 2 target\n600 m ski\n30 burpees\n900 m row', 'Chipper, 35 min cap\n50 wallballs\n40 toes 2 bar\n30 box jumps\n20 deadlifts 120/85\n20 pull ups'],
'Buddy': ['Buddy up, 30 min amrap\n800 m run samen\n30 wallballs\n20 KB swings 24/16\n10 pull ups', 'Buddy up, for time, 35 min cap\n100 cal row\n80 burpees\n60 thrusters 40/30\n40 pull ups'],
'50': ['20 min amrap, buddy up\n15 lunges, 15 alt DB C&J\n15 goblet squats, 15 knee push ups', '3 x 6 min amrap\n10 cal row, 10 KB deadlifts\n10 box step ups\n1 min rest'],
pl: ['Back squat 5-5-5-5-5\n1 set every 2 min\nbulgarian split squats 3 x 10', 'Deadlift 5-5-5-5-5\n1 set every 2 min\ngorilla row 4 x 10'],
oly: ['15 min to find a heavy power clean\n3 x 3 front squats 80%', '10 min e2mom\n2 hang snatches + 1 OHS'],
ok: ['Skill: box jumps\n10 min amrap: 10 box jumps,\n10 sit ups, 5 burpees\nGame: estafette', 'Skill: wallballs\n3 rondes: 10 wallballs, 10 lunges\nGame: tikkertje']
};
// The part that belongs to the block, also when the block skips this week.
var isBlok = function (pt) { var cu = curOf(pt); return pt.slot === 'kracht' && (cu.bron === 'blok' || (!cu.text && pt.base.bron === 'blok')); };
// The pool follows the type, so a day that became UBS gets UBS proposals. A closed day gets none.
var poolOf = function (pt) {
if (isBlok(pt) || isDicht(pt.k)) return null;
var naam = pt.les || effPlan(pt.k), sp = SPEC.filter(function (x) { return x.naam === naam; })[0];
if (sp) return POOL[sp.slot];
if (!isWod(naam)) return null;
var t = parsePlan(naam); return (/^(15|25)/.test(t.t) && POOL[t.f + ' lang']) || POOL[t.f];
};
var propText = function (pt) { var q = p[pt.id]; if (!q) return ''; if (q.as) return q.as.text; var l = poolOf(pt); return l[q.i % l.length]; };
// A proposal that changes day keeps the text the coach saw.
var bevries = function (pt) { var q = p[pt.id]; return !q || q.as ? q : { as: { naam: '', text: propText(pt), bron: 'wodsmith' } }; };
var shown = function (pt) { return p[pt.id] ? propText(pt) : curOf(pt).text; };
// The next proposal, by preference one that stays within the coach's limit per movement.
var nextI = function (pt) {
var q = p[pt.id], l = poolOf(pt), al = q ? l.indexOf(propText(pt)) : -1, nu = al >= 0 ? al : last[pt.id] != null ? last[pt.id] : -1, i, j;
// Not the same text twice in one lesson.
var dubbel = function (x) { return delenVan(lesKey(pt)).some(function (o) { return o !== pt && shown(o) === x; }); };
for (j = 1; j < l.length + (nu < 0 ? 1 : 0); j++) { i = (nu + j) % l.length; if (dubbel(l[i])) continue; if (!deelTelt(pt) || movesIn(l[i], ken).every(function (n) { return DAYS.filter(function (d) { return d.k !== pt.k && movesOf(d.k, true).indexOf(n) >= 0; }).length < MAX_KEER; })) return i; }
return (nu + 1) % l.length;
};
var vol = function (pt) { return !!curOf(pt).text || !!p[pt.id]; };
// An empty part shows only where there is something to say: a skipped block, or a lesson without any other part.
var visible = function (pt) {
if (vol(pt) || editing === pt.id || menu === 'pick:' + pt.id) return true;
if (pt.slot !== 'deel' && pt.slot !== 'kracht') return !delenVan(lesKey(pt)).some(function (o) { return o.slot === 'deel' && visible(o); });
return pt.slot === 'kracht' && !curOf(pt).weg && !!pt.base.text;
};
var zichtbaar = function (key) { return delenVan(key).filter(visible); };
// A lesson with one part is just the lesson. With more parts each one has its number.
var deelNaam = function (pt) { var z = zichtbaar(lesKey(pt)); return z.length < 2 ? '' : 'Deel ' + (z.indexOf(pt) + 1); };
var lesNaam = function (pt) { return typeVanDeel(pt) + ' op ' + dayOf(pt.k).dag; }, naamLes = function (l) { return l.type + ' op ' + dayOf(l.k).dag; };
// "WOD van maandag" is clear while it is the only WOD of that day. Otherwise the lesson type says which one.
var enige = function (pt) { return !pt.les && deelTelt(pt) && LL.filter(function (l) { return l.k === pt.k && telt(l); }).length === 1; };
var nameOf = function (pt) { var d = dayOf(pt.k).dag, n = deelNaam(pt); return isBlok(pt) ? 'Blok ' + blokNaam + ' op ' + d : !enige(pt) ? (n ? n + ' van ' : '') + lesNaam(pt) : n ? n + ' op ' + d : 'WOD van ' + d; };
var KEEP = { eigen: 1, moment: 1, blok: 1 };
var snapK = function () { return { c: s.c, p: s.p, plan: s.plan, ign: s.ign, last: s.last, ken: s.ken, les: s.les, delen: s.delen }; };
var asProp = function (cu, text) { return { as: { naam: cu.naam, text: text, bron: cu.bron, aang: KEEP[cu.bron] ? true : cu.aang, voor: cu.voor } }; };

// The first lesson = type + all its parts. The other lessons of the day stay; a moment stays on its date.
var effPlan = function (k) { return plan[k] || dayOf(k).plan; };
// The template needs no own value, unless it keeps a moment away.
var eigenPlan = function (k, l) { return l === dayOf(k).plan && !dayOf(k).moment ? undefined : l; };
var ruilTekst = function (A, B, k, r) { return naamLes(A) + (B ? ' gewisseld met ' + naamLes(B) : A.k === k ? ' is nu les ' + r : ' verplaatst naar ' + dayOf(k).dag); };
var swapDays = function (a, b) {
var np = put(put(plan, a, eigenPlan(a, effPlan(b))), b, eigenPlan(b, effPlan(a)));
var nc = Object.assign({}, c), npr = Object.assign({}, p);
['kr', 'wod'].forEach(function (sl) {
var A = partOf(a + '.' + sl), B = partOf(b + '.' + sl), ca = curOf(A), cb = curOf(B);
nc[A.id] = Object.assign({}, cb, { weg: sl === 'kr' && !cb.text }); nc[B.id] = Object.assign({}, ca, { weg: sl === 'kr' && !ca.text });
var pa = bevries(A), pb = bevries(B); if (pb) npr[A.id] = pb; else delete npr[A.id]; if (pa) npr[B.id] = pa; else delete npr[B.id];
});
act(ruilTekst(lesVan(a), opPlaats(b, 1), b, 1), { c: nc, p: npr, plan: np, delen: put(put(delen, a, delen[b]), b, delen[a]), sleepLes: null, over: null, note: null }, K);
};
var momentNote = function (k) { var d = dayOf(k); return d.dicht ? cap(d.dag) + ' is dicht, ' + d.dicht + '. Open de dag eerst als er toch les is.' : d.moment + ' hoort bij ' + d.dag + '. Die les verplaats je niet als geheel. De inhoud kan wel, via het ⋯ menu.'; };
// Every lesson can go to every place of the week. It swaps with the lesson that stands there, or takes the first free place of that day.
var landing = function (k, r) { return opPlaats(k, r) ? r : rijVrij(k); };
// Why a lesson cannot go there, or nothing when it can.
var magLes = function (key, k, r) {
var A = lesVan(key), B = opPlaats(k, r);
return A.pin ? momentNote(A.k) : isDicht(k) || (B && B.pin) ? momentNote(k) : '';
};
var zetLes = function (key, k, r) {
var A = lesVan(key), B = opPlaats(k, r), nee = magLes(key, k, r), klaar = { sleepLes: null, over: null, note: null };
if (A === B) return set(klaar);
if (nee) return set(Object.assign(klaar, { undo: null, menu: null, note: { text: nee } }));
r = landing(k, r);
if (A.r === 1 && r === 1) return swapDays(A.k, k);
var tekst = ruilTekst(A, B, k, r);
if (A.r > 1 && r > 1) return act(tekst, Object.assign(klaar, { les: les.map(function (y) { return y.id === A.key ? Object.assign({}, y, { k: k, r: r }) : B && y.id === B.key ? Object.assign({}, y, { k: A.k, r: A.r }) : y; }) }), K);
// Between the first row and another one the content moves, because the first row is tied to its day. eerst goes down, lager comes up.
var eerst = A.r === 1 ? A : B, lager = A.r === 1 ? B : A, d = A.r === 1 ? A.k : k, plek = A.r === 1 ? { k: k, r: r } : { k: A.k, r: A.r }, nr = (s.lesNr || 0) + 1, id = d + '.n' + nr;
var pak = function (l) { return l && [partOf(l.key + '.kr'), wodVan(l)].map(function (q) { return { c: curOf(q), p: bevries(q) }; }); };
var pe = pak(eerst), pl = pak(lager), nc = Object.assign({}, c), np = Object.assign({}, p), nd = Object.assign({}, delen), nl = les.slice();
var leg = function (doel, h) { doel.forEach(function (i, j) { var x = h ? h[j] : { c: EMPTY }; nc[i] = Object.assign({}, x.c, { weg: !j && !x.c.text }); if (x.p) np[i] = x.p; else delete np[i]; }); };
if (lager) { nl = nl.filter(function (y) { return y.id !== lager.key; }); [lager.key, lager.key + '.kr'].forEach(function (i) { delete nc[i]; delete np[i]; }); delete nd[lager.key]; }
if (eerst) { nl.push({ id: id, k: plek.k, r: plek.r, slot: 'les', les: eerst.type, base: EMPTY }); leg([id + '.kr', id], pe); if (delen[d]) nd[id] = delen[d]; }
leg([d + '.kr', d + '.wod'], pl); if (lager && delen[lager.key]) nd[d] = delen[lager.key]; else delete nd[d];
act(tekst, Object.assign(klaar, { c: nc, p: np, delen: nd, les: nl, lesNr: nr, plan: put(plan, d, eigenPlan(d, lager ? lager.type : GEEN)) }), K);
};
var wodVan = function (l) { return partOf(l.r === 1 ? l.k + '.wod' : l.key); };
// Another type on the same place. The content stays, a warning tells when it no longer fits.
var zetType = function (l, naam) { return l.r === 1 ? { plan: put(plan, l.k, eigenPlan(l.k, naam)) } : { les: les.map(function (y) { return y.id === l.key ? Object.assign({}, y, { les: naam }) : y; }) }; };
var plekNaam = function (l) { return l.r === 1 ? cap(dayOf(l.k).dag) : 'Les ' + l.r + ' op ' + dayOf(l.k).dag; };
var isBlokVol = function (q) { return curOf(q).bron === 'blok' && !!curOf(q).text; };
var weg = function (l) {
var ds = delenVan(l.key), nc = Object.assign({}, c), np = Object.assign({}, p), over = ds.some(isBlokVol) && !PARTS.some(function (q) { return ds.indexOf(q) < 0 && isBlokVol(q); });
ds.forEach(function (q) { delete np[q.id]; if (l.r === 1 && q.slot !== 'deel') nc[q.id] = Object.assign({}, EMPTY, { weg: true }); else delete nc[q.id]; });
return { tekst: naamLes(l) + ' weggehaald' + (over ? '. ' + BLOK_OVER : ''), patch: Object.assign({ c: nc, p: np, delen: put(delen, l.key, undefined) }, l.r === 1 ? { plan: put(plan, l.k, GEEN) } : { les: les.filter(function (y) { return y.id !== l.key; }) }) };
};

// The coach adds a part to a lesson with "+ Deel". It stands under the others until the coach puts it higher.
var deelNr = (s.deelNr || 0) + 1, zonder = function (key, id) { return put(delen, key, volgVan(key).filter(function (x) { return x !== id; })); };
var kanDeel = function (key) { var z = zichtbaar(key); return !z.some(function (q) { return editing === q.id || (!vol(q) && q.slot !== 'kracht'); }); };
var voegDeel = function (key) { var id = 'd' + deelNr; set({ delen: put(delen, key, volgVan(key).concat([id])), deelNr: deelNr, editing: id, af: id, esnap: snapK(), menu: null, undo: null }); };
var schuif = function (pt, stap) {
var key = lesKey(pt), z = zichtbaar(key), o = z[z.indexOf(pt) + stap], a = letter(pt), b = letter(o);
act(nameOf(pt) + ' staat nu ' + (stap < 0 ? 'hoger' : 'lager'), { delen: put(delen, key, volgVan(key).map(function (x) { return x === a ? b : x === b ? a : x; })) }, K);
};
// What is left when one part goes: an added part disappears, a fixed place stays empty.
var haalUit = function (pt) { return { c: put(c, pt.id, pt.slot === 'deel' ? undefined : Object.assign({}, EMPTY, { voor: '' })), p: put(p, pt.id, undefined), delen: pt.slot === 'deel' ? zonder(pt.van, pt.id) : delen }; };
// Puts a letter before or after another part of the same lesson, or at the end.
var opPlek = function (l, x, bij, na) { var n = l.filter(function (y) { return y !== x; }), i = bij ? n.indexOf(bij) : -1; n.splice(i < 0 ? n.length : i + (na ? 1 : 0), 0, x); return n; };
var vrijeM = function (key) { return !delenVan(key).some(function (q) { return q.slot !== 'kracht' && vol(q); }); };
// A block part only goes to a WOD, and swaps with a block part that stands there.
var magNaar = function (pt, key) { var l = lesVan(key); return !!l && (key === lesKey(pt) || !isBlok(pt) || telt(l)); };
var naarLes = function (pt, key, bij, na) {
var van = lesKey(pt), naar = partOf(key + '.wod') || partOf(key), tekst = nameOf(pt) + ' verplaatst naar ' + (!enige(naar) ? lesNaam(naar) : dayOf(naar.k).dag), klaar = { deelNr: deelNr, sleepDeel: null, opDeel: null };
if (van === key) return act(nameOf(pt) + ' verplaatst', Object.assign(klaar, { delen: put(delen, key, opPlek(volgVan(key), letter(pt), bij, na)) }), K);
if (isBlok(pt)) {
var o = partOf(key + '.kr'), oc = curOf(o), ruil = !!oc.text;
return act(ruil ? nameOf(pt) + ' gewisseld met ' + (o.les ? lesNaam(o) : dayOf(o.k).dag) : tekst, Object.assign(klaar, { c: put(put(c, pt.id, Object.assign({}, oc, { weg: !ruil })), o.id, Object.assign({}, curOf(pt), { weg: false })), p: put(put(p, pt.id, bevries(o)), o.id, undefined), delen: ruil || !bij ? delen : put(delen, key, opPlek(volgVan(key), 'K', bij, na)) }), K);
}
var h = haalUit(pt), x = vrijeM(key) ? 'M' : 'd' + deelNr, id = x === 'M' ? naar.id : x;
act(tekst, Object.assign(klaar, { c: put(h.c, id, Object.assign({}, curOf(pt), { weg: false })), p: put(h.p, id, bevries(pt)), delen: x === 'M' && (!bij || bij === 'M') ? h.delen : put(h.delen, key, opPlek(h.delen[key] || volgVan(key), x, bij, na)) }), K);
};
// Dragging a part: opDeel is where it would land, a part and the side of it.
var sleepDeel = s.sleepDeel ? partOf(s.sleepDeel) : null, opDeel = s.opDeel || null;
var landt = function (q, na) {
var key = lesKey(q), a = letter(sleepDeel);
if (q === sleepDeel || !magNaar(sleepDeel, key)) return null;
if (key === lesKey(sleepDeel)) { var z = zichtbaar(key).map(letter); if (opPlek(z, a, letter(q), na).join() === z.join()) return null; }
// In an empty place, or on a block part that swaps, the whole part is the target.
return { id: q.id, na: na, heel: !vol(q) || (isBlok(sleepDeel) && isBlok(q)) };
};
var zetOp = function (o) { if (JSON.stringify(o) !== JSON.stringify(opDeel)) set({ opDeel: o }); };
var deelOver = function (q, na) { return function (e) { if (!sleepDeel) return; e.stopPropagation(); var o = landt(q, na == null ? onder(e) : na); if (o) e.preventDefault(); zetOp(o); }; };
var onder = function (e) { var b = e.currentTarget.getBoundingClientRect(); return e.clientY > b.top + b.height / 2; };
var deelDrop = function (q, na) { return function (e) { if (!sleepDeel) return; e.stopPropagation(); e.preventDefault(); var o = landt(q, na == null ? onder(e) : na); if (!o) return set({ sleepDeel: null, opDeel: null }); naarLes(sleepDeel, lesKey(q), letter(q), o.na); }; };
// Next to the parts of a lesson, the part lands under the last one.
var laatste = function (key) { return zichtbaar(key).slice(-1)[0]; };
// A place takes a part for the lesson that stands there, or a whole lesson.
var celOver = function (k, r) { return function (e) {
var l = opPlaats(k, r);
if (sleepDeel) return l ? deelOver(laatste(l.key), true)(e) : zetOp(null);
if (!sleepLes) return;
if (e && e.preventDefault) e.preventDefault();
var m = k + landing(k, r); if (over !== m) set({ over: m });
}; };
var celDrop = function (k, r) { return function (e) {
var l = opPlaats(k, r);
if (sleepDeel && l) return deelDrop(laatste(l.key), true)(e);
if (e && e.preventDefault) e.preventDefault();
if (sleepDeel) return set({ sleepDeel: null, opDeel: null });
if (sleepLes) zetLes(sleepLes, k, r);
}; };
var lesStart = function (key) { return function (e) { if (e && e.stopPropagation) e.stopPropagation(); if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', key); } set({ sleepLes: key, sleepDeel: null, opDeel: null, menu: null }); }; };

var after = function (n) { return menu === 'att' && n > 1 ? 'att' : null; };
// With tel, only what counts for the weekly maximum: a block repeats its movement on purpose.
var movesOf = function (k, tel) {
var out = [];
PARTS.filter(function (q) { return q.k === k && deelTelt(q) && visible(q) && !(tel && curOf(q).bron === 'blok'); }).forEach(function (q) {
movesIn((q.slot === 'kracht' ? curOf(q).naam + '\n' : '') + shown(q), ken).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); });
});
return out;
};
var moves = function (k) { return movesOf(k).join(', ') || 'Nog niets'; };
var dagen = function (ks, extra) { return ks.map(function (k) { return dayOf(k).dag + (extra ? extra(k) : ''); }).join(', ').replace(/, ([^,]*)$/, ' en $1'); };
var aantal = function (n) { return ['', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven'][n]; };
// Where a movement stands on a day, the first part before an added one. A block part does not count.
var deelMet = function (k, n) { var l = PARTS.filter(function (q) { return q.k === k && deelTelt(q) && visible(q) && curOf(q).bron !== 'blok' && movesIn(shown(q), ken).indexOf(n) >= 0; }); return l.filter(function (q) { return letter(q) === 'M'; })[0] || l[0]; };
// Sets a new type for one lesson. The coach's own WOD then no longer fits, so a proposal goes on top of it.
var replan = function (l, label) {
var w = wodVan(l), own = curOf(w), patch = Object.assign(zetType(l, label), { undo: { text: plekNaam(l) + ' is nu ' + label, snap: snapK() } });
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
var inWod = ks.filter(function (k) { return letter(deelMet(k, n)) === 'M'; }), vrij = inWod.filter(function (k) { return deelMet(k, n).les || !momentOn(k); });
var k = (vrij.length ? vrij : inWod.length ? inWod : ks).slice(-1)[0], pt = deelMet(k, n), naar = SWAP[n], kan = naar && (perDag[naar] || []).length < MAX_KEER;
warns.push({ k: k, title: cap(n) + (/s$/.test(n) && !/press$/.test(n) ? ' staan' : ' staat') + ' er ' + ks.length + ' keer in', text: cap(dagen(ks)) + '. Jouw regel is hoogstens ' + MAX_KEER + '.',
fixLabel: !inWod.length ? 'Bewerk ' + low(nameOf(pt)) : kan ? 'Stel ' + schrijf(naar) + ' voor op ' + dayOf(k).dag : 'Vraag voorstel voor ' + dayOf(k).dag,
fix: function () { return !inWod.length ? { editing: pt.id, af: pt.id, esnap: snapK() } : { p: put(p, pt.id, kan ? asProp(curOf(pt), swapIn(shown(pt), ken, function (x) { return x.naam === n; }, schrijf(naar))) : { i: nextI(pt) }) }; }, ign: o });
});

// Rule 2: every focus once from Monday to Friday. A moment may cost a focus, so only doubles are reported.
// With more WODs than days a focus comes back by itself, so a double also needs a focus that is missing.
var DW = DAYS.slice(0, 5), WE = DAYS.slice(5), wodsIn = function (g) { return LL.filter(function (l) { return telt(l) && g.some(function (d) { return d.k === l.k; }); }); };
var focusVan = function (l) { return l.pin ? '' : parsePlan(l.type).f; }, uniek = function (ls) { return ls.map(function (l) { return l.k; }).filter(function (k, i, a) { return a.indexOf(k) === i; }); };
var maakTekst = function (l, label) { return 'Maak ' + (l.r === 1 ? '' : 'les ' + l.r + ' op ') + dayOf(l.k).dag + ' ' + label; };
FOCUS_WEEK.forEach(function (f) {
var ls = wodsIn(DW).filter(function (l) { return focusVan(l) === f; }), key = 'focus:' + f + ':' + ls.map(function (l) { return l.key; }).join(), o = {};
var mist = FOCUS_WEEK.filter(function (m) { return !wodsIn(DW).some(function (l) { return focusVan(l) === m || (l.pin && parsePlan(dayOf(l.k).plan).f === m); }); });
if (ls.length < 2 || !mist.length || ign[key]) return;
o[key] = true;
var eigen = ls.filter(function (l) { return l.r > 1 || (plan[l.k] && parsePlan(dayOf(l.k).plan).f !== f); }), l = (eigen.length ? eigen : ls).slice(-1)[0], rp = dayOf(l.k).plan;
var label = l.r === 1 && mist.indexOf(parsePlan(rp).f) >= 0 ? rp : planLabel(mist[0], fitIn(tijdFor(mist[0]), parsePlan(l.type).t));
warns.push({ k: l.k, title: f + ' staat er ' + aantal(ls.length) + ' keer in', text: cap(dagen(uniek(ls))) + '. ' + mist.join(' en ') + ' ontbreekt. Jouw regel is elk één keer.', fixLabel: maakTekst(l, label), fix: function () { return replan(l, label); }, ign: o });
});

// Rule 3: one long piece from Monday to Friday and one in the weekend. Murph counts as long.
var isLang = function (label) { var t = parsePlan(label).t; return t === '15–25' || t === '25–45'; };
[[DW, 'doordeweeks'], [WE, 'in het weekend']].forEach(function (g) {
var L = wodsIn(g[0]).filter(function (l) { return l.pin ? curOf(wodVan(l)).naam === 'MURPH' : isLang(l.type); }), key = 'lang:' + g[1] + ':' + L.map(function (l) { return l.key; }).join(), o = {};
if (L.length === 1 || ign[key] || (!L.length && g[0].some(function (d) { return momentOn(d.k) && isLang(d.plan); }))) return;
o[key] = true;
var vrij = L.filter(function (l) { return !l.pin; }), anders = vrij.filter(function (l) { return l.r > 1 || !isLang(dayOf(l.k).plan); }), dag = g[0].filter(function (x) { return isLang(x.plan) && !momentOn(x.k); })[0];
var l = L.length ? (anders.length ? anders : vrij).slice(-1)[0] : dag && { key: dag.k, k: dag.k, r: 1, type: planOf(dag.k) };
if (!l) return;
// Keep the focus of the day where the time domain allows it, so this fix does not break rule 2.
var rp = dayOf(l.k).plan, f = parsePlan(l.type).f, t = parsePlan(rp).t, label = L.length ? (g[0] === WE && l.r === 1 && anders.length ? rp : planLabel(f, '8–15')) : isWod(l.type) && tijdFor(f).indexOf(t) >= 0 ? planLabel(f, t) : rp, kan = isWod(label);
warns.push({ k: l.k, title: L.length ? cap(aantal(L.length)) + ' lange stukken ' + g[1] : 'Geen lang stuk ' + g[1], text: (L.length ? cap(dagen(uniek(L), function (k) { return momentOn(k) ? ' (MURPH)' : ''; })) + '. ' : '') + 'Jouw regel is één.', fixLabel: kan ? maakTekst(l, label) : 'Haal ' + naamLes(l) + ' weg', fix: function () { if (kan) return replan(l, label); var x = weg(l); return Object.assign(x.patch, { undo: { text: x.tekst, snap: snapK() } }); }, ign: o });
});
LL.forEach(function (l) {
var q = wodVan(l), cu = curOf(q), now = l.type, key = 'mm:' + q.id + ':' + cu.voor + '>' + now;
if (cu.text && cu.voor && cu.voor !== now && !p[q.id] && !ign[key]) {
var o = {}; o[key] = true;
warns.push({ k: q.k, title: plekNaam(l) + ' is ' + now, text: 'De WOD is gemaakt voor ' + cu.voor + '.', fixLabel: 'Vraag voorstel voor ' + now,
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
// Where a whole lesson can go from its menu: the same row on the other days, and the other lessons of its own day. Dragging reaches every place.
var lesDoelen = function (l) {
return DAYS.filter(function (o) { return o.k !== l.k && !isDicht(o.k); }).map(function (o) { return { k: o.k, r: l.r, B: opPlaats(o.k, l.r), sub: o.dag }; }).sort(function (a, b) { return !!b.B - !!a.B; })
.concat(LL.filter(function (x) { return x.k === l.k && x !== l; }).sort(function (a, b) { return a.r - b.r; }).map(function (x) { return { k: x.k, r: x.r, B: x, sub: 'zelfde dag' }; })).map(function (o) {
return { naam: o.B ? o.B.type : 'Vrije plek', sub: o.sub, cm: o.B ? typeCol(o.B.type) : 'transparent', cls: magLes(l.key, o.k, o.r) ? 'mi off' : 'mi', go: () => zetLes(l.key, o.k, o.r) };
});
};
// Another part of the same block in this week.
var anderBlok = function (id) { var x = PARTS.filter(function (q) { return q.id !== id && curOf(q).bron === 'blok' && curOf(q).text; })[0]; return x ? x.id : ''; };
var partVals = function (pt, col) {
var key = lesKey(pt), l0 = lesVan(key), z = zichtbaar(key), plek = z.indexOf(pt), meer = z.length > 1, nieuw = pt.slot === 'deel' && !vol(pt);
var id = pt.id, k = pt.k, d = dayOf(k), cu = curOf(pt), q = p[id], ed = editing === id, isProp = !!q && !ed;
var leeg = !cu.text && !q, pool = poolOf(pt), lbl = nameOf(pt), blok = cu.bron === 'blok';
var tag = { eigen: 'eigen WOD', moment: 'moment', blok: 'blok ' + blokNaam }[cu.bron] || '';
if (tag && cu.aang) tag += ', aangepast';
var notes = [];
if (cu.bron === 'eigen' && cu.text) notes.push(cu.naam + ' komt uit Eigen WODs. Wat je hier doet, geldt alleen voor deze dag.');
if (cu.bron === 'moment' && cu.text) notes.push(cu.naam + ' is een moment. Wat je hier doet, geldt alleen voor deze week.');
if (blok) notes.push('Komt uit blok ' + blokNaam + '. Bewerk geldt alleen voor deze week. Sla je de week over, dan schuift het blok een week op, met de blokken erna. Het blok zelf pas je aan in Opzet.');
var mode = moveMode;
var dis = { regen: !pool, pick: isBlok(pt), move: false, wis: leeg && !ed };
var st = isProp ? 'Voorstel' + (cu.text ? ', je eigen versie staat eronder' : '') : ed ? 'Wordt bewerkt' : leeg ? (pt.base.bron === 'blok' && !cu.weg ? 'Week overgeslagen, blok schuift op' : 'Leeg')
: ({ getypt: 'Vast', wodsmith: 'Vast, voorstel overgenomen', eigen: 'Eigen WOD ' + cu.naam, moment: 'Moment ' + DAYS.filter(function (x) { return x.moment && partOf(x.k + '.wod').base.naam === cu.naam; }).map(function (x) { return x.moment; }).join(''), blok: 'Blok ' + blokNaam }[cu.bron] || 'Vast') + (cu.aang ? ', aangepast' : '');
var accept = function () {
var nc = q.as ? Object.assign({}, q.as) : { naam: '', text: propText(pt), bron: 'wodsmith' };
nc.voor = typeVanDeel(pt);
act('Voorstel overgenomen: ' + low(lbl), { c: put(c, id, nc), p: put(p, id, undefined), last: q.i != null ? put(last, id, q.i) : last }, K);
};
var off = function (o) { return o ? 'mi off' : 'mi'; };
var write = function (t, pos) { set({ tpos: pos, c: put(c, id, t ? Object.assign({}, cu, { text: t, weg: false, voor: typeVanDeel(pt), naam: KEEP[cu.bron] ? cu.naam : '', bron: KEEP[cu.bron] ? cu.bron : 'getypt', aang: KEEP[cu.bron] ? true : cu.aang }) : Object.assign({}, EMPTY, { voor: '' })) }); };
var help = typeHelp(cu.text, ed ? s.tpos : null, ken, function (t) { write(t, null); }, function () { set({ tpos: null }); });
var erbij = function (l) { return { naam: l.type, cm: typeCol(l.type), sub: dayOf(l.k).dag + ', ' + (isBlok(pt) && curOf(partOf(l.key + '.kr')).text ? 'wisselen' : zichtbaar(l.key).some(vol) ? 'erbij' : 'leeg'), cls: 'mi', go: () => naarLes(pt, l.key) }; };
// A part goes first to lessons of the same kind: the same type, then the same row.
var targets = menu !== 'move:' + id ? [] : mode === 'dag' ? lesDoelen(l0) : LL.filter(function (x) { return x.key !== key && magNaar(pt, x.key); }).sort(function (a, b) { return (b.type === l0.type) - (a.type === l0.type) || (b.r === l0.r) - (a.r === l0.r) || KS.indexOf(a.k) - KS.indexOf(b.k) || a.r - b.r; }).map(erbij);
return {
id: id, les: key, moveKop: mode === 'dag' ? 'Wissel met' : 'Verplaats naar',
meer: meer, hoogCls: plek > 0 ? 'mi' : 'mi off', hoogDis: plek > 0 ? 'false' : 'true', hoger: () => { if (plek > 0) schuif(pt, -1); }, laagCls: plek < z.length - 1 ? 'mi' : 'mi off', laagDis: plek < z.length - 1 ? 'false' : 'true', lager: () => { if (plek < z.length - 1) schuif(pt, 1); }, dragHint: mode === 'dag' ? 'Of sleep de les naar een andere plek in de week.' : meer ? 'Of sleep het deel naar de plek waar je het wilt.' : '',
// The only part of a lesson takes the whole lesson along, so its text never ends up under another type by accident.
deelStart: !meer && l0 && !l0.pin ? lesStart(key) : (e) => { if (e && e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); } set({ sleepDeel: id, opDeel: null, sleepLes: null, menu: null }); }, deelSleep: vol(pt) && !ed ? 'true' : 'false', deelOver: deelOver(pt), deelDrop: deelDrop(pt),
show: visible(pt), partCls: (isProp ? 'part prop' : 'part') + (sleepDeel === pt ? ' weg' : '') + (sleepDeel && opDeel && opDeel.id === id ? (opDeel.heel ? ' hier' : opDeel.na ? ' na' : ' voor') : ''), menuLabel: 'Acties voor ' + low(lbl),
menuOpen: menu === 'menu:' + id, toggleMenu: toggle('menu:' + id), popCls: col < 4 ? 'pop pl' : 'pop',
pickOpen: menu === 'pick:' + id, togglePick: dis.pick ? () => {} : nieuw ? () => set({ menu: 'pick:' + id, editing: null, esnap: null }) : toggle('pick:' + id),
moveOpen: menu === 'move:' + id, toggleMove: dis.move ? () => {} : toggle('move:' + id),
segDag: mode === 'dag' ? 'on' : '', segDeel: mode === 'deel' ? 'on' : '', deelLabel: meer ? 'Alleen dit deel' : 'Alleen de inhoud',
setDag: () => set({ moveMode: 'dag' }), setDeel: () => set({ moveMode: 'deel' }),
moveNote: mode === 'dag' ? 'Het type en de inhoud gaan samen mee.' : blok ? 'Het blok loopt deze week door in die les.' : 'Het komt onder wat daar al staat. Het type van die les blijft staan.',
eigen: EIGEN.map(function (e) { return { naam: e.naam, sub: e.sub, go: () => act(e.naam + ' staat nu op ' + d.dag, { c: put(c, id, { naam: e.naam, text: e.text, bron: 'eigen', voor: typeVanDeel(pt) }), p: put(p, id, undefined) }, K) }; }),
targets: targets,
isVast: !!cu.text && !isProp && !ed, hasNaam: !!cu.naam, naam: cu.naam, hasTag: !!tag && !!cu.text && !isProp && !ed, tag: tag,
lines: cu.text.split('\n').map(function (l) { return seg(l, deelTelt(pt) && !blok, id); }), editLabel: 'Bewerk ' + low(lbl),
isProp: isProp, propText: propText(pt), propLines: propText(pt).split('\n').map(vetSegs), hasUnder: isProp && !!cu.text, ownText: cu.text, ownLines: cu.text.split('\n').map(vetSegs), ownOpen: !!open[id],
toggleOwn: () => set({ own: put(open, id, open[id] ? undefined : true) }), ownCls: open[id] ? 'chev' : 'chev rot',
accept: q ? accept : () => {},
regen: dis.regen ? () => {} : () => set({ p: put(p, id, { i: nextI(pt) }), editing: null, menu: null }),
reject: () => set({ p: put(p, id, undefined), last: q && q.i != null ? put(last, id, q.i) : last, menu: null }),
isEd: ed || leeg, isLeeg: leeg && !ed, isTyp: ed, kanVoor: leeg, vet: help.vet, hold: help.hold, draft: cu.text, rows: Math.max(3, cu.text.split('\n').length + (ed ? 1 : 0)), edLabel: lbl,
placeholder: isBlok(pt) ? 'Typ een eigen deel…' : pt.slot === 'deel' || pt.slot === 'kracht' ? 'Typ een deel…' : pt.les ? 'Typ de les…' : 'Typ een WOD…',
hasEdNote: ed && !!KEEP[cu.bron], edNote: 'Alleen ' + (cu.bron === 'eigen' ? 'deze dag. ' + cu.naam + ' in Eigen WODs blijft gelijk.' : cu.bron === 'moment' ? 'deze week. ' + cu.naam + ' blijft een moment.' : 'deze week. Typ je een andere beweging, dan slaat het blok deze week over.'),
setDraft: (e) => write(e.target.value, e.target.selectionStart), hasSug: help.hasSug, sugs: help.sugs, key: help.key,
askOpen: asksOf(pt).filter(function (x) { return menu === 'ask:' + id + ':' + x.key; }),
focus: editOn(id, K), af: ed && s.af === id ? focusOnce : noFocus,
// The name stays while more than half of the named WOD's movements are left, so JADE never stands above a different workout.
blur: () => {
// A new part that stays empty leaves nothing behind.
if (nieuw) { if (menu === 'pick:' + id) return; var had = ((s.esnap || {}).c || {})[id]; return set(Object.assign(haalUit(pt), { editing: null, esnap: null }, had && had.text ? { undo: { text: lbl + ' gewist', snap: s.esnap } } : {})); }
// Typed over the block, also when the field was emptied first. Other sets stay the block; another movement is the coach's own part and the block skips this week.
var was0 = ((s.esnap || {}).c || {})[id] || pt.base;
if (was0.bron === 'blok' && was0.text && cu.text !== was0.text) {
var typt = movesIn(cu.text, ken), zelfde = cu.text && (!typt.length || typt.some(function (n) { return movesIn(was0.naam + '\n' + was0.text, ken).indexOf(n) >= 0; }));
return set({ editing: null, esnap: null, c: put(c, id, zelfde ? Object.assign({}, was0, { text: cu.text, aang: true }) : Object.assign({}, cu, { naam: '', bron: cu.text ? 'getypt' : '', aang: false })), undo: { text: zelfde ? lbl + ' aangepast' : cu.text ? (was0.naam || 'Het blokdeel') + ' is vervangen. ' + (anderBlok(id) ? 'Het blok gaat deze week door op ' + dayOf(partOf(anderBlok(id)).k).dag + '.' : blokOver) : BLOK_OVER, snap: s.esnap || snapK() } });
}
var van = (cu.bron === 'eigen' || cu.bron === 'moment') && cu.aang && cu.text ? EIGEN.concat(DAYS.map(function (x) { return partOf(x.k + '.wod').base; })).filter(function (e) { return e.naam === cu.naam; })[0] : null, nu = movesIn(cu.text, ken), was = van ? movesIn(van.text, ken) : [];
if (!van || was.filter(function (n) { return nu.indexOf(n) >= 0; }).length > was.length / 2) return editOff(lbl + ' aangepast', K)();
set({ editing: null, esnap: null, c: put(c, id, Object.assign({}, cu, { naam: '', bron: 'getypt', aang: false })), undo: { text: cu.naam + ' is vervangen door je eigen WOD', snap: s.esnap || snapK() } });
},
edit: () => set({ editing: id, af: id, esnap: snapK(), c: q ? put(c, id, { naam: '', text: propText(pt), bron: 'getypt', voor: typeVanDeel(pt) }) : c, p: put(p, id, undefined), menu: null }),
wisLabel: blok ? 'Sla week over' : 'Wis', wisDis: dis.wis ? 'true' : 'false', wisCls: off(dis.wis),
regenIb: dis.regen ? 'ib off' : 'ib', pickIb: dis.pick ? 'ib off' : 'ib', regenCls: off(dis.regen), regenDis: dis.regen ? 'true' : 'false', pickCls: off(dis.pick), pickDis: dis.pick ? 'true' : 'false', moveCls: off(dis.move), moveDis: dis.move ? 'true' : 'false',
wis: dis.wis ? () => {} : pt.slot === 'deel' ? () => act(lbl + ' gewist', haalUit(pt), K) : () => act(blok ? BLOK_OVER : lbl + ' gewist', { c: PARTS.filter(function (x) { return x === pt || (blok && curOf(x).bron === 'blok'); }).reduce(function (n, x) { return put(n, x.id, Object.assign({}, EMPTY, { voor: '' })); }, c), p: put(p, id, undefined) }, K),
hasNote: notes.length > 0, note: notes.join(' '),
status: st, label: !enige(pt) ? typeVanDeel(pt) + (meer ? ', deel ' + (plek + 1) : '') : deelNaam(pt) || 'WOD'
};
};

v.days = DAYS.map(function (d, i) {
var k = d.k, now = planOf(k), mo = momentOn(k), dw = warns.filter(function (w) { return w.k === k; });
var mine = now === GEEN ? [] : zichtbaar(k).map(function (q) { return partVals(q, i); });
var kr = PARTS.some(function (q) { return q.k === k && isBlokVol(q); });
var asks = []; PARTS.filter(function (q) { return q.k === k; }).forEach(function (q) { asks = asks.concat(asksOf(q)); });
return {
k: k, kort: d.kort, titel: d.titel, label: now, cm: typeCol(plan[k] || d.plan), pin: mo, noPin: !mo,
kopCls: sel === i ? 'col sel' : 'col',
pick: () => set({ sel: sel === i ? null : i, menu: null }),
warn: dw.length > 0, warns: dw, warnOpen: dw.length > 0 && menu === 'warn:' + k, toggleWarn: toggle('warn:' + k), popCls: i < 4 ? 'pop pl' : 'pop',
dicht: isDicht(k), dichtNaam: d.dicht, open: () => act(cap(d.dag) + ' is toch open', { plan: put(plan, k, d.plan) }, K),
parts: isDicht(k) ? [] : mine,
lessen: les.filter(function (q) { return q.k === k && !isDicht(k); }).sort(function (a, b) { return a.r - b.r; }).reduce(function (l, q) { return l.concat(zichtbaar(q.id).map(function (x) { return partVals(x, i); })); }, []),
dagtype: mo ? (d.dicht ? 'Dicht, ' + d.dicht : 'Moment ' + d.moment) + ' (weekritme: ' + d.plan + ')' : now + (plan[k] ? ', aangepast deze week' : ''),
blok: kr ? blokNaam + ', week ' + blk.i + ' van ' + blk.need : partOf(k + '.kr').base.bron === 'blok' && !PARTS.some(function (q) { return curOf(q).bron === 'blok' && curOf(q).text; }) ? blokNaam + ', week overgeslagen' : 'Geen', bew: moves(k), asks: asks, hasAsks: asks.length > 0, askText: asks.length === 1 ? '1 beweging' : asks.length + ' bewegingen'
};
});
v.days.forEach(function (d) { d.all = d.parts.concat(d.lessen); });

// One menu for every place: the WODs and the specialties of Opzet, in two groups.
var groepen = function (nu, niet, go) { return [['WOD', TYPEN], ['Specialty', SPEC]].map(function (g) { return { kop: g[0], opts: g[1].filter(function (x) { return niet.indexOf(x.naam) < 0; }).map(function (x) { return { naam: x.naam, col: 'var(--' + x.kl + ')', titel: uitlegVan(x), cls: x.naam === nu ? 'mi on' : 'mi', on: x.naam === nu, go: () => { if (x.naam !== nu) go(x.naam); } }; }) }; }); };
// The head of a lesson looks and works the same on every row.
var lesVals = function (l) {
var d = dayOf(l.k), id = 'type:' + l.key;
return { key: l.key, type: l.type, cm: typeCol(l.type), pin: l.pin, noPin: !l.pin, uitleg: l.pin ? '' : uitlegVan(typeVan(l.type)), aria: naamLes(l) + ', kies een ander type of verplaats de les', open: menu === id, toggle: toggle(id), extra: !!l.extra,
groepen: groepen(l.pin ? '' : l.type, LL.filter(function (y) { return y.k === l.k && y !== l && !isWod(y.type); }).map(function (y) { return y.type; }), function (naam) { act(plekNaam(l) + ' is nu ' + naam, zetType(l, naam), K); }),
wissel: () => set({ moveMode: 'dag', menu: 'move:' + zichtbaar(l.key)[0].id }), kanWissel: !l.pin,
note: (l.pin ? d.moment + ' is een moment. Kies je een lestype, dan vervangt dat ' + d.moment + ' alleen deze week. ' : '') + 'Geldt alleen deze week.' + (l.r === 1 ? ' In je weekritme staat ' + d.plan + '.' : ''),
custom: l.r === 1 && !!plan[l.k], reset: () => act(cap(d.dag) + ' terug naar het weekritme', { plan: put(plan, l.k, undefined) }, K),
vastLabel: 'Zet op elke ' + d.dag, zetVast: () => act(l.type + ' staat nu elke ' + d.dag + '. Aanpassen kan in Opzet, bij Weekritme.', { les: les.map(function (y) { return y.id === l.key ? Object.assign({}, y, { extra: false }) : y; }) }, K),
weg: () => { var x = weg(l); act(x.tekst, x.patch, K); }, dragAttr: l.pin ? 'false' : 'true', dragTitle: l.pin ? momentNote(l.k) : 'Sleep om de les te verplaatsen', dragStart: lesStart(l.key) };
};
// The first free place of a day offers "+ Les", so there is no limit on lessons.
var voegLes = function (k, naam) {
var r = rijVrij(k), nr = (s.lesNr || 0) + 1, id = r === 1 ? k + '.wod' : k + '.n' + nr;
var nieuw = r === 1 ? { plan: put(plan, k, eigenPlan(k, naam)) } : { les: les.concat([{ id: id, k: k, r: r, slot: 'les', les: naam, extra: true, base: EMPTY }]) };
act(naam + ' toegevoegd op ' + dayOf(k).dag, Object.assign({ lesNr: nr, editing: id, af: id, esnap: Object.assign(snapK(), nieuw) }, nieuw), K);
};
var rMax = DAYS.reduce(function (m, d) { return Math.max(m, isDicht(d.k) ? 2 : rijVrij(d.k)); }, les.reduce(function (m, x) { return Math.max(m, x.r); }, 2));
v.rijen = [];
for (var rr = 1; rr <= rMax; rr++) (function (r) { v.rijen.push({ cellen: v.days.map(function (d) {
var k = d.k, l = opPlaats(k, r), zelf = !!l && l.key === sleepLes;
return { k: k, cls: 'col' + (zelf ? ' drag' : sleepLes && over === k + r ? (magLes(sleepLes, k, r) ? ' nodrop' : ' drop') : ''), dragOver: celOver(k, r), drop: celDrop(k, r), heeft: l ? [lesVals(l)] : [], lessen: l ? d.all.filter(function (q) { return q.les === l.key; }) : [],
dicht: d.dicht && r === 1, dichtNaam: d.dichtNaam, open: d.open,
kanDeel: !!l && kanDeel(l.key), voegDeel: () => voegDeel(l.key), deelLabel: l ? 'Voeg een deel toe aan ' + naamLes(l) : '',
plus: !d.dicht && rijVrij(k) === r, plusLabel: 'Voeg een les toe op ' + dayOf(k).dag, plusOpen: menu === 'les:' + k, togglePlus: toggle('les:' + k), popCls: d.popCls,
groepen: groepen('', LL.filter(function (y) { return y.k === k; }).map(function (y) { return y.type; }), function (naam) { voegLes(k, naam); }) };
}) }); })(rr);
v.dragEnd = () => set({ sleepDeel: null, opDeel: null, sleepLes: null, over: null });
v.noteShow = !!s.note && !s.undo; v.noteText = s.note ? s.note.text : ''; v.closeNote = () => set({ note: null });

v.warns = warns; v.attShow = warns.length > 0; v.attLabel = warns.length === 1 ? '1 aandachtspunt' : warns.length + ' aandachtspunten';
v.attOpen = menu === 'att'; v.toggleAtt = toggle('att');
v.weekOpen = menu === 'week'; v.toggleWeek = toggle('week');
var props = Object.keys(p);
// Proposals never land in a lesson the coach has hidden.
var alleen = !!s.alleen;
v.fillEmpty = () => { var o = Object.assign({}, p), n = 0; PARTS.forEach(function (q) { if ((!alleen || !q.les) && visible(q) && poolOf(q) && !curOf(q).text && !o[q.id] && editing !== q.id) { o[q.id] = { i: nextI(q) }; n++; } }); act(n === 1 ? '1 voorstel toegevoegd' : n + ' voorstellen toegevoegd', { p: o }, K); };
v.acceptAll = () => { var nc = Object.assign({}, c), nl = Object.assign({}, last); props.forEach(function (id) { var pt = partOf(id), q = p[id]; var x = q.as ? Object.assign({}, q.as) : { naam: '', text: propText(pt), bron: 'wodsmith' }; x.voor = typeVanDeel(pt); nc[id] = x; if (q.i != null) nl[id] = q.i; }); act(props.length === 1 ? '1 voorstel overgenomen' : props.length + ' voorstellen overgenomen', { c: nc, p: {}, last: nl, menu: menu === 'export' ? menu : null }, K); };
v.rejectAll = () => act(props.length + ' voorstellen verworpen', { p: {} }, K);
v.propsCls = props.length ? 'mi' : 'mi off';
v.alleLessen = !alleen; v.rijenToon = alleen ? v.rijen.slice(0, 1) : v.rijen; v.segAlle = alleen ? '' : 'on'; v.segReg = alleen ? 'on' : ''; v.toonAlle = () => set({ alleen: false }); v.toonReg = () => set({ alleen: true, menu: null });
v.panelOpen = sel !== null; v.d = v.days[sel !== null ? sel : 0]; v.closePanel = () => set({ sel: null });
