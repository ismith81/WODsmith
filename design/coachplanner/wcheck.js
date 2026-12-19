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
const top = [...new Set((body.match(/\{\{\s*([\w.$]+)\s*\}\}/g) || []).map((h) => h.replace(/[{}\s]/g, '').split('.')[0]))].filter((h) => !['c', 'd', 'q', 'l', 'g', 'e', 'w', 'o', 'a', 'n', 'x', 'r', 'y', 'h', 'm', 'true', 'false'].includes(h));
assert.deepStrictEqual(top.filter((h) => !(h in v0)), [], 'top-level holes');
for (const k of names(/\{\{\s*q\.\w+\s*\}\}/g)) assert.ok(k in v0.days[0].parts[0], 'part hole ' + k);
for (const k of names(/\{\{\s*[cd]\.\w+\s*\}\}/g)) assert.ok(k in v0.days[0], 'day hole ' + k);
for (const k of names(/\{\{\s*x\.\w+\s*\}\}/g)) assert.ok(k in v0.rijen[0].cellen[0], 'lesson cell hole ' + k);
for (const k of names(/\{\{\s*h\.\w+\s*\}\}/g)) assert.ok(k in v0.rijen[0].cellen[0].heeft[0], 'lesson head hole ' + k);
for (const k of names(/\{\{\s*w\.\w+\s*\}\}/g)) assert.ok(k in v0.warns[0] || k in v0.bel[0].items[0], 'warn hole ' + k);
// The bell collects the weeks from now on: week 20 with its own fixes, week 21 opens that week, and an ignore there reaches week 21 only.
assert.deepStrictEqual([v0.bel.map((g) => g.kop + ': ' + g.items.length), v0.attN, v0.attLabel, v0.bel[1].items[0].fixLabel], [['Coming up: 2', 'Week 20, this week: 2'], 4, 'Notices, 4', 'Suggest ring rows on Sunday']);
// Reminders: two weeks ahead of an event or a workout with a fixed day; this week's needs no Open week; an ignore holds.
assert.deepStrictEqual(v0.bel[0].items.map((i) => [i.title, i.text, i.hasFix ? i.fixLabel : '']), [['Ascension Day, Thu 14 May', 'Workout: MURPH', ''], ['Whit Monday, Mon 25 May', 'Closed', 'Open week 22']]);
{ inst.state = {}; r().bel[0].items[1].ign(); assert.deepStrictEqual([r().attN, r().bel[0].items.length], [3, 1], 'an ignored reminder goes'); fresh(); }
{ inst.state = { weken: { 21: { plan: { ma: '25–45' } } } }; const v2 = r(); assert.deepStrictEqual([v2.bel.map((g) => g.kop + ': ' + g.items.length), v2.attN, v2.bel[2].items[0].fixLabel], [['Coming up: 2', 'Week 20, this week: 2', 'Week 21: 2'], 6, 'Open week 21'], 'another week changed in this tab');
  v2.bel[2].items[0].ign(); const v1 = r(); assert.deepStrictEqual([v1.wk, v1.attN, v1.warns.length], [20, 5, 2], 'ignored in week 21 from week 20');
  v1.bel[2].items[0].fix(); assert.deepStrictEqual([r().wk, r().warns.length, r().bel[1].kop], [21, 1, 'Week 20, this week'], 'opens week 21, which keeps its ignore'); fresh(); }

assert.deepStrictEqual(v0.days.map((d) => d.parts.map(state).join('+')), ['vast', 'voorstel', 'vast', 'vast', 'vast+voorstel', 'leeg', 'vast'], 'start states');
assert.strictEqual(v0.warns.length, 2, 'two warnings at start');

// Same actions on every part, kracht and other classes included.
const ACTS = ['edit', 'regen', 'togglePick', 'toggleMove', 'wis', 'accept', 'reject', 'focus', 'blur', 'setDraft'];
for (const d of v0.days) for (const q of d.all) for (const a of ACTS) assert.strictEqual(typeof q[a], 'function', q.id + ' ' + a);
assert.strictEqual(ID('vr.kr').regenDis, 'true'); assert.strictEqual(ID('vr.kr').pickDis, 'true'); assert.strictEqual(ID('vr.kr').moveDis, 'false');
assert.strictEqual(ID('za.ok').moveDis, 'false', 'every lesson can go to the same row of another day');

// Bug 1: typing on an empty day is saved at once.
ID('za.wod').focus();
ID('za.wod').setDraft({ target: { value: '21-15-9 thrusters' } });
ID('za.wod').blur();
assert.strictEqual(ID('za.wod').status, 'Confirmed');
assert.strictEqual(r().undoText, 'Workout on Saturday changed');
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
assert.ok(r().warns.some((w) => w.title === 'Push ups are on 4 days'), 'warning returns at 4');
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
assert.strictEqual(ID('vr.kr').wisLabel, 'Skip week'); assert.strictEqual(ID('wo.wod').wisLabel, 'Clear');
ID('vr.kr').wis();
assert.strictEqual(ID('vr.kr').status, 'Week skipped, cycle moves a week later');
assert.strictEqual(r().undoText, 'Week 20 skipped. Accessory now runs to week 24, the cycles after it move along.');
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
const lang0 = r().warns.find((w) => w.title === 'Two long workouts on weekdays');
assert.strictEqual(lang0.text, 'Monday and Thursday (MURPH). Your rule is one.'); assert.strictEqual(lang0.fixLabel, 'Make Monday 8–15 OLY');
lang0.fix();
assert.strictEqual(D('ma').label, '8–15 OLY'); assert.ok(ID('ma.wod').isProp && ID('ma.wod').hasUnder, 'a proposal on top, own WOD kept');
assert.ok(!r().warns.some((w) => /long workout|Monday is /.test(w.title)), 'solving one warning does not raise another');
r().undo(); assert.strictEqual(D('ma').label, '15–25 OLY'); assert.strictEqual(state(ID('ma.wod')), 'vast');
zetT('za', 'Buddy');
assert.strictEqual(r().undoText, '25–45 on Saturday is now Buddy');
assert.strictEqual(r().warns.find((w) => w.title === 'No long workout in the weekend').fixLabel, 'Make Saturday 25–45');
ID('za.wod').regen(); ID('za.wod').accept();
zetT('za', '25–45');
assert.strictEqual(D('za').label, '25–45', 'dagtype set from the lesson');
assert.ok(r().warns.some((w) => w.title === 'Saturday is 25–45' && w.text === 'The workout was made for Buddy.'), 'mismatch warning');
r().undo();
assert.ok(!r().warns.some((w) => w.title.startsWith('Saturday is')));
// A day takes one lesson type from the coach's list, with the colour of its format.
assert.deepStrictEqual([lesOp(1, 'ma').keuze.length, lesOp(2, 'ma').keuze.length], [18, 19], 'one list, without a lesson that does not count and already stands on that day'); assert.deepStrictEqual(lesOp(1, 'za').keuze.map((g) => g.naam).slice(14), ['25–45', 'Buddy', '50+', 'Powerlift', 'Oly'], 'the order of Opzet');
zetT('ma', '0–3 INT'); assert.deepStrictEqual([D('ma').label, D('ma').cm], ['0–3 INT', 'var(--int)']);
zetT('ma', '3–8 LBS'); assert.deepStrictEqual([D('ma').label, D('ma').cm], ['3–8 LBS', 'var(--kort)']);
zetT('ma', '25–45 GYM'); assert.strictEqual(D('ma').cm, 'var(--lang)');
lesOp(1, 'ma').reset();
assert.strictEqual(D('ma').label, '15–25 OLY');
// Moment: Wis touches content only; dagtype replaces the moment.
ID('do.wod').wis();
assert.strictEqual(D('do').label, 'Ascension Day'); assert.ok(D('do').pin);
r().undo();
zetT('do', '0–3 INT');
assert.ok(!D('do').pin && D('do').label === '0–3 INT');
assert.ok(r().warns.some((w) => w.title === 'Thursday is 0–3 INT'), 'Murph no longer fits');
lesOp(1, 'do').reset();

// 50+ stands on its own: changing Monday's WOD says nothing about it.
ID('ma.wod').edit(); ID('ma.wod').setDraft({ target: { value: '5 RFT\n20 DB squats\n20 DB C&J\n20 jumping lunges' } }); ID('ma.wod').blur();
assert.strictEqual(ID('ma.wod').status, 'Saved workout JADE, changed');
assert.ok(!r().warns.some((w) => w.title.startsWith('50+')), '50+ is a WOD of its own');
assert.strictEqual(ID('ma.50').status, 'Confirmed'); assert.strictEqual(ID('ma.50').hasTag, false);

// Rule 4: moving defaults to the whole day; part-only keeps the plan and reports a mismatch.
fresh();
ID('wo.wod').toggleMove();
assert.deepStrictEqual(ID('wo.wod').targets.map((t) => t.naam + ' ' + t.sub), ['15–25 OLY Monday', '8–15 GYM Tuesday', 'Ascension Day Thursday', '8–15 UBS Friday', '25–45 Saturday', 'Buddy Sunday', '50+ same day', 'Oly same day']);
ID('wo.wod').targets[4].go();
assert.strictEqual(r().undoText, '3–8 LBS on Wednesday swapped with 25–45 on Saturday');
assert.strictEqual(D('za').label, '3–8 LBS'); assert.strictEqual(D('wo').label, '25–45');
assert.ok(text(ID('za.wod')).startsWith('3 x 8 min amrap') && state(ID('wo.wod')) === 'leeg');
assert.ok(!r().warns.some((w) => /dag is /.test(w.title)), 'whole day: no mismatch');
assert.strictEqual(lesOp(2, 'wo').type, '50+', 'other classes stay on their weekday');
r().undo();
ID('wo.wod').toggleMove(); ID('wo.wod').setDeel();
ID('wo.wod').targets.find((x) => x.sub === 'Saturday, empty').go();
assert.strictEqual(D('za').label, '25–45');
assert.ok(r().warns.some((w) => w.title === 'Saturday is 25–45' && w.text === 'The workout was made for 3–8 LBS.'), 'part only: mismatch');
r().undo();
ID('wo.wod').toggleMove(); ID('wo.wod').setDag();
ID('wo.wod').targets[2].go();
assert.ok(r().noteShow && r().noteText.startsWith('Ascension Day belongs to Thursday'), 'moment day refused');
// Drag and drop the whole day; the block's kracht travels with it.
let prevented = 0; const ev = { preventDefault: () => prevented++, dataTransfer: { setData() {}, effectAllowed: '' } };
lesOp(1, 'vr').dragStart(ev); cel(1, 'wo').dragOver(ev);
assert.ok(cel(1, 'wo').cls.includes('drop') && cel(1, 'vr').cls.includes('drag') && prevented === 1);
cel(1, 'wo').drop(ev);
assert.strictEqual(r().undoText, '8–15 UBS on Friday swapped with 3–8 LBS on Wednesday');
assert.strictEqual(D('wo').label, '8–15 UBS'); assert.strictEqual(D('vr').label, '3–8 LBS');
assert.strictEqual(ID('wo.kr').naam, 'Incline DB row'); assert.ok(!D('vr').parts.some((q) => q.id === 'vr.kr'), 'kracht left Friday');
assert.strictEqual(D('wo').blok, 'Accessory, week 5 of 7'); assert.strictEqual(D('vr').blok, 'None');
assert.ok(!r().warns.some((w) => /dag is /.test(w.title)));
r().undo(); assert.strictEqual(D('vr').label, '8–15 UBS'); assert.ok(D('vr').parts.some((q) => q.id === 'vr.kr'));
assert.strictEqual(lesOp(1, 'do').dragAttr, 'false');
assert.ok(sleep(1, 'ma', 1, 'do').includes('nodrop'));
assert.ok(r().noteShow && D('ma').label === '15–25 OLY', 'drop on moment refused');
r().closeNote();
ID('wo.50').toggleMove(); assert.deepStrictEqual(ID('wo.50').targets.map((t) => t.naam + ' ' + t.sub), ['50+ Monday', '50+ Friday', 'Ouder & kind Saturday', 'Free place Tuesday', 'Free place Thursday', 'Free place Sunday', '3–8 LBS same day', 'Oly same day']);
ID('wo.50').targets.find((t) => t.sub === 'Friday').go();
assert.ok(text(D('vr').lessen[0]).startsWith('3 x 5 min amrap') && text(D('wo').lessen[0]).startsWith('DB z press'), 'a lesson swaps with the same row');

// Own version under a proposal; movement switched off.
fresh();
ID('wo.wod').regen();
assert.ok(ID('wo.wod').hasUnder && !ID('wo.wod').ownOpen);
ID('wo.wod').toggleOwn(); assert.ok(ID('wo.wod').ownOpen && ID('wo.wod').ownText.startsWith('3 x 8 min amrap'));
ID('wo.wod').reject();
ID('za.wod').togglePick(); ID('za.wod').eigen.find((e) => e.naam === 'The Nova').go();
assert.ok(!r().warns.some((w) => / is off$/.test(w.title)), 'a movement cannot be switched off, so a saved workout with rope climb brings no notice');

// Rule 5: words.
fresh();
assert.strictEqual(ID('do.wod').status, 'Event Ascension Day');
assert.strictEqual(ID('vr.kr').status, 'Cycle Accessory');
assert.strictEqual(ID('ma.wod').tag, 'saved workout'); assert.strictEqual(ID('vr.kr').tag, 'cycle Accessory');

