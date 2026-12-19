// Builds WeekNieuw from one model: the week is rows of places, a place holds one lesson, and a lesson has a type and one or more parts. Every row has the same markup and the same actions.
const fs = require('fs');
const path = require('path');
const { viewTabs, SUB, pubStatus, rechts, exportDlg, DLGCSS, kiezer, KIESCSS, page, I, P, askBox, sugList, opmaakBalk } = require('./build.js');

Object.assign(P, {
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  opzet: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  move: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  grip: '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
});

const sm = 'style="width: 28px; height: 28px"';
const sep = '<div style="height: 1px; background: var(--ln); margin: 4px 0"></div>';

const warnBox = (o) => `<div class="wb">
<div><div style="font-weight: 500">{{${o}.title}}</div><div style="color: var(--tx2); font-size: 14px">{{${o}.text}}</div></div>
<div style="display: flex; flex-wrap: wrap; gap: 6px"><button class="b" onClick="{{${o}.fix}}">{{${o}.fixLabel}}</button><button class="b g" onClick="{{${o}.ign}}">Ignore</button></div>
</div>`;

// One part: the same markup and the same actions in every lesson.
const part = `<div class="{{q.partCls}}" draggable="{{q.deelSleep}}" onDragStart="{{q.deelStart}}" onDragEnd="{{dragEnd}}" onDragEnter="{{q.deelOver}}" onDragOver="{{q.deelOver}}" onDrop="{{q.deelDrop}}"><span class="grip gp">${I('grip', 12)}</span>
<div style="min-width: 0; display: flex; flex-direction: column; gap: 2px">
<sc-if value="{{q.isVast}}" hint-placeholder-val="{{ true }}"><div>
<sc-if value="{{q.hasNaam}}" hint-placeholder-val="{{ false }}"><div class="nm">{{q.naam}}</div></sc-if>
<button class="wt" title="Click to edit, drag to move" aria-label="{{q.editLabel}}" onClick="{{q.edit}}"><sc-for list="{{q.lines}}" as="l" hint-placeholder-count="4"><span style="display: block"><sc-for list="{{l.segs}}" as="g" hint-placeholder-count="1"><span class="{{g.cls}}" onClick="{{g.go}}">{{g.t}}</span></sc-for></span></sc-for></button>
<sc-if value="{{q.hasTag}}" hint-placeholder-val="{{ false }}"><div class="src">{{q.tag}}</div></sc-if>
</div></sc-if>
<sc-if value="{{q.isProp}}" hint-placeholder-val="{{ false }}"><div class="pb">
<div style="display: flex; align-items: center; gap: 2px; height: 28px; color: var(--pr)">
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Suggestion">${P.sparkle}</svg>
<div class="acts" style="margin-left: auto; display: flex; gap: 2px">
<button class="ib" ${sm} aria-label="Confirm" title="Confirm" onClick="{{q.accept}}">${I('check')}</button>
<button class="ib" ${sm} aria-label="New suggestion" title="New suggestion" onClick="{{q.regen}}">${I('sparkle')}</button>
<button class="ib" ${sm} aria-label="Discard suggestion" title="Discard suggestion" onClick="{{q.reject}}">${I('x')}</button>
</div>
</div>
<p class="wod"><sc-for list="{{q.propLines}}" as="l" hint-placeholder-count="4"><span style="display: block"><sc-for list="{{l.segs}}" as="g" hint-placeholder-count="1"><span class="{{g.cls}}">{{g.t}}</span></sc-for></span></sc-for></p>
<sc-if value="{{q.hasUnder}}" hint-placeholder-val="{{ false }}"><button class="yv" aria-expanded="{{q.ownOpen}}" onClick="{{q.toggleOwn}}"><span class="{{q.ownCls}}">${I('down', 12)}</span>Your version</button>
<sc-if value="{{q.ownOpen}}" hint-placeholder-val="{{ false }}"><p class="wod own"><sc-for list="{{q.ownLines}}" as="l" hint-placeholder-count="4"><span style="display: block"><sc-for list="{{l.segs}}" as="g" hint-placeholder-count="1"><span class="{{g.cls}}">{{g.t}}</span></sc-for></span></sc-for></p><div class="src" style="margin-top: 4px">Discard puts this one back.</div></sc-if></sc-if>
</div></sc-if>
<sc-if value="{{q.isEd}}" hint-placeholder-val="{{ false }}"><div style="display: flex; flex-direction: column; gap: 4px">
<div class="edbox"><label><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">{{q.edLabel}}</span><textarea class="ed" ref="{{q.af}}" rows="{{q.rows}}" placeholder="{{q.placeholder}}" value="{{q.draft}}" onChange="{{q.setDraft}}" onKeyDown="{{q.key}}" onFocus="{{q.focus}}" onBlur="{{q.blur}}"></textarea></label>${opmaakBalk('q', `<sc-if value="{{q.kanVoor}}" hint-placeholder-val="{{ true }}"><button class="{{q.regenIb}}" aria-label="New suggestion" title="New suggestion" aria-disabled="{{q.regenDis}}" onClick="{{q.regen}}">${I('sparkle', 16)}</button><button class="{{q.pickIb}}" aria-label="Pick a workout" title="Pick a workout" aria-disabled="{{q.pickDis}}" onClick="{{q.togglePick}}">${I('lib', 16)}</button></sc-if>`)}</div>
${sugList('q')}
<sc-if value="{{q.hasEdNote}}" hint-placeholder-val="{{ false }}"><div class="src">{{q.edNote}}</div></sc-if>
</div></sc-if>
</div>
<button class="ib pm" style="width: 24px; height: 24px" aria-label="{{q.menuLabel}}" title="Actions" aria-haspopup="menu" aria-expanded="{{q.menuOpen}}" onClick="{{q.toggleMenu}}">${I('more', 14)}</button>
<sc-if value="{{q.menuOpen}}" hint-placeholder-val="{{ false }}"><div class="{{q.popCls}}" style="top: 26px; width: 248px" role="menu" aria-label="{{q.menuLabel}}">
<sc-if value="{{q.isProp}}" hint-placeholder-val="{{ false }}"><button class="mi" role="menuitem" onClick="{{q.accept}}">${I('check', 14)}Confirm</button></sc-if>
<button class="mi" role="menuitem" onClick="{{q.edit}}">${I('pencil', 14)}Edit</button>
<button class="{{q.regenCls}}" role="menuitem" aria-disabled="{{q.regenDis}}" onClick="{{q.regen}}">${I('sparkle', 14)}New suggestion</button>
<button class="{{q.pickCls}}" role="menuitem" aria-disabled="{{q.pickDis}}" onClick="{{q.togglePick}}">${I('lib', 14)}Pick a workout</button>
<sc-if value="{{q.meer}}" hint-placeholder-val="{{ false }}"><button class="{{q.hoogCls}}" role="menuitem" aria-disabled="{{q.hoogDis}}" onClick="{{q.hoger}}">${I('up', 14)}Move up</button><button class="{{q.laagCls}}" role="menuitem" aria-disabled="{{q.laagDis}}" onClick="{{q.lager}}">${I('down', 14)}Move down</button></sc-if>
<button class="{{q.moveCls}}" role="menuitem" aria-disabled="{{q.moveDis}}" onClick="{{q.toggleMove}}">${I('move', 14)}Move or swap</button>
<button class="{{q.kopCls}}" role="menuitem" aria-disabled="{{q.kopDis}}" onClick="{{q.kopie}}">${I('copy', 14)}Copy to another week</button>
${sep}<button class="{{q.wisCls}}" role="menuitem" aria-disabled="{{q.wisDis}}" onClick="{{q.wis}}">${I('trash', 14)}{{q.wisLabel}}</button>
<sc-if value="{{q.hasNote}}" hint-placeholder-val="{{ false }}">${sep}<div class="mnote">{{q.note}}</div></sc-if>
</div></sc-if>
<sc-for list="{{q.askOpen}}" as="a" hint-placeholder-count="0"><div class="{{q.popCls}}" style="top: calc(100% + 4px); width: 260px; padding: 4px">${askBox('a')}</div></sc-for>
<sc-if value="{{q.pickOpen}}" hint-placeholder-val="{{ false }}"><div class="{{q.popCls}}" style="top: 26px; width: 240px">
<div class="mh">Workouts</div>
<sc-for list="{{q.eigen}}" as="e" hint-placeholder-count="4"><button class="mi" onClick="{{e.go}}"><span style="flex: 1 1 auto">{{e.naam}}</span><span style="font-size: 12px; color: var(--tx3)">{{e.sub}}</span></button></sc-for>
${sep}<a class="mi" href="WodsNieuw.dc.html">All workouts</a>
</div></sc-if>
<sc-if value="{{q.moveOpen}}" hint-placeholder-val="{{ false }}"><div class="{{q.popCls}}" style="top: 26px; width: 240px">
<div class="mh">{{q.moveKop}}</div>
<div class="seg" role="group" aria-label="What do you move" style="margin: 2px 4px 4px"><button class="{{q.segDag}}" onClick="{{q.setDag}}">Whole class</button><button class="{{q.segDeel}}" onClick="{{q.setDeel}}">{{q.deelLabel}}</button></div>
<sc-for list="{{q.targets}}" as="e" hint-placeholder-count="6"><button class="{{e.cls}}" onClick="{{e.go}}"><span class="cm" style="background: {{e.cm}}"></span><span style="flex: 1 1 auto">{{e.naam}}</span><span style="font-size: 12px; color: var(--tx3)">{{e.sub}}</span></button></sc-for>
${sep}<div class="mnote">{{q.moveNote}}</div><div class="mnote" style="padding-top: 0">{{q.dragHint}}</div>
</div></sc-if>
</div>`;

