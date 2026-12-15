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
const state = (q) => q.isEd ? (q.isLeeg ? 'leeg' : 'bewerken') : q.isProp ? 'voorstel' : q.isVast ? 'vast' : '?';
const text = (q) => q.lines.map((l) => l.segs.map((g) => g.t).join('')).join('\n');

const v0 = r();
const names = (re) => [...new Set((body.match(re) || []).map((h) => h.replace(/[{}\s]/g, '').split('.')[1]))];
const top = [...new Set((body.match(/\{\{\s*([\w.$]+)\s*\}\}/g) || []).map((h) => h.replace(/[{}\s]/g, '').split('.')[0]))].filter((h) => !['c', 'd', 'q', 'l', 'g', 'e', 'w', 'o', 'a', 'n', 'x', 'r', 'y', 'true', 'false'].includes(h));
assert.deepStrictEqual(top.filter((h) => !(h in v0)), [], 'top-level holes');
for (const k of names(/\{\{\s*q\.\w+\s*\}\}/g)) assert.ok(k in v0.days[0].parts[0], 'part hole ' + k);
for (const k of names(/\{\{\s*[cd]\.\w+\s*\}\}/g)) assert.ok(k in v0.days[0], 'day hole ' + k);
for (const k of names(/\{\{\s*x\.\w+\s*\}\}/g)) assert.ok(k in v0.rijen[0].cellen[0], 'lesson cell hole ' + k);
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
D('za').setT({ target: { value: '8–15' } });
assert.strictEqual(r().undoText, 'Zaterdag is nu 8–15');
assert.strictEqual(r().warns.find((w) => w.title === 'Geen lang stuk in het weekend').fixLabel, 'Maak zaterdag 25–45');
ID('za.wod').regen(); ID('za.wod').accept();
D('za').pick(); D('za').setT({ target: { value: '25–45' } });
assert.ok(r().panelOpen && r().d.label === '25–45', 'dagtype set from the panel'); D('za').pick();
assert.ok(r().warns.some((w) => w.title === 'Zaterdag is 25–45' && w.text === 'De WOD is gemaakt voor 8–15.'), 'mismatch warning');
r().undo();
assert.ok(!r().warns.some((w) => w.title.startsWith('Zaterdag is')));
// Focus and time domain cannot clash.
D('ma').setF({ target: { value: 'INT' } });
assert.strictEqual(D('ma').label, '0–3 INT', 'INT forces 0–3');
assert.deepStrictEqual(D('ma').tOpts.map((o) => o.v), ['0–3']);
D('ma').setF({ target: { value: 'LBS' } });
assert.strictEqual(D('ma').label, '3–8 LBS', 'leaving INT drops 0–3');
assert.ok(!D('ma').tOpts.some((o) => o.v === '0–3'));
D('ma').reset();
assert.strictEqual(D('ma').label, '15–25 OLY');
// Moment: Wis touches content only; dagtype replaces the moment.
ID('do.wod').wis();
assert.strictEqual(D('do').label, 'Hemelvaart'); assert.ok(D('do').pin);
r().undo();
D('do').setF({ target: { value: 'INT' } });
assert.ok(!D('do').pin && D('do').label === '0–3 INT');
assert.ok(r().warns.some((w) => w.title === 'Donderdag is 0–3 INT'), 'Murph no longer fits');
D('do').reset();

// 50+ stands on its own: changing Monday's WOD says nothing about it.
ID('ma.wod').edit(); ID('ma.wod').setDraft({ target: { value: '5 RFT\n20 DB squats\n20 DB C&J\n20 jumping lunges' } }); ID('ma.wod').blur();
assert.strictEqual(ID('ma.wod').status, 'Eigen WOD JADE, aangepast');
assert.ok(!r().warns.some((w) => w.title.startsWith('50+')), '50+ is a WOD of its own');
assert.strictEqual(ID('ma.50').status, 'Vast'); assert.strictEqual(ID('ma.50').hasTag, false);

