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
const top = [...new Set((body.match(/\{\{\s*([\w.$]+)\s*\}\}/g) || []).map((h) => h.replace(/[{}\s]/g, '').split('.')[0]))].filter((h) => !['c', 'd', 'q', 'l', 'g', 'e', 'w', 'o', 'a', 'n', 'true', 'false'].includes(h));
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