const css = `.col{position:relative;min-width:0;display:flex;flex-direction:column;padding:4px;border-radius:16px}
.bm{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border:1px solid var(--ln);border-radius:6px;font-size:12px;color:var(--tx2)}.bm.een{background:var(--gl);border-color:transparent;color:var(--ongl)}.bm.vol{background:var(--rd);border-color:transparent;color:var(--onrd)}
.dh{flex:1 1 auto;min-width:0;height:32px;display:flex;align-items:center;padding:0 4px 0 10px;border:0;background:transparent;color:var(--tx2);text-align:left;font:500 14px/20px Roboto,system-ui,sans-serif}.dh:hover{color:var(--tx)}.dc{display:inline-flex;color:var(--tx3)}
${KIESCSS}
.part{position:relative}.pm{position:absolute;top:-2px;right:-8px;background:var(--sf);box-shadow:0 0 0 2px var(--sf)}.pm:hover{background:color-mix(in srgb,var(--tx) 8%,var(--sf))}.part.prop .acts{margin-right:20px}.part.prop .pm{background:var(--prbg);box-shadow:none;top:2px;right:-4px}
.yv{display:inline-flex;align-items:center;gap:4px;margin-top:6px;padding:0;border:0;background:transparent;color:var(--tx2);font:500 12px Roboto,system-ui,sans-serif;cursor:pointer}.yv:hover{color:var(--tx)}.own{color:var(--tx2);border-left:2px solid var(--ln2);padding-left:8px;margin-top:4px}
.col.drag{opacity:.45}.col.drop{box-shadow:inset 0 0 0 2px var(--fc);background:color-mix(in srgb,var(--fc) 6%,transparent)}.col.nodrop{box-shadow:inset 0 0 0 2px var(--ln2)}
.grip{display:inline-flex;margin-left:-10px;width:12px;opacity:0;color:var(--tx3)}.lk[draggable="true"]:hover .grip{opacity:1}
.note{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:8px;max-width:calc(100% - 48px);padding:6px 4px 6px 14px;border-radius:4px;background:var(--sf2);color:var(--tx);font-size:14px;box-shadow:var(--sh)}
.part .gp{position:absolute;left:-11px;top:6px;margin:0;opacity:0}.part[draggable="true"]:hover .gp{opacity:1}.part.weg{opacity:.45}.part.hier{box-shadow:0 0 0 2px var(--fc);border-radius:8px}.part.voor::before,.part.na::after{content:"";position:absolute;left:0;right:0;height:2px;border-radius:1px;background:var(--fc)}.part.voor::before{top:-7px}.part.voor:first-child::before{top:-3px}.part.na::after{bottom:-7px}
.pm{opacity:0}.part:hover .pm,.part:focus-within .pm,.pm[aria-expanded="true"]{opacity:1}
.wod{margin:0;white-space:pre-line;font-size:14px;line-height:20px}.nm{font-weight:500;font-size:14px}.src{font-size:12px;line-height:16px;color:var(--tx3)}
.wt{display:block;width:calc(100% + 12px);margin:0 -6px;padding:2px 6px;border:0;border-radius:8px;background:transparent;color:var(--tx);font:400 14px/20px Roboto,system-ui,sans-serif;text-align:left;cursor:text}.wt:hover{background:var(--hv)}
.pb{margin:0 -6px;padding:4px 6px 6px;border-radius:8px;background:var(--prbg);color:var(--pr)}.pb .acts{opacity:0;transition:opacity .12s}.part:hover .acts,.part:focus-within .acts,.col.x .acts{opacity:1}
@media (pointer:coarse){.pm,.pb .acts,.grip{opacity:1}.part .gp{opacity:0}.part{padding-right:24px}}
.ed{display:block;width:100%;box-sizing:border-box;border:1px solid var(--ln2);border-radius:4px;background:transparent;color:var(--tx);resize:vertical;padding:6px 8px;font:400 14px/20px Roboto,system-ui,sans-serif}.ed::placeholder{color:var(--tx3)}
.u{text-decoration:underline dotted var(--atd) 2px;text-underline-offset:3px}.dot{width:6px;height:6px;border-radius:50%;background:var(--atd);display:inline-block}
.pl{left:6px;right:auto}.ib.off{color:var(--tx3);opacity:.5;cursor:default}.ib.off:hover{background:transparent}
.mnote{padding:6px 10px 4px;font-size:12px;line-height:16px;color:var(--tx3)}.mh{padding:4px 10px 2px;font-size:12px;font-weight:500;color:var(--tx3)}

.ol{font-size:12px;font-weight:500;color:var(--tx3)}.kr4{display:grid;grid-template-columns:20px minmax(0,1.1fr) minmax(0,.8fr) minmax(0,1.6fr);gap:8px;align-items:center;min-height:30px;font-size:14px;cursor:pointer}.kr4+.kr4{border-top:1px solid var(--ln)}.kr4 input{margin:0;width:16px;height:16px;accent-color:var(--fc)}.lk{position:relative;display:flex;align-items:center;gap:6px;margin:-8px -10px -2px;padding:6px 10px;border-radius:12px 12px 0 0;background:color-mix(in srgb,var(--klr) var(--kt),var(--sf))}.lk[draggable="true"]{cursor:grab}.lk .grip{position:absolute;left:-1px;margin:0}.lb{display:inline-flex;align-items:center;gap:6px;margin:0 -6px;padding:3px 6px;border:0;border-radius:8px;background:transparent;color:var(--tx);font:500 14px/20px Roboto,system-ui,sans-serif;text-align:left;cursor:pointer}.lb:hover{background:var(--hv)}.plus{margin:0 0 0 -8px;height:32px;padding:0 12px 0 8px;border-radius:16px;color:var(--btn);font:500 14px/20px Roboto,system-ui,sans-serif}.plus:hover{color:var(--btn);background:var(--hv)}.dl1{align-self:flex-start}.chev{transition:transform .12s;display:inline-flex}.rot{transform:rotate(-90deg)}
.lst{display:flex;flex-direction:column;gap:8px;padding:8px 10px}.lst:has(.lk){background:var(--sf);border-radius:12px}`;

