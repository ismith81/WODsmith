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
const top = [...new Set((body.match(/\{\{\s*([\w.$]+)\s*\}\}/g) || []).map((h) => h.replace(/[{}\s]/g, '').split('.')[0]))].filter((h) => !['c', 'd', 'q', 'l', 'g', 'e', 'w', 'o', 'true', 'false'].includes(h));
assert.deepStrictEqual(top.filter((h) => !(h in v0)), [], 'top-level holes');
for (const k of names(/\{\{\s*q\.\w+\s*\}\}/g)) assert.ok(k in v0.days[0].parts[0], 'part hole ' + k);
for (const k of names(/\{\{\s*[cd]\.\w+\s*\}\}/g)) assert.ok(k in v0.days[0], 'day hole ' + k);
for (const k of names(/\{\{\s*w\.\w+\s*\}\}/g)) assert.ok(k in v0.warns[0], 'warn hole ' + k);

assert.deepStrictEqual(v0.days.map((d) => d.parts.map(state).join('+')), ['vast', 'voorstel', 'vast', 'vast', 'vast+voorstel', 'leeg', 'vast'], 'start states');
assert.strictEqual(v0.warns.length, 2, 'two warnings at start');

// Same actions on every part, kracht and other classes included.
const ACTS = ['edit', 'regen', 'togglePick', 'toggleMove', 'wis', 'accept', 'reject', 'focus', 'blur', 'setDraft'];
for (const d of v0.days) for (const q of d.all) for (const a of ACTS) assert.strictEqual(typeof q[a], 'function', q.id + ' ' + a);
assert.strictEqual(ID('vr.kr').regenDis, 'true'); assert.strictEqual(ID('vr.kr').pickDis, 'true'); assert.strictEqual(ID('vr.kr').moveDis, 'false');
assert.strictEqual(ID('za.ok').moveDis, 'true', 'no other day with Ouder & kind');

// Bug 1: typing on an empty day is saved at once, so Vul lege dagen leaves it alone.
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
r().warns.find((w) => w.title === 'Twee lange stukken').fix();
assert.strictEqual(D('za').label, '8–15');
assert.strictEqual(r().undoText, 'Zaterdag is nu 8–15');
ID('za.wod').regen(); ID('za.wod').accept();
D('za').pick(); D('za').setT({ target: { value: '25–45' } });
assert.ok(r().panelOpen && r().d.label === '25–45', 'dagtype set from the panel'); D('za').pick();
assert.ok(r().warns.some((w) => w.title === 'Zaterdag is nu 25–45' && w.text === 'De WOD is gemaakt voor 8–15.'), 'mismatch warning');
r().undo();
assert.ok(!r().warns.some((w) => w.title.startsWith('Zaterdag is nu')));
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
assert.ok(r().warns.some((w) => w.title === 'Donderdag is nu 0–3 INT'), 'Murph no longer fits');
D('do').reset();

// Rule 2 for derived classes: changing Monday asks for a new 50+ version.
ID('ma.wod').edit(); ID('ma.wod').setDraft({ target: { value: '5 RFT\n20 lunges' } }); ID('ma.wod').blur();
assert.strictEqual(ID('ma.wod').status, 'Eigen WOD JADE, aangepast');
const w50 = r().warns.find((w) => w.title === '50+ is gemaakt van de oude WOD');
assert.ok(w50, 'derived warning');
w50.fix();
assert.strictEqual(state(ID('ma.50')), 'voorstel');
ID('ma.50').accept();
assert.ok(!r().warns.some((w) => w.title.startsWith('50+')), 'resolved after accept');

// Rule 4: moving defaults to the whole day; part-only keeps the plan and reports a mismatch.
fresh();
ID('wo.wod').toggleMove();
assert.deepStrictEqual(ID('wo.wod').targets.map((t) => t.naam + ' ' + t.sub), ['Maandag wisselen', 'Dinsdag wisselen', 'Donderdag moment', 'Vrijdag wisselen', 'Zaterdag leeg', 'Zondag wisselen']);
ID('wo.wod').targets[4].go();
assert.strictEqual(r().undoText, 'Woensdag verplaatst naar zaterdag');
assert.strictEqual(D('za').label, '3–8 LBS'); assert.strictEqual(D('wo').label, '25–45');
assert.ok(text(ID('za.wod')).startsWith('3 x 8 min amrap') && state(ID('wo.wod')) === 'leeg');
assert.ok(!r().warns.some((w) => / is nu /.test(w.title)), 'whole day: no mismatch');
assert.strictEqual(D('wo.wod' && 'wo').lessen[0].kop, '50+', 'other classes stay on their weekday');
r().undo();
ID('wo.wod').toggleMove(); ID('wo.wod').setDeel();
ID('wo.wod').targets[4].go();
assert.strictEqual(D('za').label, '25–45');
assert.ok(r().warns.some((w) => w.title === 'Zaterdag is nu 25–45' && w.text === 'De WOD is gemaakt voor 3–8 LBS.'), 'part only: mismatch');
r().undo();
ID('wo.wod').toggleMove(); ID('wo.wod').setDag();
ID('wo.wod').targets[2].go();
assert.ok(r().noteShow && r().noteText.startsWith('Hemelvaart hoort bij donderdag'), 'moment day refused');
// Drag and drop the whole day; the block's kracht travels with it.
let prevented = 0; const ev = { preventDefault: () => prevented++, dataTransfer: { setData() {}, effectAllowed: '' } };
D('vr').dragStart(ev); D('wo').dragOver(ev);
assert.ok(D('wo').cls.includes('drop') && D('vr').cls.includes('drag') && prevented === 1);
D('wo').drop(ev);
assert.strictEqual(r().undoText, 'Vrijdag en woensdag gewisseld');
assert.strictEqual(D('wo').label, '8–15 UBS'); assert.strictEqual(D('vr').label, '3–8 LBS');
assert.strictEqual(ID('wo.kr').naam, 'Incline DB row'); assert.ok(!D('vr').parts.some((q) => q.id === 'vr.kr'), 'kracht left Friday');
assert.strictEqual(D('wo').blok, 'Accessoire, week 5 van 7'); assert.strictEqual(D('vr').blok, 'Geen');
assert.ok(!r().warns.some((w) => / is nu /.test(w.title)));
r().undo(); assert.strictEqual(D('vr').label, '8–15 UBS'); assert.ok(D('vr').parts.some((q) => q.id === 'vr.kr'));
assert.strictEqual(D('do').dragAttr, 'false');
D('ma').dragStart(ev); D('do').dragOver(ev); assert.ok(D('do').cls.includes('nodrop')); D('do').drop(ev);
assert.ok(r().noteShow && D('ma').label === '15–25 OLY', 'drop on moment refused');
r().closeNote();
ID('wo.50').toggleMove(); ID('wo.50').targets.find((t) => t.naam === 'Vrijdag').go();
assert.ok(text(ID('vr.50')).startsWith('3 x 5 min amrap') && text(ID('wo.50')).startsWith('DB z press'), 'other classes swap too');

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
assert.strictEqual(ID('ma.wod').tag, 'eigen WOD'); assert.strictEqual(ID('vr.kr').tag, 'blok Accessoire'); assert.strictEqual(ID('ma.50').tag, 'afgeleid van maandag');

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
  console.log('jaar checks passed');
}