// A suggestion per class, and discarding it again.
ID('za.wod').regen();
assert.strictEqual(state(ID('za.wod')), 'voorstel');
ID('za.wod').reject(); assert.ok(!ID('za.wod').isProp); ID('za.wod').regen();
r().acceptAll();
assert.strictEqual(r().undoText, '3 suggestions confirmed');
assert.ok(r().days.every((d) => d.all.every((q) => !q.isProp)));
assert.ok(!r().bewOpen && D('zo').titel === 'Sunday 17 May' && !('pick' in D('zo')), 'a day has no details panel');
// The name of a lesson opens its menu: another type, swap, remove.
fresh(); const wasMa = D('ma').label, wasDo = D('do').label, wasDi = D('di').label;
lesOp(1, 'di').toggle(); assert.ok(lesOp(1, 'di').open && !lesOp(1, 'ma').open); lesOp(1, 'di').wissel(); assert.ok(ID('di.wod').moveOpen && !lesOp(1, 'di').open);
ID('di.wod').targets.find((x) => x.sub === 'Thursday').go(); assert.strictEqual(D('di').label, wasDi, 'a day with a moment stays'); assert.strictEqual(D('do').label, wasDo);
lesOp(1, 'di').wissel(); ID('di.wod').targets[0].go(); assert.deepStrictEqual([D('ma').label, D('di').label], [wasDi, wasMa], 'types swapped'); assert.ok(!ID('di.wod').moveOpen);
fresh(); lesOp(1, 'ma').toggle(); zetT('ma', '8–15 LBS'); assert.ok(!lesOp(1, 'ma').open); lesOp(1, 'ma').toggle(); assert.ok(/LBS/.test(D('ma').label)); r().rootClick({ target: { closest: () => ({}) } }); assert.ok(lesOp(1, 'ma').open); r().rootClick({ target: { closest: () => null } }); assert.ok(!lesOp(1, 'ma').open, 'a click next to it closes the menu'); lesOp(1, 'ma').reset(); assert.strictEqual(D('ma').label, wasMa);
// A skill is a part the coach types, and is recognised.
cel(1, 'wo').voegDeel(); D('wo').parts[1].setDraft({ target: { value: 'Toes to bar skill\n5 x 5' } }); D('wo').parts[1].blur(); assert.strictEqual(D('wo').parts[1].label, 'Part 2'); assert.ok(!D('wo').asks.some((a) => /toes|skill/i.test(a.kop)), 'no question about a skill'); assert.ok(/toes 2 bar|toes to bar/i.test(JSON.stringify(D('wo').bew)));
// Lessons stand on rows, without a limit on the number.
const LESSEN = () => DAG.map((k) => r().rijen.slice(1).flatMap((x) => x.cellen[DAG.indexOf(k)].heeft.map((l) => l.type)).join('+')), plusRij = (k) => r().rijen.findIndex((x) => x.cellen[DAG.indexOf(k)].plus) + 1;
fresh(); assert.deepStrictEqual(LESSEN(), ['50++Powerlift', '', '50++Oly', '', '50+', 'Ouder & kind', '']); assert.deepStrictEqual(DAG.map(plusRij), [4, 2, 4, 2, 3, 3, 2]);
// Eelco's weekly change: Powerlift and Oly swap days, the first lesson and 50+ stay.
ID('ma.pl').toggleMove(); assert.deepStrictEqual(ID('ma.pl').targets.map((t) => t.naam), ['Oly', 'Free place', 'Free place', 'Free place', 'Free place', 'Free place', '15–25 OLY', '50+']); ID('ma.pl').targets[0].go();
assert.deepStrictEqual([LESSEN()[0], LESSEN()[2], D('ma').label], ['50++Oly', '50++Powerlift', '15–25 OLY']); assert.ok(text(D('ma').lessen[1]).startsWith('24 min e2mom')); assert.strictEqual(r().undoText, 'Powerlift on Monday swapped with Oly on Wednesday');
r().undo(); assert.strictEqual(LESSEN()[0], '50++Powerlift');
// A dragged lesson lands where the mouse is, on any row, and takes its type and its content along.
assert.ok(sleep(3, 'ma', 2, 'wo').includes(' drop')); assert.deepStrictEqual([LESSEN()[0], LESSEN()[2], r().undoText], ['50++50+', 'Powerlift+Oly', 'Powerlift on Monday swapped with 50+ on Wednesday']); r().undo();
sleep(2, 'wo', 1, 'do'); assert.ok(r().noteShow && LESSEN()[2] === '50++Oly', 'a moment keeps its place'); sleep(2, 'wo', 4, 'do'); assert.deepStrictEqual([LESSEN()[2], LESSEN()[3]], ['Oly', '50+'], 'a free place is the first free row'); assert.strictEqual(plusRij('wo'), 2, 'the gap is free again');
// The case the coach ran into: the WOD of Monday down to the next row. Nothing ends up under another type.
fresh(); const maWod = text(ID('ma.wod')), ma50 = text(ID('ma.50')); ID('ma.wod').deelStart({}); cel(2, 'ma').dragOver({}); assert.ok(cel(2, 'ma').cls.includes(' drop') && cel(1, 'ma').cls.includes(' drag')); cel(2, 'ma').drop({});
assert.deepStrictEqual([D('ma').label, LESSEN()[0], text(ID('ma.wod')), text(D('ma').lessen[0]), D('ma').lessen[0].naam, D('ma').lessen[0].tag], ['50+', '15–25 OLY+Powerlift', ma50, maWod, 'JADE', 'saved workout']); assert.strictEqual(r().undoText, '15–25 OLY on Monday swapped with 50+ on Monday');
assert.ok(!r().warns.some((w) => /Monday is/.test(w.title)) && r().warns.some((w) => /^Push ups are on 3/.test(w.title)), 'a WOD counts on every row'); sleep(2, 'ma', 1, 'ma'); assert.deepStrictEqual([D('ma').label, text(ID('ma.wod')), LESSEN()[0]], ['15–25 OLY', maWod, '50++Powerlift']); assert.ok(!lesOp(1, 'ma').custom, 'back is really back');
// Down to a free place leaves the first row free, and the block goes along.
fresh(); sleep(1, 'vr', 3, 'vr'); assert.deepStrictEqual([LESSEN()[4], cel(1, 'vr').plus, cel(1, 'vr').heeft.length, D('vr').blok], ['50++8–15 UBS', true, 0, 'Accessory, week 5 of 7']); assert.ok(D('vr').lessen.some((q) => q.naam === 'Incline DB row') && D('vr').lessen.some((q) => q.isProp && /HSPU/.test(q.propText)));
r().verder(); assert.ok(r().days.some((d) => d.blok === 'Accessory, week 6 of 7'), 'the block did not skip'); r().terug(); sleep(3, 'vr', 1, 'vr'); assert.deepStrictEqual([D('vr').label, LESSEN()[4], D('vr').parts.length, D('vr').blok], ['8–15 UBS', '50+', 2, 'Accessory, week 5 of 7']);
// With more parts, a part still goes on its own.
ID('vr.wod').deelStart({}); cel(2, 'vr').dragOver(EV); assert.ok(!cel(2, 'vr').cls.includes('drop')); cel(2, 'vr').drop(EV); assert.deepStrictEqual([D('vr').label, LESSEN()[4], D('vr').lessen.length], ['8–15 UBS', '50+', 2]);
// Remove works on every row, and the first row takes any type.
fresh(); lesOp(1, 'di').weg(); assert.deepStrictEqual([r().undoText, plusRij('di'), D('di').parts.length, D('di').label], ['8–15 GYM on Tuesday removed', 1, 0, 'No class']); assert.ok(cel(1, 'di').heeft.length === 0 && D('di').all.length === 0);
keus(cel(1, 'di'), 'Powerlift').go(); assert.deepStrictEqual([lesOp(1, 'di').type, state(D('di').parts[0])], ['Powerlift', 'bewerken']); D('di').parts[0].setDraft({ target: { value: 'deadlift 5 x 5\npush ups' } }); D('di').parts[0].blur(); assert.strictEqual(r().undoText, 'Powerlift on Tuesday changed'); assert.ok(r().warns.some((w) => /^Push ups are on 3/.test(w.title)), 'a specialty does not count, on the first row either');
r().openExp(); r().naarCsv(); assert.ok(/\n20,Tuesday,Powerlift,"?deadlift 5 x 5/.test(r().exText)); r().sluit(); lesOp(1, 'di').weg(); r().openExp(); assert.ok(!/No class/.test(r().exText + r().exLeegText)); r().sluit();
lesOp(1, 'vr').weg(); assert.strictEqual(r().undoText, '8–15 UBS on Friday removed. Week 20 skipped. Accessory now runs to week 24, the cycles after it move along.');
// A second WOD on a day counts too, and a double focus is only a signal while another one is missing.
fresh(); keus(cel(4, 'ma'), '8–15 LBS').go(); D('ma').lessen[2].blur(); assert.ok(!r().warns.some((w) => /^LBS/.test(w.title))); assert.strictEqual(ID('ma.wod').menuLabel, 'Actions for 15–25 OLY on Monday'.replace('15–25 OLY', '15–25 OLY'));
zetT('wo', '8–15 OLY'); zetT('ma', '25–45 GYM'); zetT('ma', '15–25 GYM', 4); assert.ok(r().warns.some((w) => /^GYM is on three days/.test(w.title) && /LBS is missing/.test(w.text))); r().warns.find((w) => /^GYM/.test(w.title)).fix(); assert.strictEqual(lesOp(4, 'ma').type, '15–25 LBS'.replace('15–25', '3–8')); assert.ok(!r().warns.some((w) => /^GYM is on three/.test(w.title)));
// A proposal keeps its text when its day changes, and a new one follows the type.
fresh(); const pDi = ID('di.wod').propText, pVr = ID('vr.wod').propText; sleep(1, 'di', 1, 'vr'); assert.deepStrictEqual([ID('di.wod').propText, ID('vr.wod').propText], [pVr, pDi]); ID('di.wod').regen(); assert.ok(/HSPU/.test(ID('di.wod').propText) && ID('di.wod').propText !== pVr, 'a new UBS proposal on the new UBS day');
fresh();
// The other lessons of the day stay.
sleep(1, 'di', 1, 'vr'); assert.strictEqual(D('vr').label, '8–15 GYM'); assert.strictEqual(LESSEN()[4], '50+');
// Add: any lesson type of Setup, this week only until the coach sets it for every week.
fresh(); cel(2, 'di').togglePlus(); assert.ok(cel(2, 'di').plusOpen); keus(cel(2, 'di'), 'Oly').go(); assert.strictEqual(LESSEN()[1], 'Oly'); const nw = D('di').lessen[0]; assert.ok(lesOp(2, 'di').extra && state(nw) === 'bewerken'); nw.setDraft({ target: { value: 'power clean 5 x 3' } }); D('di').lessen[0].blur(); assert.strictEqual(text(D('di').lessen[0]), 'power clean 5 x 3');
lesOp(2, 'di').zetVast(); assert.ok(!lesOp(2, 'di').extra);
assert.ok(!keus(cel(4, 'ma'), '50+') && !keus(cel(4, 'ma'), '15–25 OLY'), 'not twice on one day'); zetT('ma', 'Oly', 2); assert.deepStrictEqual([LESSEN()[0], r().undoText], ['Oly+Powerlift', '50+ on Monday is now Oly']); lesOp(3, 'ma').weg(); assert.strictEqual(LESSEN()[0], 'Oly'); r().undo(); assert.strictEqual(LESSEN()[0], 'Oly+Powerlift');
// Hidden lessons get no proposals.
fresh(); keus(cel(2, 'di'), '50+').go(); D('di').lessen[0].blur(); D('di').lessen[0].regen(); assert.ok(D('di').lessen[0].isProp);
// A typed WOD has no separate name, so no old name can stay above a new WOD.
fresh(); assert.strictEqual(ID('zo.wod').hasNaam, false); assert.ok(text(ID('zo.wod')).startsWith('Buddy up\n'));
// Another movement over the block: own part, block skips the week. Other sets of the same movement: still the block.
const overBlok = (t) => { fresh(); ID('vr.kr').edit(); ID('vr.kr').setDraft({ target: { value: t } }); ID('vr.kr').blur(); return ID('vr.kr'); };
assert.deepStrictEqual([overBlok('kipping pull ups\n5 sets').hasNaam, ID('vr.kr').status, D('vr').blok, /incline/.test(D('vr').bew)], [false, 'Confirmed', 'Accessory, week skipped', false]);
assert.ok(/moves a week later/.test(r().undoText)); r().undo(); assert.strictEqual(D('vr').blok, 'Accessory, week 5 of 7'); assert.strictEqual(ID('vr.kr').naam, 'Incline DB row');
for (const t of ['4 x 6–8, 1 set every 3 min', 'incline DB row 4 x 6']) assert.deepStrictEqual([overBlok(t).naam, D('vr').blok], ['Incline DB row', 'Accessory, week 5 of 7'], t);
// The same when the field is emptied first.
const leegDan = (t) => { fresh(); ID('vr.kr').edit(); for (const y of ['', t]) ID('vr.kr').setDraft({ target: { value: y } }); ID('vr.kr').blur(); return [ID('vr.kr').naam, D('vr').blok, /Accessory/.test(r().undoText)]; };
assert.deepStrictEqual([leegDan('kipping pull ups'), leegDan('4 x 6–8'), leegDan('')], [['', 'Accessory, week skipped', true], ['Incline DB row', 'Accessory, week 5 of 7', false], ['', 'Accessory, week skipped', true]]);
// What comes from a block does not count for the weekly maximum, what the coach types there does.
const rows = (kr) => { if (kr) overBlok(kr); else fresh(); for (const k of ['di', 'wo']) { ID(k + '.wod').edit(); ID(k + '.wod').setDraft({ target: { value: '10 incline DB row' } }); ID(k + '.wod').blur(); } return r().warns.some((w) => /^Incline DB row/.test(w.title)); };
assert.strictEqual(rows(), false); ID('zo.wod').edit(); ID('zo.wod').setDraft({ target: { value: '10 incline DB row' } }); ID('zo.wod').blur(); assert.ok(r().warns.some((w) => /^Incline DB row is on 3 days/.test(w.title)), 'three WODs do count');
// Previous and next week: every week keeps its own changes, the undo belongs to the week it was made in.
fresh(); ID('wo.wod').wis(); r().verder(); assert.deepStrictEqual([r().wk, r().datum, r().undoShow, r().nietNu], [21, '18–24 May 2026', false, true]); assert.strictEqual(state(ID('wo.wod')), 'vast');
r().terug(); assert.strictEqual(state(ID('wo.wod')), 'leeg'); r().terug(); assert.strictEqual(r().wk, 19); assert.strictEqual(r().terugDis, 'true'); r().terug(); assert.strictEqual(r().wk, 19, 'no week before the first');
r().naarNu(); assert.ok(r().wk === 20 && !r().nietNu && state(ID('wo.wod')) === 'leeg');
const naarWeek = (n) => { while (r().wk < n) r().verder(); while (r().wk > n) r().terug(); };
naarWeek(53); assert.deepStrictEqual([r().datum, r().verderDis], ['28 December 2026 – 3 January 2027', 'true']);
// Opening a week raises nothing that comes from WODsmith itself.
for (let n = 23; n <= 53; n++) { naarWeek(n); assert.deepStrictEqual([r().warns.map((w) => w.title), r().days.flatMap((d) => d.asks.map((a) => a.kop))], [[], []], 'week ' + n); }
// Powerlift and Oly change places every week.
fresh(); assert.deepStrictEqual([19, 20, 21, 23, 24].map((n) => { naarWeek(n); return lesOp(3, 'ma').type; }), ['Oly', 'Powerlift', 'Oly', 'Oly', 'Powerlift']);
// A skipped block week moves the weeks after it, and undo moves them back.
const blokIn = (n) => { naarWeek(n); return r().days.map((d) => d.blok).filter((x) => x !== 'None')[0] || ''; };
fresh(); assert.deepStrictEqual([blokIn(21), blokIn(23), blokIn(24)], ['Accessory, week 6 of 7', 'Accessory, week 7 of 7', '8-8-8-8-8 to 2-2-2-2-2, week 1 of 11']);
naarWeek(20); ID('vr.kr').wis(); assert.deepStrictEqual([blokIn(21), blokIn(23), blokIn(24)], ['Accessory, week 5 of 7', 'Accessory, week 6 of 7', 'Accessory, week 7 of 7']);
// A closed day has no lessons until the coach opens it.
fresh(); naarWeek(22); assert.deepStrictEqual([D('ma').dicht, D('ma').parts.length, D('ma').lessen.length], [true, 0, 0]); D('ma').open(); assert.strictEqual(D('ma').dicht, false); assert.ok(D('ma').parts.length > 0); r().undo(); assert.strictEqual(D('ma').dicht, true);
// The powerblock: squat, bench and deadlift once a week, whatever the category. The test stands on the first lesson only.
const krs = (n) => { naarWeek(n); return r().days.flatMap((d) => d.parts.filter((q) => q.id === d.k + '.kr').map((q) => [d.label.split(' ')[1], q.naam || text(q).split('\n')[0]])); };
fresh(); for (let n = 36; n <= 43; n++) assert.deepStrictEqual(krs(n).map((x) => x[1]).sort(), ['Back squat', 'Bench press', 'Deadlift'], 'week ' + n);
assert.ok([36, 37, 38, 39, 40].some((n) => krs(n).some((x) => x[0] === 'UBS' && x[1] !== 'Bench press')), 'not tied to the category');
assert.strictEqual(krs(35).length, 1); assert.deepStrictEqual(krs(35)[0][1], '45 min to find a 5RM'); assert.strictEqual(krs(44).length, 1);
// Copy: one lesson finds its own day in the other week, a filled place stays.
fresh(); ID('ma.pl').kopie(); assert.ok(r().kopOpen); assert.deepStrictEqual([r().naar, r().rijenKop.filter((x) => x.aan).length], ['23', 1], 'weeks 21 and 22 have no room for Powerlift');
r().setNaar({ target: { value: '29' } }); assert.deepStrictEqual(r().rijenKop.filter((x) => x.aan).map((x) => [x.label, x.dag, x.tekst]), [['Powerlift', 'Monday', 'Wednesday']]); assert.strictEqual(r().kopLabel, 'Copy 1 class');
const plTekst = text(ID('ma.pl')); r().kopieer(); assert.deepStrictEqual([r().wk, r().undoText, r().kopOpen], [29, '1 class copied from week 20', false]); assert.strictEqual(text(D('wo').lessen[1]), plTekst); assert.strictEqual(state(D('wo').lessen[1]), 'vast');
r().undo(); assert.strictEqual(state(D('wo').lessen[1]), 'leeg'); assert.strictEqual(r().wk, 29);
// All lessons, as the window stands when the coach ticks nothing off: types find a day with the same focus, proposals and blocks stay behind.
naarWeek(20); inst.setState({ menu: 'kopie', kop: {} }); r().setNaar({ target: { value: '29' } });
assert.deepStrictEqual(r().rijenKop.map((x) => [x.label, x.dag, x.tekst, x.aan]), [['15–25 OLY', 'Monday', 'Friday, there 3–8 OLY', false], ['50+', 'Monday', 'Monday', true], ['Powerlift', 'Monday', 'Wednesday', true], ['3–8 LBS', 'Wednesday', 'Wednesday, there 8–15 LBS', false], ['50+', 'Wednesday', 'Wednesday', true], ['Oly', 'Wednesday', 'Monday', true], ['50+', 'Friday', 'Friday', true], ['Ouder & kind', 'Saturday', 'Saturday', true], ['Buddy', 'Sunday', 'Saturday', true]]);
r().kopieer(); assert.strictEqual(r().undoText, '7 classes copied from week 20'); assert.ok(!r().warns.some((w) => /dag is /.test(w.title)), 'copying all raises no mismatch');
// A second time everything is filled, so nothing is overwritten.
naarWeek(20); inst.setState({ menu: 'kopie', kop: {} }); r().setNaar({ target: { value: '29' } }); assert.ok(r().rijenKop.filter((x) => x.dis).length === 7 && r().rijenKop.find((x) => x.label === 'Buddy').tekst === 'Saturday, already filled'); assert.strictEqual(r().kopCls, 'b off');
r().rijenKop[0].zet(); r().kopieer(); assert.ok(r().warns.some((w) => w.title === 'Friday is 3–8 OLY' && w.text === 'The workout was made for 15–25 OLY.'));
// Export: fixed content only, with what is missing named.
fresh(); r().openExp(); assert.ok(r().exBeeld); assert.ok(!r().exText.includes(ID('di.wod').propText.split('\n')[1])); 
assert.deepStrictEqual([r().exPropText, r().exLeegText], ['8–15 GYM on Tuesday and part 2 of 8–15 UBS on Friday are still suggestions and do not go along.', 'Still empty: 25–45 on Saturday.']); r().naarCsv(); assert.ok(r().exText.startsWith('Week,Day,Class,Workout\n20,Monday,15–25 OLY,"JADE\n5 RFT') && r().exText.includes('\n20,Monday,Powerlift,"15 min to find') && r().exText.includes('\n20,Thursday,Ascension Day,"MURPH\n') && !/Tuesday/.test(r().exText));
r().naarXls(); assert.deepStrictEqual([r().exTitel, r().exKop.map((x) => x.t), r().exBladen, r().exXlsNote, r().exRijen[0].c[1].t], ['Export week 20', ['Day', 'Class', 'Workout'], [{ naam: 'Week 20', cls: 'on' }], 'One sheet, Week 20.', '15–25 OLY']); r().exDown(); assert.ok(/does not write the Excel file yet. week-20.xlsx gets one sheet/.test(r().exMsg));
r().acceptAll(); assert.ok(r().expOpen && !r().exProps && /Tuesday,8–15 GYM/.test(r().exText));
// A week is planned until the head coach publishes it. The coaches see the published week, without suggestions and without the changes after it.
{
  const zien = () => JSON.stringify(r().pubDagen), typ = (id, t) => { ID(id).edit(); ID(id).setDraft({ target: { value: t } }); ID(id).blur(); };
  fresh(); assert.deepStrictEqual([r().pubText, r().pubKan, r().pubKnop, r().toonPlan, r().pubDagen.length], ['Not published', true, 'Publish', true, 0]);
  r().naarPub(); assert.ok(r().pubLeeg && !r().pubHeeft && !r().toonPlan, 'nothing to see before the first publish'); r().naarPlan();
  r().publiceer(); assert.strictEqual(r().undoText, 'Week 20 published for the coaches'); assert.deepStrictEqual([r().pubText, r().pubKan], ['Published for the coaches', false]);
  typ('wo.wod', 'New workout'); assert.deepStrictEqual([r().pubText, r().pubKan, r().pubKnop], ['Changes not published', true, 'Publish changes']);
  r().naarPub(); assert.ok(r().pubHeeft && r().pubDagen.length === 7 && /JADE/.test(zien()) && /8 min amrap/.test(zien()) && !/New workout/.test(zien()) && !/HSPU/.test(zien())); assert.ok(/changes since then/.test(r().pubNote));
  assert.deepStrictEqual(r().pubDagen[4].blokken.map((x) => x.kop), ['8–15 UBS', '50+'], 'every class of the day, the suggestion left out');
  r().publiceer(); assert.ok(/New workout/.test(zien()) && r().pubText === 'Published for the coaches'); r().undo(); assert.ok(!/New workout/.test(zien()) && r().pubText === 'Changes not published');
  r().naarPlan(); naarWeek(19); assert.strictEqual(r().pubText, 'Published for the coaches'); naarWeek(21); assert.deepStrictEqual([r().pubText, r().pubKnop], ['Not published', 'Publish']);
  const jw = new (load('JaarNieuw.dc.html').C)().renderVals().cols.flatMap((c) => c.weeks); assert.deepStrictEqual([jw[18].pub, jw[19].pub, jw[18].aria.endsWith(', published')], [true, false, true]);
  // Week and Year share the published weeks and the version on screen, as long as the browser tab lives.
  const mem = {}, jr = () => new (load('JaarNieuw.dc.html').C)().renderVals(), wkn = (v) => v.cols.flatMap((c) => c.weeks);
  globalThis.sessionStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, t) => { mem[k] = t; } };
  try {
    fresh(); r().publiceer(); assert.deepStrictEqual([jr().pubText, wkn(jr())[19].pub, wkn(jr())[20].pub], ['21 of 53 weeks confirmed, 20 published', true, false], 'the year sees the week that Week published');
    jr().naarPub(); fresh(); assert.ok(r().toonPub && r().pubHeeft, 'the version on screen goes along to the week');
    let j = jr(); assert.ok(j.toonPub && wkn(j)[19].lines.map((l) => l.d).join() === 'Mon,Wed,Thu,Sun' && !wkn(j)[19].lines.some((l) => /suggestion|empty/.test(l.t)), 'a published week without its suggestion and its empty class');
    assert.deepStrictEqual([wkn(j)[20].blokLine, wkn(j)[20].lines.length, wkn(j)[20].bar, wkn(j)[20].aria.endsWith(', not published')], ['Not published', 0, 'display: none', true]);
    r().naarPlan(); jr().publiceer(); j = jr(); assert.deepStrictEqual([j.pubText, j.pubKan, wkn(j)[52].pub], ['21 of 53 weeks confirmed, 53 published', false, true]);
    fresh(); naarWeek(21); assert.strictEqual(r().pubText, 'Published for the coaches', 'the week sees what Year published'); naarWeek(20);
    typ('wo.wod', 'New workout'); assert.strictEqual(r().pubText, 'Changes not published');
  } finally { delete globalThis.sessionStorage; fresh(); }
}
{
  // While the coach types in a part, the movements of the week stand next to it: yellow up to the maximum in Rules, red above it, as the notice.
  fresh(); const bm = (n) => r().bewGroepen.flatMap((g) => g.items).find((x) => x.naam === n);
  assert.deepStrictEqual([r().bewOpen, r().bewGroepen.length], [false, 0], 'only while typing');
  ID('za.wod').edit(); assert.deepStrictEqual([r().bewOpen, r().bewGroepen.map((g) => g.naam)], [true, ['Weightlifting', 'Gymnastics', 'Monostructural']]);
  assert.deepStrictEqual([bm('burpees').cls, bm('push ups').cls, bm('push ups').n, bm('push ups').uitleg], ['bm', 'bm vol', 3, 'Monday, Thursday and Sunday']);
  assert.ok(bm('rope climb') && bm('bar muscle ups'), 'every movement is listed');
  ID('za.wod').setDraft({ target: { value: '20 burpees', selectionStart: 10 } }); assert.deepStrictEqual([bm('burpees').cls, bm('burpees').n], ['bm een', 1], 'yellow while typing');
  ID('di.wod').edit(); ID('di.wod').setDraft({ target: { value: '10 burpees\n10 burpees', selectionStart: 5 } }); assert.deepStrictEqual([bm('burpees').cls, bm('burpees').uitleg], ['bm een', 'Tuesday and Saturday'], 'still yellow on two days, the most the rule allows; the same day counts once');
  ID('vr.wod').edit(); ID('vr.wod').setDraft({ target: { value: '30 burpees', selectionStart: 5 } }); assert.deepStrictEqual([bm('burpees').cls, r().warns.some((w) => w.title === 'Burpees are on 3 days')], ['bm vol', true], 'red on a third day, where the notice starts');
  fresh(); inst.state = { rules: { max: false } }; ID('za.wod').edit(); assert.deepStrictEqual([bm('push ups').cls, r().warns.some((w) => /^Push ups/.test(w.title)), r().bewHint], ['bm een', false, 'Yellow: in the week. Your rule for the same movement is off. Cycles do not count.'], 'the rule off: no notice, no red');
  inst.state = { rules: { lang: false } }; assert.ok(!r().warns.some((w) => /long workouts/.test(w.title)), 'the long-workout rule off: no notice');
  fresh(); inst.state = { nums: { max: '4' } }; ID('za.wod').edit(); assert.deepStrictEqual([bm('push ups').cls, r().warns.some((w) => /^Push ups/.test(w.title)), r().bewHint.startsWith('Yellow: in the week, at most 4 days')], ['bm een', false, true], 'the coach sets 4 in Rules: 3 days is fine');
  fresh();
}
console.log('week checks passed');

