const fs = require('fs');
const assert = require('assert');
const DCLogic = class { constructor() { this.state = {}; this.props = {}; } setState(p) { this.state = Object.assign({}, this.state, p); } };
const load = (f) => {
  const s = fs.readFileSync(__dirname + '/project/' + f, 'utf8');
  const code = s.slice(s.indexOf('class Component'), s.lastIndexOf('</script>'));
  return { body: s.slice(s.indexOf('<x-dc>'), s.indexOf('</x-dc>')), C: new Function('DCLogic', 'window', code + ';return Component;')(DCLogic, undefined) };
};
const { body, C } = load('WeekNieuw.dc.html');
for (const t of ['div', 'span', 'aside', 'main', 'button', 'label', 'p', 'a', 'sc-if', 'sc-for', 'svg', 'textarea', 'select', 'h1', 'h2']) {
  const o = (body.match(new RegExp('<' + t + '[\\s>]', 'g')) || []).length, c = (body.match(new RegExp('</' + t + '>', 'g')) || []).length;
  assert.strictEqual(o, c, 'balanced ' + t);
}
let inst = new C();
const r = () => inst.renderVals();
const fresh = () => { inst = new C(); };
const ID = (id) => { for (const d of r().days) for (const q of d.all) if (q.id === id) return q; throw new Error(id); };
const D = (k) => r().days.find((d) => d.k === k);
const DAG = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'], cel = (n, k) => r().rijen[n - 1].cellen[DAG.indexOf(k)], lesOp = (n, k) => cel(n, k).heeft[0];
const keus = (x, naam) => x.keuze.find((e) => e.naam === naam), zetT = (k, naam, n = 1) => keus(lesOp(n, k), naam).go();
// Drags the lesson on one place to another place.
const sleep = (n, k, n2, k2) => { lesOp(n, k).dragStart({}); cel(n2, k2).dragOver({}); const c = cel(n2, k2).cls; cel(n2, k2).drop({}); return c; };
const EV = { clientY: 99, currentTarget: { getBoundingClientRect: () => ({ top: 0, height: 100 }) }, preventDefault() {}, stopPropagation() {} };
const state = (q) => q.isEd ? (q.isLeeg ? 'leeg' : 'bewerken') : q.isProp ? 'voorstel' : q.isVast ? 'vast' : '?';
const text = (q) => q.lines.map((l) => l.segs.map((g) => g.t).join('')).join('\n');

const v0 = r();
const names = (re) => [...new Set((body.match(re) || []).map((h) => h.replace(/[{}\s]/g, '').split('.')[1]))];
const top = [...new Set((body.match(/\{\{\s*([\w.$]+)\s*\}\}/g) || []).map((h) => h.replace(/[{}\s]/g, '').split('.')[0]))].filter((h) => !['c', 'd', 'q', 'l', 'g', 'e', 'w', 'o', 'a', 'n', 'x', 'r', 'y', 'h', 'true', 'false'].includes(h));
assert.deepStrictEqual(top.filter((h) => !(h in v0)), [], 'top-level holes');
for (const k of names(/\{\{\s*q\.\w+\s*\}\}/g)) assert.ok(k in v0.days[0].parts[0], 'part hole ' + k);
for (const k of names(/\{\{\s*[cd]\.\w+\s*\}\}/g)) assert.ok(k in v0.days[0], 'day hole ' + k);
for (const k of names(/\{\{\s*x\.\w+\s*\}\}/g)) assert.ok(k in v0.rijen[0].cellen[0], 'lesson cell hole ' + k);
for (const k of names(/\{\{\s*h\.\w+\s*\}\}/g)) assert.ok(k in v0.rijen[0].cellen[0].heeft[0], 'lesson head hole ' + k);
for (const k of names(/\{\{\s*w\.\w+\s*\}\}/g)) assert.ok(k in v0.warns[0], 'warn hole ' + k);

assert.deepStrictEqual(v0.days.map((d) => d.parts.map(state).join('+')), ['vast', 'voorstel', 'vast', 'vast', 'vast+voorstel', 'leeg', 'vast'], 'start states');
assert.strictEqual(v0.warns.length, 2, 'two warnings at start');

// Same actions on every part, kracht and other classes included.
const ACTS = ['edit', 'regen', 'togglePick', 'toggleMove', 'wis', 'accept', 'reject', 'focus', 'blur', 'setDraft'];
for (const d of v0.days) for (const q of d.all) for (const a of ACTS) assert.strictEqual(typeof q[a], 'function', q.id + ' ' + a);
assert.strictEqual(ID('vr.kr').regenDis, 'true'); assert.strictEqual(ID('vr.kr').pickDis, 'true'); assert.strictEqual(ID('vr.kr').moveDis, 'false');
assert.strictEqual(ID('za.ok').moveDis, 'false', 'every lesson can go to the same row of another day');

// Bug 1: typing on an empty day is saved at once, so Vul lege lessen leaves it alone.
ID('za.wod').focus();
ID('za.wod').setDraft({ target: { value: '21-15-9 thrusters' } });
ID('za.wod').blur();
assert.strictEqual(ID('za.wod').status, 'Vast');
assert.strictEqual(r().undoText, 'WOD van zaterdag aangepast');
r().fillEmpty();
assert.strictEqual(text(ID('za.wod')), '21-15-9 thrusters', 'fill skips a typed day');
r().undo();
assert.strictEqual(state(ID('za.wod')), 'vast', 'undo of fill keeps typed text');
r().undo();
fresh();

// Bug 2: editing a second day keeps the first.
ID('wo.wod').edit(); ID('wo.wod').focus();
ID('wo.wod').setDraft({ target: { value: 'gewijzigd wo' } });
ID('wo.wod').blur();
ID('zo.wod').edit();
assert.strictEqual(text(ID('wo.wod')), 'gewijzigd wo', 'first edit kept');
fresh();

// Bug 3: Negeer holds only while it does not get worse.
r().warns.find((w) => w.title.startsWith('Push ups')).ign();
assert.ok(!r().warns.some((w) => w.title.startsWith('Push ups')));
ID('wo.wod').edit(); ID('wo.wod').setDraft({ target: { value: '50 push ups' } }); ID('wo.wod').blur();
assert.ok(r().warns.some((w) => w.title === 'Push ups staan er 4 keer in'), 'warning returns at 4');
fresh();

// Rule 1: every change to the coach's content has one undo.
for (const id of ['ma.wod', 'di.wod', 'wo.wod', 'do.wod', 'vr.kr', 'vr.wod', 'zo.wod', 'ma.50', 'wo.oly', 'za.ok']) {
  const before = JSON.stringify([text(ID(id)), ID(id).propText, state(ID(id))]);
  ID(id).wis();
  assert.strictEqual(state(ID(id)), 'leeg', id + ' empty after wis');
  r().undo();
  assert.strictEqual(JSON.stringify([text(ID(id)), ID(id).propText, state(ID(id))]), before, id + ' restored');
}
assert.strictEqual(ID('za.wod').wisDis, 'true');
assert.strictEqual(ID('vr.kr').wisLabel, 'Sla week over'); assert.strictEqual(ID('wo.wod').wisLabel, 'Wis');
ID('vr.kr').wis();
assert.strictEqual(ID('vr.kr').status, 'Week overgeslagen, blok schuift op');
assert.strictEqual(r().undoText, 'Week 20 overgeslagen. Accessoire loopt nu tot week 24, de blokken erna schuiven mee.');
r().undo();

// Rule 1: Bewerk on a proposal, then undo, gives the proposal back.
const diText = ID('di.wod').propText;
ID('di.wod').edit(); ID('di.wod').focus();
assert.strictEqual(ID('di.wod').draft, diText);
ID('di.wod').setDraft({ target: { value: diText + '\nextra' } }); ID('di.wod').blur();
r().undo();
assert.strictEqual(state(ID('di.wod')), 'voorstel', 'undo restores proposal');

// Rule 2: fixes are proposals, never overwrites.
const zoBefore = text(ID('zo.wod'));
r().warns.find((w) => w.title.startsWith('Push ups')).fix();
assert.strictEqual(state(ID('zo.wod')), 'voorstel');
assert.ok(ID('zo.wod').propText.includes('ring rows') && ID('zo.wod').hasUnder);
ID('zo.wod').reject();
assert.strictEqual(text(ID('zo.wod')), zoBefore, 'own text untouched');

// Rule 3: plan and content are separate; a mismatch is reported.
const lang0 = r().warns.find((w) => w.title === 'Twee lange stukken doordeweeks');
assert.strictEqual(lang0.text, 'Maandag en donderdag (MURPH). Jouw regel is één.'); assert.strictEqual(lang0.fixLabel, 'Maak maandag 8–15 OLY');
lang0.fix();
assert.strictEqual(D('ma').label, '8–15 OLY'); assert.ok(ID('ma.wod').isProp && ID('ma.wod').hasUnder, 'a proposal on top, own WOD kept');
assert.ok(!r().warns.some((w) => /lange stuk|Maandag is /.test(w.title)), 'solving one warning does not raise another');
r().undo(); assert.strictEqual(D('ma').label, '15–25 OLY'); assert.strictEqual(state(ID('ma.wod')), 'vast');
zetT('za', 'Buddy');
assert.strictEqual(r().undoText, 'Zaterdag is nu Buddy');
assert.strictEqual(r().warns.find((w) => w.title === 'Geen lang stuk in het weekend').fixLabel, 'Maak zaterdag 25–45');
ID('za.wod').regen(); ID('za.wod').accept();
D('za').pick(); zetT('za', '25–45');
assert.ok(r().panelOpen && r().d.label === '25–45', 'dagtype set from the panel'); D('za').pick();
assert.ok(r().warns.some((w) => w.title === 'Zaterdag is 25–45' && w.text === 'De WOD is gemaakt voor Buddy.'), 'mismatch warning');
r().undo();
assert.ok(!r().warns.some((w) => w.title.startsWith('Zaterdag is')));
// A day takes one lesson type from the coach's list, with the colour of its format.
assert.deepStrictEqual([lesOp(1, 'ma').keuze.length, lesOp(2, 'ma').keuze.length], [18, 19], 'one list, without a lesson that does not count and already stands on that day'); assert.deepStrictEqual(lesOp(1, 'za').keuze.map((g) => g.naam).slice(14), ['25–45', 'Buddy', '50+', 'Powerlift', 'Oly'], 'the order of Opzet');
zetT('ma', '0–3 INT'); assert.deepStrictEqual([D('ma').label, D('ma').cm], ['0–3 INT', 'var(--int)']);
zetT('ma', '3–8 LBS'); assert.deepStrictEqual([D('ma').label, D('ma').cm], ['3–8 LBS', 'var(--kort)']);
zetT('ma', '25–45 GYM'); assert.strictEqual(D('ma').cm, 'var(--lang)');
lesOp(1, 'ma').reset();
assert.strictEqual(D('ma').label, '15–25 OLY');
// Moment: Wis touches content only; dagtype replaces the moment.
ID('do.wod').wis();
assert.strictEqual(D('do').label, 'Hemelvaart'); assert.ok(D('do').pin);
r().undo();
zetT('do', '0–3 INT');
assert.ok(!D('do').pin && D('do').label === '0–3 INT');
assert.ok(r().warns.some((w) => w.title === 'Donderdag is 0–3 INT'), 'Murph no longer fits');
lesOp(1, 'do').reset();

// 50+ stands on its own: changing Monday's WOD says nothing about it.
ID('ma.wod').edit(); ID('ma.wod').setDraft({ target: { value: '5 RFT\n20 DB squats\n20 DB C&J\n20 jumping lunges' } }); ID('ma.wod').blur();
assert.strictEqual(ID('ma.wod').status, 'Eigen WOD JADE, aangepast');
assert.ok(!r().warns.some((w) => w.title.startsWith('50+')), '50+ is a WOD of its own');
assert.strictEqual(ID('ma.50').status, 'Vast'); assert.strictEqual(ID('ma.50').hasTag, false);

// Rule 4: moving defaults to the whole day; part-only keeps the plan and reports a mismatch.
fresh();
ID('wo.wod').toggleMove();
assert.deepStrictEqual(ID('wo.wod').targets.map((t) => t.naam + ' ' + t.sub), ['15–25 OLY maandag', '8–15 GYM dinsdag', 'Hemelvaart donderdag', '8–15 UBS vrijdag', '25–45 zaterdag', 'Buddy zondag', '50+ zelfde dag', 'Oly zelfde dag']);
ID('wo.wod').targets[4].go();
assert.strictEqual(r().undoText, '3–8 LBS op woensdag gewisseld met 25–45 op zaterdag');
assert.strictEqual(D('za').label, '3–8 LBS'); assert.strictEqual(D('wo').label, '25–45');
assert.ok(text(ID('za.wod')).startsWith('3 x 8 min amrap') && state(ID('wo.wod')) === 'leeg');
assert.ok(!r().warns.some((w) => /dag is /.test(w.title)), 'whole day: no mismatch');
assert.strictEqual(lesOp(2, 'wo').type, '50+', 'other classes stay on their weekday');
r().undo();
ID('wo.wod').toggleMove(); ID('wo.wod').setDeel();
ID('wo.wod').targets.find((x) => x.sub === 'zaterdag, leeg').go();
assert.strictEqual(D('za').label, '25–45');
assert.ok(r().warns.some((w) => w.title === 'Zaterdag is 25–45' && w.text === 'De WOD is gemaakt voor 3–8 LBS.'), 'part only: mismatch');
r().undo();
ID('wo.wod').toggleMove(); ID('wo.wod').setDag();
ID('wo.wod').targets[2].go();
assert.ok(r().noteShow && r().noteText.startsWith('Hemelvaart hoort bij donderdag'), 'moment day refused');
// Drag and drop the whole day; the block's kracht travels with it.
let prevented = 0; const ev = { preventDefault: () => prevented++, dataTransfer: { setData() {}, effectAllowed: '' } };
lesOp(1, 'vr').dragStart(ev); cel(1, 'wo').dragOver(ev);
assert.ok(cel(1, 'wo').cls.includes('drop') && cel(1, 'vr').cls.includes('drag') && prevented === 1);
cel(1, 'wo').drop(ev);
assert.strictEqual(r().undoText, '8–15 UBS op vrijdag gewisseld met 3–8 LBS op woensdag');
assert.strictEqual(D('wo').label, '8–15 UBS'); assert.strictEqual(D('vr').label, '3–8 LBS');
assert.strictEqual(ID('wo.kr').naam, 'Incline DB row'); assert.ok(!D('vr').parts.some((q) => q.id === 'vr.kr'), 'kracht left Friday');
assert.strictEqual(D('wo').blok, 'Accessoire, week 5 van 7'); assert.strictEqual(D('vr').blok, 'Geen');
assert.ok(!r().warns.some((w) => /dag is /.test(w.title)));
r().undo(); assert.strictEqual(D('vr').label, '8–15 UBS'); assert.ok(D('vr').parts.some((q) => q.id === 'vr.kr'));
assert.strictEqual(lesOp(1, 'do').dragAttr, 'false');
assert.ok(sleep(1, 'ma', 1, 'do').includes('nodrop'));
assert.ok(r().noteShow && D('ma').label === '15–25 OLY', 'drop on moment refused');
r().closeNote();
ID('wo.50').toggleMove(); assert.deepStrictEqual(ID('wo.50').targets.map((t) => t.naam + ' ' + t.sub), ['50+ maandag', '50+ vrijdag', 'Ouder & kind zaterdag', 'Vrije plek dinsdag', 'Vrije plek donderdag', 'Vrije plek zondag', '3–8 LBS zelfde dag', 'Oly zelfde dag']);
ID('wo.50').targets.find((t) => t.sub === 'vrijdag').go();
assert.ok(text(D('vr').lessen[0]).startsWith('3 x 5 min amrap') && text(D('wo').lessen[0]).startsWith('DB z press'), 'a lesson swaps with the same row');