// Rule 4: moving defaults to the whole day; part-only keeps the plan and reports a mismatch.
fresh();
ID('wo.wod').toggleMove();
assert.deepStrictEqual(ID('wo.wod').targets.map((t) => t.naam + ' ' + t.sub), ['Maandag wisselen', 'Dinsdag wisselen', 'Donderdag moment', 'Vrijdag wisselen', 'Zaterdag leeg', 'Zondag wisselen']);
ID('wo.wod').targets[4].go();
assert.strictEqual(r().undoText, '3–8 LBS op woensdag verplaatst naar zaterdag');
assert.strictEqual(D('za').label, '3–8 LBS'); assert.strictEqual(D('wo').label, '25–45');
assert.ok(text(ID('za.wod')).startsWith('3 x 8 min amrap') && state(ID('wo.wod')) === 'leeg');
assert.ok(!r().warns.some((w) => /dag is /.test(w.title)), 'whole day: no mismatch');
assert.strictEqual(D('wo.wod' && 'wo').lessen[0].kop, '50+', 'other classes stay on their weekday');
r().undo();
ID('wo.wod').toggleMove(); ID('wo.wod').setDeel();
ID('wo.wod').targets[4].go();
assert.strictEqual(D('za').label, '25–45');
assert.ok(r().warns.some((w) => w.title === 'Zaterdag is 25–45' && w.text === 'De WOD is gemaakt voor 3–8 LBS.'), 'part only: mismatch');
r().undo();
ID('wo.wod').toggleMove(); ID('wo.wod').setDag();
ID('wo.wod').targets[2].go();
assert.ok(r().noteShow && r().noteText.startsWith('Hemelvaart hoort bij donderdag'), 'moment day refused');
// Drag and drop the whole day; the block's kracht travels with it.
let prevented = 0; const ev = { preventDefault: () => prevented++, dataTransfer: { setData() {}, effectAllowed: '' } };
D('vr').dragStart(ev); D('wo').dragOver(ev);
assert.ok(D('wo').cls.includes('drop') && D('vr').cls.includes('drag') && prevented === 1);
D('wo').drop(ev);
assert.strictEqual(r().undoText, '8–15 UBS op vrijdag gewisseld met 3–8 LBS op woensdag');
assert.strictEqual(D('wo').label, '8–15 UBS'); assert.strictEqual(D('vr').label, '3–8 LBS');
assert.strictEqual(ID('wo.kr').naam, 'Incline DB row'); assert.ok(!D('vr').parts.some((q) => q.id === 'vr.kr'), 'kracht left Friday');
assert.strictEqual(D('wo').blok, 'Accessoire, week 5 van 7'); assert.strictEqual(D('vr').blok, 'Geen');
assert.ok(!r().warns.some((w) => /dag is /.test(w.title)));
r().undo(); assert.strictEqual(D('vr').label, '8–15 UBS'); assert.ok(D('vr').parts.some((q) => q.id === 'vr.kr'));
assert.strictEqual(D('do').dragAttr, 'false');
D('ma').dragStart(ev); D('do').dragOver(ev); assert.ok(D('do').cls.includes('nodrop')); D('do').drop(ev);
assert.ok(r().noteShow && D('ma').label === '15–25 OLY', 'drop on moment refused');
r().closeNote();
ID('wo.50').toggleMove(); assert.deepStrictEqual(ID('wo.50').targets.map((t) => t.naam + ' ' + t.sub), ['50+ maandag', '50+ vrijdag', 'Ouder & kind zaterdag', 'Vrije plek dinsdag', 'Vrije plek donderdag', 'Vrije plek zondag']);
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
// The type button in the day header: swap with another day by type, or pick another type.
fresh(); const wasMa = D('ma').label, wasDo = D('do').label, wasDi = D('di').label;
D('di').toggleType(); assert.ok(D('di').typeOpen && !D('ma').typeOpen);
assert.deepStrictEqual(D('di').doelen.map((e) => e.dag), ['maandag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag']);
assert.ok(D('di').doelen[0].type && D('di').doelen[0].cm, 'a day is listed by its type and colour');
D('di').doelen[2].go(); assert.strictEqual(D('di').label, wasDi, 'a day with a moment stays'); assert.strictEqual(D('do').label, wasDo);
D('di').toggleType(); D('di').doelen[0].go(); assert.deepStrictEqual([D('ma').label, D('di').label], [wasDi, wasMa], 'types swapped'); assert.ok(!D('di').typeOpen && !D('ma').typeOpen);
fresh(); D('ma').toggleType(); D('ma').setF({ target: { value: 'LBS' } }); assert.ok(D('ma').typeOpen, 'stays open for the time domain'); assert.ok(/LBS/.test(D('ma').label)); r().rootClick({ target: { closest: () => ({}) } }); assert.ok(D('ma').typeOpen); r().rootClick({ target: { closest: () => null } }); assert.ok(!D('ma').typeOpen, 'a click next to it closes the menu'); D('ma').reset(); assert.strictEqual(D('ma').label, wasMa);
// A skill is typed in the same part as a lift and is recognised.
D('wo').addKr(); ID('wo.kr').setDraft({ target: { value: 'Toes to bar skill\n5 x 5' } }); ID('wo.kr').blur(); assert.strictEqual(ID('wo.kr').label, 'Kracht/Skill'); assert.ok(!D('wo').asks.some((a) => /toes|skill/i.test(a.kop)), 'no question about a skill'); assert.ok(/toes 2 bar|toes to bar/i.test(JSON.stringify(D('wo').bew)));
// Lessons: swap on the same row only, no limit on the number.
const LESSEN = () => DAG.map((k) => D(k).lessen.map((q) => q.kop).join('+')), DAG = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
const cel = (n, k) => r().rijen[n - 2].cellen[DAG.indexOf(k)], plusRij = (k) => r().rijen.findIndex((x) => x.cellen[DAG.indexOf(k)].plus) + 2;
fresh(); assert.deepStrictEqual(LESSEN(), ['50++Powerlift', '', '50++Oly', '', '50+', 'Ouder & kind', '']); assert.deepStrictEqual(DAG.map(plusRij), [4, 2, 4, 2, 3, 3, 2]);
// Eelco's weekly change: Powerlift and Oly swap days, the first lesson and 50+ stay.
ID('ma.pl').toggleMove(); assert.deepStrictEqual(ID('ma.pl').targets.map((t) => t.naam), ['Oly', 'Vrije plek', 'Vrije plek', 'Vrije plek', 'Vrije plek', 'Vrije plek']); ID('ma.pl').targets[0].go();
assert.deepStrictEqual([LESSEN()[0], LESSEN()[2], D('ma').label], ['50++Oly', '50++Powerlift', '15–25 OLY']); assert.ok(text(D('ma').lessen[1]).startsWith('24 min e2mom')); assert.strictEqual(r().undoText, 'Powerlift op maandag gewisseld met Oly op woensdag');
r().undo(); assert.strictEqual(LESSEN()[0], '50++Powerlift');
// Dragging a lesson marks and uses its own row, and may land on a moment day.
ID('ma.pl').dragStart({}); cel(2, 'wo').dragOver({}); assert.ok(cel(3, 'wo').cls.includes(' drop') && !cel(2, 'wo').cls.includes('drop') && !D('wo').cls.includes('drop')); cel(2, 'wo').drop({}); assert.strictEqual(LESSEN()[0], '50++Oly');
D('wo').lessen[0].dragStart({}); D('do').drop({}); assert.deepStrictEqual([LESSEN()[2], LESSEN()[3]], ['Powerlift', '50+']); assert.strictEqual(plusRij('wo'), 2, 'the gap is free again');
// A proposal keeps its text when its day changes, and a new one follows the type.
fresh(); const pDi = ID('di.wod').propText, pVr = ID('vr.wod').propText; D('di').dragStart({}); D('vr').drop({}); assert.deepStrictEqual([ID('di.wod').propText, ID('vr.wod').propText], [pVr, pDi]); ID('di.wod').regen(); assert.ok(/HSPU/.test(ID('di.wod').propText) && ID('di.wod').propText !== pVr, 'a new UBS proposal on the new UBS day');
fresh(); r().toonAlle();
// The first lesson still swaps on its own after a lesson was dragged.
D('di').dragStart({}); D('vr').drop({}); assert.strictEqual(D('vr').label, '8–15 GYM'); assert.strictEqual(LESSEN()[4], '50+');
// Add: a known lesson, a new name, a third and a fourth.
fresh(); cel(2, 'di').togglePlus(); assert.ok(cel(2, 'di').plusOpen); cel(2, 'di').soorten.find((e) => e.naam === 'Oly').go(); assert.strictEqual(LESSEN()[1], 'Oly'); const nw = D('di').lessen[0]; assert.ok(nw.extra && state(nw) === 'bewerken'); nw.setDraft({ target: { value: 'power clean 5 x 3' } }); D('di').lessen[0].blur(); assert.strictEqual(text(D('di').lessen[0]), 'power clean 5 x 3');
D('di').lessen[0].zetVast(); assert.ok(!D('di').lessen[0].extra);
assert.ok(!cel(4, 'ma').soorten.some((e) => e.naam === '50+'), 'not twice on one day'); cel(4, 'ma').setNaam({ target: { value: ' teens ' } }); cel(4, 'ma').voeg(); assert.strictEqual(LESSEN()[0], '50++Powerlift+Teens'); assert.strictEqual(plusRij('ma'), 5); D('ma').lessen[2].blur();
assert.ok(cel(2, 'do').soorten.some((e) => e.naam === 'Teens'), 'a new name is offered on other days'); assert.strictEqual(D('ma').lessen[2].regenDis, 'true', 'no proposal for an unknown lesson');
cel(5, 'ma').setNaam({ target: { value: '  ' } }); cel(5, 'ma').voeg(); assert.strictEqual(D('ma').lessen.length, 3, 'no empty name'); D('ma').lessen[2].haalWeg(); assert.strictEqual(LESSEN()[0], '50++Powerlift'); r().undo(); assert.strictEqual(LESSEN()[0], '50++Powerlift+Teens');
// Hidden lessons get no proposals.
fresh(); cel(2, 'di').soorten.find((e) => e.naam === '50+').go(); D('di').lessen[0].blur(); r().toonReg(); assert.ok(!r().alleLessen); r().fillEmpty(); assert.ok(!D('di').lessen[0].isProp); r().toonAlle(); r().fillEmpty(); assert.ok(D('di').lessen[0].isProp);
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
// INT offers a skill too.
fresh(); D('do').setF({ target: { value: 'INT' } }); assert.ok(D('do').krShow);
// Previous and next week: every week keeps its own changes, the undo belongs to the week it was made in.
fresh(); ID('wo.wod').wis(); r().verder(); assert.deepStrictEqual([r().wk, r().datum, r().undoShow, r().nietNu], [21, '18 – 24 mei 2026', false, true]); assert.strictEqual(state(ID('wo.wod')), 'vast');
r().terug(); assert.strictEqual(state(ID('wo.wod')), 'leeg'); r().terug(); assert.strictEqual(r().wk, 19); assert.strictEqual(r().terugDis, 'true'); r().terug(); assert.strictEqual(r().wk, 19, 'no week before the first');
r().naarNu(); assert.ok(r().wk === 20 && !r().nietNu && state(ID('wo.wod')) === 'leeg');
const naarWeek = (n) => { while (r().wk < n) r().verder(); while (r().wk > n) r().terug(); };
naarWeek(53); assert.deepStrictEqual([r().datum, r().verderDis], ['28 december 2026 – 3 januari 2027', 'true']);
// Opening a week raises nothing that comes from WODsmith itself.
for (let n = 23; n <= 53; n++) { naarWeek(n); assert.deepStrictEqual([r().warns.map((w) => w.title), r().days.flatMap((d) => d.asks.map((a) => a.kop))], [[], []], 'week ' + n); }
// Powerlift and Oly change places every week.
fresh(); assert.deepStrictEqual([19, 20, 21, 23, 24].map((n) => { naarWeek(n); return D('ma').lessen[1].kop; }), ['Oly', 'Powerlift', 'Oly', 'Oly', 'Powerlift']);
// A skipped block week moves the weeks after it, and undo moves them back.
const blokIn = (n) => { naarWeek(n); return r().days.map((d) => d.blok).filter((x) => x !== 'Geen')[0] || ''; };
fresh(); assert.deepStrictEqual([blokIn(21), blokIn(23), blokIn(24)], ['Accessoire, week 6 van 7', 'Accessoire, week 7 van 7', '8-8-8-8-8 naar 2-2-2-2-2, week 1 van 11']);
naarWeek(20); ID('vr.kr').wis(); assert.deepStrictEqual([blokIn(21), blokIn(23), blokIn(24)], ['Accessoire, week 5 van 7', 'Accessoire, week 6 van 7', 'Accessoire, week 7 van 7']);
// A closed day has no lessons until the coach opens it.
fresh(); naarWeek(22); assert.deepStrictEqual([D('ma').dicht, D('ma').parts.length, D('ma').lessen.length], [true, 0, 0]); D('ma').open(); assert.strictEqual(D('ma').dicht, false); assert.ok(D('ma').parts.length > 0); r().undo(); assert.strictEqual(D('ma').dicht, true);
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
assert.deepStrictEqual([r().exPropText, r().exLeegText], ['8–15 GYM op dinsdag en 8–15 UBS op vrijdag zijn nog voorstellen en gaan niet mee.', 'Nog leeg: 25–45 op zaterdag.']); r().naarTekst(); assert.ok(r().exText.startsWith('Week 20, 11 – 17 mei\n\nMaandag, 15–25 OLY\nJADE\n5 RFT') && r().exText.includes('\n\nPowerlift\n15 min to find') && r().exText.includes('Donderdag, Hemelvaart\nMURPH') && !/Dinsdag/.test(r().exText));
r().acceptAll(); assert.ok(r().expOpen && !r().exProps); r().exEen(); assert.ok(!/50\+|Powerlift/.test(r().exText));
console.log('week checks passed');