// Other screens: the same undo and the plan rule.
{
  const o = new (load('OpzetNieuw.dc.html').C)(); const R = () => o.renderVals();
  const ga = (l) => R().secs.find((x) => x.label === l).go(), tv = (x) => ({ target: { value: x, blur() {} } }), T0 = (n) => R().typen.find((x) => x.naam === n), veld = (n, i) => T0(n).velden[i];
  // Every hole inside the loops exists.
  ga('Rotation'); R().rows[0].cells[2].pick(); const ob = load('OpzetNieuw.dc.html').body, gaten = (naam, obj, deel) => [...new Set((deel.match(new RegExp('\\{\\{\\s*' + naam + '\\.\\w+', 'g')) || []).map((h) => h.split('.')[1]))].forEach((k) => assert.ok(k in obj, naam + '.' + k));
  const stuk = (a, b) => ob.slice(ob.indexOf(a), ob.indexOf(b)), ritmeDeel = stuk('{{secRitme}}', '{{spRijen}}') + stuk('You make an exception', '{{secRegels}}'), eind = ob.indexOf('</main>');
  gaten('r', R().rows[0], ritmeDeel); gaten('c', Object.assign({ n: 0, titel: 0, st: 0, zet: 0 }, R().rows[0].cells[0]), ritmeDeel); gaten('x', R().typen[0], stuk('{{typen}}', '{{cats}}')); gaten('x', R().cats[0], stuk('{{cats}}', '{{nieuwCat}}')); gaten('f', Object.assign({}, R().typen[0].velden[0], R().typen[0].standen[0]), stuk('{{secTypen}}', '{{secRitme}}')); gaten('k', R().typen[0].kleuren[0], stuk('{{secTypen}}', '{{secRitme}}')); assert.ok(ob.includes('onClick="{{nieuwKlas}}"') && ob.includes('onClick="{{nieuwCat}}"') && !ob.includes('{{nw.') && !ob.includes('{{nc.'), 'New opens the sheet, no name popover'); gaten('r', R().rules[0], ob.slice(ob.indexOf('{{secRegels}}'), eind));
  // No recipes, letters or dumbbells: the grid is the one place to read and change the rotation. The running row says which week of the year it is.
  assert.ok(!/recipe/i.test(ritmeDeel) && !ritmeDeel.includes('{{c.kr}}') && !ritmeDeel.includes('{{nuBlok}}') && !/Balance/.test(ritmeDeel) && !('recepten' in R()) && !('nuBlok' in R()) && !('balans' in R()), 'Rotation is the two grids without recipes or balance');
  assert.ok(!/week 16|week 2[01]|now/.test(ritmeDeel) && !('nu' in R().rows[0]) && !('ritmeSub' in R()), 'Rotation does not know the year'); assert.ok(R().rows[0].cells[0].uitleg.endsWith('A cycle can land here') && !R().rows[0].cells[4].uitleg.includes('cycle'));
  // Swapping days within a week, or another class on one day.
  const rij = (n) => R().rows[n].cells.map((c) => c.label), was = rij(0);
  R().rows[0].cells[0].wissel.find((x) => x.dag === 'Friday').go(); assert.strictEqual(R().undoText, 'Week 1 of the rotation: 3–8 LBS on Monday swapped with 0–3 INT on Friday'); R().undo(); assert.deepStrictEqual(rij(0), was);
  let pd = 0; R().rows[0].cells[0].start({}); R().rows[0].cells[4].over({ preventDefault() { pd++; } }); R().rows[1].cells[4].over({ preventDefault() { pd++; } }); assert.strictEqual(pd, 1, 'only within its own week'); R().rows[0].cells[4].drop({}); assert.strictEqual(rij(0)[4], '3–8 LBS'); R().undo();
  R().rows[0].cells[2].pick(); if (!R().rows[0].cells[2].open) R().rows[0].cells[2].pick(); const cell = () => R().rows[0].cells[2];
  cell().zet(tv('0–3 INT')); assert.ok(cell().open && cell().dup && cell().dupText.includes('Friday')); assert.strictEqual(R().undoText, 'Week 1 of the rotation, Wednesday is now 0–3 INT'); R().undo(); assert.deepStrictEqual(rij(0), was);
  // One menu at a time, closed by a click next to it or Escape.
  const ander = () => R().rows[1].cells[0]; cell().pick(); ander().pick(); assert.ok(!cell().open && ander().open); cell().pick(); assert.ok(cell().open && !ander().open); R().rootKey({ key: 'Escape' }); assert.ok(!cell().open);
  // Start over keeps week 1 as the only week; a new week is a copy of the one before the last.
  R().opnieuw(); assert.deepStrictEqual([R().rows.length, rij(0), R().rows[0].wegDis, R().undoText], [1, was, 'true', 'New rotation: every week the same as week 1']); R().undo(); assert.strictEqual(R().rows.length, 12);
  R().opnieuw(); R().weekErbij(); assert.deepStrictEqual([rij(1), R().undoText], [was, 'Week 2 of the rotation added, a copy of week 1']); R().rows[1].weg(); assert.strictEqual(R().rows.length, 1); o.state = {};
  // Rules: four, each on or off. Where a cycle lands is a setting of Cycles.
  const RG = (t) => R().rules.find((x) => x.label.includes(t));
  assert.deepStrictEqual(R().rules.map((x) => x.a), ['The same movement at most', 'Every category once from Monday to Friday', 'One long workout on weekdays and one in the weekend']);
  assert.ok(!load('OpzetNieuw.dc.html').body.includes('Also in suggestions') && R().rules.every((x) => typeof x.aan === 'boolean'), 'a rule is on or off');
  o.state = {}; RG('same movement').numOn(); RG('same movement').setNum(tv('3x')); RG('same movement').numOff(); assert.strictEqual(R().undoText, 'Rule changed to 3 times a week'); R().undo(); assert.strictEqual(RG('same movement').num, '2');
  // Lesson types: one list in the coach's order, each with its own window.
  o.state = {}; const namen = () => R().typen.map((x) => x.naam), kol = (n) => [T0(n).catT, T0(n).tijdT, T0(n).telt];
  assert.deepStrictEqual([R().secs.map((x) => x.label).join(), R().secTypen, R().typSub], ['Classes,Cycles,Rotation,Events,Rules', true, '20 classes']);
  assert.deepStrictEqual([kol('3–8 LBS'), kol('15–25'), kol('Oly'), kol('50+')], [['LBS', '3–8', true], ['', '15–25', true], ['OLY', '', false], ['', '', false]]);
  assert.deepStrictEqual(['50+', 'Powerlift', 'Oly', 'Ouder & kind'].map((n) => T0(n).gebruik), ['Mon, Wed, Fri', 'Mon or Wed', 'Mon or Wed', 'Sat']);
  R().nieuwKlas(); assert.deepStrictEqual([R().kl.open, R().kl.titel, R().typen.length, R().undoShow], [true, 'New class', 21, false], 'New class opens its sheet'); R().kl.sluit(); assert.deepStrictEqual([R().typen.length, R().kl.open], [20, false], 'left unchanged, it is dropped');
  R().nieuwKlas(); R().kl.setNaam(tv(' Zware dag ')); R().kl.sluit(); assert.deepStrictEqual([R().undoText, !!T0('Zware dag'), R().kl.open], ['Zware dag added', true, false], 'a name still being typed counts when the sheet closes');
  R().nieuwKlas(); R().nieuwKlas(); assert.ok(T0('New class') && T0('New class 2'), 'never the same name twice'); R().kl.sluit(); T0('New class').pick(); R().kl.sluit(); assert.strictEqual(R().typen.length, 21);
  T0('Zware dag').pick(); assert.ok(T0('Zware dag').open && R().typen.filter((x) => x.open).length === 1, 'one window'); assert.deepStrictEqual([T0('Zware dag').gebruik, T0('Zware dag').wegDis, T0('Buddy').wegDis, kol('Zware dag')], ['Not yet', 'false', 'true', ['', '', true]]); T0('Buddy').weg(); assert.ok(T0('Buddy'));
  for (const n of ['oly', '50+']) { T0('Zware dag').setNaam(tv(n)); assert.ok(/already exists/.test(T0('Zware dag').naamHint), n); T0('Zware dag').naamUit(); } assert.ok(T0('Zware dag') && R().typen.length === 21); if (!T0('Zware dag').open) T0('Zware dag').pick();
  // Category and time: pick one or type a new one, also for a lesson that does not count.
  veld('Zware dag', 0).zet(tv('+')); assert.ok(veld('Zware dag', 0).typ); veld('Zware dag', 0).klaar(tv(' Squat ')); assert.deepStrictEqual([veld('Zware dag', 0).val, T0('Zware dag').catT, R().undoText, T0('Zware dag').open], ['Squat', 'Squat', 'Zware dag: category is now Squat', true]); assert.ok(veld('Buddy', 0).opts.some((x) => x.v === 'Squat') && R().cats.some((x) => x.naam === 'Squat'), 'a new category is offered everywhere and can be edited');
  veld('50+', 1).zet(tv('+')); veld('50+', 1).klaar(tv('45–60')); assert.ok(T0('50+').tijdT === '45–60' && veld('Buddy', 1).opts.length === 6); veld('50+', 1).zet(tv('')); assert.ok(veld('Buddy', 1).opts.length === 5 && R().undoText === '50+: time is now empty', 'a time of one type goes with it');
  veld('Buddy', 0).zet(tv('+')); veld('Buddy', 0).klaar(tv('gymnastics')); assert.deepStrictEqual([veld('Buddy', 0).val, R().cats.length], ['GYM', 6], 'typing a name that exists picks it');
  T0('25–45 OLY').weg(); assert.strictEqual(R().undoText, '25–45 OLY deleted from the list, old weeks keep this class'); R().undo(); T0('Zware dag').weg(); assert.ok(!T0('Zware dag') && R().undoText === 'Zware dag deleted', 'a type that never stood in a week is just gone'); R().undo(); assert.ok(T0('Zware dag'));
  o.state = {}; T0('3–8 LBS').pick(); assert.strictEqual(T0('3–8 LBS').naamHint, 'A new name also counts for old weeks.'); T0('3–8 LBS').setNaam(tv('Powerlift')); assert.strictEqual(T0('3–8 LBS').naamHint, 'Powerlift already exists.'); T0('3–8 LBS').naamUit(); assert.ok(T0('3–8 LBS')); T0('3–8 LBS').setNaam(tv('Korte benen')); T0('3–8 LBS').naamUit(); assert.ok(R().undoText === '3–8 LBS is now called Korte benen' && T0('Korte benen').open, 'the window stays open'); assert.ok(rij(0).includes('Korte benen')); R().undo(); assert.ok(rij(0).includes('3–8 LBS'));
  // The colour belongs to the lesson type.
  o.state = {}; const kies = (n, k) => T0(n).kleuren.find((x) => x.label === k).go(); assert.strictEqual(T0('3–8 LBS').kleuren.length, 10); assert.ok(!T0('3–8 LBS').kleuren.some((x) => /Orange|Purple/.test(x.label)));
  T0('3–8 LBS').pick(); kies('3–8 LBS', 'Red'); assert.deepStrictEqual([T0('3–8 LBS').open, T0('3–8 LBS').col, T0('8–15 LBS').col, R().rows[0].cells[0].col, R().undoText], [true, 'var(--k6)', 'var(--kort)', 'var(--k6)', '3–8 LBS is now red']);
  // Counting and a strength part are two switches on every type.
  o.state = {}; const stand = (n, i) => T0(n).standen[i]; assert.deepStrictEqual([stand('3–8 LBS', 0).on, stand('50+', 0).on], ['true', 'false']);
  stand('Oly', 0).zet(); assert.ok(R().undoText === 'Oly now follows the rules' && T0('Oly').telt); R().undo();
  assert.ok(R().rows[0].cells[0].kr); T0('3–8 LBS').velden.find((x) => x.naam === 'Time').zet(tv('25–45')); assert.ok(R().undoText === '3–8 LBS: time is now 25–45' && !R().rows[0].cells[0].kr, 'where a cycle lands looks at the time of the workout'); R().undo(); assert.ok(R().rows[0].cells[0].kr && !('sein' in R().rows[0]) && !('vsMaak' in R()), 'no signal and no other order in Rotation');
  // A cycle lands where the workout is short enough. The rule holds the limit, and a cycle on every class skips INT. Week 1 is 3–8 LBS, 8–15 UBS, 15–25 OLY, 8–15 GYM, 0–3 INT, 25–45, Buddy.
  { const mark = () => R().rows[0].cells.map((c) => c.kr), rm = () => R().ruimte; assert.ok(!R().rules.some((x) => x.a.startsWith('A cycle')) && rm().a === 'A cycle only lands next to a workout of at most', 'a setting of Cycles');
    assert.deepStrictEqual(mark(), [true, true, false, true, false, false, false]); assert.strictEqual(rm().num, '15');
    rm().setNum(tv('25')); assert.deepStrictEqual(mark(), [true, true, true, true, false, false, false], 'a higher limit gives a longer workout room'); rm().setNum(tv('15'));
    rm().flip(); assert.deepStrictEqual(mark(), [true, true, true, true, false, false, false], 'with the rule off the time does not count'); R().undo(); assert.strictEqual(mark()[2], false);
    assert.ok(R().rows[0].cells[0].aria.endsWith(', a cycle can land here') && !R().rows[0].cells[2].aria.includes('cycle'));
    o.state = {}; }
  // The coach's order is the order of every menu. Drag a row, or move it from its window.
  o.state = {}; const dE = { preventDefault() {} }; T0('Buddy').start({}); assert.ok(T0('Buddy').rijCls.endsWith('weg')); T0('0–3 INT').over(dE); assert.ok(T0('0–3 INT').rijCls.endsWith('voor')); T0('0–3 INT').drop(dE); assert.deepStrictEqual([namen()[0], namen()[1], R().undoText, T0('0–3 INT').rijCls], ['Buddy', '0–3 INT', 'Buddy is now at the top', 'tr']);
  R().rows[0].cells[2].pick(); assert.strictEqual(R().rows[0].cells[2].opts[0].v, 'Buddy'); R().undo(); assert.strictEqual(namen()[0], '0–3 INT');
  T0('0–3 INT').start({}); T0('3–8 UBS').over(dE); assert.ok(T0('3–8 UBS').rijCls.endsWith('na')); T0('3–8 UBS').drop(dE); assert.deepStrictEqual([namen().slice(0, 3), R().undoText], [['3–8 LBS', '3–8 UBS', '0–3 INT'], '0–3 INT is now below 3–8 UBS']); R().undo();
  T0('Oly').start({}); T0('Oly').drop(dE); assert.ok(T0('Oly').rijCls === 'tr' && !R().undoShow, 'dropped on itself'); T0('Oly').start({}); T0('Oly').einde(); assert.strictEqual(T0('Oly').rijCls, 'tr');
  T0('Oly').pick(); assert.strictEqual(T0('Oly').sleep, 'false'); T0('Oly').hoger(); assert.ok(T0('Oly').open && namen()[17] === 'Oly', 'the window goes along'); T0('Oly').lager(); assert.ok(T0('Oly').open && namen()[18] === 'Oly'); assert.deepStrictEqual([T0('0–3 INT').hoogDis, T0('Ouder & kind').laagDis], ['true', 'true']); T0('0–3 INT').hoger(); assert.strictEqual(namen()[0], '0–3 INT');
  // The legend of Year: one name for the lessons with a strength part, otherwise the types.
  const L = new Function(fs.readFileSync(__dirname + '/plan-logic.js', 'utf8') + ';return { kleurUitleg, T: TYPEN.filter((x) => x.telt) };')(); assert.deepStrictEqual(L.kleurUitleg(L.T).map((x) => x.naam), ['With cycle', '0–3 INT', '15–25 GYM, 15–25 OLY, 25–45 GYM, 25–45 OLY', '15–25, 25–45, Buddy']);
  assert.deepStrictEqual(L.kleurUitleg(L.T.map((x) => x.naam === '15–25 OLY' ? { ...x, kl: 'int' } : x)).slice(1, 3).map((x) => x.naam), ['0–3 INT, 15–25 OLY', '15–25 GYM, 25–45 GYM, 25–45 OLY']);
  // Categories work like lesson types. An abbreviation goes along into types, rhythm and blocks.
  o.state = {}; const cat = (n) => R().cats.find((x) => x.naam === n), BEEN = 'Lower Body Strength', schrijf = (n, f, w) => { cat(n).v[f].zet(tv(w)); cat(n).v[f].uit(); }; assert.deepStrictEqual(R().cats.map((x) => x.kortT), ['LBS', 'UBS', 'GYM', 'OLY', 'INT']);
  cat(BEEN).pick(); assert.deepStrictEqual([cat(BEEN).open, cat(BEEN).gebruik.startsWith('2 classes'), cat(BEEN).wegDis], [true, true, 'true']); cat(BEEN).weg(); assert.ok(cat(BEEN)); schrijf(BEEN, 'kort', 'BEN'); assert.ok(cat(BEEN).open, 'stays open');
  assert.strictEqual(R().undoText, 'Abbreviation of Lower Body Strength is now BEN, also in 2 classes'); assert.ok(T0('3–8 BEN') && !T0('3–8 LBS') && rij(0)[0] === '3–8 BEN'); assert.ok(T0('3–8 BEN').catT === 'BEN' && veld('3–8 BEN', 0).opts.some((x) => x.t === 'BEN')); R().undo(); assert.ok(T0('3–8 LBS') && rij(0)[0] === '3–8 LBS');
  o.state = {}; cat(BEEN).v.kort.zet(tv('ubs')); assert.strictEqual(cat(BEEN).hint, 'ubs already exists.'); cat(BEEN).v.kort.uit(); assert.ok(!R().undoShow && cat(BEEN).v.kort.w === 'LBS'); schrijf(BEEN, 'naam', '  '); assert.strictEqual(cat(BEEN).v.naam.w, BEEN); schrijf(BEEN, 'uit', 'Zware benen'); assert.ok(/Zware benen/.test(T0('3–8 LBS').uitleg) && R().undoText === 'Description of LBS changed');
  o.state = {}; R().nieuwCat(); assert.deepStrictEqual([R().ct.open, R().ct.titel, R().cats.length], [true, 'New category', 6]); R().ct.sluit(); assert.strictEqual(R().cats.length, 5, 'left unchanged, it is dropped');
  R().nieuwCat(); cat('New category').v.naam.zet(tv('oly')); assert.strictEqual(cat('New category').hint, 'oly already exists.'); cat('New category').v.naam.zet(tv('Conditie')); R().ct.sluit(); assert.deepStrictEqual([R().undoText, R().cats.length, R().ct.open], ['Conditie added', 6, false]); cat('Conditie').pick(); assert.ok(cat('Conditie').open && cat('Conditie').gebruik === 'Not yet'); cat('Conditie').weg(); assert.ok(!cat('Conditie')); R().undo(); assert.ok(cat('Conditie'));
  // A cycle lands in a number of classes a week, the first ones with room, or in every class with room.
  o.state = {}; R().blocks[3].pick(); assert.deepStrictEqual([R().blk.lift.w, R().blk.per, R().blk.rows[1].dagen], ['Bench press, Deadlift, Back squat', '0', 'Mon, Wed, Fri']); R().blk.setPer(tv('1')); assert.deepStrictEqual([R().undoText, R().blk.per, R().blk.rows[1].dagen], ['Powerblock 5RM now lands in 1 class a week', '1', 'Mon']); R().undo(); assert.strictEqual(R().blk.per, '0'); o.state = {};
  // The rows below the first take every lesson type, in the same order.
  o.state = {}; const sp = T0, plek = (r, c) => R().spRijen[r].cellen[c], opDag = (c) => R().spRijen.map((r) => r.cellen[c].naam).filter(Boolean).join('+'), keusS = (q) => q.keuze, tikS = (n, zet, uit, w) => { sp(n)[zet](tv(w)); sp(n)[uit](); };
  R().nieuwKlas(); R().kl.setNaam(tv('Teens')); R().kl.naamUit(); sp('Teens').standen[0].zet(); tikS('Teens', 'setUit', 'uitKlaar', 'Techniek and spel'); assert.strictEqual(sp('Teens').uitNu, 'Techniek and spel'); sp('Teens').kleuren.find((x) => x.label === 'Red').go(); assert.deepStrictEqual([sp('Teens').col, sp('Teens').telt, R().undoText], ['var(--k6)', false, 'Teens is now red']);
  sp('50+').weg(); assert.ok(sp('50+'), 'still in the rhythm'); sp('Teens').weg(); assert.ok(!sp('Teens')); R().undo();
  // Place, replace, move and remove.
  assert.deepStrictEqual([0, 1, 2, 4, 5].map(opDag), ['50++Powerlift', '', '50++Oly', '50+', 'Ouder & kind']); assert.ok(plek(0, 1).plus && !plek(1, 1).plus && plek(2, 0).plus); plek(2, 0).pick(); assert.deepStrictEqual(keusS(plek(2, 0)).map((g) => g.naam).slice(15), ['Buddy', 'Ouder & kind', 'Teens'], 'not twice on one day, also not by turns');
  plek(0, 1).pick(); assert.ok(plek(0, 1).kies && !plek(0, 1).open); keusS(plek(0, 1)).find((x) => x.naam === 'Teens').go(); assert.deepStrictEqual([opDag(1), sp('Teens').gebruik, R().undoText, plek(0, 1).col], ['Teens', 'Tue', 'Teens is now every week on Tuesday', 'var(--k6)']);
  plek(0, 1).pick(); plek(0, 1).doelen.find((x) => x.dag === 'Saturday').go(); assert.deepStrictEqual([opDag(1), opDag(5)], ['Ouder & kind', 'Teens']); R().undo(); let pd2 = 0; plek(0, 1).start({}); plek(0, 3).over({ preventDefault() { pd2++; } }); plek(0, 3).drop({}); assert.deepStrictEqual([pd2, opDag(1), opDag(3)], [1, '', 'Teens']); R().undo();
  plek(0, 1).zet(tv('Ouder & kind')); assert.deepStrictEqual([opDag(1), R().undoText], ['Ouder & kind', 'Teens on Tuesday is now Ouder & kind']); R().undo(); plek(0, 1).weg(); assert.strictEqual(opDag(1), ''); R().undo();
  plek(0, 4).pick(); assert.ok(!plek(0, 4).doelen.some((x) => x.dag === 'Monday') && plek(0, 4).doelen.some((x) => x.dag === 'Thursday'));
  // The Day list moves a class without dragging, and names what it swaps with.
  plek(1, 0).pick(); assert.ok(plek(1, 0).doelen.some((x) => x.label === 'Wednesday · swap with Oly / Powerlift')); plek(0, 4).naarDag(tv('3')); assert.deepStrictEqual([opDag(3), opDag(4), R().undoText], ['50+', '', '50+ is now every week on Thursday']); R().undo();
  // Taking turns is a setting on both lessons, and ends on both.
  // A place shows both classes that take turns there; places never change each other.
  assert.deepStrictEqual([plek(1, 0).toon, plek(1, 2).toon, plek(0, 0).toon, plek(1, 0).metUitleg, plek(0, 0).metUitleg], ['Powerlift / Oly', 'Oly / Powerlift', '50+', 'One week Powerlift, the next week Oly.', 'Every week the same.']);
  plek(1, 0).zetN(tv('1')); assert.deepStrictEqual([plek(1, 0).toon, plek(1, 0).herhaalt, plek(1, 2).toon, R().undoText], ['Powerlift', false, 'Oly / Powerlift', 'Powerlift is now every week on Monday']); R().undo(); assert.strictEqual(plek(1, 0).toon, 'Powerlift / Oly');
  // Repeats every n weeks, with a class or nothing in between. Ouder & kind runs every three weeks.
  plek(0, 5).zetN(tv('3')); assert.deepStrictEqual([plek(0, 5).toon, plek(0, 5).herh, plek(0, 5).metUitleg, R().undoText, o.state.rooster['2,5']], ['Ouder & kind', '3 wk', 'Ouder & kind every 3 weeks, nothing in the weeks between.', 'Ouder & kind now repeats every 3 weeks on Saturday', { id: 'Ouder & kind', n: 3 }]);
  plek(0, 5).zetMet(tv('Buddy')); assert.deepStrictEqual([plek(0, 5).toon, plek(0, 5).herh, o.state.rooster['2,5']], ['Ouder & kind / Buddy', '3 wk', { id: 'Ouder & kind', n: 3, met: 'Buddy' }]); R().undo(); R().undo();
  plek(1, 0).zetMet(tv('')); assert.deepStrictEqual([plek(1, 0).toon, plek(1, 0).herh, o.state.rooster['3,0']], ['Powerlift', '2 wk', { id: 'Powerlift', n: 2 }]); R().undo();
  { const P = {}; require('vm').runInNewContext(fs.readFileSync(__dirname + '/plan-logic.js', 'utf8'), P); assert.deepStrictEqual([0, 1, 2, 3, 4].map((i) => P.beurt({ id: 'A', n: 3 }, i)), ['A', '', '', 'A', '']); assert.deepStrictEqual([0, 1].map((i) => P.beurt({ id: 'A', met: 'B' }, i)), ['A', 'B'], 'older data: every 2 weeks'); assert.deepStrictEqual([0, 1, 2].map((i) => P.beurt({ id: 'A', n: 3, met: 'B' }, i)), ['A', 'B', 'B']); }
  plek(0, 1).zetN(tv('2')); plek(0, 1).zetMet(tv('Oly')); assert.deepStrictEqual([plek(0, 1).metUitleg, plek(0, 1).toon, plek(0, 1).herh, R().undoText], ['One week Teens, the next week Oly.', 'Teens / Oly', '', 'Teens and Oly now take turns on Tuesday']); R().undo(); R().undo(); plek(1, 2).weg(); assert.strictEqual(plek(1, 0).toon, 'Powerlift / Oly', 'the other one stays as it is'); R().undo();
  // A rename keeps the place; a name that exists does not go through.
  tikS('Powerlift', 'setNaam', 'naamUit', 'Barbell'); assert.ok(opDag(0) === '50++Barbell' && sp('Barbell').gebruik === 'Mon or Wed' && plek(1, 2).toon === 'Oly / Barbell'); tikS('Barbell', 'setNaam', 'naamUit', '50+'); assert.ok(sp('Barbell')); tikS('Barbell', 'setNaam', 'naamUit', ' '); assert.ok(sp('Barbell')); sp('Barbell').setNaam(tv('buddy')); assert.strictEqual(sp('Barbell').naamHint, 'buddy already exists.');
  // Every hole of the new parts exists.
  o.state = {}; { const d = stuk('{{spRijen}}', 'You make an exception'); plek(1, 0).pick(); gaten('r', R().spRijen[0], d); gaten('c', plek(1, 0), d); gaten('o', Object.assign({ naam: 0, v: 0 }, plek(1, 0).doelen[0]), d); gaten('e', plek(1, 0).keuze[0], d); }
  // A WOD below the first row counts in the signals and in what is in use. It renames along.
  o.state = {}; plek(0, 1).pick(); keusS(plek(0, 1)).find((x) => x.naam === '8–15 LBS').go(); assert.deepStrictEqual([opDag(1), T0('8–15 LBS').gebruik, T0('8–15 LBS').wegDis], ['8–15 LBS', '9 weeks and every Tue', 'true']);
  assert.ok(R().rows[0].cells[0].dup && R().rows[0].cells[0].dupText.includes('Tuesday')); T0('8–15 LBS').setNaam(tv('Zwaar')); o.setState({ menu: null }); T0('8–15 LBS').pick(); T0('8–15 LBS').setNaam(tv('Zwaar')); T0('8–15 LBS').naamUit(); assert.strictEqual(opDag(1), 'Zwaar'); R().undo();
  plek(0, 1).zetN(tv('2')); plek(0, 1).zetMet(tv('50+')); assert.ok(R().rows[0].cells[0].dupText.includes('Tuesday') && !R().rows[1].cells[2].dupText.includes('Tuesday'), 'by turns: only the weeks it is there');
  // A lesson that does not count, or no lesson, can stand in the first row too.
  o.state = {}; const c1 = () => R().rows[0].cells[1]; c1().pick(); assert.deepStrictEqual(c1().opts.map((x) => x.v).slice(15), ['Buddy', '50+', 'Powerlift', 'Oly', 'Ouder & kind']); R().rows[0].cells[0].pick(); assert.deepStrictEqual(R().rows[0].cells[0].opts.map((x) => x.v).slice(15), ['Buddy', 'Ouder & kind']);
  c1().zet(tv('Powerlift')); assert.deepStrictEqual([rij(0)[1], sp('Powerlift').gebruik], ['Powerlift', '1 week and every Mon or Wed']); assert.ok(!c1().wissel.some((x) => x.dag === 'Monday' || x.dag === 'Wednesday') && c1().wissel.length === 4); plek(0, 1).pick(); assert.ok(!keusS(plek(0, 1)).some((x) => x.naam === 'Powerlift'));
  c1().zet(tv('No class')); assert.deepStrictEqual([c1().label, c1().col], ['No class', 'transparent']); R().undo(); assert.strictEqual(rij(0)[1], 'Powerlift');
  // Every lesson type shows a description: from its category and the strength switch, or the coach's own.
  o.state = {}; const TY = (n) => R().typen.find((x) => x.naam === n); assert.ok(R().typen.every((x) => x.uitToon && x.uitPh)); assert.strictEqual(TY('8–15 OLY').uitPh, 'Clean, jerk and snatch.');
  TY('8–15 OLY').setUit({ target: { value: ' Techniek eerst ' } }); TY('8–15 OLY').uitKlaar(); assert.strictEqual(TY('8–15 OLY').uitNu, 'Techniek eerst'); assert.strictEqual(TY('8–15 OLY').uitleg, 'Techniek eerst'); assert.strictEqual(R().undoText, 'Description of 8–15 OLY changed'); R().undo(); assert.strictEqual(TY('8–15 OLY').uitNu, ''); o.state = {};
  {
  // Setup headers: a count beside the title of a list, one filled New button on the right.
  const E = new (load('OpzetNieuw.dc.html').C)(), V = () => E.renderVals(), ob = load('OpzetNieuw.dc.html').body, val = (x) => ({ target: { value: x } });
  assert.deepStrictEqual([V().typSub, V().blokSub, V().evSub], ['20 classes', '5 cycles', '12 events']);
  assert.ok(['New class', 'New cycle', 'New event'].every((t) => new RegExp('class="b p"[^>]*>[^<]*<svg[\\s\\S]{0,400}?' + t).test(ob)), 'every New button is filled');
  assert.ok(!ob.includes('{{naarBlok}}') && ob.includes('They signal, they never block'), 'Rotation has no link to Cycles, Rules explains itself');
  // The bell is the last icon top right on every screen, with the same notices.
  for (const f of ['WeekNieuw', 'JaarNieuw', 'OpzetNieuw', 'WodsNieuw', 'BewegingenNieuw']) { const bd = load(f + '.dc.html').body; assert.ok(bd.includes('title="Notices"'), 'bell on ' + f); if (f === 'WeekNieuw' || f === 'JaarNieuw') assert.ok(bd.indexOf('aria-label="Export"') < bd.indexOf('title="Notices"'), 'export before the bell on ' + f); }
  assert.ok((ob.match(/title="Notices"/g) || []).length === 5, 'every section header of the Setup board has the bell');
  for (const f of ['OpzetNieuw', 'WodsNieuw', 'BewegingenNieuw']) { const P = new (load(f + '.dc.html').C)(); assert.deepStrictEqual([P.renderVals().attLabel, P.renderVals().bel.map((g) => g.kop)], ['Notices, 4', ['Coming up', 'Week 20, this week']], f); }
  const obE = load('OpzetNieuw.dc.html').body, stuk2 = (a, b) => obE.slice(obE.indexOf(a), obE.indexOf(b));
  // Events: every year on a date or a holiday, sorted on this year's date; a workout with a fixed day comes from Workouts, read-only.
  const naam = () => V().events.map((x) => x.naam), rij = (n) => V().events.find((x) => x.naam === n);
  assert.deepStrictEqual(V().events.map((x) => x.naam + ' ' + x.soort), ['New Year’s Day Closed', 'Easter Monday Closed', 'King’s Day Closed', 'Ascension Day Workout', 'Whit Monday Closed', '1 September From Workouts', '22 September From Workouts', '1 December Note', '5 December From Workouts', '24 December From Workouts', 'Christmas Day Closed', 'Boxing Day Closed']);
  assert.ok(rij('22 September').grijs && !rij('22 September').eigen && rij('Ascension Day').eigen, 'From Workouts is read-only');
  rij('Ascension Day').pick(); rij('Ascension Day').setWat(val('The Suus')); assert.deepStrictEqual([rij('Ascension Day').open, rij('Ascension Day').watT], [true, 'The Suus']);
  rij('Ascension Day').setVorm(val('datum')); rij('1 January').setDag(val('5')); rij('5 January').setMaand(val('5')); assert.ok(naam().indexOf('King’s Day') < naam().indexOf('5 May') && naam().indexOf('5 May') < naam().indexOf('Whit Monday') && !('datum' in rij('5 May')), 'a date sorts in, no year shown');
  // On a phone each event is two lines (when, then kind · workout); a closed day shows no dash there.
  assert.ok(obE.includes('class="t tv tl"') && /@media \(max-width:600px\)\{\.tl\{/.test(obE) && rij('New Year’s Day').wCls === 'leeg' && rij('1 December').wCls === '', 'Events fits a phone');
  rij('5 May').setVorm(val('feest')); rij('New Year’s Day').sluit();
  rij('Boxing Day').weg(); assert.deepStrictEqual([V().undoText, V().evSub], ['Boxing Day deleted', '11 events']); V().undo(); assert.strictEqual(V().evSub, '12 events');
  V().nieuwEvent(); assert.strictEqual(V().evSub, '13 events'); V().events.find((x) => x.open).sluit(); assert.strictEqual(V().evSub, '12 events', 'a new event left unchanged is dropped');
  // One side sheet edits an event: a row click opens it, delete sits at its bottom, Escape and the scrim close it. A row from Workouts opens Workouts.
  { const ev = stuk2('{{secMomenten}}', '{{secBlokken}}'); assert.ok(ev.includes('class="sheet"') && ev.includes('Delete event') && ev.includes('Open in Workouts') && !ev.includes('{{x.weg}}') && ev.includes('{{ev.weg}}'), 'sheet with delete, no delete in the row'); }
  assert.strictEqual(V().ev.open, false); rij('22 September').pick(); assert.strictEqual(V().ev.open, false, 'a Workouts row opens no sheet');
  rij('Christmas Day').pick(); assert.deepStrictEqual([V().ev.titel, V().ev.open, rij('Christmas Day').cls], ['Christmas Day', true, 'on klik']); V().ev.key({ key: 'Escape' }); assert.strictEqual(V().ev.open, false);
  V().nieuwEvent(); assert.strictEqual(V().ev.titel, 'New event'); V().ev.sluit();
  V().nieuwEvent(); V().events.find((x) => x.open).setWat(val('Order new jump ropes')); V().events.find((x) => x.open).sluit(); assert.ok(naam().filter((n) => n === '1 January').length === 1 && V().evSub === '13 events', 'a changed new event stays');
}
{
  // Every Setup record edits in the one side sheet: a click on the row or cell opens it, delete sits at its bottom, no delete in a row.
  const S = new (load('OpzetNieuw.dc.html').C)(), V = () => S.renderVals(), ob = load('OpzetNieuw.dc.html').body, go = (l) => V().secs.find((x) => x.label === l).go();
  assert.ok(!ob.includes('{{x.weg}}') && ['kl', 'ct', 'cel', 'spc', 'ev'].every((o) => ob.includes('{{' + o + '.titel}}')) && ob.includes('Delete class') && ob.includes('Delete category') && ob.includes('Remove class'), 'one sheet per kind, no delete in rows');
  go('Classes'); assert.strictEqual(V().kl.open, false); V().typen[0].pick(); assert.deepStrictEqual([V().kl.titel, V().kl.wegOff, V().kl.wegWaarom], ['0–3 INT', 'off', 'Still in the rotation']); V().kl.key({ key: 'Escape' }); assert.strictEqual(V().kl.open, false);
  V().cats[0].pick(); assert.strictEqual(V().ct.titel, V().cats[0].naam); V().ct.sluit(); assert.strictEqual(V().ct.open, false);
  go('Rotation'); V().rows[0].cells[0].pick(); assert.deepStrictEqual([V().cel.titel, V().cel.sub, V().cel.wissel.find((x) => x.j === 4).t], ['3–8 LBS on Monday', 'Week 1 of the rotation', 'Friday · swap with 0–3 INT']);
  V().cel.wisselNaar({ target: { value: '4' } }); assert.strictEqual(V().undoText, 'Week 1 of the rotation: 3–8 LBS on Monday swapped with 0–3 INT on Friday'); V().undo();
  V().spRijen[0].cellen[0].pick(); assert.deepStrictEqual([V().spc.titel, V().spc.open, V().cel.open], ['50+ on Monday', true, false]); V().spc.key({ key: 'Escape' }); assert.strictEqual(V().spc.open, false);
}
console.log('opzet checks passed');
}
{
  const o = new (load('WodsNieuw.dc.html').C)(); const R = () => o.renderVals(), wb = load('WodsNieuw.dc.html').body, val = (x) => ({ target: { value: x } });
  const naamVan = () => R().items.map((x) => x.naam), kies = (n) => R().items.find((x) => x.naam === n).pick();
  // A workout is a name, a text and free tags; the tags filter the list, a search finds a name.
  assert.deepStrictEqual(naamVan(), ['JADE', 'Jeroen BDay wod', 'Kerst WOD', 'Leaping fran', 'MURPH', 'Optimus Prime', 'Pietenwod', 'The Nova', 'The Suus', 'Woodline 9 jaarswod'], 'A to Z by name');
  assert.deepStrictEqual(R().filters.map((f) => f.label), ['All', 'Hero 4', 'Benchmark 2', 'Chipper 2', 'Holiday 2', 'Anniversary 1', 'Birthday 1'], 'one line: the most used tags first');
  assert.deepStrictEqual([R().hasMeer, R().meer.map((t) => t.label)], [true, ['Anniversary', 'Benchmark', 'Birthday', 'Chipper', 'Hero', 'Holiday', 'Partner', 'Team']], 'every tag behind More tags');
  R().toggleMeer(); R().meer.find((t) => t.label === 'Team').go(); assert.deepStrictEqual([R().meerOpen, R().filters.slice(-1)[0].label, R().filters.slice(-1)[0].on, R().items.map((x) => x.naam)], [false, 'Team 1', true, ['Woodline 9 jaarswod']], 'a tag from the menu joins the line'); R().filters[0].go();
  assert.ok(!R().setQ && !wb.includes('type="search"'), 'Workouts has no search, only the tag filter');
  assert.ok(['Place on a date', 'Make a 50+ version', 'Duplicate', '>Kind<', 'Scheduled', '{{startEdit}}', '{{klaar}}'].every((t) => !wb.includes(t)), 'no date to place, no kind, no extra menu, no Edit or Done');
  R().filters.find((f) => f.label === 'Birthday 1').go(); assert.deepStrictEqual([naamVan(), R().items[0].tagsT, R().items[0].jaarT], [['Jeroen BDay wod'], 'Birthday, Partner', '22 September']); R().filters[0].go();
  // One side sheet edits a workout, like Events: a row click opens it, everything saves at once, closing gives one undo.
  assert.ok(wb.includes('class="t tl"') && /<tr class="\{\{x\.cls\}\} klik" onClick="\{\{x\.pick\}\}">/.test(wb) && wb.includes('>Delete workout</button>'), 'a table that fits a phone, a sheet with delete at its bottom');
  assert.strictEqual(R().wd.open, false, 'nothing is open at first');
  kies('The Suus'); assert.deepStrictEqual([R().wd.open, R().wd.titel], [true, 'The Suus']); R().setText(val('For time\n100 burpees')); assert.strictEqual(R().cur.text, 'For time\n100 burpees', 'saved at once'); R().wd.sluit();
  assert.deepStrictEqual([R().wd.open, R().undoText], [false, 'The Suus changed']); R().undo(); kies('The Suus'); assert.ok(R().cur.text.startsWith('For time\n400 m run'));
  R().setNt(val('partner')); R().addTag(); assert.deepStrictEqual(R().cur.tags.map((t) => t.t), ['Hero', 'Chipper', 'Partner'], 'an existing tag keeps its spelling');
  R().flipJaar(); R().setDag(val('24')); R().setMaand(val('12')); assert.strictEqual(R().cur.jaarlijks, true); R().wd.key({ key: 'Escape' });
  const suus = () => R().items.find((x) => x.naam === 'The Suus');
  assert.deepStrictEqual([suus().tagsT, suus().jaarT, R().undoText], ['Hero, Chipper, Partner', '24 December', 'The Suus changed'], 'Escape closes, one undo'); R().undo(); assert.deepStrictEqual([suus().tagsT, suus().jaarT, suus().wCls], ['Hero, Chipper', '', 'leeg']);
  R().closeUndo(); kies('The Suus'); R().wd.sluit(); assert.strictEqual(R().undoShow, false, 'no change, no undo');
  kies('The Suus'); R().setNaam(val('')); assert.ok(R().naamFout, 'a workout needs a name'); R().wd.sluit(); assert.ok(naamVan().includes('The Suus'), 'an emptied name goes back');
  // New workout opens an empty sheet; the open tag filter becomes its first tag; without a name it is dropped.
  R().filters.find((f) => f.label === 'Birthday 1').go(); R().nieuw(); assert.deepStrictEqual([R().wd.open, R().wd.titel, R().cur.naam, R().cur.tags.map((t) => t.t), R().naamFout], [true, 'New workout', '', ['Birthday'], false]);
  R().setNaam(val('Ilse BDay wod')); R().flipJaar(); R().wd.sluit();
  assert.deepStrictEqual([R().undoText, naamVan(), R().filters[3].label], ['Ilse BDay wod added', ['Ilse BDay wod', 'Jeroen BDay wod'], 'Birthday 2']);
  R().nieuw(); assert.strictEqual(naamVan().length, 3); R().wd.sluit(); assert.deepStrictEqual(naamVan(), ['Ilse BDay wod', 'Jeroen BDay wod'], 'a new workout without a name is dropped when closed');
  kies('Ilse BDay wod'); R().wd.weg(); assert.deepStrictEqual([R().undoText, naamVan(), R().wd.open], ['Ilse BDay wod deleted', ['Jeroen BDay wod'], false]); R().undo(); assert.ok(naamVan().includes('Ilse BDay wod') && !R().wd.open);
  console.log('wods checks passed');
}
{
  const o = new (load('BewegingenNieuw.dc.html').C)(); const R = () => o.renderVals(), bb = load('BewegingenNieuw.dc.html').body;
  const rij = (n) => R().groups.flatMap((g) => g.rows).find((x) => x.naam === n), val = (x) => ({ target: { value: x } }), groep = (c) => R().groups.find((g) => g.cat === c).rows.map((x) => x.naam);
  // A word list: name, category, other spellings. Sorted, edited with the pencil, nothing to switch off.
  assert.deepStrictEqual([R().groups.map((g) => g.cat), R().cats.map((c) => c.label), R().count], [['Weightlifting', 'Gymnastics', 'Monostructural'], ['All', 'Weightlifting', 'Gymnastics', 'Monostructural'], '90 movements']);
  assert.ok(['{{r.les}}', 'Equipment', 'Substitute', 'Similar to', 'role="switch"'].every((t) => !bb.includes(t)), 'only name, category and spellings');
  assert.deepStrictEqual(groep('Monostructural'), ['assault bike', 'double unders', 'jumping jacks', 'row', 'run', 'shuttle sprints', 'singles', 'ski'], 'alphabetical');
  assert.ok(groep('Weightlifting').slice(0, 3).join() === 'back squat,barbell lunges,bench press');
  rij('row').pick(); assert.ok(rij('row').open && bb.includes('aria-label="Edit {{x.naam}}"'), 'the pencil opens the window');
  rij('row').on(); rij('row').setNaam(val('rowing')); rij('rowing').off(); assert.deepStrictEqual([R().undoText, groep('Monostructural').includes('rowing')], ['Name changed to rowing', true]);
  rij('rowing').setNaam(val('run')); assert.deepStrictEqual([rij('run') && R().groups.flatMap((g) => g.rows).filter((x) => x.naam === 'run').some((x) => x.hasNaamFout)], [true], 'a name that exists gets a warning');
  o.state = {}; rij('row').pick(); rij('row').setCat(val('Gymnastics')); assert.deepStrictEqual([R().undoText, groep('Gymnastics').includes('row')], ['row is now in Gymnastics', true]); R().undo();
  if (!rij('row').open) rij('row').pick(); o.setState({ nv: 'erg' }); rij('row').addOok(); assert.deepStrictEqual([R().undoText, rij('row').ookT], ['“erg” now counts as row', 'rower, roeien, erg']);
  o.setState({ nv: 'T2B' }); rij('row').addOok(); assert.strictEqual(rij('row').fout, '“T2B” already belongs to toes 2 bar.');
  rij('row').weg(); assert.ok(!rij('row') && R().count === '89 movements'); R().undo(); assert.ok(rij('row'));
  // New movement opens the same sheet as a row, empty, in the category on screen; closed without a name it is dropped.
  o.state = {}; R().cats.find((c) => c.label === 'Monostructural').go(); R().nieuwMv(); assert.deepStrictEqual([R().mv.open, R().mv.titel, R().mv.cat, R().mv.hasNaamFout], [true, 'New movement', 'Monostructural', false]); R().mv.sluit(); assert.deepStrictEqual([R().mv.open, R().count], [false, '90 movements']);
  R().nieuwMv(); R().mv.on(); R().mv.setNaam(val('sled push')); R().mv.off(); o.setState({ nv: 'prowler' }); R().mv.addOok(); R().mv.sluit();
  assert.deepStrictEqual([groep('Monostructural').includes('sled push'), rij('sled push').ookT, R().count, R().mv.open], [true, 'prowler', '91 movements', false]);
  R().nieuwMv(); R().mv.setNaam(val('Back Squat')); assert.deepStrictEqual([R().mv.hasNaamFout, R().mv.naamFout], [true, 'That name already belongs to back squat.']);
  R().mv.setCat(val('Gymnastics')); assert.ok(R().mv.open, 'a new category keeps the sheet open'); assert.ok(!bb.includes('{{nb.') && bb.includes('onClick="{{nieuwMv}}"'), 'no New popover');
  { const M = new (load('BewegingenNieuw.dc.html').C)(), MV = () => M.renderVals(); assert.ok(!bb.includes('{{x.weg}}') && bb.includes('Delete movement') && bb.includes('{{mv.titel}}')); const x0 = MV().groups[0].rows[0]; x0.pick(); assert.deepStrictEqual([MV().mv.open, MV().mv.titel], [true, x0.naam]); MV().mv.weg(); assert.ok(MV().undoText.endsWith(' deleted') && !MV().mv.open); }
  console.log('bewegingen checks passed');
}

{
  const o = new (load('JaarNieuw.dc.html').C)(); const R = () => o.renderVals();
  const W = (n) => R().cols.flatMap((c) => c.weeks).find((w) => w.nr === n);
  const ends = () => [15, 16, 22, 23, 33, 34, 43, 44, 50, 51].map((n) => n + ':' + (W(n).blok || W(n).blokLine.split(',')[0])).join(' ');
  assert.strictEqual(W(20).blokLine, 'Accessory, week 5 of 7');
  assert.strictEqual(W(22).blok, 'skipped', 'closed UBS day skips the week');
  assert.ok(W(22).blokLine.includes('Whit Monday'));
  assert.deepStrictEqual([W(23).blok, W(23).blokLine], ['', 'Accessory, week 7 of 7, 1 week later than planned'], 'the shift is in the hover, not in the label');
  assert.strictEqual(W(24).blok, '8-8-8-8-8 to 2-2-2-2-2'); assert.ok(W(24).mark);
  assert.strictEqual(W(34).blok, 'retest'); assert.strictEqual(W(51).blok, 'retest'); assert.ok(W(51).blokLine.endsWith(', retest, 1 week later than planned'));
  assert.ok(!('toggleMenu' in W(20)) && !load('JaarNieuw.dc.html').body.includes('Skip cycle week'), 'a week row has no menu, a click opens the week');
  // The year only draws what the week decided: a skipped week, or a closed day counted as cycle week anyway.
  o.state = { force: [22] };
  assert.strictEqual(W(22).blok, ''); assert.strictEqual(W(33).blok, 'retest'); assert.strictEqual(W(23).blok, '8-8-8-8-8 to 2-2-2-2-2');
  o.state = { skip: [20] };
  assert.strictEqual(W(20).blok, 'skipped');
  assert.strictEqual(W(24).blok, ''); assert.deepStrictEqual([W(52).blok, W(52).blokLine.endsWith('2 weeks later than planned')], ['retest', true]); assert.strictEqual(R().over, false);
  o.state = { skip: [20, 21, 25, 30] };
  assert.strictEqual(R().over, true); assert.ok(R().overText.startsWith('Pull-up cycle now runs to week 2 of 2027'));
  assert.deepStrictEqual([R().cycChip, R().attN, R().attOpen, R().bel.map((g) => g.kop)], ['5 cycles in 2026', 5, false, ['The year', 'Coming up', 'Week 20, this week']]); R().toggleAtt(); assert.deepStrictEqual([R().attOpen, R().attLabel, R().attLeeg], [true, 'Notices, 5', false], 'the notices open from the bell');
  R().bel[1].items[1].fix(); assert.deepStrictEqual([R().bel[1].items[1].fixLabel, o.state.wk], ['Open week 22', 22], 'Open week 20 tells the week which week to open'); assert.ok(load('JaarNieuw.dc.html').body.includes('aria-label="{{attLabel}}" title="Notices"'), 'the bell is in the header');
  {
  // A cycle with two classes a week takes the first two with room, never INT. The class the coach picked himself in week 20 wins.
  const B = new Function(fs.readFileSync(__dirname + '/plan-logic.js', 'utf8') + fs.readFileSync(__dirname + '/blok-logic.js', 'utf8') + ';return { BL, blokDagen, tplOf, typeVan, metKracht, DG };')(), pu = B.BL.find((x) => x.n === 'Pull-up cycle');
  for (let w = 46; w <= 51; w++) { const l = B.blokDagen(pu, w), kan = [0, 1, 2, 3, 4].filter((i) => B.metKracht(B.tplOf(w)[i])); assert.deepStrictEqual(l, kan.slice(0, 2)); assert.ok(l.every((i) => B.typeVan(B.tplOf(w)[i]).cat !== 'INT')); }
  const ac = B.BL.find((x) => x.n === 'Accessory'); assert.deepStrictEqual([19, 20, 21].map((w) => B.blokDagen(ac, w).map((i) => B.DG[i]).join()), ['Mon', 'Fri', 'Mon']);
  // A cycle in every class with room has three a week here.
  const pw = B.BL.find((x) => x.n === 'Powerblock 5RM'); for (let w = 35; w <= 44; w++) { const l = B.blokDagen(pw, w); assert.strictEqual(l.length, 3); assert.ok(l.every((i) => B.metKracht(B.tplOf(w)[i]))); }
}
console.log('jaar checks passed');
}

// Recognition: the same table and rules in Week, Workouts and Movements.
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
  assert.deepStrictEqual(D('wo').asks.map((a) => a.kop), ['“burpess 2 target”']); assert.strictEqual(D('wo').askText, '1 movement');
  assert.ok(!D('wo').bew.includes('burp')); assert.strictEqual(D('ma').hasAsks, false);
  assert.ok(!r().warns.some((w) => /burpess|sandbag/.test(w.title + w.text)), 'unknown pieces are not warnings');
  let a = box('wo.wod', 'burpess 2 target'); assert.strictEqual(a.fixLabel, 'Correct to burpees 2 target');
  for (const k of [...new Set((body.match(/\{\{\s*a\.\w+\s*\}\}/g) || []).map((h) => h.replace(/[{}\s]/g, '').split('.')[1]))]) assert.ok(k in a, 'ask hole ' + k);
  a.fix(); assert.ok(text(ID('wo.wod')).includes('10 burpees 2 target')); assert.ok(D('wo').bew.includes('burpees 2 target')); assert.strictEqual(D('wo').hasAsks, false);
  r().undo(); assert.ok(text(ID('wo.wod')).includes('burpess')); assert.strictEqual(D('wo').hasAsks, true);
  box('vr.50', 'sandbag carry').same({ target: { value: 'lunges' } });
  assert.strictEqual(r().undoText, '“sandbag carry” now counts as lunges'); assert.ok(text(ID('vr.50')).includes('sandbag carry'), 'text stays as typed'); assert.strictEqual(D('vr').hasAsks, false);
  const typ = (id, t) => { ID(id).edit(); ID(id).focus(); ID(id).setDraft({ target: { value: t, selectionStart: t.length } }); };
  typ('za.wod', '20 Sandbag carries\n20 sandbag carry'); ID('za.wod').blur(); assert.ok(D('za').bew.includes('lunges'), 'an answer holds on every day');
  fresh(); box('vr.50', 'sandbag carry').nieuw(); typ('za.wod', '20 sandbag carry'); ID('za.wod').blur(); assert.strictEqual(D('za').bew, 'sandbag carry');
  fresh(); box('vr.50', 'sandbag carry').plat(); assert.strictEqual(D('vr').hasAsks, false); typ('za.wod', '20 sandbag carry'); assert.strictEqual(D('za').bew, 'Nothing yet');
  r().undo(); assert.strictEqual(D('vr').hasAsks, true);

  // The weekly limit now sees every spelling.
  fresh(); typ('za.wod', '3 rounds\n15 Pushups'); ID('za.wod').blur();
  const pu = r().warns.find((w) => w.title.startsWith('Push ups')); assert.strictEqual(pu.title, 'Push ups are on 4 days');

  // Tab takes the first suggestion, typing on ignores it.
  fresh(); typ('za.wod', '21 thr'); assert.strictEqual(ID('za.wod').hasSug, true);
  let stopped = 0; ID('za.wod').key({ key: 'Tab', preventDefault() { stopped++; } }); assert.strictEqual(stopped, 1); assert.strictEqual(ID('za.wod').draft, '21 thrusters'); assert.strictEqual(ID('za.wod').hasSug, false);
  ID('za.wod').key({ key: 'Tab', preventDefault() { stopped++; } }); assert.strictEqual(stopped, 1, 'Tab leaves the field when there is nothing to accept');
  typ('za.wod', '21 thrxyz'); assert.strictEqual(ID('za.wod').draft, '21 thrxyz');

  // WODsmith only proposes movements it knows.
  const src = fs.readFileSync(__dirname + '/week-logic.js', 'utf8'), pool = src.slice(src.indexOf('var POOL = {'), src.indexOf('var poolOf'));
  for (const lit of pool.match(/'(?:[^'\\]|\\.)*'/g)) assert.deepStrictEqual(vraagt(lit.slice(1, -1).replace(/\\n/g, '\n')), [], lit);

  // Workouts asks the same question.
  const w = new (load('WodsNieuw.dc.html').C)(), V = () => w.renderVals();
  V().items.forEach((it, i) => { V().items[i].pick(); assert.strictEqual(V().hasAsks, false, V().cur.naam); V().wd.sluit(); });
  V().items[1].pick(); V().setText({ target: { value: '21 trusters\n10 pull ups', selectionStart: 3 } });
  assert.strictEqual(V().asks[0].fixLabel, 'Correct to thrusters'); V().asks[0].fix(); assert.strictEqual(V().cur.text, '21 thrusters\n10 pull ups'); assert.strictEqual(V().hasAsks, false);

  // Movements: spellings per movement, each with one owner.
  const b = new (load('BewegingenNieuw.dc.html').C)(), B = () => b.renderVals(), rij = (n) => { B().cats[0].go(); for (const g of B().groups) for (const x of g.rows) if (x.naam === n) return x; };
  rij('toes 2 bar').pick(); const P = () => rij('toes 2 bar'); assert.deepStrictEqual(P().ook.map((x) => x.t), ['T2B', 'TTB']);
  const voeg = (t) => { P().setNv({ target: { value: t } }); P().addOok(); };
  voeg('toes to rig'); assert.ok(P().ook.some((x) => x.t === 'toes to rig')); assert.strictEqual(P().nv, '');
  voeg('HRPU'); assert.strictEqual(P().fout, '“HRPU” already belongs to push ups.'); voeg('Toes-2-bar'); assert.strictEqual(P().fout, '“Toes-2-bar” already counts as toes 2 bar.');
  P().ook[0].weg(); assert.ok(!P().ook.some((x) => x.t === 'T2B')); B().undo(); assert.ok(P().ook.some((x) => x.t === 'T2B'));
  B().setQ({ target: { value: 'hrpu' } }); assert.deepStrictEqual(B().groups.map((g) => g.rows.map((x) => x.naam)), [['push ups']]);
  console.log('recognition checks passed');
}

// Week check: every rule from Setup, for every movement.
{
  const typ = (id, t) => { ID(id).edit(); ID(id).focus(); ID(id).setDraft({ target: { value: t, selectionStart: t.length } }); ID(id).blur(); };
  const W = (re) => r().warns.find((w) => re.test(w.title));
  fresh(); for (const d of ['ma', 'wo', 'za', 'zo']) typ(d + '.wod', '5 rounds\n20 ' + (d === 'za' ? 'wall-balls' : 'wallballs') + '\n10 sit ups');
  const wb = W(/^Wallballs/); assert.strictEqual(wb.title, 'Wallballs are on 4 days'); assert.strictEqual(wb.text, 'Monday, Wednesday, Saturday and Sunday. Your rule is at most 2.');
  assert.strictEqual(wb.fixLabel, 'Suggest goblet squats on Sunday'); wb.fix(); assert.strictEqual(ID('zo.wod').propText, '5 rounds\n20 goblet squats\n10 sit ups');
  assert.strictEqual(W(/^Sit ups/).fixLabel, 'Get a suggestion for Sunday'); assert.ok(ID('ma.wod').lines[1].segs.some((g) => g.cls === 'u' && g.t === 'wallballs'), 'marked in the text');
  fresh(); for (const d of ['ma', 'wo']) typ(d + '.wod', '5 rounds\n20 wallballs'); assert.ok(!W(/^Wallballs/), 'two days is fine');
  fresh(); zetT('di', '8–15 LBS');
  const f = W(/^LBS/); assert.strictEqual(f.title, 'LBS is on two days'); assert.strictEqual(f.text, 'Tuesday and Wednesday. GYM is missing. Your rule is each one once.'); assert.strictEqual(f.fixLabel, 'Make Tuesday 8–15 GYM');
  f.fix(); assert.strictEqual(D('di').label, '8–15 GYM'); assert.strictEqual(lesOp(1, 'di').custom, false); assert.ok(!W(/^LBS/));
  fresh(); assert.ok(!W(/ days$/) || !/^(LBS|UBS|GYM|OLY|INT)/.test(W(/ days$/).title), 'Ascension Day may cost INT');
  // Swapping whole days keeps the rhythm, so no rule fires.
  const n0 = r().warns.map((w) => w.title); sleep(1, 'wo', 1, 'vr'); assert.deepStrictEqual(r().warns.map((w) => w.title), n0);

  // The coach's own week of 14 September raises nothing but the 50+ follow-up.
  fresh(); const P = { ma: ['LBS', '8–15'], di: ['INT', '0–3'], wo: ['UBS', '8–15'], do: ['GYM', '3–8'], vr: ['OLY', '15–25'] };
  const T = { ma: 'Deadlift\n4x5-6at 5RM+3/5kg\n12 min amrap\n10 DB snatches L\n10 wallballs', di: 'budy up\n20 min amrap\n10 cal row\n10 burp o row', wo: 'backsquat\n4x6-7 at 5RM\nFran\n21-15-9\nthrusters 40/30\npull ups', do: 'bench press\n10 min amrap\n48 DU\n24 Air squats\n12 Push ups', vr: 'For time\n100 p cleans 60/40\n5 burp o/ bar EMOM', za: 'RACEDAY\n800m run\n80 wallballs\n80 USA KB swings\n80 burpee broad jumps', zo: '20 min amrap\n20 cal something\n20 power snatches 50/35\n20 bj over' };
  for (const k in P) { zetT(k, P[k][1] + ' ' + P[k][0]); } for (const k in T) typ(k + '.wod', T[k]);
  assert.deepStrictEqual(r().warns.map((w) => w.title), []);
  assert.strictEqual(ID('ma.wod').naam, '', 'JADE is gone'); assert.strictEqual(ID('do.wod').status, 'Confirmed', 'MURPH is gone');

  // A named WOD keeps its name while something of it is left.
  fresh(); typ('ma.wod', '3 RFT\n20 DB C&J\n20 DB squats\n20 push ups'); assert.strictEqual(ID('ma.wod').status, 'Saved workout JADE, changed');
  typ('ma.wod', 'For time\n100 wallballs'); assert.strictEqual(ID('ma.wod').status, 'Confirmed'); assert.strictEqual(r().undoText, 'JADE is replaced by your own workout');
  r().undo(); assert.strictEqual(ID('ma.wod').naam, 'JADE'); assert.strictEqual(text(ID('ma.wod')), '3 RFT\n20 DB C&J\n20 DB squats\n20 push ups');
  fresh(); typ('do.wod', '800 m run\n50 pull ups\n100 push ups'); zetT('do', '8–15 GYM'); assert.strictEqual(ID('do.wod').status, 'Event Ascension Day, changed');

  // After a swap the long pieces are named by their new day, and 50+ raises nothing.
  fresh(); sleep(1, 'ma', 1, 'vr'); assert.ok(!W(/^50/));
  assert.strictEqual(W(/^Two long/).text, 'Thursday (MURPH) and Friday. Your rule is one.'); assert.strictEqual(W(/^Two long/).fixLabel, 'Make Friday 8–15 OLY');
  W(/^Two long/).fix(); assert.ok(!W(/^(Two long|LBS|UBS|GYM|OLY|INT|Friday is)/), 'one fix, no new warning');

  // Parts: "+ Deel" under every lesson that has something in it. An empty new part leaves nothing behind.
  fresh(); assert.deepStrictEqual(DAG.map((k) => cel(1, k).kanDeel), [true, true, true, true, true, false, true]); assert.ok(cel(2, 'ma').kanDeel && !cel(2, 'di').kanDeel, 'other lessons too');
  const dl = (k, n) => D(k).parts[n], tikDeel = (q, t) => { q().setDraft({ target: { value: t, selectionStart: t.length } }); q().blur(); }, orde = (k) => D(k).parts.map((q) => (q.isProp ? q.propText : q.naam || text(q)).split('\n')[0]);
  cel(1, 'wo').voegDeel(); assert.deepStrictEqual([D('wo').parts.length, cel(1, 'wo').kanDeel, state(dl('wo', 1))], [2, false, 'bewerken']);
  let foc = 0; const el = { value: '', a: {}, getAttribute(k) { return this.a[k]; }, setAttribute(k, x) { this.a[k] = x; }, focus() { foc++; }, setSelectionRange() {} }; dl('wo', 1).af(el); dl('wo', 1).af(el); ID('zo.wod').af({ removeAttribute() {} }); assert.strictEqual(foc, 1, 'opens with the caret in the field, once');
  dl('wo', 1).blur(); assert.deepStrictEqual([D('wo').parts.length, r().undoShow, cel(1, 'wo').kanDeel], [1, false, true], 'nothing typed, nothing left');
  // Type, order, undo.
  cel(1, 'wo').voegDeel(); tikDeel(() => dl('wo', 1), '**Skill**\n10 strict toes 2 bar'); assert.deepStrictEqual([D('wo').parts.map((q) => q.label), dl('wo', 1).status, r().undoText, D('wo').blok], [['Part 1', 'Part 2'], 'Confirmed', 'Part 2 on Wednesday changed', 'None']);
  assert.deepStrictEqual([dl('wo', 0).hoogDis, dl('wo', 0).laagDis, dl('wo', 1).hoogDis, dl('wo', 1).laagDis], ['true', 'false', 'false', 'true']); dl('wo', 1).hoger(); assert.deepStrictEqual(orde('wo'), ['Skill', '3 x 8 min amrap']); r().undo(); assert.deepStrictEqual(orde('wo'), ['3 x 8 min amrap', 'Skill']); dl('wo', 0).lager(); assert.strictEqual(orde('wo')[0], 'Skill');
  assert.ok(D('wo').bew.includes('toes 2 bar')); assert.deepStrictEqual(dl('wo', 0).lines[0].segs.map((g) => g.t + g.cls), ['Skillvet'], 'bold without the stars');
  // A swap takes all parts along, also to a free day and for another lesson.
  sleep(1, 'wo', 1, 'za'); assert.deepStrictEqual([orde('za'), D('wo').parts.length, state(dl('wo', 0))], [['Skill', '3 x 8 min amrap'], 1, 'leeg']); r().undo();
  cel(2, 'ma').voegDeel(); tikDeel(() => D('ma').lessen[1], 'Deadlift 5 x 5'); assert.deepStrictEqual(D('ma').lessen.map((q) => q.label), ['50+, part 1', '50+, part 2', 'Powerlift']); assert.strictEqual(r().undoText, 'Part 2 of 50+ on Monday changed');
  lesOp(2, 'ma').wissel(); D('ma').lessen[0].targets.find((x) => x.sub === 'Wednesday').go(); assert.ok(text(D('wo').lessen[1]) === 'Deadlift 5 x 5' && D('ma').lessen.length === 2 && r().undoText === '50+ on Monday swapped with 50+ on Wednesday');
  // One part moves on its own and joins what is there.
  D('wo').lessen[1].toggleMove(); D('wo').lessen[1].setDeel(); assert.deepStrictEqual(D('wo').lessen[1].targets[0].naam + ' ' + D('wo').lessen[1].targets[0].sub, '50+ Monday, add'); D('wo').lessen[1].targets[0].go(); assert.strictEqual(text(D('ma').lessen[1]), 'Deadlift 5 x 5'); assert.strictEqual(D('wo').lessen.length, 2);
  dl('wo', 0).toggleMove(); assert.deepStrictEqual(dl('wo', 0).targets.slice(0, 7).map((x) => x.naam + ' ' + x.sub), ['15–25 OLY Monday, add', '8–15 GYM Tuesday, add', 'Ascension Day Thursday, add', '8–15 UBS Friday, add', '25–45 Saturday, empty', 'Buddy Sunday, add', '50+ Monday, add']); dl('wo', 0).targets[4].go(); assert.deepStrictEqual([orde('za'), orde('wo')], [['Skill'], ['3 x 8 min amrap']]); r().undo();
  // Wis removes an added part, undo brings it back in its place. A wiped first part hides while another part is there.
  dl('wo', 0).wis(); assert.deepStrictEqual([orde('wo'), r().undoText], [['3 x 8 min amrap'], 'Part 1 on Wednesday cleared']); r().undo(); assert.deepStrictEqual(orde('wo'), ['Skill', '3 x 8 min amrap']); dl('wo', 1).wis(); assert.deepStrictEqual(orde('wo'), ['Skill']); assert.strictEqual(dl('wo', 0).label, 'Workout');
  dl('wo', 0).wis(); assert.strictEqual(state(dl('wo', 0)), 'leeg', 'a lesson always keeps a place to type');
  // Every part takes a proposal or an own WOD, never the same text twice; only a block part does not.
  fresh(); cel(1, 'wo').voegDeel(); dl('wo', 1).regen(); assert.ok(dl('wo', 1).isProp && dl('wo', 1).propText !== text(dl('wo', 0))); dl('wo', 1).accept(); assert.strictEqual(state(dl('wo', 1)), 'vast'); cel(1, 'wo').voegDeel(); dl('wo', 2).regen(); assert.notStrictEqual(dl('wo', 2).propText, text(dl('wo', 1))); dl('wo', 2).reject(); assert.strictEqual(D('wo').parts.length, 2);
  cel(1, 'wo').voegDeel(); dl('wo', 2).togglePick(); dl('wo', 2).blur(); assert.strictEqual(D('wo').parts.length, 3, 'the list stays open'); dl('wo', 2).eigen.find((e) => e.naam === 'The Nova').go(); assert.strictEqual(dl('wo', 2).status, 'Saved workout The Nova');
  cel(1, 'wo').voegDeel(); dl('wo', 3).togglePick(); r().rootKey({ key: 'Escape' }); assert.strictEqual(D('wo').parts.length, 3, 'closing the list drops the empty part');
  // The weekly maximum counts an added part, and the fix opens it.
  fresh(); for (const k of ['di', 'wo']) typ(k + '.wod', '20 devil presses'); cel(1, 'vr').voegDeel(); tikDeel(() => dl('vr', 2), '10 devil presses'); const dv = W(/^Devil/); assert.ok(dv && dv.fixLabel.startsWith('Get a suggestion')); typ('wo.wod', '20 lunges'); cel(1, 'zo').voegDeel(); tikDeel(() => dl('zo', 1), '10 devil presses'); typ('di.wod', '20 lunges'); cel(1, 'ma').voegDeel(); tikDeel(() => dl('ma', 1), '10 devil presses'); assert.strictEqual(W(/^Devil/).fixLabel, 'Edit part 2 on Sunday'); W(/^Devil/).fix(); assert.ok(dl('zo', 1).isEd);
  // Away with the whole lesson, its proposals included.
  fresh(); cel(2, 'ma').voegDeel(); D('ma').lessen[1].regen(); lesOp(2, 'ma').weg(); assert.deepStrictEqual([D('ma').lessen.length, r().undoText], [1, '50+ on Monday removed']); r().acceptAll(); r().undo();
  // The block part and the coach's parts in one lesson.
  fresh(); cel(1, 'vr').voegDeel(); tikDeel(() => dl('vr', 2), 'Cooldown'); assert.deepStrictEqual(D('vr').parts.map((q) => q.label + ', ' + q.status), ['Part 1, Cycle Accessory', 'Part 2, Suggestion', 'Part 3, Confirmed']); assert.strictEqual(dl('vr', 0).menuLabel, 'Actions for cycle Accessory on Friday');
  // Dragging a part: higher or lower in its lesson, or to the place in another lesson where the line shows.
  fresh(); const muis = (boven) => ({ clientY: boven ? 1 : 99, currentTarget: { getBoundingClientRect: () => ({ top: 0, height: 100 }) }, n: 0, preventDefault() { this.n++; }, stopPropagation() {} }), sleepD = (van, naar, boven) => { van().deelStart({}); const e = muis(boven); naar().deelOver(e); const cls = naar().partCls; naar().deelDrop(muis(boven)); return [cls.replace(/^part( prop)?/, '').trim(), e.n]; };
  cel(1, 'wo').voegDeel(); tikDeel(() => dl('wo', 1), 'Skill'); assert.deepStrictEqual(sleepD(() => dl('wo', 1), () => dl('wo', 0), true), ['voor', 1]); assert.deepStrictEqual([orde('wo'), r().undoText, dl('wo', 0).partCls], [['Skill', '3 x 8 min amrap'], 'Part 2 on Wednesday moved', 'part']); r().undo(); assert.strictEqual(orde('wo')[1], 'Skill');
  assert.deepStrictEqual(sleepD(() => dl('wo', 1), () => dl('wo', 0), false), ['', 0], 'no line where nothing changes'); assert.strictEqual(dl('wo', 1).partCls, 'part');
  assert.deepStrictEqual(sleepD(() => dl('wo', 1), () => dl('zo', 0), true), ['voor', 1]); assert.deepStrictEqual([orde('zo'), orde('wo'), r().undoText], [['Skill', 'Buddy up'], ['3 x 8 min amrap'], 'Part 2 on Wednesday moved to Sunday']); r().undo(); assert.deepStrictEqual([orde('zo').length, orde('wo').length], [1, 2]);
  // To another row, to an empty day, and next to the parts of a lesson.
  sleepD(() => dl('wo', 1), () => D('ma').lessen[0], false); assert.deepStrictEqual(D('ma').lessen.slice(0, 2).map((q) => text(q).split('\n')[0]), ['20 min amrap, buddy up', 'Skill']); r().undo();
  assert.deepStrictEqual(sleepD(() => dl('wo', 0), () => dl('za', 0), true), ['hier', 1]); assert.deepStrictEqual([orde('za'), orde('wo')], [['3 x 8 min amrap'], ['Skill']]); r().undo();
  dl('wo', 1).deelStart({}); cel(1, 'di').dragOver(muis()); assert.strictEqual(dl('di', 0).partCls, 'part prop na'); cel(1, 'di').drop(muis()); assert.deepStrictEqual([D('di').parts.length, orde('di')[1]], [2, 'Skill']); r().undo();
  dl('wo', 1).deelStart({}); const leeg = muis(); cel(2, 'di').dragOver(leeg); cel(2, 'di').drop(muis()); assert.deepStrictEqual([leeg.n, orde('wo').length], [0, 2], 'no lesson there, nothing happens');
  // A block part stays a block part: not into 50+, and the year still counts its week.
  assert.deepStrictEqual(sleepD(() => dl('vr', 0), () => D('vr').lessen[0], true), ['', 0]); sleepD(() => dl('vr', 0), () => dl('zo', 0), true); assert.deepStrictEqual([D('zo').parts.map((q) => q.status), D('zo').blok, D('vr').blok, D('vr').parts.length], [['Cycle Accessory', 'Confirmed'], 'Accessory, week 5 of 7', 'None', 1]); assert.strictEqual(blokIn(21), 'Accessory, week 6 of 7'); naarWeek(20);
  fresh(); sleepD(() => dl('vr', 0), () => dl('vr', 1), false); assert.deepStrictEqual(D('vr').parts.map((q) => q.status), ['Suggestion', 'Cycle Accessory']);
  // While typing, the mouse selects text and does not drag. A lesson keeps its own drag.
  ID('wo.wod').edit(); assert.strictEqual(ID('wo.wod').deelSleep, 'false'); ID('wo.wod').blur(); assert.strictEqual(ID('wo.wod').deelSleep, 'true'); lesOp(1, 'wo').dragStart({}); ID('zo.wod').deelOver(muis()); cel(1, 'zo').drop(EV); assert.strictEqual(D('zo').label, '3–8 LBS');
  // Copy and export take all parts, in the same order. WhatsApp bold has one star.
  fresh(); cel(2, 'wo').voegDeel(); tikDeel(() => D('wo').lessen[1], '**Skill:** box jumps'); D('wo').lessen[1].hoger(); r().openExp(); assert.ok(r().exText.includes(',50+,"Skill: box jumps\n\n3 x 5 min amrap')); r().sluit();
  D('wo').lessen[0].kopie(); r().setNaar({ target: { value: '29' } }); assert.strictEqual(r().kopLabel, 'Copy 1 class'); r().kopieer(); assert.deepStrictEqual(D('wo').lessen.slice(0, 2).map((q) => text(q).split('\n')[0]), ['Skill: box jumps', '3 x 5 min amrap']); r().undo(); assert.strictEqual(state(D('wo').lessen[0]), 'leeg'); assert.strictEqual(D('wo').lessen.length, 2); naarWeek(20); assert.strictEqual(D('wo').lessen.length, 3, 'the source keeps its parts');

  // Bold: recognition looks through it, a fix keeps it, Ctrl+B switches it.
  const M = new Function(fs.readFileSync(__dirname + '/moves-logic.js', 'utf8') + ';return { segsOf, zetVet, zetMark, zetLijst, swapIn, movesIn, asksIn, voorApp };')(), seg = (l) => M.segsOf(l, {}, (x) => (x.vraag ? 'q' : 'u'), () => () => {}).segs.map((g) => g.t + (g.cls ? '<' + g.cls + '>' : '')).join('|');
  for (const [l, w] of [['**Skill**', 'Skill<vet>'], ['10 **push ups** rustig', '10 |push ups<q vet>| rustig<q>'], ['**10 push ups**', '10 <vet>|push ups<u vet>'], ['5 * 5 **', '5 * 5 **'], ['a **b c** d **e**', 'a |b c<vet>| d |e<vet>'], ['', ' ']]) assert.strictEqual(seg(l), w, l);
  assert.deepStrictEqual([M.movesIn('**20 Push-ups**', {}), M.asksIn('20 **burpess 2 target**', {})[0].vraag, M.swapIn('**10 trusters** nu\n10 **trusters**', {}, (x) => x.vraag, 'thrusters')], [['push ups'], 'burpess 2 target', '**10 thrusters**\n10 **thrusters**']);
  for (const [t, s, e, w] of [['Skill nu', 0, 5, '**Skill** nu'], ['**Skill** nu', 2, 7, 'Skill nu'], ['**Skill** nu', 0, 9, 'Skill nu'], ['Skill nu', 2, 2, '**Skill** nu'], ['een\n\ntwee', 0, 9, '**een**\n\n**twee**'], ['**een**\n**twee**', 0, 16, 'een\ntwee']]) assert.strictEqual(M.zetVet(t, s, e).text, w);
  // Italic, struck and lists: the same toggles as bold, shown without the marks, read as movements, and written for WhatsApp.
  assert.deepStrictEqual([M.zetMark('20 burpees', 3, 10, '_').text, M.zetMark('20 _burpees_', 4, 11, '_').text, M.zetMark('a b', 0, 3, '~~').text], ['20 _burpees_', '20 burpees', '~~a b~~']);
  assert.deepStrictEqual([M.zetLijst('a\nb\nc', 0, 5, 'num').text, M.zetLijst('1. a\n2. b', 0, 9, 'num').text, M.zetLijst('1. a\nb', 0, 6, 'bol').text, M.zetLijst('x', 1, 1, 'bol')], ['1. a\n2. b\n3. c', 'a\nb', '- a\n- b', { text: '- x', s: 3, e: 3 }]);
  assert.deepStrictEqual([seg('- _20 burpees_'), seg('~~run~~ row'), M.movesIn('_20 burpees_\n~~400 m run~~', {}), M.voorApp('**A** _b_ ~~c~~')], ['• |20 <schuin>|burpees<u schuin>', 'run<u door>| |row<u>', ['burpees', 'run'], '*A* _b_ ~c~']);
  fresh(); ID('wo.wod').edit(); let stop = 0; ID('wo.wod').key({ key: 'b', ctrlKey: true, preventDefault() { stop++; }, target: { selectionStart: 0, selectionEnd: 15, setSelectionRange() {}, focus() {} } }); assert.deepStrictEqual([stop, ID('wo.wod').draft.split('\n')[0]], [1, '**3 x 8 min amrap**']);

  // A proposal stays within the limit when it can.
  fresh(); ID('za.wod').regen(); assert.ok(state(ID('za.wod')) === 'voorstel' && !r().warns.some((w) => /^(Run|Row|Wallballs) /.test(w.title)), 'own proposal breaks no rule');

  // Year and Setup agree with Week and with each other.
  fresh(); const B = new Function(fs.readFileSync(__dirname + '/plan-logic.js', 'utf8') + fs.readFileSync(__dirname + '/blok-logic.js', 'utf8') + ';return { WEEK20, T, layout, wekenTekst, tplOf };')();
  const dag = (d) => { const s = d.parts.map(state); return s.includes('voorstel') ? 'voorstel' : s.includes('leeg') ? 'leeg' : 'vast'; };
  assert.deepStrictEqual(B.WEEK20, r().days.map(dag), 'week 20 in Jaar is week 20 in Week');
  r().days.forEach((d, i) => { if (!d.pin) assert.strictEqual(d.label, B.tplOf(20)[i]); });
  const jy = new (load('JaarNieuw.dc.html').C)(), oz = new (load('OpzetNieuw.dc.html').C)(); const J = jy.renderVals(), wk = J.cols.flatMap((c) => c.weeks);
  assert.deepStrictEqual([J.pubText, J.pubKan, J.pubKnop], ['21 of 53 weeks confirmed, 19 published', true, 'Publish all weeks']); assert.strictEqual(wk[19].lines[5].t, '25–45, empty');
  oz.renderVals().blocks[2].pick(); const bl = oz.renderVals().blk; assert.strictEqual(bl.weken, 'Week 24 to 34 (11 weeks)'); assert.strictEqual(bl.gepland, 'Week 23 to 33. Pushed back by Whit Monday in week 22.');
  assert.deepStrictEqual(bl.rows.map((x) => x.wk), ['24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34']);
  assert.ok(wk[23].blok.startsWith('8-8-8-8-8') && wk[33].blok.startsWith('retest'));
  oz.renderVals().blocks[1].pick(); assert.strictEqual(oz.renderVals().blk.weken, 'Week 16 to 23, without 22 (7 weeks)');
  oz.renderVals().blocks[0].pick(); assert.strictEqual(oz.renderVals().blk.later, false);
  for (const c of oz.renderVals().rows.flatMap((x) => x.cells)) if (c.label === '0–3 INT') assert.strictEqual(c.col, 'var(--int)');
  console.log('week check rules passed');

  // A new cycle lands after the last one and opens in the side sheet, like every New in Setup; closed unchanged, it is dropped.
  const O = () => oz.renderVals(), val = (x) => ({ target: { value: x } }), tik = (q, x) => { q().zet(val(x)); q().uit(); }, wk4 = () => O().blocks.map((x) => x.naam + ' ' + x.weken.split(',')[0]);
  oz.state = {}; const oud = wk4(); assert.deepStrictEqual([O().blk.naam, O().bk.open], ['Accessory', false], 'nothing open, the running cycle is at hand');
  const ozb = load('OpzetNieuw.dc.html').body; assert.ok(ozb.includes('onClick="{{nieuwBlok}}"') && !ozb.includes('{{nb.') && ozb.includes('>Delete cycle</button>') && !ozb.includes('{{blk.'), 'Cycles uses the side sheet');
  O().nieuwBlok(); assert.deepStrictEqual([O().bk.open, O().bk.titel, O().bk.weken, O().blocks.length, O().undoShow, O().bk.kanOpnieuw], [true, 'New cycle', 'Week 52 to week 6 of 2027 (8 weeks)', 6, false, false]); assert.deepStrictEqual([O().bk.per, O().overBlok, O().bk.naamRef.name, O().bk.ref.name, O().bk.lengte], ['2', false, 'focusSel', 'markeer', '8'], 'twice a week, no year-end notice for a cycle put there, the name selected, 8 weeks');
  O().bk.sluit(); assert.deepStrictEqual([O().bk.open, wk4()], [false, oud], 'left unchanged, it is dropped');
  O().nieuwBlok(); tik(() => O().bk.naamVeld, 'Squat'); assert.strictEqual(O().undoText, 'Squat added'); O().bk.setLengte(val('3')); assert.deepStrictEqual([O().bk.rows.length, O().undoText], [3, 'Squat now takes 3 weeks']); O().bk.rows[2].weg(); assert.deepStrictEqual([O().bk.titel, O().bk.rows.map((x) => x.wk + x.schema.w + x.last.w), O().blocks[5].cls], ['Squat', ['52', '53'], 'on klik']);
  O().bk.key({ key: 'Escape' }); assert.deepStrictEqual([O().bk.open, O().blocks.length, O().overBlok], [false, 6, false], 'a changed new cycle stays');
  oz.state = {}; assert.deepStrictEqual(wk4(), oud);
  // Use again: a copy after the last cycle, in its own sheet. Starts in moves it before another cycle, which moves along.
  O().blocks[0].pick(); assert.ok(O().bk.open && O().blk.af); O().bk.opnieuw(); assert.deepStrictEqual([O().bk.titel, O().undoText], ['5x5 to 5x2 (2)', '5x5 to 5x2 (2) added in week 52 to week 8 of 2027']); assert.strictEqual(O().overBlok, false, 'a copy put at the end of the year raises no notice');
  assert.deepStrictEqual(O().bk.starts.map((x) => x.t), ['Week 24, 8 Jun \u00b7 8-8-8-8-8 to 2-2-2-2-2, Powerblock 5RM and Pull-up cycle move along', 'Week 35, 24 Aug \u00b7 Powerblock 5RM and Pull-up cycle move along', 'Week 45, 2 Nov \u00b7 Pull-up cycle moves along', 'Week 52, 21 Dec', 'Week 53, 28 Dec'], 'each start says up front what moves along'); assert.ok(!O().bk.starts.some((x) => +x.v <= 23 || (+x.v > 24 && +x.v < 35)), 'not inside a block, not in the past');
  O().bk.setStart(val('35')); assert.strictEqual(O().undoText, '5x5 to 5x2 (2) now starts in week 35. Powerblock 5RM and Pull-up cycle move along'); assert.strictEqual(O().overBlokText, 'Powerblock 5RM and Pull-up cycle run on until week 8 of 2027.');
  assert.deepStrictEqual(O().blk.rows.map((x) => x.wk), ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44']); O().blocks[4].pick(); assert.strictEqual(O().blk.gepland, 'Week 34 to 43. Pushed back by 5x5 to 5x2 (2).');
  { const deel = ozb.slice(ozb.indexOf('{{secBlokken}}'), ozb.indexOf('{{secTypen}}')), heeft = (n, obj) => [...new Set((deel.match(new RegExp('\\{\\{' + n + '\\.\\w+', 'g')) || []).map((h) => h.split('.')[1]))].forEach((k) => assert.ok(k in obj, n + '.' + k));
    heeft('bk', O().bk); heeft('r', O().bk.rows[0]); heeft('x', O().blocks[0]); }
  // Weeks first: the weeks that are over fold into one line, a done cycle reads as text with only Use again.
  O().blocks[1].pick(); assert.deepStrictEqual([O().bk.kan, O().bk.kiesStart, O().bk.oudT, O().bk.rijen.map((x) => x.wk), O().bk.toonOud], [true, false, 'Week 16 to 19 are done', ['20', '21', '23'], false]); O().bk.flipOud(); assert.deepStrictEqual([O().bk.toonOud, O().bk.oudKnop, O().bk.oud.length], [true, 'Hide', 4]);
  O().blocks[0].pick(); assert.deepStrictEqual([O().bk.kan, O().bk.af, O().bk.heeftOud, O().bk.perT], [false, true, false, 'Every class with room']); O().blocks[2].pick(); assert.deepStrictEqual([O().bk.heeftOud, O().bk.kiesStart, O().bk.perT], [false, true, '2 classes a week']);
  assert.ok(!/ disabled=/.test(ozb.slice(ozb.indexOf('{{bk.open}}'), ozb.indexOf('{{secTypen}}'))), 'no field that looks editable but is not');
  // Delete sits at the bottom of the sheet, off with its reason while a cycle runs.
  O().blocks[1].pick(); assert.deepStrictEqual([O().bk.wegOff, O().bk.wegWaarom], ['off', 'This cycle already runs. Delete the weeks you do not want.']); O().blocks[2].pick(); assert.deepStrictEqual([O().bk.wegOff, O().bk.wegWaarom], ['', '']);
  // Move the copy behind everything: the others go back to their own weeks.
  O().blocks[3].pick(); O().blk.setStart(val('52')); assert.deepStrictEqual(wk4().slice(0, 5), oud); assert.ok(O().undoText.startsWith('5x5 to 5x2 (2) now starts in week 52. Powerblock 5RM and Pull-up')); assert.strictEqual(O().blk.naam, '5x5 to 5x2 (2)'); O().blk.weg(); assert.deepStrictEqual(wk4(), oud);
  // One row is one week, so the rows decide the length. Later blocks move along. The list says what is done, what runs and what comes.
  assert.deepStrictEqual(O().blocks.map((x) => x.weken), ['Week 6 to 15, done', 'Week 16 to 23, without 22, now in week 5 of 7', 'Week 24 to 34, upcoming', 'Week 35 to 44, upcoming', 'Week 45 to 51, upcoming']);
  O().blocks[2].pick(); assert.deepStrictEqual([O().blk.rows.length, O().blk.rows[0].dagen, O().blk.rows[1].dagen, O().blk.rows[1].af], [11, 'Mon', 'Tue, Thu', false], 'each week shows the days of the cycle'); O().blk.regel(); assert.strictEqual(O().undoText, '8-8-8-8-8 to 2-2-2-2-2 now takes 12 weeks. Powerblock 5RM and Pull-up cycle move along');
  assert.deepStrictEqual(O().blk.rows.slice(-2).map((x) => x.wk + '|' + x.schema.w + '|' + x.last.w), ['34|1k row for time|Retest', '35||'], 'a new week goes at the end'); tik(() => O().blk.rows[11].schema, '3-3-3'); assert.strictEqual(O().blk.rows[11].schema.w, '3-3-3'); O().undo(); assert.strictEqual(O().blk.rows[11].schema.w, '');
  O().blk.rows[2].weg(); assert.ok(O().undoText.startsWith('Week 26 removed from 8-8-8-8-8 to 2-2-2-2-2')); assert.deepStrictEqual([O().blk.rows.length, O().blk.rows[2].schema.w, O().blk.weken], [11, '8-8-8-8-8', 'Week 24 to 34 (11 weeks)']);
  // One list of exercises that take turns.
  oz.state = {}; O().blocks[2].pick(); assert.deepStrictEqual([O().blk.lift.w, O().blk.per], ['Back squat, Bench press, Deadlift, Strict press', '2']); tik(() => O().blk.lift, 'Push press, Back squat'); assert.deepStrictEqual([O().blk.lift.w, O().undoText], ['Push press, Back squat', 'Exercises of 8-8-8-8-8 to 2-2-2-2-2 changed']); tik(() => O().blk.titel, ''); assert.strictEqual(O().blk.naam, '8-8-8-8-8 to 2-2-2-2-2');
  // A running block keeps its start and the weeks that are done.
  O().blocks[1].pick(); assert.ok(O().blk.begonnen && !O().blk.af); O().blk.weg(); assert.strictEqual(O().blocks.length, 5); assert.deepStrictEqual(O().blk.rows.map((x) => x.wk + (x.af ? ' over' : '') + (x.wegDis === 'true' ? ' stays' : '')), ['16 over stays', '17 over stays', '18 over stays', '19 over stays', '20 stays', '21', '23']);
  assert.ok(O().blk.rows.every((x) => x.dagen.split(', ').length === 1), 'Accessory lands on one day a week'); O().blk.rows[4].weg(); assert.strictEqual(O().blk.rows.length, 7, 'the week that runs stays'); O().blk.rows[6].weg(); assert.deepStrictEqual([O().blk.weken, O().blocks[1].weken], ['Week 16 to 21 (6 weeks)', 'Week 16 to 21, now in week 5 of 6']);

  // The year menu confirms or discards every suggestion from now on.
  const Y = () => jy.renderVals(), jcel = (w, i) => Y().cols.flatMap((c) => c.weeks)[w - 1].lines[i].t;
  jy.state = {}; assert.strictEqual(Y().pubText, '21 of 53 weeks confirmed, 19 published');
  Y().publiceer(); assert.deepStrictEqual([Y().undoText, Y().pubText, Y().pubKan, Y().cols[2].weeks[0].pub], ['All 53 weeks published for the coaches', '21 of 53 weeks confirmed, 53 published', false, true]); Y().undo(); assert.strictEqual(Y().cols[2].weeks[0].pub, false);
  assert.ok(jcel(24, 0).endsWith(', suggestion') && jcel(29, 0).endsWith(', empty') && !jcel(22, 1).includes(','));
  // The year export: every week is a sheet, and the CSV file holds them all.
  Y().openExp(); assert.deepStrictEqual([Y().exTitel, Y().exBeeld, Y().exText.split('\n').length, Y().exText.split('\n').slice(0, 2)], ['Export 2026', true, 1 + 53 * 7, ['Week,Day,Class,Status,Cycle', '1,Mon 29 Dec,' + jcel(1, 0) + ',Confirmed,']]);
  assert.ok(Y().exText.includes('\n20,Thu 14 May,MURPH,Event,"Accessory, week 5 of 7"') && /\n1,[^\n]*,,"Closed, /.test(Y().exText) && /\n24,Mon 8 Jun,[^,]+,Suggestion,/.test(Y().exText));
  Y().naarXls(); assert.deepStrictEqual([Y().exBladen.length, Y().exBladen[0], Y().exBladen[8].naam, Y().exXlsNote, Y().exRijen.length], [9, { naam: 'Week 1', cls: 'on' }, 'and 45 more', 'One sheet per week, 53 sheets. This is the first one.', 7]); Y().sluit(); assert.ok(!Y().expOpen);
  const wk1 = Y().cols[0].weeks[0]; assert.deepStrictEqual([wk1.tk.length, wk1.tk[0].st, Y().cols[0].weeks[5].tb], [7, 'vast', { in: true, naam: '5x5 to 5x2' }]);
  console.log('week check blocks passed');
}

// English only: the static text of every screen and every string its logic returns, at the start and in each part of Setup. What the coach typed stays as typed.
{
  const NL = /(^|[^\p{L}])(de|het|een|van|niet|naar|ook|je|jouw|jij|deze|geen|nog|maar|bij|dan|wordt|zijn|staat|staan|kies|nu|voor|uit|aan|les|lessen|weken|blok|blokken|deel|delen|vast|voorstel|voorstellen|leeg|keer|elke|alle|zonder|op|en|om|er|dit|dat|die|wat|hier|daar|al|te|als|heeft|krijgt|loopt|schuift|ma|di|wo|vr|za|zo|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|dicht|ritme|weekritme|recept|eigen|beweging|bewegingen|regel|regels|jaar|opzet|lestype|lestypen|categorie|tijd|naam|kleur|trainingsblok|momenten|balans|aandachtspunt|verwerp|bewaar|opgeslagen|met|wod|wods)([^\p{L}]|$)/iu;
  const COACH = /Ouder & kind|Kerst WOD|Pietenwod|Woodline 9 jaarswod|Jeroen BDay wod|tikkertje|kat & muis/g;
  // Keys that hold a class name, a style, an id or the coach's own text.
  const SKIP = /cls$|Cls$|^st$|St$|^col$|^cm$|^side$|^bar$|^bg$|^sh$|^id$|^k$|^key$|^les$|^slot$|^bron$|^v$|^kl$|Dis$|^on$|^text$|^draft$|^ownText$|^propText$|^t$|^exText$|^w$/;
  const dutch = (t) => NL.test(t.replace(COACH, ''));
  const walk = (o, key, out, depth) => {
    if (o == null || depth > 9) return;
    if (typeof o === 'string') { if (!SKIP.test(key) && dutch(o)) out.push(key + ': ' + o); return; }
    if (Array.isArray(o)) return o.forEach((x) => walk(x, key, out, depth + 1));
    if (typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], k, out, depth + 1);
  };
  for (const f of ['WeekNieuw', 'JaarNieuw', 'OpzetNieuw', 'WodsNieuw', 'BewegingenNieuw']) {
    const L = load(f + '.dc.html'), out = [], o = new L.C(), b = L.body.replace(/<style>[\s\S]*?<\/style>/, '');
    [...b.matchAll(/>([^<>]+)</g)].concat([...b.matchAll(/(?:aria-label|title|placeholder)="([^"]*)"/g)]).forEach((m) => { const t = m[1].replace(/\{\{[^}]*\}\}/g, ' ').trim(); if (t && dutch(t)) out.push('static: ' + t); });
    walk(o.renderVals(), '', out, 0);
    if (f === 'OpzetNieuw') o.renderVals().secs.forEach((x, i) => { o.renderVals().secs[i].go(); walk(o.renderVals(), '', out, 0); });
    assert.deepStrictEqual([...new Set(out)], [], 'no Dutch text in ' + f);
  }
  assert.ok(dutch('Zet alle voorstellen vast') && dutch('Eigen WODs') && !dutch('Confirm all suggestions'), 'the Dutch check works');
  console.log('english checks passed');
}

// Material 3 look: every colour of a screen is a token, text has a contrast of at least 4.5 to 1 and a field border at least 3 to 1, in both themes. The export image keeps its own light colours.
{
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const SURF = ['bg', 'sf', 'sf2'];
  const TEXT = [].concat(...['tx', 'tx2', 'tx3', 'btn', 'at'].map((t) => SURF.map((s) => [t, s])), [['pr', 'bg'], ['btx', 'btn'], ['onpc', 'pc'], ['onsc', 'sc'], ['tx3', 'sc'], ['oninv', 'inv'], ['pr', 'prbg'], ['tx', 'prbg'], ['tx2', 'prbg'], ['btn', 'prbg']]);
  assert.ok(ratio('#FFFFFF', '#000000') > 20.9 && ratio('#E7E7EA', '#FFFFFF') < 1.5, 'the contrast check works');
  for (const f of ['WeekNieuw', 'JaarNieuw', 'OpzetNieuw', 'WodsNieuw', 'BewegingenNieuw']) {
    const s = fs.readFileSync(__dirname + '/project/' + f + '.dc.html', 'utf8'), b = load(f + '.dc.html').body;
    assert.ok(!/13px|\bInter\b[,:]/.test(s), 'no 13px and no Inter in ' + f);
    assert.deepStrictEqual(b.replace(/\.(lt|dk)\{[^}]*\}/g, '').match(/#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\(/g) || [], [], 'no colour outside the tokens in ' + f);
    for (const th of ['lt', 'dk']) {
      const tok = Object.fromEntries([...b.match(new RegExp('\\.' + th + '\\{([^}]*)\\}'))[1].matchAll(/--(\w+):(#[0-9A-Fa-f]{6})\b/g)].map((m) => [m[1], m[2]]));
      for (const [t, on] of TEXT) assert.ok(ratio(tok[t], tok[on]) >= 4.5, f + ' ' + th + ': --' + t + ' on --' + on + ' is ' + ratio(tok[t], tok[on]).toFixed(2));
      assert.ok(ratio(tok.pr, tok.sc) >= 3, f + ' ' + th + ': the ring of a selected switch part, --pr on --sc, is ' + ratio(tok.pr, tok.sc).toFixed(2));
      for (const on of SURF) assert.ok(ratio(tok.ln2, tok[on]) >= 3, f + ' ' + th + ': border --ln2 on --' + on + ' is ' + ratio(tok.ln2, tok[on]).toFixed(2));
    }
  }
  console.log('material look checks passed');
}