// Own version under a proposal; movement switched off.
fresh();
ID('wo.wod').regen();
assert.ok(ID('wo.wod').hasUnder && !ID('wo.wod').ownOpen);
ID('wo.wod').toggleOwn(); assert.ok(ID('wo.wod').ownOpen && ID('wo.wod').ownText.startsWith('3 x 8 min amrap'));
ID('wo.wod').reject();
ID('za.wod').togglePick(); ID('za.wod').eigen.find((e) => e.naam === 'The Nova').go();
const off = r().warns.find((w) => w.title === 'Rope climb staat uit');
assert.ok(off && off.fixLabel === 'Stel ring rows voor');
off.fix();
assert.ok(ID('za.wod').isProp && ID('za.wod').propText.endsWith('1 ring rows'));
assert.ok(!r().warns.some((w) => w.title === 'Rope climb staat uit'));

// Rule 5: words.
fresh();
assert.strictEqual(ID('do.wod').status, 'Moment Hemelvaart');
assert.strictEqual(ID('vr.kr').status, 'Blok Accessoire');
assert.strictEqual(ID('ma.wod').tag, 'eigen WOD'); assert.strictEqual(ID('vr.kr').tag, 'blok Accessoire');

// Week menu.
r().fillEmpty();
assert.strictEqual(state(ID('za.wod')), 'voorstel');
assert.strictEqual(r().undoText, '1 voorstel toegevoegd');
r().rejectAll();
assert.ok(r().days.every((d) => d.all.every((q) => !q.isProp)));
r().undo(); r().acceptAll();
assert.strictEqual(r().undoText, '3 voorstellen overgenomen');
assert.strictEqual(r().propsCls, 'mi off');
D('zo').pick();
assert.ok(r().panelOpen && r().d.titel === 'Zondag 17 mei');
// The name of a lesson opens its menu: another type, swap, remove.
fresh(); const wasMa = D('ma').label, wasDo = D('do').label, wasDi = D('di').label;
lesOp(1, 'di').toggle(); assert.ok(lesOp(1, 'di').open && !lesOp(1, 'ma').open); lesOp(1, 'di').wissel(); assert.ok(ID('di.wod').moveOpen && !lesOp(1, 'di').open);
ID('di.wod').targets.find((x) => x.sub === 'donderdag').go(); assert.strictEqual(D('di').label, wasDi, 'a day with a moment stays'); assert.strictEqual(D('do').label, wasDo);
lesOp(1, 'di').wissel(); ID('di.wod').targets[0].go(); assert.deepStrictEqual([D('ma').label, D('di').label], [wasDi, wasMa], 'types swapped'); assert.ok(!ID('di.wod').moveOpen);
fresh(); lesOp(1, 'ma').toggle(); zetT('ma', '8–15 LBS'); assert.ok(!lesOp(1, 'ma').open); lesOp(1, 'ma').toggle(); assert.ok(/LBS/.test(D('ma').label)); r().rootClick({ target: { closest: () => ({}) } }); assert.ok(lesOp(1, 'ma').open); r().rootClick({ target: { closest: () => null } }); assert.ok(!lesOp(1, 'ma').open, 'a click next to it closes the menu'); lesOp(1, 'ma').reset(); assert.strictEqual(D('ma').label, wasMa);
// A skill is a part the coach types, and is recognised.
cel(1, 'wo').voegDeel(); D('wo').parts[1].setDraft({ target: { value: 'Toes to bar skill\n5 x 5' } }); D('wo').parts[1].blur(); assert.strictEqual(D('wo').parts[1].label, 'Deel 2'); assert.ok(!D('wo').asks.some((a) => /toes|skill/i.test(a.kop)), 'no question about a skill'); assert.ok(/toes 2 bar|toes to bar/i.test(JSON.stringify(D('wo').bew)));
// Lessons stand on rows, without a limit on the number.
const LESSEN = () => DAG.map((k) => r().rijen.slice(1).flatMap((x) => x.cellen[DAG.indexOf(k)].heeft.map((l) => l.type)).join('+')), plusRij = (k) => r().rijen.findIndex((x) => x.cellen[DAG.indexOf(k)].plus) + 1;
fresh(); assert.deepStrictEqual(LESSEN(), ['50++Powerlift', '', '50++Oly', '', '50+', 'Ouder & kind', '']); assert.deepStrictEqual(DAG.map(plusRij), [4, 2, 4, 2, 3, 3, 2]);
// Eelco's weekly change: Powerlift and Oly swap days, the first lesson and 50+ stay.
ID('ma.pl').toggleMove(); assert.deepStrictEqual(ID('ma.pl').targets.map((t) => t.naam), ['Oly', 'Vrije plek', 'Vrije plek', 'Vrije plek', 'Vrije plek', 'Vrije plek', '15–25 OLY', '50+']); ID('ma.pl').targets[0].go();
assert.deepStrictEqual([LESSEN()[0], LESSEN()[2], D('ma').label], ['50++Oly', '50++Powerlift', '15–25 OLY']); assert.ok(text(D('ma').lessen[1]).startsWith('24 min e2mom')); assert.strictEqual(r().undoText, 'Powerlift op maandag gewisseld met Oly op woensdag');
r().undo(); assert.strictEqual(LESSEN()[0], '50++Powerlift');
// A dragged lesson lands where the mouse is, on any row, and takes its type and its content along.
assert.ok(sleep(3, 'ma', 2, 'wo').includes(' drop')); assert.deepStrictEqual([LESSEN()[0], LESSEN()[2], r().undoText], ['50++50+', 'Powerlift+Oly', 'Powerlift op maandag gewisseld met 50+ op woensdag']); r().undo();
sleep(2, 'wo', 1, 'do'); assert.ok(r().noteShow && LESSEN()[2] === '50++Oly', 'a moment keeps its place'); sleep(2, 'wo', 4, 'do'); assert.deepStrictEqual([LESSEN()[2], LESSEN()[3]], ['Oly', '50+'], 'a free place is the first free row'); assert.strictEqual(plusRij('wo'), 2, 'the gap is free again');
// The case the coach ran into: the WOD of Monday down to the next row. Nothing ends up under another type.
fresh(); const maWod = text(ID('ma.wod')), ma50 = text(ID('ma.50')); ID('ma.wod').deelStart({}); cel(2, 'ma').dragOver({}); assert.ok(cel(2, 'ma').cls.includes(' drop') && cel(1, 'ma').cls.includes(' drag')); cel(2, 'ma').drop({});
assert.deepStrictEqual([D('ma').label, LESSEN()[0], text(ID('ma.wod')), text(D('ma').lessen[0]), D('ma').lessen[0].naam, D('ma').lessen[0].tag], ['50+', '15–25 OLY+Powerlift', ma50, maWod, 'JADE', 'eigen WOD']); assert.strictEqual(r().undoText, '15–25 OLY op maandag gewisseld met 50+ op maandag');
assert.ok(!r().warns.some((w) => /Maandag is|Les 2/.test(w.title)) && r().warns.some((w) => /^Push ups staan er 3/.test(w.title)), 'a WOD counts on every row'); sleep(2, 'ma', 1, 'ma'); assert.deepStrictEqual([D('ma').label, text(ID('ma.wod')), LESSEN()[0]], ['15–25 OLY', maWod, '50++Powerlift']); assert.ok(!lesOp(1, 'ma').custom, 'back is really back');
// Down to a free place leaves the first row free, and the block goes along.
fresh(); sleep(1, 'vr', 3, 'vr'); assert.deepStrictEqual([LESSEN()[4], cel(1, 'vr').plus, cel(1, 'vr').heeft.length, D('vr').blok], ['50++8–15 UBS', true, 0, 'Accessoire, week 5 van 7']); assert.ok(D('vr').lessen.some((q) => q.naam === 'Incline DB row') && D('vr').lessen.some((q) => q.isProp && /HSPU/.test(q.propText)));
r().verder(); assert.ok(r().days.some((d) => d.blok === 'Accessoire, week 6 van 7'), 'the block did not skip'); r().terug(); sleep(3, 'vr', 1, 'vr'); assert.deepStrictEqual([D('vr').label, LESSEN()[4], D('vr').parts.length, D('vr').blok], ['8–15 UBS', '50+', 2, 'Accessoire, week 5 van 7']);
// With more parts, a part still goes on its own.
ID('vr.wod').deelStart({}); cel(2, 'vr').dragOver(EV); assert.ok(!cel(2, 'vr').cls.includes('drop')); cel(2, 'vr').drop(EV); assert.deepStrictEqual([D('vr').label, LESSEN()[4], D('vr').lessen.length], ['8–15 UBS', '50+', 2]);
// Remove works on every row, and the first row takes any type.
fresh(); lesOp(1, 'di').weg(); assert.deepStrictEqual([r().undoText, plusRij('di'), D('di').parts.length, D('di').label], ['8–15 GYM op dinsdag weggehaald', 1, 0, 'Geen les']); r().fillEmpty(); assert.ok(cel(1, 'di').heeft.length === 0 && D('di').all.length === 0); r().undo();
keus(cel(1, 'di'), 'Powerlift').go(); assert.deepStrictEqual([lesOp(1, 'di').type, state(D('di').parts[0])], ['Powerlift', 'bewerken']); D('di').parts[0].setDraft({ target: { value: 'deadlift 5 x 5\npush ups' } }); D('di').parts[0].blur(); assert.strictEqual(r().undoText, 'Powerlift op dinsdag aangepast'); assert.ok(r().warns.some((w) => /^Push ups staan er 3/.test(w.title)), 'a specialty does not count, on the first row either');
r().openExp(); r().naarTekst(); assert.ok(r().exText.includes('Dinsdag, Powerlift\ndeadlift 5 x 5')); r().sluit(); lesOp(1, 'di').weg(); r().openExp(); assert.ok(!/Geen les/.test(r().exText + r().exLeegText)); r().sluit();
lesOp(1, 'vr').weg(); assert.strictEqual(r().undoText, '8–15 UBS op vrijdag weggehaald. Week 20 overgeslagen. Accessoire loopt nu tot week 24, de blokken erna schuiven mee.');
// A second WOD on a day counts too, and a double focus is only a signal while another one is missing.
fresh(); keus(cel(4, 'ma'), '8–15 LBS').go(); D('ma').lessen[2].blur(); assert.ok(!r().warns.some((w) => /^LBS/.test(w.title))); assert.strictEqual(ID('ma.wod').menuLabel, 'Acties voor 15–25 OLY op maandag'.replace('15–25 OLY', '15–25 OLY'));
zetT('wo', '8–15 OLY'); zetT('ma', '25–45 GYM'); zetT('ma', '15–25 GYM', 4); assert.ok(r().warns.some((w) => /^GYM staat er drie keer in/.test(w.title) && /LBS ontbreekt/.test(w.text))); r().warns.find((w) => /^GYM/.test(w.title)).fix(); assert.strictEqual(lesOp(4, 'ma').type, '15–25 LBS'.replace('15–25', '3–8')); assert.ok(!r().warns.some((w) => /^GYM staat er drie/.test(w.title)));
// A proposal keeps its text when its day changes, and a new one follows the type.
fresh(); const pDi = ID('di.wod').propText, pVr = ID('vr.wod').propText; sleep(1, 'di', 1, 'vr'); assert.deepStrictEqual([ID('di.wod').propText, ID('vr.wod').propText], [pVr, pDi]); ID('di.wod').regen(); assert.ok(/HSPU/.test(ID('di.wod').propText) && ID('di.wod').propText !== pVr, 'a new UBS proposal on the new UBS day');
fresh(); r().toonAlle();
// The other lessons of the day stay.
sleep(1, 'di', 1, 'vr'); assert.strictEqual(D('vr').label, '8–15 GYM'); assert.strictEqual(LESSEN()[4], '50+');
// Add: any lesson type of Opzet, this week only until the coach sets it for every week.
fresh(); cel(2, 'di').togglePlus(); assert.ok(cel(2, 'di').plusOpen); keus(cel(2, 'di'), 'Oly').go(); assert.strictEqual(LESSEN()[1], 'Oly'); const nw = D('di').lessen[0]; assert.ok(lesOp(2, 'di').extra && state(nw) === 'bewerken'); nw.setDraft({ target: { value: 'power clean 5 x 3' } }); D('di').lessen[0].blur(); assert.strictEqual(text(D('di').lessen[0]), 'power clean 5 x 3');
lesOp(2, 'di').zetVast(); assert.ok(!lesOp(2, 'di').extra);
assert.ok(!keus(cel(4, 'ma'), '50+') && !keus(cel(4, 'ma'), '15–25 OLY'), 'not twice on one day'); zetT('ma', 'Oly', 2); assert.deepStrictEqual([LESSEN()[0], r().undoText], ['Oly+Powerlift', 'Les 2 op maandag is nu Oly']); lesOp(3, 'ma').weg(); assert.strictEqual(LESSEN()[0], 'Oly'); r().undo(); assert.strictEqual(LESSEN()[0], 'Oly+Powerlift');
// Hidden lessons get no proposals.
fresh(); keus(cel(2, 'di'), '50+').go(); D('di').lessen[0].blur(); r().toonReg(); assert.ok(!r().alleLessen && r().rijenToon.length === 1); r().fillEmpty(); assert.ok(!D('di').lessen[0].isProp); r().toonAlle(); r().fillEmpty(); assert.ok(D('di').lessen[0].isProp);
// A typed WOD has no separate name, so no old name can stay above a new WOD.
fresh(); assert.strictEqual(ID('zo.wod').hasNaam, false); assert.ok(text(ID('zo.wod')).startsWith('Buddy up\n'));
// Another movement over the block: own part, block skips the week. Other sets of the same movement: still the block.
const overBlok = (t) => { fresh(); ID('vr.kr').edit(); ID('vr.kr').setDraft({ target: { value: t } }); ID('vr.kr').blur(); return ID('vr.kr'); };
assert.deepStrictEqual([overBlok('kipping pull ups\n5 sets').hasNaam, ID('vr.kr').status, D('vr').blok, /incline/.test(D('vr').bew)], [false, 'Vast', 'Accessoire, week overgeslagen', false]);
assert.ok(/schuift een week op/.test(r().undoText)); r().undo(); assert.strictEqual(D('vr').blok, 'Accessoire, week 5 van 7'); assert.strictEqual(ID('vr.kr').naam, 'Incline DB row');
for (const t of ['4 x 6–8, 1 set every 3 min', 'incline DB row 4 x 6']) assert.deepStrictEqual([overBlok(t).naam, D('vr').blok], ['Incline DB row', 'Accessoire, week 5 van 7'], t);
// The same when the field is emptied first.
const leegDan = (t) => { fresh(); ID('vr.kr').edit(); for (const y of ['', t]) ID('vr.kr').setDraft({ target: { value: y } }); ID('vr.kr').blur(); return [ID('vr.kr').naam, D('vr').blok, /Accessoire/.test(r().undoText)]; };
assert.deepStrictEqual([leegDan('kipping pull ups'), leegDan('4 x 6–8'), leegDan('')], [['', 'Accessoire, week overgeslagen', true], ['Incline DB row', 'Accessoire, week 5 van 7', false], ['', 'Accessoire, week overgeslagen', true]]);
// What comes from a block does not count for the weekly maximum, what the coach types there does.
const rows = (kr) => { if (kr) overBlok(kr); else fresh(); for (const k of ['di', 'wo']) { ID(k + '.wod').edit(); ID(k + '.wod').setDraft({ target: { value: '10 incline DB row' } }); ID(k + '.wod').blur(); } return r().warns.some((w) => /^Incline DB row/.test(w.title)); };
assert.strictEqual(rows(), false); ID('zo.wod').edit(); ID('zo.wod').setDraft({ target: { value: '10 incline DB row' } }); ID('zo.wod').blur(); assert.ok(r().warns.some((w) => /^Incline DB row staat er 3 keer/.test(w.title)), 'three WODs do count');
// Previous and next week: every week keeps its own changes, the undo belongs to the week it was made in.
fresh(); ID('wo.wod').wis(); r().verder(); assert.deepStrictEqual([r().wk, r().datum, r().undoShow, r().nietNu], [21, '18 – 24 mei 2026', false, true]); assert.strictEqual(state(ID('wo.wod')), 'vast');
r().terug(); assert.strictEqual(state(ID('wo.wod')), 'leeg'); r().terug(); assert.strictEqual(r().wk, 19); assert.strictEqual(r().terugDis, 'true'); r().terug(); assert.strictEqual(r().wk, 19, 'no week before the first');
r().naarNu(); assert.ok(r().wk === 20 && !r().nietNu && state(ID('wo.wod')) === 'leeg');
const naarWeek = (n) => { while (r().wk < n) r().verder(); while (r().wk > n) r().terug(); };
naarWeek(53); assert.deepStrictEqual([r().datum, r().verderDis], ['28 december 2026 – 3 januari 2027', 'true']);
// Opening a week raises nothing that comes from WODsmith itself.
for (let n = 23; n <= 53; n++) { naarWeek(n); assert.deepStrictEqual([r().warns.map((w) => w.title), r().days.flatMap((d) => d.asks.map((a) => a.kop))], [[], []], 'week ' + n); }
// Powerlift and Oly change places every week.
fresh(); assert.deepStrictEqual([19, 20, 21, 23, 24].map((n) => { naarWeek(n); return lesOp(3, 'ma').type; }), ['Oly', 'Powerlift', 'Oly', 'Oly', 'Powerlift']);
// A skipped block week moves the weeks after it, and undo moves them back.
const blokIn = (n) => { naarWeek(n); return r().days.map((d) => d.blok).filter((x) => x !== 'Geen')[0] || ''; };
fresh(); assert.deepStrictEqual([blokIn(21), blokIn(23), blokIn(24)], ['Accessoire, week 6 van 7', 'Accessoire, week 7 van 7', '8-8-8-8-8 naar 2-2-2-2-2, week 1 van 11']);
naarWeek(20); ID('vr.kr').wis(); assert.deepStrictEqual([blokIn(21), blokIn(23), blokIn(24)], ['Accessoire, week 5 van 7', 'Accessoire, week 6 van 7', 'Accessoire, week 7 van 7']);
// A closed day has no lessons until the coach opens it.
fresh(); naarWeek(22); assert.deepStrictEqual([D('ma').dicht, D('ma').parts.length, D('ma').lessen.length], [true, 0, 0]); D('ma').open(); assert.strictEqual(D('ma').dicht, false); assert.ok(D('ma').parts.length > 0); r().undo(); assert.strictEqual(D('ma').dicht, true);
// The powerblock: squat, bench and deadlift once a week, whatever the category. The test stands on the first lesson only.
const krs = (n) => { naarWeek(n); return r().days.flatMap((d) => d.parts.filter((q) => q.id === d.k + '.kr').map((q) => [d.label.split(' ')[1], q.naam || text(q).split('\n')[0]])); };
fresh(); for (let n = 36; n <= 43; n++) assert.deepStrictEqual(krs(n).map((x) => x[1]).sort(), ['Back squat', 'Bench press', 'Deadlift'], 'week ' + n);
assert.ok([36, 37, 38, 39, 40].some((n) => krs(n).some((x) => x[0] === 'UBS' && x[1] !== 'Bench press')), 'not tied to the category');
assert.strictEqual(krs(35).length, 1); assert.deepStrictEqual(krs(35)[0][1], '45 min to find a 5RM'); assert.strictEqual(krs(44).length, 1);
// Copy: one lesson finds its own day in the other week, a filled place stays.
fresh(); ID('ma.pl').kopie(); assert.ok(r().kopOpen); assert.deepStrictEqual([r().naar, r().rijenKop.filter((x) => x.aan).length], ['23', 1], 'weeks 21 and 22 have no room for Powerlift');
r().setNaar({ target: { value: '29' } }); assert.deepStrictEqual(r().rijenKop.filter((x) => x.aan).map((x) => [x.label, x.dag, x.tekst]), [['Powerlift', 'maandag', 'woensdag']]); assert.strictEqual(r().kopLabel, 'Kopieer 1 les');
const plTekst = text(ID('ma.pl')); r().kopieer(); assert.deepStrictEqual([r().wk, r().undoText, r().kopOpen], [29, '1 les gekopieerd uit week 20', false]); assert.strictEqual(text(D('wo').lessen[1]), plTekst); assert.strictEqual(state(D('wo').lessen[1]), 'vast');
r().undo(); assert.strictEqual(state(D('wo').lessen[1]), 'leeg'); assert.strictEqual(r().wk, 29);
// All lessons: types find a day with the same focus, proposals and blocks stay behind.
naarWeek(20); r().openKopie(); r().setNaar({ target: { value: '29' } });
assert.deepStrictEqual(r().rijenKop.map((x) => [x.label, x.dag, x.tekst, x.aan]), [['15–25 OLY', 'maandag', 'vrijdag, daar 3–8 OLY', false], ['50+', 'maandag', 'maandag', true], ['Powerlift', 'maandag', 'woensdag', true], ['3–8 LBS', 'woensdag', 'woensdag, daar 8–15 LBS', false], ['50+', 'woensdag', 'woensdag', true], ['Oly', 'woensdag', 'maandag', true], ['50+', 'vrijdag', 'vrijdag', true], ['Ouder & kind', 'zaterdag', 'zaterdag', true], ['Buddy', 'zondag', 'zaterdag', true]]);
r().kopieer(); assert.strictEqual(r().undoText, '7 lessen gekopieerd uit week 20'); assert.ok(!r().warns.some((w) => /dag is /.test(w.title)), 'copying all raises no mismatch');
// A second time everything is filled, so nothing is overwritten.
naarWeek(20); r().openKopie(); r().setNaar({ target: { value: '29' } }); assert.ok(r().rijenKop.filter((x) => x.dis).length === 7 && r().rijenKop.find((x) => x.label === 'Buddy').tekst === 'zaterdag, al gevuld'); assert.strictEqual(r().kopCls, 'b off');
r().rijenKop[0].zet(); r().kopieer(); assert.ok(r().warns.some((w) => w.title === 'Vrijdag is 3–8 OLY' && w.text === 'De WOD is gemaakt voor 15–25 OLY.'));
// Export: fixed content only, with what is missing named.
fresh(); r().openExp(); assert.ok(r().exBeeld); assert.ok(!r().exText.includes(ID('di.wod').propText.split('\n')[1])); 
assert.deepStrictEqual([r().exPropText, r().exLeegText], ['8–15 GYM op dinsdag en deel 2 van 8–15 UBS op vrijdag zijn nog voorstellen en gaan niet mee.', 'Nog leeg: 25–45 op zaterdag.']); r().naarTekst(); assert.ok(r().exText.startsWith('Week 20, 11 – 17 mei\n\nMaandag, 15–25 OLY\n*JADE*\n5 RFT') && r().exText.includes('\n\nPowerlift\n15 min to find') && r().exText.includes('Donderdag, Hemelvaart\n*MURPH*') && !/Dinsdag/.test(r().exText));
r().acceptAll(); assert.ok(r().expOpen && !r().exProps); r().exEen(); assert.ok(!/50\+|Powerlift/.test(r().exText));
console.log('week checks passed');