// The same list of lesson types wherever the coach picks one.

const koppen = `<sc-for list="{{days}}" as="c" hint-placeholder-count="7"><div class="{{c.kopCls}}" style="flex-direction: row; align-items: center; padding-right: 4px">
<span class="dh">{{c.kort}}</span>
<sc-if value="{{c.warn}}" hint-placeholder-val="{{ false }}"><button class="ib" ${sm} aria-label="View notice" title="View notice" aria-expanded="{{c.warnOpen}}" onClick="{{c.toggleWarn}}"><span class="dot"></span></button></sc-if>
<sc-if value="{{c.warnOpen}}" hint-placeholder-val="{{ false }}"><div class="{{c.popCls}}" style="top: 34px; width: 280px; padding: 4px"><sc-for list="{{c.warns}}" as="w" hint-placeholder-count="1">${warnBox('w')}</sc-for></div></sc-if>
</div></sc-for>`;

// One place: a lesson, or the button to add one.
const rijen = `<sc-for list="{{rijen}}" as="r" hint-placeholder-count="3">
<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr))">
<sc-for list="{{r.cellen}}" as="x" hint-placeholder-count="7"><div class="{{x.cls}}" onDragEnter="{{x.dragOver}}" onDragOver="{{x.dragOver}}" onDrop="{{x.drop}}"><div class="lst">
<sc-if value="{{x.dicht}}" hint-placeholder-val="{{ false }}"><div style="font-size: 14px; color: var(--tx2)">{{x.dichtNaam}}<div><button class="yv" onClick="{{x.open}}">Open anyway</button></div></div></sc-if>
<sc-for list="{{x.heeft}}" as="h" hint-placeholder-count="1"><div class="lk" style="--klr: {{h.cm}}" draggable="{{h.dragAttr}}" title="{{h.dragTitle}}" onDragStart="{{h.dragStart}}" onDragEnd="{{dragEnd}}"><span class="grip">${I('grip', 12)}</span>
<button class="lb" title="{{h.uitleg}}" aria-label="{{h.aria}}" aria-expanded="{{h.open}}" onClick="{{h.toggle}}"><sc-if value="{{h.pin}}" hint-placeholder-val="{{ false }}"><span title="Event" style="display: inline-flex">${I('pin', 13)}</span></sc-if>{{h.type}}<span class="dc">${I('down', 12)}</span></button><sc-if value="{{h.extra}}" hint-placeholder-val="{{ false }}"><span class="src">this week</span></sc-if>
<sc-if value="{{h.open}}" hint-placeholder-val="{{ false }}"><div class="{{x.popCls}}" style="top: 28px; width: 272px">
${kiezer('h')}
<div class="mnote">{{h.note}}</div>
${sep}
<sc-if value="{{h.kanWissel}}" hint-placeholder-val="{{ true }}"><button class="mi" onClick="{{h.wissel}}">${I('move', 14)}Swap with another class</button></sc-if>
<sc-if value="{{h.custom}}" hint-placeholder-val="{{ false }}"><button class="mi" onClick="{{h.reset}}">${I('left', 14)}Back to the rotation</button></sc-if>
<sc-if value="{{h.extra}}" hint-placeholder-val="{{ false }}"><button class="mi" onClick="{{h.zetVast}}">${I('pin', 14)}{{h.vastLabel}}</button></sc-if>
<button class="mi" onClick="{{h.weg}}">${I('x', 14)}Remove class</button>
</div></sc-if></div></sc-for>
<sc-for list="{{x.lessen}}" as="q" hint-placeholder-count="1">${part}</sc-for>
<sc-if value="{{x.kanDeel}}" hint-placeholder-val="{{ false }}"><button class="yv plus dl1" aria-label="{{x.deelLabel}}" title="{{x.deelLabel}}" onClick="{{x.voegDeel}}">${I('plus', 12)}Part</button></sc-if>
<sc-if value="{{x.plus}}" hint-placeholder-val="{{ false }}"><div style="position: relative">
<button class="yv plus" aria-label="{{x.plusLabel}}" aria-expanded="{{x.plusOpen}}" onClick="{{x.togglePlus}}">${I('plus', 12)}Class</button>
<sc-if value="{{x.plusOpen}}" hint-placeholder-val="{{ false }}"><div class="{{x.popCls}}" style="top: 26px; width: 272px">
${kiezer('x')}
<div class="mnote">Counts for this week only. After that you can make it every week from the name of the class.</div>
${sep}<a class="mi" href="OpzetNieuw.dc.html">${I('opzet', 14)}Manage classes in Setup</a>
</div></sc-if>
</div></sc-if>
</div></div></sc-for>
</div>
</sc-for>`;

