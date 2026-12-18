// Previous and next week, copy to another week, export. Runs after week-logic.js.
var ga = function (n, extra) {
var o = {}, doel = weken[n] || {}; WK.forEach(function (x) { o[x] = doel[x]; });
set(Object.assign({ weken: put0(s.weken || {}, wk, slice()) }, o, { wk: n, undo: null, note: null, menu: null, editing: null, esnap: null, sleepLes: null, sleepDeel: null, opDeel: null, over: null }, extra));
};
v.wk = wk; v.datum = datumJaar(wk);
v.kanTerug = wk > EERSTE; v.kanVerder = wk < LAATSTE; v.terugDis = v.kanTerug ? 'false' : 'true'; v.verderDis = v.kanVerder ? 'false' : 'true'; v.terugCls = v.kanTerug ? 'ib' : 'ib off'; v.verderCls = v.kanVerder ? 'ib' : 'ib off';
v.terug = () => { if (v.kanTerug) ga(wk - 1); }; v.verder = () => { if (v.kanVerder) ga(wk + 1); };
v.nietNu = wk !== NU; v.naarNu = () => ga(NU);

// Copy: per lesson, to the day where that lesson stands in the other week. Filled places, moments and blocks stay as they are.
var kop = s.kop || {}, naar = kop.naar || Math.min(wk + 1, LAATSTE), uit = kop.uit || {};
if (naar === wk) naar = wk - 1;
var bronnen = [];
DAYS.forEach(function (d) {
if (isDicht(d.k)) return;
// All fixed parts of a lesson go along, in the same order. A block fills its own part in every week.
var los = function (key) { return delenVan(key).filter(function (x) { return curOf(x).text && !p[x.id] && curOf(x).bron !== 'blok'; }); };
if (!momentOn(d.k) && planOf(d.k) !== GEEN && los(d.k).length) bronnen.push({ id: d.k, label: planOf(d.k), dag: d.dag, k: d.k, delen: los(d.k) });
les.filter(function (x) { return x.k === d.k && los(x.id).length; }).sort(function (a, b) { return a.r - b.r; }).forEach(function (x) { bronnen.push({ id: x.id, label: x.les, dag: d.dag, k: d.k, les: x, delen: los(x.id) }); });
});
var plaatsen = function (n) {
var T2 = weekNr(n), st = weken[n] || {}, sc = st.c || {}, sp = st.plan || {}, bezet = {}, ls = st.les || T2.les;
var plan2 = function (d) { return sp[d.k] || d.plan; }, vrijDag = function (d) { return !!sp[d.k] || !d.moment; };
var base = {}; T2.parts.concat(ls).forEach(function (q) { base[q.id] = q.base; });
var cur2 = function (id) { return sc[id] || base[id] || EMPTY; };
var vol2 = function (key, dag) { return [key + (dag ? '.wod' : '')].concat(cur2(key + '.kr').bron !== 'blok' ? [key + '.kr'] : [], (st.delen || {})[key] || []).some(function (id) { return !!cur2(id).text; }); };
var best = function (l, score) { return l.slice().sort(function (a, b) { return score(b) - score(a); })[0]; };
return { week: T2, st: st, doel: bronnen.map(function (x) {
var y;
if (x.les || !teltMee(x.label)) {
y = best(ls.filter(function (z) { return z.les === x.label && !bezet[z.id] && (vrijDag(T2.days[KS.indexOf(z.k)]) || !T2.days[KS.indexOf(z.k)].dicht); }), function (z) { return z.k === x.k ? 1 : 0; });
if (!y) return { x: x, tekst: 'No ' + x.label + ' in week ' + n };
bezet[y.id] = 1; return { x: x, ok: !vol2(y.id), naar: y.id, m: y.id, tekst: DAGEN[KS.indexOf(y.k)] + (vol2(y.id) ? ', already filled' : '') };
}
var f = parsePlan(x.label).f;
y = best(T2.days.filter(function (d) { return !bezet[d.k] && vrijDag(d) && teltMee(plan2(d)) && parsePlan(plan2(d)).f === f && (f !== 'No focus' || d.weekend === dayOf(x.k).weekend); }), function (d) { return (plan2(d) === x.label ? 2 : 0) + (d.k === x.k ? 1 : 0); });
if (!y) return { x: x, tekst: 'No free day with ' + (f === 'No focus' ? x.label : f) };
bezet[y.k] = 1;
return { x: x, ok: !vol2(y.k, true), anders: plan2(y) !== x.label, naar: y.k, m: y.k + '.wod', tekst: y.dag + (plan2(y) === x.label ? '' : ', there ' + plan2(y)) + (vol2(y.k, true) ? ', already filled' : '') };
}) };
};
v.kopOpen = menu === 'kopie'; v.rijenKop = []; v.weekOpts = []; v.kopLeeg = false; v.kopLabel = ''; v.kopCls = 'b p'; v.kopieer = () => {};
v.naar = '' + naar; v.setNaar = (e) => set({ kop: { naar: +e.target.value, uit: uit } });
if (v.kopOpen) {
for (var kn = EERSTE; kn <= LAATSTE; kn++) if (kn !== wk) v.weekOpts.push({ v: '' + kn, t: 'Week ' + kn + ', ' + datumVan(kn) });
var aan = function (d) { return !!d.ok && !(d.x.id in uit ? uit[d.x.id] : d.anders); };
// Opens on the first later week with room, so a full next week does not give an empty list.
if (!kop.naar) for (var kv = wk + 1; kv <= LAATSTE; kv++) if (plaatsen(kv).doel.some(aan)) { naar = kv; break; }
v.naar = '' + naar;
var pl2 = plaatsen(naar), mee = pl2.doel.filter(aan); // another type starts unticked: it would raise a warning
v.rijenKop = pl2.doel.map(function (d) { return { label: d.x.label, dag: d.x.dag, tekst: d.tekst, aan: aan(d), dis: !d.ok, st: d.ok ? '' : 'color: var(--tx3)', zet: () => set({ kop: { naar: naar, uit: Object.assign({}, uit, (function () { var o = {}; o[d.x.id] = aan(d); return o; })()) } }) }; });
v.kopLeeg = !bronnen.length; v.kopLabel = mee.length === 1 ? 'Copy 1 class' : 'Copy ' + mee.length + ' classes'; v.kopCls = mee.length ? 'b p' : 'b off';
v.kopieer = () => {
if (!mee.length) return;
var nc = Object.assign({}, pl2.st.c), np = Object.assign({}, pl2.st.p || pl2.week.p), nd = Object.assign({}, pl2.st.delen), nr = s.deelNr || 0;
var zet = function (id, q, voor) { var cu = curOf(q); nc[id] = Object.assign({}, cu, { weg: false, voor: voor }); delete np[id]; };
mee.forEach(function (d) {
// The first part takes the fixed place, every other part gets a place of its own.
var eerst = d.x.delen.filter(function (q) { return letter(q) === 'M'; })[0] || d.x.delen[0], orde = ['K'];
d.x.delen.forEach(function (q) { var l = q === eerst ? 'M' : 'd' + (++nr); orde.push(l); zet(l === 'M' ? d.m : l, q, d.x.label); });
if (d.x.delen.length > 1) nd[d.naar] = orde; else delete nd[d.naar];
});
ga(naar, { c: nc, p: np, delen: nd, deelNr: nr, undo: { text: (mee.length === 1 ? '1 class' : mee.length + ' classes') + ' copied from week ' + wk, snap: { c: pl2.st.c, p: pl2.st.p, delen: pl2.st.delen } } });
};
}
// From the menu of one lesson: only that lesson is ticked.
v.days.forEach(function (d) { d.all.forEach(function (q) {
var id = q.les, kan = bronnen.some(function (x) { return x.id === id; }) && !p[q.id] && curOf(partOf(q.id)).bron !== 'blok';
q.kopCls = kan ? 'mi' : 'mi off'; q.kopDis = kan ? 'false' : 'true';
q.kopie = kan ? () => { var o = {}; bronnen.forEach(function (x) { o[x.id] = x.id !== id; }); set({ menu: 'kopie', kop: { uit: o } }); } : () => {};
}); });