// Other screens: the same undo and the plan rule.
{
  const o = new (load('OpzetNieuw.dc.html').C)(); const R = () => o.renderVals();
  const ga = (l) => R().secs.find((x) => x.label === l).go(), tv = (x) => ({ target: { value: x, blur() {} } }), T0 = (n) => R().typen.find((x) => x.naam === n), veld = (n, i) => T0(n).velden[i], brief = () => R().recepten.map((x) => x.l + ':' + x.weken).join(' | ');
  // Every hole inside the loops exists.
  ga('Weekritme'); R().rows[0].cells[2].pick(); const ob = load('OpzetNieuw.dc.html').body, gaten = (naam, obj, deel) => [...new Set((deel.match(new RegExp('\\{\\{\\s*' + naam + '\\.\\w+', 'g')) || []).map((h) => h.split('.')[1]))].forEach((k) => assert.ok(k in obj, naam + '.' + k));
  const stuk = (a, b) => ob.slice(ob.indexOf(a), ob.indexOf(b)), ritmeDeel = stuk('{{secRitme}}', '{{spRijen}}') + stuk('{{spHint}}', '{{secRegels}}'), eind = ob.indexOf('</main>');
  gaten('r', R().rows[0], ritmeDeel); gaten('c', Object.assign({ n: 0, titel: 0, st: 0, zet: 0 }, R().rows[0].cells[0]), ritmeDeel); gaten('x', Object.assign({}, R().recepten[0], R().balans[0]), ritmeDeel); gaten('x', R().typen[0], stuk('{{typen}}', '{{nw.open}}')); gaten('x', R().cats[0], stuk('{{cats}}', '{{nc.open}}')); gaten('f', Object.assign({}, R().typen[0].velden[0], R().typen[0].standen[0]), stuk('{{secTypen}}', '{{secRitme}}')); gaten('k', R().typen[0].kleuren[0], stuk('{{secTypen}}', '{{secRitme}}')); for (const n of ['nw', 'nc']) gaten(n, R()[n], ob); gaten('r', R().rules[0], ob.slice(ob.indexOf('{{secRegels}}'), eind));
  // Recipes are read from the weeks.
  assert.strictEqual(brief(), 'A:Gebruikt in week 1, 5 en 9 | B:Gebruikt in week 2, 4, 6, 8, 10 en 12 | C:Gebruikt in week 3 | D:Gebruikt in week 7 | E:Gebruikt in week 11');
  // Swapping days keeps the recipe, another type gives another one.
  const rij = (n) => R().rows[n].cells.map((c) => c.label), was = rij(0);
  R().rows[0].cells[0].wissel.find((x) => x.dag === 'vrijdag').go(); assert.strictEqual(R().undoText, 'Week 1 van het ritme: 3–8 LBS op maandag gewisseld met 0–3 INT op vrijdag'); assert.strictEqual(R().rows[0].l, 'A'); R().undo(); assert.deepStrictEqual(rij(0), was);
  let pd = 0; R().rows[0].cells[0].start({}); R().rows[0].cells[4].over({ preventDefault() { pd++; } }); R().rows[1].cells[4].over({ preventDefault() { pd++; } }); assert.strictEqual(pd, 1, 'only within its own week'); R().rows[0].cells[4].drop({}); assert.strictEqual(rij(0)[4], '3–8 LBS'); R().undo();
  R().rows[0].cells[2].pick(); if (!R().rows[0].cells[2].open) R().rows[0].cells[2].pick(); const cell = () => R().rows[0].cells[2];
  cell().zet(tv('0–3 INT')); assert.ok(cell().open && cell().dup && cell().dupText.includes('vrijdag')); assert.deepStrictEqual([R().rows[0].l, R().rows[4].l, R().undoText], ['F', 'A', 'Week 1 van het ritme, woensdag is nu 0–3 INT']); R().undo(); assert.strictEqual(R().rows[0].l, 'A');
  // One menu at a time, closed by a click next to it or Escape.
  cell().pick(); R().recepten[0].les[0].pick(); assert.ok(!cell().open && R().recepten[0].les[0].open); cell().pick(); assert.ok(cell().open && !R().recepten[0].les[0].open); R().rootKey({ key: 'Escape' }); assert.ok(!cell().open);
  // Changing a recipe reaches every week that has it, on the same day, and keeps its letter.
  const chip = (l, n) => R().recepten.find((x) => x.l === l).les.find((x) => x.label === n);
  chip('A', '3–8 LBS').zet(tv('8–15 LBS')); assert.deepStrictEqual([0, 4, 8].map((n) => rij(n).indexOf('8–15 LBS')), [0, 2, 2]); assert.ok(brief().startsWith('A:Gebruikt in week 1, 5 en 9') && R().recepten.length === 5); R().undo(); assert.deepStrictEqual(rij(0), was);
  chip('D', '3–8 UBS').zet(tv('8–15 UBS')); chip('D', '8–15 LBS').zet(tv('3–8 LBS')); assert.strictEqual(R().undoText, 'Recept D: 8–15 LBS is nu 3–8 LBS. Dat is gelijk aan recept A'); assert.strictEqual(R().rows[6].l, 'A'); R().undo(); R().undo();
  // Another recipe for one week: what both hold keeps its day.
  o.state = {}; R().rows[0].kies.find((x) => x.l === 'B').go(); assert.strictEqual(R().rows[0].l, 'B'); assert.deepStrictEqual([rij(0)[1], rij(0)[4], rij(0)[6]], ['8–15 UBS', '0–3 INT', 'Buddy']); R().undo();
  // Start over with one week, two weeks in turn, and a week added in the same rhythm.
  R().begin[0].go(); assert.deepStrictEqual([R().rows.length, R().ritmeSub, R().recepten.length, R().rows[0].wegDis], [1, 'Elke week hetzelfde', 1, 'true']); R().begin[1].go(); assert.strictEqual(R().rows.length, 2); R().begin[2].go(); assert.strictEqual(R().rows.length, 12);
  R().begin[1].go(); assert.deepStrictEqual(R().rows.map((x) => x.l), ['A', 'B']); R().weekErbij(); assert.deepStrictEqual(R().rows.map((x) => x.l), ['A', 'B', 'A']); R().rows[2].weg(); assert.strictEqual(R().rows.length, 2);
  // Balance: counts per weekday and the longest gap for the days of one member.
  o.state = {}; const B1 = (n) => R().balans.find((x) => x.naam === n); assert.deepStrictEqual(R().balDagen.map((x) => x.label), ['Ma', 'Di', 'Wo', 'Do', 'Vr']); assert.deepStrictEqual(B1('LBS').cellen.map((x) => x.n), ['3×', '3×', '3×', '2×', '1×']); assert.ok(/--at/.test(B1('LBS').cellen[4].st) && !/--at/.test(B1('LBS').cellen[0].st)); assert.strictEqual(B1('LBS').cellen[4].titel, 'LBS op vrijdag: langst 11 weken niet');
  R().balDagen[0].go(); R().balDagen[2].go(); assert.strictEqual(B1('LBS').gat, '11 weken'); assert.ok(R().balTekst.startsWith('Wie op vrijdag traint, mist LBS het langst: 11 weken achter elkaar.')); R().balDagen[4].go(); assert.ok(R().balDagen[4].on, 'at least one day');
  assert.strictEqual(R().balOpts.length, 2); R().balOpts[1].go(); assert.deepStrictEqual([R().balDagen.length, R().balans.map((x) => x.naam).join()], [7, '0–3,3–8,8–15,15–25,25–45']); R().balOpts[0].go();
  // Another order is a proposal: nothing changes until the coach takes it, and a recipe never changes.
  const voor = JSON.stringify(R().rows.map((x, i) => rij(i))), let0 = R().rows.map((x) => x.l).join(''); R().vsMaak(); assert.ok(R().vsAan && /hoogstens 7 weken weg, nu is dat 11\./.test(R().vsTekst)); assert.ok(R().rows.every((x) => !x.sein)); assert.ok(!o.state.ritme); R().vsWeg(); assert.strictEqual(JSON.stringify(R().rows.map((x, i) => rij(i))), voor);
  R().vsMaak(); R().vsNeem(); assert.strictEqual(R().rows.map((x) => x.l).join(''), let0); assert.notStrictEqual(JSON.stringify(R().rows.map((x, i) => rij(i))), voor); R().undo(); assert.strictEqual(JSON.stringify(R().rows.map((x, i) => rij(i))), voor);
  // Rules: off, signal, or also in proposals.
  const RG = (t) => R().rules.find((x) => x.label.includes(t)); assert.ok(R().rows[6].sein); RG('naast elkaar').st[1].go(); assert.ok(R().rows[6].sein); RG('op een weekdag').st[0].go(); assert.strictEqual(R().vsDis, 'true'); R().vsMaak(); assert.ok(!R().vsAan); assert.ok(!/--at/.test(B1('LBS').cellen[4].st)); RG('naast elkaar').st[0].go(); assert.ok(!R().rows[6].sein); R().undo(); assert.ok(R().rows[6].sein);
  o.state = {}; RG('op een weekdag').numOn(); RG('op een weekdag').setNum(tv('12x')); RG('op een weekdag').numOff(); assert.strictEqual(R().undoText, 'Regel aangepast naar 12 weken'); assert.ok(!/--at/.test(B1('LBS').cellen[4].st)); R().undo(); assert.strictEqual(RG('op een weekdag').num, '8');
  // Lesson types: one list in the coach's order, each with its own window.
  o.state = {}; const namen = () => R().typen.map((x) => x.naam), kol = (n) => [T0(n).catT, T0(n).tijdT, T0(n).kr, T0(n).telt];
  assert.deepStrictEqual([R().secs.map((x) => x.label).join(), R().secTypen, R().typSub], ['Lestypen,Weekritme,Trainingsblokken,Momenten,Regels', true, '20 lestypen']);
  assert.deepStrictEqual([kol('3–8 LBS'), kol('15–25'), kol('Oly'), kol('50+')], [['LBS', '3–8', true, true], ['', '15–25', false, true], ['OLY', '', false, false], ['', '', false, false]]);
  assert.deepStrictEqual(['50+', 'Powerlift', 'Oly', 'Ouder & kind'].map((n) => T0(n).gebruik), ['ma, wo, vr', 'ma of wo', 'ma of wo', 'za']);
  R().nw.toggle(); assert.ok(R().nw.open && !R().nc.open); R().nw.set(tv(' Zware dag ')); R().nw.voeg(); assert.ok(T0('Zware dag').open && !R().nw.open && R().typen.filter((x) => x.open).length === 1, 'a new type opens its window'); assert.deepStrictEqual([T0('Zware dag').gebruik, T0('Zware dag').wegDis, T0('Buddy').wegDis, kol('Zware dag')], ['Nog niet', 'false', 'true', ['', '', false, true]]); T0('Buddy').weg(); assert.ok(T0('Buddy'));
  for (const n of ['zware dag', 'geen les', 'oly', '50+']) { R().nw.set(tv(n)); R().nw.voeg(); assert.ok(/bestaat al/.test(R().nw.hint), n); } assert.strictEqual(R().typen.length, 21); R().nw.set(tv('LBS')); assert.ok(!/bestaat/.test(R().nw.hint), 'a category is no lesson type'); T0('Zware dag').pick(); if (!T0('Zware dag').open) T0('Zware dag').pick();
  // Category and time: pick one or type a new one, also for a lesson that does not count.
  veld('Zware dag', 0).zet(tv('+')); assert.ok(veld('Zware dag', 0).typ); veld('Zware dag', 0).klaar(tv(' Squat ')); assert.deepStrictEqual([veld('Zware dag', 0).val, T0('Zware dag').catT, R().undoText, T0('Zware dag').open], ['Squat', 'Squat', 'Zware dag: categorie is nu Squat', true]); assert.ok(veld('Buddy', 0).opts.some((x) => x.v === 'Squat') && R().cats.some((x) => x.naam === 'Squat'), 'a new category is offered everywhere and can be edited');
  veld('50+', 1).zet(tv('+')); veld('50+', 1).klaar(tv('45–60')); assert.ok(T0('50+').tijdT === '45–60' && veld('Buddy', 1).opts.length === 6); veld('50+', 1).zet(tv('')); assert.ok(veld('Buddy', 1).opts.length === 5 && R().undoText === '50+: tijd is nu leeg', 'a time of one type goes with it');
  veld('Buddy', 0).zet(tv('+')); veld('Buddy', 0).klaar(tv('gymnastics')); assert.deepStrictEqual([veld('Buddy', 0).val, R().cats.length], ['GYM', 6], 'typing a name that exists picks it');
  T0('25–45 OLY').weg(); assert.strictEqual(R().undoText, '25–45 OLY verwijderd uit de lijst, oude weken houden deze les'); R().undo(); T0('Zware dag').weg(); assert.ok(!T0('Zware dag') && R().undoText === 'Zware dag verwijderd', 'a type that never stood in a week is just gone'); R().undo(); assert.ok(T0('Zware dag'));
  o.state = {}; T0('3–8 LBS').pick(); assert.strictEqual(T0('3–8 LBS').naamHint, 'Een nieuwe naam geldt ook voor oude weken.'); T0('3–8 LBS').setNaam(tv('Powerlift')); assert.strictEqual(T0('3–8 LBS').naamHint, 'Powerlift bestaat al.'); T0('3–8 LBS').naamUit(); assert.ok(T0('3–8 LBS')); T0('3–8 LBS').setNaam(tv('Korte benen')); T0('3–8 LBS').naamUit(); assert.ok(R().undoText === '3–8 LBS heet nu Korte benen' && T0('Korte benen').open, 'the window stays open'); assert.ok(rij(0).includes('Korte benen') && R().rows[0].l === 'A'); R().undo(); assert.ok(rij(0).includes('3–8 LBS'));
  // The colour belongs to the lesson type.
  o.state = {}; const kies = (n, k) => T0(n).kleuren.find((x) => x.label === k).go(); assert.strictEqual(T0('3–8 LBS').kleuren.length, 10); assert.ok(!T0('3–8 LBS').kleuren.some((x) => /Oranje|Paars/.test(x.label)));
  T0('3–8 LBS').pick(); kies('3–8 LBS', 'Rood'); assert.deepStrictEqual([T0('3–8 LBS').open, T0('3–8 LBS').col, T0('8–15 LBS').col, R().rows[0].cells[0].col, R().undoText], [true, 'var(--k6)', 'var(--kort)', 'var(--k6)', '3–8 LBS is nu rood']);
  // Counting and a strength part are two switches on every type.
  o.state = {}; const stand = (n, i) => T0(n).standen[i], bal = (n) => R().balans.find((x) => x.naam === n); assert.deepStrictEqual([stand('3–8 LBS', 0).on, stand('50+', 1).on], ['true', 'false']); assert.strictEqual(bal('OLY').cellen[0].titel.includes('langst 0'), false);
  stand('Oly', 1).zet(); assert.ok(R().undoText === 'Oly telt nu mee' && T0('Oly').telt && bal('OLY').cellen[0].n !== (R().undo(), bal('OLY').cellen[0].n), 'counts in the balance from then on');
  assert.ok(R().rows[6].sein && !R().rows[0].sein); const sein0 = R().rows.filter((x) => x.sein).length; stand('3–8 LBS', 0).zet(); assert.ok(R().undoText === '3–8 LBS krijgt geen trainingsblok meer' && R().rows.filter((x) => x.sein).length !== sein0, 'the signal looks at the strength part'); R().undo(); assert.strictEqual(R().rows.filter((x) => x.sein).length, sein0);
  { const lbs = bal('LBS').cellen.map((x) => x.n).join(); stand('3–8 LBS', 1).zet(); assert.notStrictEqual(bal('LBS').cellen.map((x) => x.n).join(), lbs); R().undo(); }
  // The coach's order is the order of every menu. Drag a row, or move it from its window.
  o.state = {}; const dE = { preventDefault() {} }; T0('Buddy').start({}); assert.ok(T0('Buddy').rijCls.endsWith('weg')); T0('0–3 INT').over(dE); assert.ok(T0('0–3 INT').rijCls.endsWith('voor')); T0('0–3 INT').drop(dE); assert.deepStrictEqual([namen()[0], namen()[1], R().undoText, T0('0–3 INT').rijCls], ['Buddy', '0–3 INT', 'Buddy staat nu bovenaan', 'tr']);
  R().rows[0].cells[2].pick(); assert.deepStrictEqual([R().rows[0].cells[2].opts[0].v, brief().startsWith('A:Gebruikt in week 1, 5 en 9')], ['Buddy', true]); R().undo(); assert.strictEqual(namen()[0], '0–3 INT');
  T0('0–3 INT').start({}); T0('3–8 UBS').over(dE); assert.ok(T0('3–8 UBS').rijCls.endsWith('na')); T0('3–8 UBS').drop(dE); assert.deepStrictEqual([namen().slice(0, 3), R().undoText], [['3–8 LBS', '3–8 UBS', '0–3 INT'], '0–3 INT staat nu onder 3–8 UBS']); R().undo();
  T0('Oly').start({}); T0('Oly').drop(dE); assert.ok(T0('Oly').rijCls === 'tr' && !R().undoShow, 'dropped on itself'); T0('Oly').start({}); T0('Oly').einde(); assert.strictEqual(T0('Oly').rijCls, 'tr');
  T0('Oly').pick(); assert.strictEqual(T0('Oly').sleep, 'false'); T0('Oly').hoger(); assert.ok(T0('Oly').open && namen()[17] === 'Oly', 'the window goes along'); T0('Oly').lager(); assert.ok(T0('Oly').open && namen()[18] === 'Oly'); assert.deepStrictEqual([T0('0–3 INT').hoogDis, T0('Ouder & kind').laagDis], ['true', 'true']); T0('0–3 INT').hoger(); assert.strictEqual(namen()[0], '0–3 INT');
  // The legend of Jaar: one name for the lessons with a strength part, otherwise the types.
  const L = new Function(fs.readFileSync(__dirname + '/plan-logic.js', 'utf8') + ';return { kleurUitleg, T: TYPEN.filter((x) => x.telt) };')(); assert.deepStrictEqual(L.kleurUitleg(L.T).map((x) => x.naam), ['Met trainingsblok', '0–3 INT', '15–25 GYM, 15–25 OLY, 25–45 GYM, 25–45 OLY', '15–25, 25–45, Buddy']);
  assert.deepStrictEqual(L.kleurUitleg(L.T.map((x) => x.naam === '15–25 OLY' ? { ...x, kl: 'int' } : x)).slice(1, 3).map((x) => x.naam), ['0–3 INT, 15–25 OLY', '15–25 GYM, 25–45 GYM, 25–45 OLY']);
  // Categories work like lesson types. An abbreviation goes along into types, rhythm, balance and blocks.
  o.state = {}; const bf = brief(), cat = (n) => R().cats.find((x) => x.naam === n), BEEN = 'Lower Body Strength', schrijf = (n, f, w) => { cat(n).v[f].zet(tv(w)); cat(n).v[f].uit(); }; assert.deepStrictEqual(R().cats.map((x) => x.kortT), ['LBS', 'UBS', 'GYM', 'OLY', 'INT']);
  cat(BEEN).pick(); assert.deepStrictEqual([cat(BEEN).open, cat(BEEN).gebruik.startsWith('2 lestypen'), cat(BEEN).wegDis], [true, true, 'true']); cat(BEEN).weg(); assert.ok(cat(BEEN)); schrijf(BEEN, 'kort', 'BEN'); assert.ok(cat(BEEN).open, 'stays open');
  assert.strictEqual(R().undoText, 'Afkorting van Lower Body Strength is nu BEN, ook in 2 lestypen'); assert.ok(T0('3–8 BEN') && !T0('3–8 LBS') && rij(0)[0] === '3–8 BEN' && brief() === bf); assert.ok(bal('BEN') && R().blocks[2].weken.endsWith('BEN en UBS')); assert.ok(T0('3–8 BEN').catT === 'BEN' && veld('3–8 BEN', 0).opts.some((x) => x.t === 'BEN')); R().undo(); assert.ok(T0('3–8 LBS') && rij(0)[0] === '3–8 LBS');
  o.state = {}; cat(BEEN).v.kort.zet(tv('ubs')); assert.strictEqual(cat(BEEN).hint, 'ubs bestaat al.'); cat(BEEN).v.kort.uit(); assert.ok(!R().undoShow && cat(BEEN).v.kort.w === 'LBS'); schrijf(BEEN, 'naam', '  '); assert.strictEqual(cat(BEEN).v.naam.w, BEEN); schrijf(BEEN, 'uit', 'Zware benen'); assert.ok(/Zware benen/.test(T0('3–8 LBS').uitleg) && R().undoText === 'Omschrijving van LBS aangepast');
  o.state = {}; R().nc.set(tv('oly')); assert.ok(/bestaat al/.test(R().nc.hint)); R().nc.voeg(); assert.strictEqual(R().cats.length, 5); R().nc.set(tv('Conditie')); R().nc.voeg(); assert.ok(cat('Conditie').open && cat('Conditie').gebruik === 'Nog niet'); cat('Conditie').weg(); assert.ok(!cat('Conditie')); R().undo(); assert.ok(cat('Conditie'));
  // Blocks run on lessons with a strength part, or on the categories the coach picks.
  o.state = {}; R().blocks[3].pick(); assert.deepStrictEqual(R().blk.liften.map((x) => x.label + x.w), ['Bench press, Deadlift, Back squat']); assert.ok(R().blk.op[0].on); R().blk.op.find((x) => x.label === 'UBS').go(); assert.deepStrictEqual(R().blk.op.filter((x) => x.on).map((x) => x.label), ['UBS']); assert.strictEqual(R().undoText, 'Powerblock 5RM loopt nu op UBS'); R().blk.op[0].go(); assert.ok(R().blk.op[0].on); o.state = {};
  // The rows below the first take every lesson type, in the same order.
  o.state = {}; const sp = T0, plek = (r, c) => R().spRijen[r].cellen[c], opDag = (c) => R().spRijen.map((r) => r.cellen[c].naam).filter(Boolean).join('+'), keusS = (q) => q.keuze, tikS = (n, zet, uit, w) => { sp(n)[zet](tv(w)); sp(n)[uit](); };
  R().nw.set(tv('Teens')); R().nw.voeg(); sp('Teens').standen[1].zet(); tikS('Teens', 'setUit', 'uitKlaar', 'Techniek en spel'); assert.strictEqual(sp('Teens').uitNu, 'Techniek en spel'); sp('Teens').kleuren.find((x) => x.label === 'Rood').go(); assert.deepStrictEqual([sp('Teens').col, sp('Teens').telt, R().undoText], ['var(--k6)', false, 'Teens is nu rood']);
  sp('50+').weg(); assert.ok(sp('50+'), 'still in the rhythm'); sp('Teens').weg(); assert.ok(!sp('Teens')); R().undo();
  // Place, replace, move and remove.
  assert.deepStrictEqual([0, 1, 2, 4, 5].map(opDag), ['50++Powerlift', '', '50++Oly', '50+', 'Ouder & kind']); assert.ok(plek(0, 1).plus && !plek(1, 1).plus && plek(2, 0).plus); plek(2, 0).pick(); assert.deepStrictEqual(keusS(plek(2, 0)).map((g) => g.naam).slice(15), ['Buddy', 'Ouder & kind', 'Teens'], 'not twice on one day, also not by turns');
  plek(0, 1).pick(); assert.ok(plek(0, 1).kies && !plek(0, 1).open); keusS(plek(0, 1)).find((x) => x.naam === 'Teens').go(); assert.deepStrictEqual([opDag(1), sp('Teens').gebruik, R().undoText, plek(0, 1).col], ['Teens', 'di', 'Teens staat nu elke week op dinsdag', 'var(--k6)']);
  plek(0, 1).pick(); plek(0, 1).doelen.find((x) => x.dag === 'zaterdag').go(); assert.deepStrictEqual([opDag(1), opDag(5)], ['Ouder & kind', 'Teens']); R().undo(); let pd2 = 0; plek(0, 1).start({}); plek(0, 3).over({ preventDefault() { pd2++; } }); plek(0, 3).drop({}); assert.deepStrictEqual([pd2, opDag(1), opDag(3)], [1, '', 'Teens']); R().undo();
  plek(0, 1).zet(tv('Ouder & kind')); assert.deepStrictEqual([opDag(1), R().undoText], ['Ouder & kind', 'Les 2 op dinsdag is nu Ouder & kind in plaats van Teens']); R().undo(); plek(0, 1).weg(); assert.strictEqual(opDag(1), ''); R().undo();
  plek(0, 4).pick(); assert.ok(!plek(0, 4).doelen.some((x) => x.dag === 'maandag') && plek(0, 4).doelen.some((x) => x.dag === 'donderdag'));
  // Taking turns is a setting on both lessons, and ends on both.
  assert.ok(plek(1, 0).omEnOm && plek(1, 2).omEnOm && !plek(0, 0).omEnOm); assert.deepStrictEqual([plek(1, 0).metUitleg, R().spHint], ['Powerlift en Oly wisselen elke week van dag.', 'Je ziet week 20. Lessen met pijltjes zijn om en om: in week 21 staan ze andersom. ']);
  plek(1, 0).zetMet(tv('')); assert.ok(!plek(1, 0).omEnOm && !plek(1, 2).omEnOm && sp('Oly').gebruik === 'wo' && R().spHint === ''); plek(1, 2).zetMet(tv('Powerlift')); assert.ok(plek(1, 0).omEnOm && plek(1, 2).omEnOm);
  plek(0, 1).zetMet(tv('Oly')); assert.strictEqual(plek(0, 1).metUitleg, 'De ene week Teens, de andere week Oly.'); R().undo(); plek(1, 2).weg(); assert.ok(!plek(1, 0).omEnOm, 'the other one stays on its day'); R().undo();
  // A rename keeps the place; a name that exists does not go through.
  tikS('Powerlift', 'setNaam', 'naamUit', 'Barbell'); assert.ok(opDag(0) === '50++Barbell' && sp('Barbell').gebruik === 'ma of wo' && plek(1, 2).omTitel === 'Om en om met Barbell'); tikS('Barbell', 'setNaam', 'naamUit', '50+'); assert.ok(sp('Barbell')); tikS('Barbell', 'setNaam', 'naamUit', ' '); assert.ok(sp('Barbell')); sp('Barbell').setNaam(tv('buddy')); assert.strictEqual(sp('Barbell').naamHint, 'buddy bestaat al.');
  // Every hole of the new parts exists, and the balance does not count them.
  o.state = {}; assert.ok(!R().balans.some((x) => /50|Oly$|Power/.test(x.naam))); { const d = stuk('{{spRijen}}', '{{spHint}}'); plek(1, 0).pick(); gaten('r', R().spRijen[0], d); gaten('c', plek(1, 0), d); gaten('o', Object.assign({ naam: 0, v: 0 }, plek(1, 0).doelen[0]), d); gaten('e', plek(1, 0).keuze[0], d); }
  // A WOD below the first row counts in the balance, in the signals and in what is in use. It renames along.
  o.state = {}; plek(0, 1).pick(); keusS(plek(0, 1)).find((x) => x.naam === '8–15 LBS').go(); assert.deepStrictEqual([opDag(1), T0('8–15 LBS').gebruik, T0('8–15 LBS').wegDis], ['8–15 LBS', '9 weken en elke di', 'true']);
  assert.deepStrictEqual(R().balans.find((x) => x.naam === 'LBS').cellen[1], { n: '12×', st: 'color: var(--tx3)', titel: 'LBS op dinsdag: langst 0 weken niet' }); assert.ok(R().rows[0].cells[0].dup && R().rows[0].cells[0].dupText.includes('dinsdag')); T0('8–15 LBS').setNaam(tv('Zwaar')); o.setState({ menu: null }); T0('8–15 LBS').pick(); T0('8–15 LBS').setNaam(tv('Zwaar')); T0('8–15 LBS').naamUit(); assert.strictEqual(opDag(1), 'Zwaar'); R().undo();
  plek(0, 1).zetMet(tv('50+')); assert.strictEqual(R().balans.find((x) => x.naam === 'LBS').cellen[1].n, '8×', 'by turns: only the weeks it is there');
  // A lesson that does not count, or no lesson, can stand in the first row too.
  o.state = {}; const c1 = () => R().rows[0].cells[1]; c1().pick(); assert.deepStrictEqual(c1().opts.map((x) => x.v).slice(15), ['Buddy', '50+', 'Powerlift', 'Oly', 'Ouder & kind']); R().rows[0].cells[0].pick(); assert.deepStrictEqual(R().rows[0].cells[0].opts.map((x) => x.v).slice(15), ['Buddy', 'Ouder & kind']);
  c1().zet(tv('Powerlift')); assert.deepStrictEqual([rij(0)[1], sp('Powerlift').gebruik], ['Powerlift', '1 week en elke ma of wo']); assert.ok(!c1().wissel.some((x) => x.dag === 'maandag' || x.dag === 'woensdag') && c1().wissel.length === 4); plek(0, 1).pick(); assert.ok(!keusS(plek(0, 1)).some((x) => x.naam === 'Powerlift'));
  c1().zet(tv('Geen les')); assert.deepStrictEqual([c1().label, c1().col], ['Geen les', 'transparent']); R().undo(); assert.strictEqual(rij(0)[1], 'Powerlift');
  o.state = {}; assert.strictEqual(R().recepten[0].weken, 'Gebruikt in week 1, 5 en 9');
  // Every lesson type shows a description: from its category and the strength switch, or the coach's own.
  o.state = {}; const TY = (n) => R().typen.find((x) => x.naam === n); assert.ok(R().typen.every((x) => x.uitToon && x.uitPh)); assert.strictEqual(TY('8–15 OLY').uitPh, 'Clean, jerk en snatch. Met trainingsblok.');
  TY('8–15 OLY').setUit({ target: { value: ' Techniek eerst ' } }); TY('8–15 OLY').uitKlaar(); assert.strictEqual(TY('8–15 OLY').uitNu, 'Techniek eerst'); assert.strictEqual(TY('8–15 OLY').uitleg, 'Techniek eerst'); assert.strictEqual(R().undoText, 'Omschrijving van 8–15 OLY aangepast'); R().undo(); assert.strictEqual(TY('8–15 OLY').uitNu, ''); o.state = {};
  console.log('opzet checks passed');
}
{
  const o = new (load('WodsNieuw.dc.html').C)(); const R = () => o.renderVals();
  R().startEdit(); R().textOn(); R().setText({ target: { value: 'For time\n100 burpees' } }); R().textOff();
  assert.strictEqual(R().viewing, true, 'blur closes editor');
  assert.strictEqual(R().undoText, 'Tekst van The Suus aangepast');
  R().undo(); assert.ok(R().cur.text.startsWith('For time\n400 m run'));
  assert.ok(R().cur.inNote.includes('krijgt die dag een voorstel'));
  R().del(); assert.ok(!R().items.some((i) => i.naam === 'The Suus')); R().undo(); assert.ok(R().items.some((i) => i.naam === 'The Suus'));
  console.log('wods checks passed');
}
{
  const o = new (load('BewegingenNieuw.dc.html').C)(); const R = () => o.renderVals();
  assert.deepStrictEqual(R().groups.map((g) => g.cat), ['LBS'], 'opens on one category');
  R().cats.find((c) => c.label === 'Conditioning').go();
  const row = () => R().groups.find((g) => g.cat === 'Conditioning').rows.find((x) => x.naam === 'row');
  row().flip();
  assert.strictEqual(row().on, false);
  assert.strictEqual(R().undoText, 'Row staat uit. In week 20 staat het op woensdag en zondag, daar krijg je een melding.');
  R().undo(); assert.strictEqual(row().on, true);
  console.log('bewegingen checks passed');
}