// Other screens: the same undo and the plan rule.
{
  const o = new (load('OpzetNieuw.dc.html').C)(); const R = () => o.renderVals();
  R().secs[2].go(); R().rows[0].cells[2].pick();
  const cell = () => R().rows[0].cells[2];
  cell().setF({ target: { value: 'INT' } });
  assert.strictEqual(cell().label, '0–3 INT'); assert.strictEqual(cell().t, '0–3');
  assert.ok(cell().open, 'popover stays open');
  assert.ok(cell().dup && cell().dupText.includes('vrijdag'), 'duplicate focus hint');
  assert.strictEqual(R().undoText, 'Template 1, woensdag is nu 0–3 INT');
  R().undo(); assert.strictEqual(cell().label, '15–25 OLY');
  // Fixed lessons per weekday, with a free row for a next one.
  const lesDag = (n) => R().lesLijst.find((x) => x.naam === n).dagen;
  assert.deepStrictEqual([lesDag('50+'), lesDag('Powerlift'), lesDag('Oly'), lesDag('Ouder & kind')], ['ma, wo, vr', 'ma of wo', 'ma of wo', 'za']); assert.strictEqual(R().lesRijen.length, 3);
  R().nlSet({ target: { value: 'oly' } }); R().nlVoeg(); assert.ok(/bestaat al/.test(R().nlHint)); R().nlSet({ target: { value: 'Teens' } }); R().nlVoeg(); assert.strictEqual(lesDag('Teens'), 'Nog geen dag'); R().nlSet({ target: { value: 'lbs' } }); assert.ok(/bestaat al/.test(R().nlHint), 'a type is not a new lesson');
  R().lesRijen[2].cellen[0].zet({ target: { value: 'Teens' } }); assert.strictEqual(lesDag('Teens'), 'ma'); assert.strictEqual(R().lesRijen.length, 4); R().undo(); assert.strictEqual(lesDag('Teens'), 'Nog geen dag');
  R().secs[3].go(); R().rules[1].flip(); assert.ok(R().undoShow); R().undo(); assert.strictEqual(R().rules[1].on, true);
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
  assert.strictEqual(R().over, true); assert.ok(R().overText.startsWith('Pull-up blok loopt nu tot week 55'));
  {
  // The second pull-up day moves to INT when GYM is a long WOD.
  const B = new Function(fs.readFileSync(__dirname + '/blok-logic.js', 'utf8') + ';return { BL, blokDagen };')(), pu = B.BL.find((x) => x.n === 'Pull-up blok');
  assert.deepStrictEqual([46, 47, 48, 49, 50, 51].map((w) => B.blokDagen(pu, w).join('+')), ['UBS+GYM', 'UBS+INT', 'UBS+GYM', 'UBS+INT', 'UBS+GYM', 'UBS+INT']);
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
  fresh(); D('di').setF({ target: { value: 'LBS' } });
  const f = W(/^LBS/); assert.strictEqual(f.title, 'LBS staat er twee keer in'); assert.strictEqual(f.text, 'Dinsdag en woensdag. GYM ontbreekt. Jouw regel is elk één keer.'); assert.strictEqual(f.fixLabel, 'Maak dinsdag 8–15 GYM');
  f.fix(); assert.strictEqual(D('di').label, '8–15 GYM'); assert.strictEqual(D('di').custom, false); assert.ok(!W(/^LBS/));
  fresh(); assert.ok(!W(/keer in$/) || !/^(LBS|UBS|GYM|OLY|INT)/.test(W(/keer in$/).title), 'Hemelvaart may cost INT');
  // Swapping whole days keeps the rhythm, so no rule fires.
  const n0 = r().warns.map((w) => w.title); D('wo').dragStart({}); D('vr').drop({ preventDefault() {} }); assert.deepStrictEqual(r().warns.map((w) => w.title), n0);

  // The coach's own week of 14 September raises nothing but the 50+ follow-up.
  fresh(); const P = { ma: ['LBS', '8–15'], di: ['INT', '0–3'], wo: ['UBS', '8–15'], do: ['GYM', '3–8'], vr: ['OLY', '15–25'] };
  const T = { ma: 'Deadlift\n4x5-6at 5RM+3/5kg\n12 min amrap\n10 DB snatches L\n10 wallballs', di: 'budy up\n20 min amrap\n10 cal row\n10 burp o row', wo: 'backsquat\n4x6-7 at 5RM\nFran\n21-15-9\nthrusters 40/30\npull ups', do: 'bench press\n10 min amrap\n48 DU\n24 Air squats\n12 Push ups', vr: 'For time\n100 p cleans 60/40\n5 burp o/ bar EMOM', za: 'RACEDAY\n800m run\n80 wallballs\n80 USA KB swings\n80 burpee broad jumps', zo: '20 min amrap\n20 cal something\n20 power snatches 50/35\n20 bj over' };
  for (const k in P) { D(k).setF({ target: { value: P[k][0] } }); D(k).setT({ target: { value: P[k][1] } }); } for (const k in T) typ(k + '.wod', T[k]);
  assert.deepStrictEqual(r().warns.map((w) => w.title), []);
  assert.strictEqual(ID('ma.wod').naam, '', 'JADE is gone'); assert.strictEqual(ID('do.wod').status, 'Vast', 'MURPH is gone');

  // A named WOD keeps its name while something of it is left.
  fresh(); typ('ma.wod', '3 RFT\n20 DB C&J\n20 DB squats\n20 push ups'); assert.strictEqual(ID('ma.wod').status, 'Eigen WOD JADE, aangepast');
  typ('ma.wod', 'For time\n100 wallballs'); assert.strictEqual(ID('ma.wod').status, 'Vast'); assert.strictEqual(r().undoText, 'JADE is vervangen door je eigen WOD');
  r().undo(); assert.strictEqual(ID('ma.wod').naam, 'JADE'); assert.strictEqual(text(ID('ma.wod')), '3 RFT\n20 DB C&J\n20 DB squats\n20 push ups');
  fresh(); typ('do.wod', '800 m run\n50 pull ups\n100 push ups'); D('do').setF({ target: { value: 'GYM' } }); assert.strictEqual(ID('do.wod').status, 'Moment Hemelvaart, aangepast');

  // After a swap the long pieces are named by their new day, and 50+ raises nothing.
  fresh(); D('ma').dragStart({}); D('vr').drop({ preventDefault() {} }); assert.ok(!W(/^50/));
  assert.strictEqual(W(/^Twee lange/).text, 'Donderdag (MURPH) en vrijdag. Jouw regel is één.'); assert.strictEqual(W(/^Twee lange/).fixLabel, 'Maak vrijdag 8–15 OLY');
  W(/^Twee lange/).fix(); assert.ok(!W(/^(Twee lange|LBS|UBS|GYM|OLY|INT|Vrijdag is)/), 'one fix, no new warning');

  // Add kracht on a day without it.
  fresh(); assert.deepStrictEqual(r().days.filter((d) => d.krShow).map((d) => d.k), ['di', 'wo'], 'offered on short days');
  D('wo').addKr(); assert.deepStrictEqual(D('wo').parts.map((q) => q.id), ['wo.kr', 'wo.wod']); let foc = 0; const el = { value: '', a: {}, getAttribute(k) { return this.a[k]; }, setAttribute(k, x) { this.a[k] = x; }, focus() { foc++; }, setSelectionRange() {} }; ID('wo.kr').af(el); ID('wo.kr').af(el); ID('zo.wod').af({ removeAttribute() {} }); assert.strictEqual(foc, 1, 'opens with the caret in the field, once'); assert.strictEqual(D('wo').krShow, false);
  ID('wo.kr').blur(); assert.strictEqual(D('wo').parts.length, 1, 'nothing typed, nothing left'); assert.ok(!r().undoShow);
  D('wo').addKr(); ID('wo.kr').setDraft({ target: { value: 'backsquat\n5x5', selectionStart: 13 } }); ID('wo.kr').blur();
  assert.strictEqual(ID('wo.kr').status, 'Vast'); assert.ok(D('wo').bew.startsWith('back squat')); assert.strictEqual(D('wo').blok, 'Geen');
  ID('wo.kr').wis(); assert.strictEqual(D('wo').krShow, true); r().undo(); assert.strictEqual(text(ID('wo.kr')), 'backsquat\n5x5');
  assert.strictEqual(ID('za.wod').canKr, true); assert.strictEqual(ID('vr.wod').canKr, false); assert.strictEqual(ID('ma.50').canKr, false);

  // A proposal stays within the limit when it can.
  fresh(); r().fillEmpty(); assert.ok(!r().warns.some((w) => /^(Run|Row|Wallballs) /.test(w.title)), 'own proposal breaks no rule');

  // Jaar and Opzet agree with Week and with each other.
  fresh(); const B = new Function(fs.readFileSync(__dirname + '/plan-logic.js', 'utf8') + fs.readFileSync(__dirname + '/blok-logic.js', 'utf8') + ';return { WEEK20, T, layout, wekenTekst, tplOf };')();
  const dag = (d) => { const s = d.parts.map(state); return s.includes('voorstel') ? 'voorstel' : s.includes('leeg') ? 'leeg' : 'vast'; };
  assert.deepStrictEqual(B.WEEK20, r().days.map(dag), 'week 20 in Jaar is week 20 in Week');
  r().days.forEach((d, i) => { if (!d.pin) assert.strictEqual(d.label, B.tplOf(20)[i]); });
  const jy = new (load('JaarNieuw.dc.html').C)(), oz = new (load('OpzetNieuw.dc.html').C)(); const J = jy.renderVals(), wk = J.cols.flatMap((c) => c.weeks);
  assert.strictEqual(J.vastText, '21 van 53 weken vast'); assert.strictEqual(wk[19].lines[5].t, '25–45, leeg');
  oz.renderVals().blocks[2].pick(); const bl = oz.renderVals().blk; assert.strictEqual(bl.weken, 'Week 24 t/m 34'); assert.strictEqual(bl.gepland, 'Week 23 t/m 33. Opgeschoven door Pinkstermaandag in week 22.');
  assert.deepStrictEqual(bl.rows.map((x) => x.wk), ['24', '25 t/m 27', '28 en 29', '30 en 31', '32 en 33', '34']);
  assert.ok(wk[23].blok.startsWith('8-8-8-8-8') && wk[33].blok.startsWith('retest'));
  oz.renderVals().blocks[1].pick(); assert.strictEqual(oz.renderVals().blk.weken, 'Week 16 t/m 23, zonder 22');
  oz.renderVals().blocks[0].pick(); assert.strictEqual(oz.renderVals().blk.later, false);
  for (const c of oz.renderVals().rows.flatMap((x) => x.cells)) if (c.label === '0–3 INT') assert.strictEqual(c.col, 'var(--int)');
  console.log('week check rules passed');
}