// Export: the week with every class. Only what is confirmed goes along. The window itself is in export-logic.js.
var regels = function (q) { var cu = curOf(q); return p[q.id] || !cu.text || !visible(q) ? [] : (cu.naam ? [{ t: cu.naam, b: 1 }] : []).concat(cu.text.split('\n').map(function (t) { return { t: t }; })); };
var dagenVoor = function () { return DAYS.map(function (d) {
var dicht = isDicht(d.k), rij = {}, alleVan = function (key) { return delenVan(key).map(regels).filter(function (l) { return l.length; }).reduce(function (a, l) { return a.concat(a.length ? [{ t: '' }] : [], l); }, []); };
les.forEach(function (x) { if (x.k === d.k && !dicht && alleVan(x.id).length) rij[x.r] = { kop: x.les, kl: typeVan(x.les).kl, l: alleVan(x.id) }; });
return { kort: d.kort, titel: d.titel, kop: planOf(d.k) === GEEN ? '' : planOf(d.k), kl: dicht || momentOn(d.k) ? 'wk' : /--(\w+)/.exec(typeCol(plan[d.k] || d.plan))[1], l: dicht ? [{ t: d.dicht }] : alleVan(d.k), rij: rij };
}); };
// Publish: the coaches see the week as it stood when the head coach published it. Only what is confirmed goes along.
// shortcut: a week published without a snapshot of its own (before the sample's now, or with Publish all weeks in the year) counts as published the way this screen first showed it; keep a snapshot of every published week once the planner holds real data.
var pub = s.pub || {}, snapNu = dagenVoor(), basis = this.basis = this.basis || {};
if (!(wk in basis)) basis[wk] = snapNu;
var snap = pub[wk] || (wk < NU || pub.alle ? basis[wk] : null), pubAnders = !!snap && JSON.stringify(snap) !== JSON.stringify(snapNu), zicht = s.zicht === 'pub';
v.pubText = !snap ? 'Not published' : pubAnders ? 'Changes not published' : 'Published for the coaches'; v.pubKan = !snap || pubAnders; v.pubKnop = snap ? 'Publish changes' : 'Publish';
v.publiceer = () => act('Week ' + wk + ' published for the coaches', { pub: put0(pub, wk, snapNu) }, ['pub']);
v.pubLeeg = zicht && !snap; v.pubHeeft = zicht && !!snap; v.pubNote = pubAnders ? 'This is what the coaches see. Your changes since then are not in it.' : 'This is what the coaches see.';
v.pubDagen = !zicht || !snap ? [] : snap.map(function (d) {
var blok = function (x) { return { kop: x.kop, col: 'var(--' + x.kl + ')', l: x.l.map(function (y) { return { t: y.t.replace(MARK, '$1$2$3'), st: y.b ? 'font-weight: 500' : 'min-height: 20px' }; }) }; };
return { kort: d.kort, blokken: [{ kop: d.kop, kl: d.kl, l: d.l }].concat(Object.keys(d.rij).map(function (r) { return d.rij[r]; })).filter(function (x) { return x.l.length; }).map(blok) };
});
v.exProps = false; v.exLeeg = false; v.exPropText = ''; v.exLeegText = '';
if (menu === 'export') {
var inEx = PARTS.filter(function (q) { return !isDicht(q.k) && visible(q) && typeVanDeel(q) !== GEEN; }), naamEx = function (q) { var n = deelNaam(q); return (n ? low(n) + ' of ' : '') + (q.les || planOf(q.k)) + ' on ' + dayOf(q.k).dag; }, rijtje = function (l) { return l.length > 3 ? l.length + (l.some(deelNaam) ? ' parts' : ' classes') : l.map(naamEx).join(', ').replace(/, ([^,]*)$/, ' and $1'); };
var exP = inEx.filter(function (q) { return !!p[q.id]; }), exL = inEx.filter(function (q) { return !p[q.id] && !curOf(q).text && q.slot !== 'kracht'; });
v.exProps = exP.length > 0; v.exPropText = cap(rijtje(exP)) + (exP.length === 1 ? ' is still a suggestion and does not go along.' : ' are still suggestions and do not go along.'); v.exLeeg = exL.length > 0; v.exLeegText = 'Still empty: ' + rijtje(exL) + '.';
}
var exBron = function () {
var exDagen = dagenVoor(), plat = function (l) { return l.map(function (y) { return y.t.replace(MARK, '$1$2$3'); }).join('\n'); };
return { titel: 'Export week ' + wk, naam: 'week-' + wk, kop: ['Day', 'Class', 'Workout'], teken: function (el) { tekenWeek(el, 'Week ' + wk, datumJaar(wk), exDagen); },
bladen: [{ wk: wk, rijen: exDagen.reduce(function (a, d) { return a.concat([{ kop: d.kop, l: d.l }].concat(Object.keys(d.rij).map(function (r) { return d.rij[r]; })).filter(function (x) { return x.l.length; }).map(function (x) { return [d.titel.split(' ')[0], x.kop, plat(x.l)]; })); }, []) }] };
};