{
  const o = new (load('JaarNieuw.dc.html').C)(); const R = () => o.renderVals();
  const W = (n) => R().cols.flatMap((c) => c.weeks).find((w) => w.nr === n);
  const ends = () => [15, 16, 22, 23, 33, 34, 43, 44, 50, 51].map((n) => n + ':' + (W(n).blok || W(n).blokLine.split(',')[0])).join(' ');
  assert.strictEqual(W(20).blokLine, 'Accessoire, week 5 van 7');
  assert.strictEqual(W(22).blok, 'overgeslagen, Pinkstermaandag', 'closed UBS day skips the week');
  assert.ok(W(22).blokLine.includes('Pinkstermaandag'));
  assert.strictEqual(W(23).blok, 'einde, 1 week later');
  assert.strictEqual(W(24).blok, '8-8-8-8-8 naar 2-2-2-2-2'); assert.ok(W(24).mark);
  assert.strictEqual(W(34).blok, 'retest, 1 week later'); assert.strictEqual(W(51).blok, 'retest, 1 week later');
  W(22).toggleMenu(); assert.strictEqual(W(22).unskipLabel, 'Tel toch als blokweek');
  W(22).unskip();
  assert.strictEqual(W(22).blok, ''); assert.strictEqual(W(33).blok, 'retest'); assert.strictEqual(W(23).blok, '8-8-8-8-8 naar 2-2-2-2-2');
  R().undo(); assert.strictEqual(W(22).blok, 'overgeslagen, Pinkstermaandag');
  W(20).toggleMenu(); assert.ok(W(20).menuOpen && W(20).canSkip);
  W(20).skip();
  assert.strictEqual(R().undoText, 'Week 20 overgeslagen. Accessoire loopt nu tot week 24, de blokken erna schuiven mee.');
  assert.strictEqual(W(20).blok, 'overgeslagen'); assert.strictEqual(W(20).unskipLabel, 'Zet blokweek terug');
  assert.strictEqual(W(24).blok, 'einde, 2 weken later'); assert.strictEqual(W(52).blok, 'retest, 2 weken later'); assert.strictEqual(R().over, false);
  W(20).unskip(); assert.strictEqual(W(51).blok, 'retest, 1 week later');
  assert.strictEqual(W(53).noBlock, true, 'no block in week 53');
  for (const n of [20, 21, 25, 30]) { W(n).skip(); }
  assert.strictEqual(R().over, true); assert.ok(R().overText.startsWith('Pull-up blok loopt nu tot week 2 van 2027'));
  {
  // The second pull-up day moves to INT when GYM is a long WOD.
  const B = new Function(fs.readFileSync(__dirname + '/plan-logic.js', 'utf8') + fs.readFileSync(__dirname + '/blok-logic.js', 'utf8') + ';return { BL, blokDagen, tplOf, typeVan, metKracht };')(), pu = B.BL.find((x) => x.n === 'Pull-up blok');
  assert.deepStrictEqual([46, 47, 48, 49, 50, 51].map((w) => B.blokDagen(pu, w).map((i) => B.typeVan(B.tplOf(w)[i]).cat).sort().join('+')), ['GYM+UBS', 'INT+UBS', 'GYM+UBS', 'INT+UBS', 'GYM+UBS', 'INT+UBS']);
  // A block without categories runs on every lesson with a strength part, three a week here.
  const pw = B.BL.find((x) => x.n === 'Powerblock 5RM'); for (let w = 35; w <= 44; w++) { const l = B.blokDagen(pw, w); assert.strictEqual(l.length, 3); assert.ok(l.every((i) => B.metKracht(B.tplOf(w)[i]))); }
}
console.log('jaar checks passed');
}