const dialogs = `<sc-if value="{{kopOpen}}" hint-placeholder-val="{{ false }}"><div class="dlgw"><div class="dlg pop" role="dialog" aria-modal="true" aria-label="Copy classes" tabindex="-1" ref="{{dlgRef}}" style="width: 620px; max-width: 100%">
<div class="dh2"><h2>Copy classes from week {{wk}}</h2><button class="ib" style="margin-left: auto" aria-label="Close" onClick="{{sluit}}">${I('x')}</button></div>
<label style="display: flex; align-items: center; gap: 8px; font-size: 14px">To<select class="fld" style="width: 260px" value="{{naar}}" onChange="{{setNaar}}"><sc-for list="{{weekOpts}}" as="o" hint-placeholder-count="3"><option value="{{o.v}}">{{o.t}}</option></sc-for></select></label>
<div><sc-for list="{{rijenKop}}" as="y" hint-placeholder-count="8"><label class="kr4" style="{{y.st}}"><input type="checkbox" checked="{{y.aan}}" disabled="{{y.dis}}" onChange="{{y.zet}}"><span>{{y.label}}</span><span style="color: var(--tx3)">{{y.dag}}</span><span>${I('right', 12)} {{y.tekst}}</span></label></sc-for></div>
<sc-if value="{{kopLeeg}}" hint-placeholder-val="{{ false }}"><div class="msg">Nothing is confirmed in this week yet to copy.</div></sc-if>
<div class="hint">Every class goes to the day where that class is in the other week. What is already confirmed there stays. Events, cycles and suggestions do not go along.</div>
<div style="display: flex; justify-content: flex-end; gap: 8px"><button class="b" onClick="{{sluit}}">Cancel</button><button class="{{kopCls}}" onClick="{{kopieer}}">{{kopLabel}}</button></div>
</div></div></sc-if>
${exportDlg(`<sc-if value="{{exProps}}" hint-placeholder-val="{{ false }}"><div class="msg" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px"><span class="dot"></span>{{exPropText}}<button class="b" onClick="{{acceptAll}}">Confirm</button></div></sc-if>
<sc-if value="{{exLeeg}}" hint-placeholder-val="{{ false }}"><div class="msg" style="display: flex; align-items: center; gap: 8px"><span class="dot"></span>{{exLeegText}}</div></sc-if>`)}`;