// Recognition: the same table and rules in Week, Eigen WODs and Bewegingen.
{
  const L = new Function(fs.readFileSync(__dirname + '/moves-logic.js', 'utf8') + ';return { recog, movesIn, asksIn, sugsOf, MOVES, KEYS, keyOf, ROW, variants };')();
  const telt = (line, ken) => L.movesIn(line, ken || {}), vraagt = (line, ken) => L.asksIn(line, ken || {}).map((x) => x.vraag + (x.near ? ' > ' + x.near : ''));
  for (const [line, want] of [
    ['20 Push-ups', ['push ups']], ['20 pushups', ['push ups']], ['10 (elevated) push ups', ['push ups']], ['5 HRPU', ['push ups']],
    ['15 T2B', ['toes 2 bar']], ['15 toes-to-bar', ['toes 2 bar']], ['21 wall balls 9/6', ['wallballs']], ['30sit ups', ['sit ups']],
    ['10 ring rows', ['ring rows']], ['500m row', ['row']], ['600m row/ski', ['row', 'ski']], ['20 cal row of bike', ['row', 'assault bike']],
    ['10 burpees o/ bar', ['burpees over bar']], ['10 burpees over bar', ['burpees over bar']], ['4x1 SQ CL + 2 Push jerks', ['squat clean', 'push jerk']],
    ['15 hang c&J 40/30', ['clean & jerk']], ['max alt DB C&J 22.5/15', ['DB clean & jerk']], ['2 heavy single snatches', ['snatch']], ['50 singles', ['singles']],
    ['3 point row', ['incline DB row']], ['backsquat', ['back squat']]]) {
    assert.deepStrictEqual(telt(line), want, line); assert.deepStrictEqual(vraagt(line), [], line);
  }
  // Text that is not a movement stays quiet.
  for (const line of ['20 cal something', '12 min amrap', 'Woodline 9 jaarswod', 'steen papier schaar', '21-15-9', 'Amrap @ 75%', '15 min amraap', '1 set every 2 .5 min', 'TC 40 min', 'Game: kat & muis', 'Buddy up']) {
    assert.deepStrictEqual(telt(line), [], line); assert.deepStrictEqual(vraagt(line), [], line);
  }
  // A mistake or an unknown name is asked about and never counted.
  for (const [line, want] of [['21 trusters 40/30', 'trusters > thrusters'], ['8 sh supp burpess', 'sh supp burpess > burpees'], ['18 lungess', 'lungess > lunges'], ['20 m sandbag carry', 'sandbag carry'], ['12 pendlay row', 'pendlay row'], ['10 rwo', 'rwo']]) {
    assert.deepStrictEqual(vraagt(line), [want], line); assert.deepStrictEqual(telt(line), [], line);
  }
  // One spelling never belongs to two movements.
  const seen = {};
  L.MOVES.forEach((g) => g[1].forEach((m) => [m[0], m[6]].concat(L.variants(m)).forEach((x) => { const k = L.keyOf(x); assert.ok(!seen[k] || seen[k] === m[0], x + ': ' + seen[k] + ' and ' + m[0]); seen[k] = m[0]; })));
  L.MOVES.forEach((g) => g[1].forEach((m) => assert.deepStrictEqual(telt('10 ' + m[6]), [m[0]], 'own spelling ' + m[0])));

  // Typing help.
  const sug = (t, pos) => L.sugsOf(t, pos == null ? t.length : pos, {}).map((x) => x.naam);
  assert.strictEqual(sug('21 thr')[0], 'thrusters'); assert.deepStrictEqual(sug('21 t'), []); assert.deepStrictEqual(sug('21 thrusters'), [], 'nothing when it is complete');
  assert.deepStrictEqual(sug('20 cal something'), []); assert.deepStrictEqual(sug('500 m row'), []); assert.deepStrictEqual(sug('thr 10', 3), [], 'only at the end of a line');
  assert.strictEqual(L.sugsOf('For time\n21 thr\n9 rest', 15, {})[0].text, 'For time\n21 thrusters\n9 rest');

  // Week: the question, the four answers, and undo.
  fresh();
  const box = (id, key) => { const q = ID(id); for (const l of q.lines) for (const g of l.segs) if (g.cls === 'q' && g.t === key) { g.go({ stopPropagation() {} }); return ID(id).askOpen[0]; } };
  assert.deepStrictEqual(D('wo').asks.map((a) => a.kop), ['“burpess 2 target”']); assert.strictEqual(D('wo').askText, '1 beweging');
  assert.ok(!D('wo').bew.includes('burp')); assert.strictEqual(D('ma').hasAsks, false);
  assert.ok(!r().warns.some((w) => /burpess|sandbag/.test(w.title + w.text)), 'unknown pieces are not warnings');
  let a = box('wo.wod', 'burpess 2 target'); assert.strictEqual(a.fixLabel, 'Verbeter naar burpees 2 target');
  for (const k of [...new Set((body.match(/\{\{\s*a\.\w+\s*\}\}/g) || []).map((h) => h.replace(/[{}\s]/g, '').split('.')[1]))]) assert.ok(k in a, 'ask hole ' + k);
  a.fix(); assert.ok(text(ID('wo.wod')).includes('10 burpees 2 target')); assert.ok(D('wo').bew.includes('burpees 2 target')); assert.strictEqual(D('wo').hasAsks, false);
  r().undo(); assert.ok(text(ID('wo.wod')).includes('burpess')); assert.strictEqual(D('wo').hasAsks, true);
  box('vr.50', 'sandbag carry').same({ target: { value: 'lunges' } });
  assert.strictEqual(r().undoText, '“sandbag carry” telt voortaan als lunges'); assert.ok(text(ID('vr.50')).includes('sandbag carry'), 'text stays as typed'); assert.strictEqual(D('vr').hasAsks, false);
  const typ = (id, t) => { ID(id).edit(); ID(id).focus(); ID(id).setDraft({ target: { value: t, selectionStart: t.length } }); };
  typ('za.wod', '20 Sandbag carries\n20 sandbag carry'); ID('za.wod').blur(); assert.ok(D('za').bew.includes('lunges'), 'an answer holds on every day');
  fresh(); box('vr.50', 'sandbag carry').nieuw(); typ('za.wod', '20 sandbag carry'); ID('za.wod').blur(); assert.strictEqual(D('za').bew, 'sandbag carry');
  fresh(); box('vr.50', 'sandbag carry').plat(); assert.strictEqual(D('vr').hasAsks, false); typ('za.wod', '20 sandbag carry'); assert.strictEqual(D('za').bew, 'Nog niets');
  r().undo(); assert.strictEqual(D('vr').hasAsks, true);

  // The weekly limit now sees every spelling.
  fresh(); typ('za.wod', '3 rounds\n15 Pushups'); ID('za.wod').blur();
  const pu = r().warns.find((w) => w.title.startsWith('Push ups')); assert.strictEqual(pu.title, 'Push ups staan er 4 keer in');

  // Tab takes the first suggestion, typing on ignores it.
  fresh(); typ('za.wod', '21 thr'); assert.strictEqual(ID('za.wod').hasSug, true);
  let stopped = 0; ID('za.wod').key({ key: 'Tab', preventDefault() { stopped++; } }); assert.strictEqual(stopped, 1); assert.strictEqual(ID('za.wod').draft, '21 thrusters'); assert.strictEqual(ID('za.wod').hasSug, false);
  ID('za.wod').key({ key: 'Tab', preventDefault() { stopped++; } }); assert.strictEqual(stopped, 1, 'Tab leaves the field when there is nothing to accept');
  typ('za.wod', '21 thrxyz'); assert.strictEqual(ID('za.wod').draft, '21 thrxyz');

  // WODsmith only proposes movements it knows.
  const src = fs.readFileSync(__dirname + '/week-logic.js', 'utf8'), pool = src.slice(src.indexOf('var POOL = {'), src.indexOf('var poolOf'));
  for (const lit of pool.match(/'(?:[^'\\]|\\.)*'/g)) assert.deepStrictEqual(vraagt(lit.slice(1, -1).replace(/\\n/g, '\n')), [], lit);

  // Eigen WODs asks the same question.
  const w = new (load('WodsNieuw.dc.html').C)(), V = () => w.renderVals();
  V().items.forEach((it, i) => { V().items[i].pick(); assert.strictEqual(V().hasAsks, false, V().cur.naam); });
  V().items[1].pick(); V().startEdit(); V().textOn(); V().setText({ target: { value: '21 trusters\n10 pull ups', selectionStart: 3 } }); V().textOff();
  assert.strictEqual(V().asks[0].fixLabel, 'Verbeter naar thrusters'); V().asks[0].fix(); assert.strictEqual(V().cur.text, '21 thrusters\n10 pull ups'); assert.strictEqual(V().hasAsks, false);

  // Bewegingen: spellings per movement, each with one owner.
  const b = new (load('BewegingenNieuw.dc.html').C)(), B = () => b.renderVals(), rij = (n) => { B().cats[0].go(); for (const g of B().groups) for (const x of g.rows) if (x.naam === n) return x; };
  rij('toes 2 bar').pick(); assert.deepStrictEqual(B().p.ook.map((x) => x.t), ['T2B', 'TTB']);
  const voeg = (t) => { B().p.setNv({ target: { value: t } }); B().p.addOok(); };
  voeg('toes to rig'); assert.ok(B().p.ook.some((x) => x.t === 'toes to rig')); assert.strictEqual(B().p.nv, '');
  voeg('HRPU'); assert.strictEqual(B().p.fout, '“HRPU” hoort al bij push ups.'); voeg('Toes-2-bar'); assert.strictEqual(B().p.fout, '“Toes-2-bar” telt al mee als toes 2 bar.');
  B().p.ook[0].weg(); assert.ok(!B().p.ook.some((x) => x.t === 'T2B')); B().undo(); assert.ok(B().p.ook.some((x) => x.t === 'T2B'));
  B().setQ({ target: { value: 'hrpu' } }); assert.deepStrictEqual(B().groups.map((g) => g.rows.map((x) => x.naam)), [['push ups']]);
  console.log('recognition checks passed');
}