const body = `<div style="display: flex; flex-wrap: wrap; align-items: flex-start">
<main style="flex: 999 1 640px; min-width: 0; box-sizing: border-box; padding: 16px 16px 32px 8px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
${viewTabs(false)}
<div style="display: flex; align-items: center; gap: 4px">
<button class="{{terugCls}}" aria-label="Previous week" title="Previous week" aria-disabled="{{terugDis}}" onClick="{{terug}}">${I('left')}</button>
<button class="{{verderCls}}" aria-label="Next week" title="Next week" aria-disabled="{{verderDis}}" onClick="{{verder}}">${I('right')}</button>
</div>
<h1>Week {{wk}}</h1>
<span style="color: var(--tx3); font-size: 14px">{{datum}}</span>
${pubStatus}
<sc-if value="{{nietNu}}" hint-placeholder-val="{{ false }}"><button class="b g" onClick="{{naarNu}}">This week</button></sc-if>
${rechts}
</div>
<div style="${SUB}">
<sc-if value="{{hasBlokChip}}" hint-placeholder-val="{{ true }}"><span style="display: inline-flex; gap: 8px"><span>{{blokChip}}</span><span aria-hidden="true" style="color: var(--tx3)">·</span></span></sc-if>
<span>{{rotChip}}</span>
</div>
<sc-if value="{{toonPlan}}" hint-placeholder-val="{{ true }}">
<div class="wks">
<div style="min-width: 840px">
<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr))">
${koppen}
</div>
${rijen}
</div>
</div>
</sc-if>
<sc-if value="{{pubLeeg}}" hint-placeholder-val="{{ false }}"><div class="msg">Week {{wk}} is not published yet. The coaches see nothing for this week.</div></sc-if>
<sc-if value="{{pubHeeft}}" hint-placeholder-val="{{ false }}">
<div class="hint">{{pubNote}}</div>
<div class="wks">
<div style="min-width: 840px; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); align-items: start">
<sc-for list="{{pubDagen}}" as="g" hint-placeholder-count="7"><div class="col" style="gap: 8px"><div style="height: 32px; padding: 0 10px; font: 500 14px/32px Roboto, system-ui, sans-serif; color: var(--tx2)">{{g.kort}}</div>
<sc-for list="{{g.blokken}}" as="y" hint-placeholder-count="1"><div class="lst" style="background: var(--sf); border-radius: 12px; gap: 4px"><div style="display: flex; align-items: center; gap: 6px; font-weight: 500"><span class="cm" style="background: {{y.col}}"></span>{{y.kop}}</div>
<div style="font-size: 14px; line-height: 20px; overflow-wrap: anywhere"><sc-for list="{{y.l}}" as="l" hint-placeholder-count="4"><div style="{{l.st}}">{{l.t}}</div></sc-for></div></div></sc-for>
</div></sc-for>
</div>
</div>
</sc-if>
</main>
<sc-if value="{{bewOpen}}" hint-placeholder-val="{{ false }}">
<aside aria-label="Movements this week" style="flex: 1 1 270px; min-width: 270px; max-width: 360px; align-self: stretch; background: var(--sf); border-left: 1px solid var(--ln); padding: 16px 20px; display: flex; flex-direction: column; gap: 16px; box-sizing: border-box">
<div><h2>Movements this week</h2><div class="hint" style="margin-top: 4px">{{bewHint}}</div></div>
<sc-for list="{{bewGroepen}}" as="g" hint-placeholder-count="5"><div>
<div style="font-size: 12px; line-height: 16px; font-weight: 500; color: var(--tx3); margin-bottom: 6px">{{g.naam}}</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px"><sc-for list="{{g.items}}" as="m" hint-placeholder-count="12"><span class="{{m.cls}}" title="{{m.uitleg}}">{{m.naam}}<sc-if value="{{m.heeft}}" hint-placeholder-val="{{ false }}"><span style="font-weight: 500">{{m.n}}×</span></sc-if></span></sc-for></div>
</div></sc-for>
</aside>
</sc-if>
</div>
<sc-if value="{{noteShow}}" hint-placeholder-val="{{ false }}"><div class="note" role="status">{{noteText}}<button class="ib" style="width: 28px; height: 28px" aria-label="Close message" onClick="{{closeNote}}">${I('x', 14)}</button></div></sc-if>
${dialogs}`;

page('WeekNieuw', 'Schedule, week view', 1040, DLGCSS + css, body, ['plan-logic', 'moves-logic', 'blok-logic', 'week-data', 'teken', 'week-logic', 'week-acties', 'workouts-data', 'events-data', 'bel-logic', 'export-logic'].map((f) => fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8')).join('\n'));
// Year and Setup do not hold the weeks' state, so they get the notices of the sample weeks from the built week page.
{
  const DCLogic = class { constructor() { this.state = {}; this.props = {}; } setState(p) { this.state = Object.assign({}, this.state, p); } };
  const src = fs.readFileSync(path.join(__dirname, 'project', 'WeekNieuw.dc.html'), 'utf8');
  const C = new Function('DCLogic', 'window', src.slice(src.indexOf('class Component'), src.lastIndexOf('</script>')) + ';return Component;')(DCLogic, undefined);
  const bel = new C().renderVals().bel.map((g) => ({ n: g.n, kop: g.kop, items: g.items.map((w) => ({ title: w.title, text: w.text, wk: w.wk || g.n })) }));
  for (const naam of ['JaarNieuw', 'OpzetNieuw', 'WodsNieuw', 'BewegingenNieuw']) {
    const jf = path.join(__dirname, 'project', naam + '.dc.html'), pg = fs.readFileSync(jf, 'utf8');
    if (pg.split('/*BEL*/').length !== 3) throw new Error(naam + '.dc.html has no notices slot; run build.js first');
    fs.writeFileSync(jf, pg.replace(/\/\*BEL\*\/[\s\S]*?\/\*BEL\*\//, '/*BEL*/' + JSON.stringify(bel).replace(/</g, '\\u003c') + '/*BEL*/'));
  }
}
console.log('week built');