// Week check: every rule from Opzet, for every movement.
{
  const typ = (id, t) => { ID(id).edit(); ID(id).focus(); ID(id).setDraft({ target: { value: t, selectionStart: t.length } }); ID(id).blur(); };
  const W = (re) => r().warns.find((w) => re.test(w.title));
  fresh(); for (const d of ['ma', 'wo', 'za', 'zo']) typ(d + '.wod', '5 rounds\n20 ' + (d === 'za' ? 'wall-balls' : 'wallballs') + '\n10 sit ups');
  const wb = W(/^Wallballs/); assert.strictEqual(wb.title, 'Wallballs staan er 4 keer in'); assert.strictEqual(wb.text, 'Maandag, woensdag, zaterdag en zondag. Jouw regel is hoogstens 2.');
  assert.strictEqual(wb.fixLabel, 'Stel goblet squats voor op zondag'); wb.fix(); assert.strictEqual(ID('zo.wod').propText, '5 rounds\n20 goblet squats\n10 sit ups');
  assert.strictEqual(W(/^Sit ups/).fixLabel, 'Vraag voorstel voor zondag'); assert.ok(ID('ma.wod').lines[1].segs.some((g) => g.cls === 'u' && g.t === 'wallballs'), 'marked in the text');
  fresh(); for (const d of ['ma', 'wo']) typ(d + '.wod', '5 rounds\n20 wallballs'); assert.ok(!W(/^Wallballs/), 'two days is fine');
  fresh(); zetT('di', '8–15 LBS');
  const f = W(/^LBS/); assert.strictEqual(f.title, 'LBS staat er twee keer in'); assert.strictEqual(f.text, 'Dinsdag en woensdag. GYM ontbreekt. Jouw regel is elk één keer.'); assert.strictEqual(f.fixLabel, 'Maak dinsdag 8–15 GYM');
  f.fix(); assert.strictEqual(D('di').label, '8–15 GYM'); assert.strictEqual(lesOp(1, 'di').custom, false); assert.ok(!W(/^LBS/));
  fresh(); assert.ok(!W(/keer in$/) || !/^(LBS|UBS|GYM|OLY|INT)/.test(W(/keer in$/).title), 'Hemelvaart may cost INT');
  // Swapping whole days keeps the rhythm, so no rule fires.
  const n0 = r().warns.map((w) => w.title); sleep(1, 'wo', 1, 'vr'); assert.deepStrictEqual(r().warns.map((w) => w.title), n0);

  // The coach's own week of 14 September raises nothing but the 50+ follow-up.
  fresh(); const P = { ma: ['LBS', '8–15'], di: ['INT', '0–3'], wo: ['UBS', '8–15'], do: ['GYM', '3–8'], vr: ['OLY', '15–25'] };
  const T = { ma: 'Deadlift\n4x5-6at 5RM+3/5kg\n12 min amrap\n10 DB snatches L\n10 wallballs', di: 'budy up\n20 min amrap\n10 cal row\n10 burp o row', wo: 'backsquat\n4x6-7 at 5RM\nFran\n21-15-9\nthrusters 40/30\npull ups', do: 'bench press\n10 min amrap\n48 DU\n24 Air squats\n12 Push ups', vr: 'For time\n100 p cleans 60/40\n5 burp o/ bar EMOM', za: 'RACEDAY\n800m run\n80 wallballs\n80 USA KB swings\n80 burpee broad jumps', zo: '20 min amrap\n20 cal something\n20 power snatches 50/35\n20 bj over' };
  for (const k in P) { zetT(k, P[k][1] + ' ' + P[k][0]); } for (const k in T) typ(k + '.wod', T[k]);
  assert.deepStrictEqual(r().warns.map((w) => w.title), []);
  assert.strictEqual(ID('ma.wod').naam, '', 'JADE is gone'); assert.strictEqual(ID('do.wod').status, 'Vast', 'MURPH is gone');

  // A named WOD keeps its name while something of it is left.
  fresh(); typ('ma.wod', '3 RFT\n20 DB C&J\n20 DB squats\n20 push ups'); assert.strictEqual(ID('ma.wod').status, 'Eigen WOD JADE, aangepast');
  typ('ma.wod', 'For time\n100 wallballs'); assert.strictEqual(ID('ma.wod').status, 'Vast'); assert.strictEqual(r().undoText, 'JADE is vervangen door je eigen WOD');
  r().undo(); assert.strictEqual(ID('ma.wod').naam, 'JADE'); assert.strictEqual(text(ID('ma.wod')), '3 RFT\n20 DB C&J\n20 DB squats\n20 push ups');
  fresh(); typ('do.wod', '800 m run\n50 pull ups\n100 push ups'); zetT('do', '8–15 GYM'); assert.strictEqual(ID('do.wod').status, 'Moment Hemelvaart, aangepast');

  // After a swap the long pieces are named by their new day, and 50+ raises nothing.
  fresh(); sleep(1, 'ma', 1, 'vr'); assert.ok(!W(/^50/));
  assert.strictEqual(W(/^Twee lange/).text, 'Donderdag (MURPH) en vrijdag. Jouw regel is één.'); assert.strictEqual(W(/^Twee lange/).fixLabel, 'Maak vrijdag 8–15 OLY');
  W(/^Twee lange/).fix(); assert.ok(!W(/^(Twee lange|LBS|UBS|GYM|OLY|INT|Vrijdag is)/), 'one fix, no new warning');

  // Parts: "+ Deel" under every lesson that has something in it. An empty new part leaves nothing behind.
  fresh(); assert.deepStrictEqual(DAG.map((k) => cel(1, k).kanDeel), [true, true, true, true, true, false, true]); assert.ok(cel(2, 'ma').kanDeel && !cel(2, 'di').kanDeel, 'other lessons too');
  const dl = (k, n) => D(k).parts[n], tikDeel = (q, t) => { q().setDraft({ target: { value: t, selectionStart: t.length } }); q().blur(); }, orde = (k) => D(k).parts.map((q) => (q.isProp ? q.propText : q.naam || text(q)).split('\n')[0]);
  cel(1, 'wo').voegDeel(); assert.deepStrictEqual([D('wo').parts.length, cel(1, 'wo').kanDeel, state(dl('wo', 1))], [2, false, 'bewerken']);
  let foc = 0; const el = { value: '', a: {}, getAttribute(k) { return this.a[k]; }, setAttribute(k, x) { this.a[k] = x; }, focus() { foc++; }, setSelectionRange() {} }; dl('wo', 1).af(el); dl('wo', 1).af(el); ID('zo.wod').af({ removeAttribute() {} }); assert.strictEqual(foc, 1, 'opens with the caret in the field, once');
  dl('wo', 1).blur(); assert.deepStrictEqual([D('wo').parts.length, r().undoShow, cel(1, 'wo').kanDeel], [1, false, true], 'nothing typed, nothing left');
  // Type, order, undo.
  cel(1, 'wo').voegDeel(); tikDeel(() => dl('wo', 1), '**Skill**\n10 strict toes 2 bar'); assert.deepStrictEqual([D('wo').parts.map((q) => q.label), dl('wo', 1).status, r().undoText, D('wo').blok], [['Deel 1', 'Deel 2'], 'Vast', 'Deel 2 op woensdag aangepast', 'Geen']);
  assert.deepStrictEqual([dl('wo', 0).hoogDis, dl('wo', 0).laagDis, dl('wo', 1).hoogDis, dl('wo', 1).laagDis], ['true', 'false', 'false', 'true']); dl('wo', 1).hoger(); assert.deepStrictEqual(orde('wo'), ['Skill', '3 x 8 min amrap']); r().undo(); assert.deepStrictEqual(orde('wo'), ['3 x 8 min amrap', 'Skill']); dl('wo', 0).lager(); assert.strictEqual(orde('wo')[0], 'Skill');
  assert.ok(D('wo').bew.includes('toes 2 bar')); assert.deepStrictEqual(dl('wo', 0).lines[0].segs.map((g) => g.t + g.cls), ['Skillvet'], 'bold without the stars');
  // A swap takes all parts along, also to a free day and for another lesson.
  sleep(1, 'wo', 1, 'za'); assert.deepStrictEqual([orde('za'), D('wo').parts.length, state(dl('wo', 0))], [['Skill', '3 x 8 min amrap'], 1, 'leeg']); r().undo();
  cel(2, 'ma').voegDeel(); tikDeel(() => D('ma').lessen[1], 'Deadlift 5 x 5'); assert.deepStrictEqual(D('ma').lessen.map((q) => q.label), ['50+, deel 1', '50+, deel 2', 'Powerlift']); assert.strictEqual(r().undoText, 'Deel 2 van 50+ op maandag aangepast');
  lesOp(2, 'ma').wissel(); D('ma').lessen[0].targets.find((x) => x.sub === 'woensdag').go(); assert.ok(text(D('wo').lessen[1]) === 'Deadlift 5 x 5' && D('ma').lessen.length === 2 && r().undoText === '50+ op maandag gewisseld met 50+ op woensdag');
  // One part moves on its own and joins what is there.
  D('wo').lessen[1].toggleMove(); D('wo').lessen[1].setDeel(); assert.deepStrictEqual(D('wo').lessen[1].targets[0].naam + ' ' + D('wo').lessen[1].targets[0].sub, '50+ maandag, erbij'); D('wo').lessen[1].targets[0].go(); assert.strictEqual(text(D('ma').lessen[1]), 'Deadlift 5 x 5'); assert.strictEqual(D('wo').lessen.length, 2);
  dl('wo', 0).toggleMove(); assert.deepStrictEqual(dl('wo', 0).targets.slice(0, 7).map((x) => x.naam + ' ' + x.sub), ['15–25 OLY maandag, erbij', '8–15 GYM dinsdag, erbij', 'Hemelvaart donderdag, erbij', '8–15 UBS vrijdag, erbij', '25–45 zaterdag, leeg', 'Buddy zondag, erbij', '50+ maandag, erbij']); dl('wo', 0).targets[4].go(); assert.deepStrictEqual([orde('za'), orde('wo')], [['Skill'], ['3 x 8 min amrap']]); r().undo();
  // Wis removes an added part, undo brings it back in its place. A wiped first part hides while another part is there.
  dl('wo', 0).wis(); assert.deepStrictEqual([orde('wo'), r().undoText], [['3 x 8 min amrap'], 'Deel 1 op woensdag gewist']); r().undo(); assert.deepStrictEqual(orde('wo'), ['Skill', '3 x 8 min amrap']); dl('wo', 1).wis(); assert.deepStrictEqual(orde('wo'), ['Skill']); assert.strictEqual(dl('wo', 0).label, 'WOD'); r().fillEmpty(); assert.deepStrictEqual(orde('wo'), ['Skill'], 'no proposal in a hidden place'); r().undo();
  dl('wo', 0).wis(); assert.strictEqual(state(dl('wo', 0)), 'leeg', 'a lesson always keeps a place to type');
  // Every part takes a proposal or an own WOD, never the same text twice; only a block part does not.
  fresh(); cel(1, 'wo').voegDeel(); dl('wo', 1).regen(); assert.ok(dl('wo', 1).isProp && dl('wo', 1).propText !== text(dl('wo', 0))); dl('wo', 1).accept(); assert.strictEqual(state(dl('wo', 1)), 'vast'); cel(1, 'wo').voegDeel(); dl('wo', 2).regen(); assert.notStrictEqual(dl('wo', 2).propText, text(dl('wo', 1))); dl('wo', 2).reject(); assert.strictEqual(D('wo').parts.length, 2);
  cel(1, 'wo').voegDeel(); dl('wo', 2).togglePick(); dl('wo', 2).blur(); assert.strictEqual(D('wo').parts.length, 3, 'the list stays open'); dl('wo', 2).eigen.find((e) => e.naam === 'The Nova').go(); assert.strictEqual(dl('wo', 2).status, 'Eigen WOD The Nova');
  cel(1, 'wo').voegDeel(); dl('wo', 3).togglePick(); r().rootKey({ key: 'Escape' }); assert.strictEqual(D('wo').parts.length, 3, 'closing the list drops the empty part');
  // The weekly maximum counts an added part, and the fix opens it.
  fresh(); for (const k of ['di', 'wo']) typ(k + '.wod', '20 devil presses'); cel(1, 'vr').voegDeel(); tikDeel(() => dl('vr', 2), '10 devil presses'); const dv = W(/^Devil/); assert.ok(dv && dv.fixLabel.startsWith('Vraag voorstel')); typ('wo.wod', '20 lunges'); cel(1, 'zo').voegDeel(); tikDeel(() => dl('zo', 1), '10 devil presses'); typ('di.wod', '20 lunges'); cel(1, 'ma').voegDeel(); tikDeel(() => dl('ma', 1), '10 devil presses'); assert.strictEqual(W(/^Devil/).fixLabel, 'Bewerk deel 2 op zondag'); W(/^Devil/).fix(); assert.ok(dl('zo', 1).isEd);
  // Away with the whole lesson, its proposals included.
  fresh(); cel(2, 'ma').voegDeel(); D('ma').lessen[1].regen(); lesOp(2, 'ma').weg(); assert.deepStrictEqual([D('ma').lessen.length, r().undoText], [1, '50+ op maandag weggehaald']); r().acceptAll(); r().undo();
  // The block part and the coach's parts in one lesson.
  fresh(); cel(1, 'vr').voegDeel(); tikDeel(() => dl('vr', 2), 'Cooldown'); assert.deepStrictEqual(D('vr').parts.map((q) => q.label + ', ' + q.status), ['Deel 1, Blok Accessoire', 'Deel 2, Voorstel', 'Deel 3, Vast']); assert.strictEqual(dl('vr', 0).menuLabel, 'Acties voor blok Accessoire op vrijdag');
  // Dragging a part: higher or lower in its lesson, or to the place in another lesson where the line shows.
  fresh(); const muis = (boven) => ({ clientY: boven ? 1 : 99, currentTarget: { getBoundingClientRect: () => ({ top: 0, height: 100 }) }, n: 0, preventDefault() { this.n++; }, stopPropagation() {} }), sleepD = (van, naar, boven) => { van().deelStart({}); const e = muis(boven); naar().deelOver(e); const cls = naar().partCls; naar().deelDrop(muis(boven)); return [cls.replace(/^part( prop)?/, '').trim(), e.n]; };
  cel(1, 'wo').voegDeel(); tikDeel(() => dl('wo', 1), 'Skill'); assert.deepStrictEqual(sleepD(() => dl('wo', 1), () => dl('wo', 0), true), ['voor', 1]); assert.deepStrictEqual([orde('wo'), r().undoText, dl('wo', 0).partCls], [['Skill', '3 x 8 min amrap'], 'Deel 2 op woensdag verplaatst', 'part']); r().undo(); assert.strictEqual(orde('wo')[1], 'Skill');
  assert.deepStrictEqual(sleepD(() => dl('wo', 1), () => dl('wo', 0), false), ['', 0], 'no line where nothing changes'); assert.strictEqual(dl('wo', 1).partCls, 'part');
  assert.deepStrictEqual(sleepD(() => dl('wo', 1), () => dl('zo', 0), true), ['voor', 1]); assert.deepStrictEqual([orde('zo'), orde('wo'), r().undoText], [['Skill', 'Buddy up'], ['3 x 8 min amrap'], 'Deel 2 op woensdag verplaatst naar zondag']); r().undo(); assert.deepStrictEqual([orde('zo').length, orde('wo').length], [1, 2]);
  // To another row, to an empty day, and next to the parts of a lesson.
  sleepD(() => dl('wo', 1), () => D('ma').lessen[0], false); assert.deepStrictEqual(D('ma').lessen.slice(0, 2).map((q) => text(q).split('\n')[0]), ['20 min amrap, buddy up', 'Skill']); r().undo();
  assert.deepStrictEqual(sleepD(() => dl('wo', 0), () => dl('za', 0), true), ['hier', 1]); assert.deepStrictEqual([orde('za'), orde('wo')], [['3 x 8 min amrap'], ['Skill']]); r().undo();
  dl('wo', 1).deelStart({}); cel(1, 'di').dragOver(muis()); assert.strictEqual(dl('di', 0).partCls, 'part prop na'); cel(1, 'di').drop(muis()); assert.deepStrictEqual([D('di').parts.length, orde('di')[1]], [2, 'Skill']); r().undo();
  dl('wo', 1).deelStart({}); const leeg = muis(); cel(2, 'di').dragOver(leeg); cel(2, 'di').drop(muis()); assert.deepStrictEqual([leeg.n, orde('wo').length], [0, 2], 'no lesson there, nothing happens');
  // A block part stays a block part: not into 50+, and the year still counts its week.
  assert.deepStrictEqual(sleepD(() => dl('vr', 0), () => D('vr').lessen[0], true), ['', 0]); sleepD(() => dl('vr', 0), () => dl('zo', 0), true); assert.deepStrictEqual([D('zo').parts.map((q) => q.status), D('zo').blok, D('vr').blok, D('vr').parts.length], [['Blok Accessoire', 'Vast'], 'Accessoire, week 5 van 7', 'Geen', 1]); assert.strictEqual(blokIn(21), 'Accessoire, week 6 van 7'); naarWeek(20);
  fresh(); sleepD(() => dl('vr', 0), () => dl('vr', 1), false); assert.deepStrictEqual(D('vr').parts.map((q) => q.status), ['Voorstel', 'Blok Accessoire']);
  // While typing, the mouse selects text and does not drag. A lesson keeps its own drag.
  ID('wo.wod').edit(); assert.strictEqual(ID('wo.wod').deelSleep, 'false'); ID('wo.wod').blur(); assert.strictEqual(ID('wo.wod').deelSleep, 'true'); lesOp(1, 'wo').dragStart({}); ID('zo.wod').deelOver(muis()); cel(1, 'zo').drop(EV); assert.strictEqual(D('zo').label, '3–8 LBS');
  // Copy and export take all parts, in the same order. WhatsApp bold has one star.
  fresh(); cel(2, 'wo').voegDeel(); tikDeel(() => D('wo').lessen[1], '**Skill:** box jumps'); D('wo').lessen[1].hoger(); r().openExp(); r().naarTekst(); assert.ok(r().exText.includes('\n\n50+\n*Skill:* box jumps\n\n3 x 5 min amrap')); r().sluit();
  D('wo').lessen[0].kopie(); r().setNaar({ target: { value: '29' } }); assert.strictEqual(r().kopLabel, 'Kopieer 1 les'); r().kopieer(); assert.deepStrictEqual(D('wo').lessen.slice(0, 2).map((q) => text(q).split('\n')[0]), ['Skill: box jumps', '3 x 5 min amrap']); r().undo(); assert.strictEqual(state(D('wo').lessen[0]), 'leeg'); assert.strictEqual(D('wo').lessen.length, 2); naarWeek(20); assert.strictEqual(D('wo').lessen.length, 3, 'the source keeps its parts');

  // Bold: recognition looks through it, a fix keeps it, Ctrl+B switches it.
  const M = new Function(fs.readFileSync(__dirname + '/moves-logic.js', 'utf8') + ';return { segsOf, zetVet, swapIn, movesIn, asksIn, voorApp };')(), seg = (l) => M.segsOf(l, {}, (x) => (x.vraag ? 'q' : 'u'), () => () => {}).segs.map((g) => g.t + (g.cls ? '<' + g.cls + '>' : '')).join('|');
  for (const [l, w] of [['**Skill**', 'Skill<vet>'], ['10 **push ups** rustig', '10 |push ups<q vet>| rustig<q>'], ['**10 push ups**', '10 <vet>|push ups<u vet>'], ['5 * 5 **', '5 * 5 **'], ['a **b c** d **e**', 'a |b c<vet>| d |e<vet>'], ['', ' ']]) assert.strictEqual(seg(l), w, l);
  assert.deepStrictEqual([M.movesIn('**20 Push-ups**', {}), M.asksIn('20 **burpess 2 target**', {})[0].vraag, M.swapIn('**10 trusters** nu\n10 **trusters**', {}, (x) => x.vraag, 'thrusters')], [['push ups'], 'burpess 2 target', '**10 thrusters**\n10 **thrusters**']);
  for (const [t, s, e, w] of [['Skill nu', 0, 5, '**Skill** nu'], ['**Skill** nu', 2, 7, 'Skill nu'], ['**Skill** nu', 0, 9, 'Skill nu'], ['Skill nu', 2, 2, '**Skill** nu'], ['een\n\ntwee', 0, 9, '**een**\n\n**twee**'], ['**een**\n**twee**', 0, 16, 'een\ntwee']]) assert.strictEqual(M.zetVet(t, s, e).text, w);
  fresh(); ID('wo.wod').edit(); let stop = 0; ID('wo.wod').key({ key: 'b', ctrlKey: true, preventDefault() { stop++; }, target: { selectionStart: 0, selectionEnd: 15, setSelectionRange() {}, focus() {} } }); assert.deepStrictEqual([stop, ID('wo.wod').draft.split('\n')[0]], [1, '**3 x 8 min amrap**']);

  // A proposal stays within the limit when it can.
  fresh(); r().fillEmpty(); assert.ok(!r().warns.some((w) => /^(Run|Row|Wallballs) /.test(w.title)), 'own proposal breaks no rule');

  // Jaar and Opzet agree with Week and with each other.
  fresh(); const B = new Function(fs.readFileSync(__dirname + '/plan-logic.js', 'utf8') + fs.readFileSync(__dirname + '/blok-logic.js', 'utf8') + ';return { WEEK20, T, layout, wekenTekst, tplOf };')();
  const dag = (d) => { const s = d.parts.map(state); return s.includes('voorstel') ? 'voorstel' : s.includes('leeg') ? 'leeg' : 'vast'; };
  assert.deepStrictEqual(B.WEEK20, r().days.map(dag), 'week 20 in Jaar is week 20 in Week');
  r().days.forEach((d, i) => { if (!d.pin) assert.strictEqual(d.label, B.tplOf(20)[i]); });
  const jy = new (load('JaarNieuw.dc.html').C)(), oz = new (load('OpzetNieuw.dc.html').C)(); const J = jy.renderVals(), wk = J.cols.flatMap((c) => c.weeks);
  assert.strictEqual(J.vastText, '21 van 53 weken vast'); assert.strictEqual(wk[19].lines[5].t, '25–45, leeg');
  oz.renderVals().blocks[2].pick(); const bl = oz.renderVals().blk; assert.strictEqual(bl.weken, 'Week 24 t/m 34 (11 weken)'); assert.strictEqual(bl.gepland, 'Week 23 t/m 33. Opgeschoven door Pinkstermaandag in week 22.');
  assert.deepStrictEqual(bl.rows.map((x) => x.wk), ['24', '25 t/m 27', '28 en 29', '30 en 31', '32 en 33', '34']);
  assert.ok(wk[23].blok.startsWith('8-8-8-8-8') && wk[33].blok.startsWith('retest'));
  oz.renderVals().blocks[1].pick(); assert.strictEqual(oz.renderVals().blk.weken, 'Week 16 t/m 23, zonder 22 (7 weken)');
  oz.renderVals().blocks[0].pick(); assert.strictEqual(oz.renderVals().blk.later, false);
  for (const c of oz.renderVals().rows.flatMap((x) => x.cells)) if (c.label === '0–3 INT') assert.strictEqual(c.col, 'var(--int)');
  console.log('week check rules passed');

  // A new block lands after the last one, and is chosen.
  const O = () => oz.renderVals(), val = (x) => ({ target: { value: x } }), tik = (q, x) => { q().zet(val(x)); q().uit(); }, wk4 = () => O().blocks.map((x) => x.naam + ' ' + x.weken.split(',')[0]);
  oz.state = {}; const oud = wk4(); assert.strictEqual(O().blk.naam, 'Accessoire', 'starts on the block that runs now');
  O().nb.toggle(); assert.strictEqual(O().nb.tekst, 'Loopt week 52 t/m week 6 van 2027.'); O().nb.setWeken(val('3')); O().nb.setT(); O().nb.setNaam(val('Squat')); O().nb.setWeken(val('2')); O().nb.voeg();
  assert.strictEqual(O().undoText, 'Squat toegevoegd in week 52 en 53'); assert.ok(!O().nb.open); assert.strictEqual(O().blocks[5].cls, 'li on'); assert.deepStrictEqual(O().blk.rows.map((x) => x.wk + x.schema.w + x.last.w), ['52 en 53']); assert.ok(!O().overBlok);
  O().undo(); assert.deepStrictEqual(wk4(), oud);
  // A copy before another block pushes that one and the ones after it, and says so first.
  O().blocks[0].pick(); assert.ok(O().blk.af); O().blk.opnieuw(); assert.ok(O().nb.open && !O().nb.leeg); assert.ok(O().nb.starts.some((x) => x.t === 'Week 35, 24 aug, vóór Powerblock 5RM')); assert.ok(!O().nb.starts.some((x) => +x.v <= 23 || (+x.v > 24 && +x.v < 35)), 'not inside a block, not in the past');
  O().nb.setStart(val('35')); assert.strictEqual(O().nb.tekst, 'Loopt week 35 t/m 44. Powerblock 5RM gaat naar week 45 t/m week 1 van 2027. Pull-up blok gaat naar week 2 t/m 8 van 2027.'); O().nb.voeg();
  assert.strictEqual(O().undoText, '5x5 naar 5x2 (2) toegevoegd in week 35 t/m 44. Powerblock 5RM en Pull-up blok schuiven mee'); assert.strictEqual(O().overBlokText, 'Powerblock 5RM en Pull-up blok lopen door tot week 8 van 2027.');
  assert.deepStrictEqual(O().blk.rows.map((x) => x.wk), ['35', '36', '37', '38', '39 en 40', '41 en 42', '43', '44']); O().blocks[4].pick(); assert.strictEqual(O().blk.gepland, 'Week 34 t/m 43. Opgeschoven door 5x5 naar 5x2 (2).');
  // Move the copy behind everything: the others go back to their own weeks.
  O().blocks[3].pick(); O().blk.setStart(val('52')); assert.deepStrictEqual(wk4().slice(0, 5), oud); assert.ok(O().undoText.startsWith('5x5 naar 5x2 (2) begint nu in week 52. Powerblock 5RM en Pull-up')); assert.strictEqual(O().blk.naam, '5x5 naar 5x2 (2)'); O().blk.weg(); assert.deepStrictEqual(wk4(), oud);
  // The schema decides the length. Later blocks move along and back.
  O().blocks[2].pick(); O().blk.rows[1].zetN(val('4')); assert.strictEqual(O().undoText, '8-8-8-8-8 naar 2-2-2-2-2 duurt nu 12 weken. Powerblock 5RM en Pull-up blok schuiven mee'); assert.strictEqual(O().blk.rows[1].wk, '25 t/m 28'); assert.strictEqual(O().blk.rows[5].wk, '35');
  O().blk.rows[2].weg(); assert.strictEqual(O().blk.rows.length, 5); O().blk.regel(); assert.deepStrictEqual(O().blk.rows.slice(-2).map((x) => x.schema.w + '|' + x.last.w), ['|', '1k row for time|Retest'], 'a new row goes before the retest'); tik(() => O().blk.rows[4].schema, '3-3-3'); assert.strictEqual(O().blk.rows[4].schema.w, '3-3-3'); O().undo(); assert.strictEqual(O().blk.rows[4].schema.w, '');
  O().blk.tZet(); assert.ok(!O().blk.rows.some((x) => /est$/.test(x.last.w)) && O().blk.tOn === 'false'); O().blk.tZet(); assert.deepStrictEqual([O().blk.rows[0].last.w, O().blk.rows.slice(-1)[0].last.w], ['Test', 'Retest']);
  // Exercises per category, or one list.
  oz.state = {}; O().blocks[2].pick(); assert.deepStrictEqual(O().blk.liften.map((x) => x.label + ': ' + x.w), ['LBS: Back squat, Deadlift', 'UBS: Bench press, Strict press']); tik(() => O().blk.liften[1], 'Push press'); assert.deepStrictEqual(O().blk.liften.map((x) => x.w), ['Back squat, Deadlift', 'Push press']); tik(() => O().blk.titel, ''); assert.strictEqual(O().blk.naam, '8-8-8-8-8 naar 2-2-2-2-2');
  // A running block keeps its start and the weeks that are done.
  O().blocks[1].pick(); assert.ok(O().blk.begonnen && !O().blk.af); O().blk.weg(); assert.strictEqual(O().blocks.length, 5); assert.strictEqual(O().blk.rows[0].nOpts[0].v, '5'); O().blk.rows[0].zetN(val('5')); assert.strictEqual(O().blk.weken, 'Week 16 t/m 20 (5 weken)');

  // Fill weeks: starts on the block that runs now, counts first, and leaves fixed lessons, moments and closed days alone.
  const Y = () => jy.renderVals(), jcel = (w, i) => Y().cols.flatMap((c) => c.weeks)[w - 1].lines[i].t, per = (n) => Y().vul.per.find((x) => x.naam.startsWith(n));
  jy.state = {}; Y().vul.toggle(); assert.deepStrictEqual(Y().vul.per.map((x) => x.naam + (x.on ? '+' : '') + ' ' + x.n), ['Accessoire+ 1 les', '8-8-8-8-8 naar 2-2-2-2-2 42 lessen', 'Powerblock 5RM 69 lessen', 'Pull-up blok 48 lessen', 'Weken zonder blok 11 lessen', 'De rest van 2026 171 lessen']);
  per('Accessoire').flip(); assert.strictEqual(Y().vul.tekst, 'Kies een of meer periodes.'); assert.strictEqual(Y().vul.dis, 'true'); per('8-8').flip(); per('Weken').flip(); assert.strictEqual(Y().vul.knop, 'Vul 53 lessen'); assert.ok(Y().vul.tekst.startsWith('53 lessen in week 29 t/m 53.'));
  Y().vul.doe(); assert.strictEqual(Y().undoText, '53 voorstellen toegevoegd'); assert.ok(jcel(34, 0).endsWith(', voorstel') && jcel(35, 0).endsWith(', leeg') && jcel(52, 0).endsWith(', voorstel')); assert.ok(jcel(52, 4).startsWith('Dicht') && jcel(52, 3) === 'Kerst WOD'); Y().undo(); assert.ok(jcel(34, 0).endsWith(', leeg'));
  Y().vul.toggle(); Y().vul.ook(); per('De rest').flip(); assert.ok(Y().vul.per.every((x) => x.on)); assert.ok(/waarvan \d+ met al een voorstel/.test(Y().vul.tekst)); Y().vul.doe(); assert.ok(/^171 voorstellen toegevoegd, \d+ vernieuwd$/.test(Y().undoText)); assert.ok(!Y().cols.flatMap((c) => c.weeks).some((w) => w.lines.some((l) => l.t.endsWith('leeg')))); assert.strictEqual(Y().vastText, '21 van 53 weken vast');
  Y().alleVast(); assert.strictEqual(Y().vastText, '53 van 53 weken vast'); assert.strictEqual(Y().alleDis, 'true'); Y().undo(); Y().alleWeg(); assert.ok(jcel(24, 0).endsWith(', leeg')); assert.ok(!jcel(22, 1).includes(','));
  // A skipped week stays in its block, so it is filled with it.
  jy.state = {}; Y().cols[1].weeks[11].skip(); Y().vul.toggle(); assert.strictEqual(per('8-8').n, '49 lessen');
  console.log('week check blocks and fill passed');
}
