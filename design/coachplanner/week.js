// Builds WeekNieuw from one model: a lesson has one or more parts that all share one set of actions. Row 1 is the lesson of the week rhythm, named by its type; the rows below hold the other lessons.
const fs = require('fs');
const path = require('path');
const { page, I, P, askBox, sugList, vetKnop } = require('./build.js');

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
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'
});

const sm = 'style="width: 28px; height: 28px"';
const sep = '<div style="height: 1px; background: var(--ln); margin: 4px 0"></div>';

const warnBox = (o) => `<div class="wb">
<div><div style="font-weight: 500">{{${o}.title}}</div><div style="color: var(--tx2); font-size: 13px">{{${o}.text}}</div></div>
<div style="display: flex; flex-wrap: wrap; gap: 6px"><button class="b" onClick="{{${o}.fix}}">{{${o}.fixLabel}}</button><button class="b g" onClick="{{${o}.ign}}">Negeer</button></div>
</div>`;

// One part: the same markup and the same actions in every lesson.
const part = `<div class="{{q.partCls}}" draggable="{{q.deelSleep}}" onDragStart="{{q.deelStart}}" onDragEnd="{{dragEnd}}" onDragEnter="{{q.deelOver}}" onDragOver="{{q.deelOver}}" onDrop="{{q.deelDrop}}"><span class="grip gp">${I('grip', 12)}</span>
<div style="min-width: 0; display: flex; flex-direction: column; gap: 2px">
<sc-if value="{{q.hasKop}}" hint-placeholder-val="{{ false }}"><div class="lk" draggable="true" title="Sleep om de les te verplaatsen" onDragStart="{{q.dragStart}}" onDragEnd="{{dragEnd}}"><button class="lb" aria-label="{{q.kopLabel}}" aria-expanded="{{q.moveOpen}}" onClick="{{q.toggleKop}}"><span class="cm" style="background: {{q.kopCol}}"></span>{{q.kop}}<span class="dc">${I('down', 12)}</span></button><sc-if value="{{q.extra}}" hint-placeholder-val="{{ false }}"><span class="src">deze week</span></sc-if></div></sc-if>
<sc-if value="{{q.isVast}}" hint-placeholder-val="{{ true }}"><div>
<sc-if value="{{q.hasNaam}}" hint-placeholder-val="{{ false }}"><div class="nm">{{q.naam}}</div></sc-if>
<button class="wt" title="Klik om te bewerken, sleep om te verplaatsen" aria-label="{{q.editLabel}}" onClick="{{q.edit}}"><sc-for list="{{q.lines}}" as="l" hint-placeholder-count="4"><span style="display: block"><sc-for list="{{l.segs}}" as="g" hint-placeholder-count="1"><span class="{{g.cls}}" onClick="{{g.go}}">{{g.t}}</span></sc-for></span></sc-for></button>
<sc-if value="{{q.hasTag}}" hint-placeholder-val="{{ false }}"><div class="src">{{q.tag}}</div></sc-if>
</div></sc-if>
<sc-if value="{{q.isProp}}" hint-placeholder-val="{{ false }}"><div class="pb">
<div style="display: flex; align-items: center; gap: 2px; height: 28px; color: var(--pr)">
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Voorstel">${P.sparkle}</svg>
<div class="acts" style="margin-left: auto; display: flex; gap: 2px">
<button class="ib" ${sm} aria-label="Overnemen" title="Overnemen" onClick="{{q.accept}}">${I('check')}</button>
<button class="ib" ${sm} aria-label="Nieuw voorstel" title="Nieuw voorstel" onClick="{{q.regen}}">${I('sparkle')}</button>
<button class="ib" ${sm} aria-label="Verwerp voorstel" title="Verwerp voorstel" onClick="{{q.reject}}">${I('x')}</button>
</div>
</div>
<p class="wod"><sc-for list="{{q.propLines}}" as="l" hint-placeholder-count="4"><span style="display: block"><sc-for list="{{l.segs}}" as="g" hint-placeholder-count="1"><span class="{{g.cls}}">{{g.t}}</span></sc-for></span></sc-for></p>
<sc-if value="{{q.hasUnder}}" hint-placeholder-val="{{ false }}"><button class="yv" aria-expanded="{{q.ownOpen}}" onClick="{{q.toggleOwn}}"><span class="{{q.ownCls}}">${I('down', 12)}</span>Jouw versie</button>
<sc-if value="{{q.ownOpen}}" hint-placeholder-val="{{ false }}"><p class="wod own"><sc-for list="{{q.ownLines}}" as="l" hint-placeholder-count="4"><span style="display: block"><sc-for list="{{l.segs}}" as="g" hint-placeholder-count="1"><span class="{{g.cls}}">{{g.t}}</span></sc-for></span></sc-for></p><div class="src" style="margin-top: 4px">Verwerpen zet deze terug.</div></sc-if></sc-if>
</div></sc-if>
<sc-if value="{{q.isEd}}" hint-placeholder-val="{{ false }}"><div style="display: flex; flex-direction: column; gap: 4px">
<label><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">{{q.edLabel}}</span><textarea class="ed" ref="{{q.af}}" rows="{{q.rows}}" placeholder="{{q.placeholder}}" value="{{q.draft}}" onChange="{{q.setDraft}}" onKeyDown="{{q.key}}" onFocus="{{q.focus}}" onBlur="{{q.blur}}"></textarea></label>
${sugList('q')}
<sc-if value="{{q.hasEdNote}}" hint-placeholder-val="{{ false }}"><div class="src">{{q.edNote}}</div></sc-if>
<span style="display: flex; gap: 2px; margin-left: -6px" onMouseDown="{{q.hold}}"><sc-if value="{{q.kanVoor}}" hint-placeholder-val="{{ true }}">
<button class="{{q.regenIb}}" aria-label="Nieuw voorstel" title="Nieuw voorstel" aria-disabled="{{q.regenDis}}" onClick="{{q.regen}}">${I('sparkle')}</button>
<button class="{{q.pickIb}}" aria-label="Kies eigen WOD" title="Kies eigen WOD" aria-disabled="{{q.pickDis}}" onClick="{{q.togglePick}}">${I('lib')}</button>
</sc-if><sc-if value="{{q.isTyp}}" hint-placeholder-val="{{ false }}">${vetKnop('q')}</sc-if></span>
</div></sc-if>
</div>
<button class="ib pm" style="width: 24px; height: 24px" aria-label="{{q.menuLabel}}" title="Acties" aria-haspopup="menu" aria-expanded="{{q.menuOpen}}" onClick="{{q.toggleMenu}}">${I('more', 14)}</button>
<sc-if value="{{q.menuOpen}}" hint-placeholder-val="{{ false }}"><div class="{{q.popCls}}" style="top: 26px; width: 248px" role="menu" aria-label="{{q.menuLabel}}">
<sc-if value="{{q.isProp}}" hint-placeholder-val="{{ false }}"><button class="mi" role="menuitem" onClick="{{q.accept}}">${I('check', 14)}Overnemen</button></sc-if>
<button class="mi" role="menuitem" onClick="{{q.edit}}">${I('pencil', 14)}Bewerk</button>
<button class="{{q.regenCls}}" role="menuitem" aria-disabled="{{q.regenDis}}" onClick="{{q.regen}}">${I('sparkle', 14)}Nieuw voorstel</button>
<button class="{{q.pickCls}}" role="menuitem" aria-disabled="{{q.pickDis}}" onClick="{{q.togglePick}}">${I('lib', 14)}Kies eigen WOD</button>
<sc-if value="{{q.meer}}" hint-placeholder-val="{{ false }}"><button class="{{q.hoogCls}}" role="menuitem" aria-disabled="{{q.hoogDis}}" onClick="{{q.hoger}}">${I('up', 14)}Zet hoger</button><button class="{{q.laagCls}}" role="menuitem" aria-disabled="{{q.laagDis}}" onClick="{{q.lager}}">${I('down', 14)}Zet lager</button></sc-if>
<button class="{{q.moveCls}}" role="menuitem" aria-disabled="{{q.moveDis}}" onClick="{{q.toggleMove}}">${I('move', 14)}Verplaats of wissel</button>
<button class="{{q.kopCls}}" role="menuitem" aria-disabled="{{q.kopDis}}" onClick="{{q.kopie}}">${I('copy', 14)}Kopieer naar andere week</button>
<sc-if value="{{q.extra}}" hint-placeholder-val="{{ false }}"><button class="mi" role="menuitem" onClick="{{q.zetVast}}">${I('pin', 14)}{{q.vastLabel}}</button></sc-if>
${sep}<button class="{{q.wisCls}}" role="menuitem" aria-disabled="{{q.wisDis}}" onClick="{{q.wis}}">${I('trash', 14)}{{q.wisLabel}}</button>
<sc-if value="{{q.isLes}}" hint-placeholder-val="{{ false }}"><button class="mi" role="menuitem" onClick="{{q.haalWeg}}">${I('x', 14)}{{q.wegLabel}}</button></sc-if>
<sc-if value="{{q.hasNote}}" hint-placeholder-val="{{ false }}">${sep}<div class="mnote">{{q.note}}</div></sc-if>
</div></sc-if>
<sc-for list="{{q.askOpen}}" as="a" hint-placeholder-count="0"><div class="{{q.popCls}}" style="top: calc(100% + 4px); width: 260px; padding: 4px">${askBox('a')}</div></sc-for>
<sc-if value="{{q.pickOpen}}" hint-placeholder-val="{{ false }}"><div class="{{q.popCls}}" style="top: 26px; width: 240px">
<div class="mh">Eigen WODs</div>
<sc-for list="{{q.eigen}}" as="e" hint-placeholder-count="4"><button class="mi" onClick="{{e.go}}"><span style="flex: 1 1 auto">{{e.naam}}</span><span style="font-size: 12px; color: var(--tx3)">{{e.sub}}</span></button></sc-for>
${sep}<a class="mi" href="WodsNieuw.dc.html">Alle eigen WODs</a>
</div></sc-if>
<sc-if value="{{q.moveOpen}}" hint-placeholder-val="{{ false }}"><div class="{{q.popCls}}" style="top: 26px; width: 240px">
<div class="mh">{{q.moveKop}}</div>
<sc-if value="{{q.hasModes}}" hint-placeholder-val="{{ true }}"><div class="seg" role="group" aria-label="Wat verplaats je" style="margin: 2px 4px 4px"><button class="{{q.segDag}}" onClick="{{q.setDag}}">Hele les</button><button class="{{q.segDeel}}" onClick="{{q.setDeel}}">{{q.deelLabel}}</button></div></sc-if>
<sc-for list="{{q.targets}}" as="e" hint-placeholder-count="6"><button class="{{e.cls}}" onClick="{{e.go}}"><span style="flex: 1 1 auto">{{e.naam}}</span><span style="font-size: 12px; color: var(--tx3)">{{e.sub}}</span></button></sc-for>
${sep}<div class="mnote">{{q.moveNote}}</div><div class="mnote" style="padding-top: 0">{{q.dragHint}}</div>
</div></sc-if>
</div>`;

const css = `.col{position:relative;min-width:0;display:flex;flex-direction:column;border-left:1px solid var(--ln)}.col:first-child{border-left:0}.col.sel{box-shadow:inset 0 0 0 2px var(--fc)}
.dh{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;padding:10px 4px 8px 12px;border:0;background:transparent;color:var(--tx);text-align:left;cursor:pointer;font:inherit}.dh:hover{background:var(--hv)}.dw{flex:1 1 auto;min-width:0}.dw .dh{width:100%;padding:10px 4px 2px 12px}.dw .dh.dl{flex-direction:row;padding:3px 4px 5px 12px}.dc{display:inline-flex;color:var(--tx3)}
.dd{font-size:12px;font-weight:500;color:var(--tx3)}.dl{display:flex;align-items:center;gap:6px;font-weight:500;white-space:nowrap}
.part{position:relative}.pm{position:absolute;top:-2px;right:-8px;background:var(--sf);box-shadow:0 0 0 2px var(--sf)}.part.prop .acts{margin-right:20px}.part.prop .pm{background:var(--prbg);box-shadow:none;top:2px;right:-4px}
.yv{display:inline-flex;align-items:center;gap:4px;margin-top:6px;padding:0;border:0;background:transparent;color:var(--tx2);font:500 12px Inter,sans-serif;cursor:pointer}.yv:hover{color:var(--tx)}.own{color:var(--tx2);border-left:2px solid var(--ln2);padding-left:8px;margin-top:4px}
.col.drag{opacity:.45}.col.drop{box-shadow:inset 0 0 0 2px var(--fc);background:color-mix(in srgb,var(--fc) 6%,transparent)}.col.nodrop{box-shadow:inset 0 0 0 2px var(--ln2)}
.grip{display:inline-flex;margin-left:-10px;width:12px;opacity:0;color:var(--tx3)}.col:hover .grip{opacity:1}.dw[draggable="true"] .dh:first-child{cursor:grab}
.note{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:8px;max-width:calc(100% - 48px);padding:6px 4px 6px 14px;border-radius:8px;background:var(--sf);color:var(--tx);font-size:13px;box-shadow:var(--sh)}
.part .gp{position:absolute;left:-11px;top:6px;margin:0;opacity:0}.part[draggable="true"]:hover .gp{opacity:1}.part.weg{opacity:.45}.part.hier{box-shadow:0 0 0 2px var(--fc);border-radius:6px}.part.voor::before,.part.na::after{content:"";position:absolute;left:0;right:0;height:2px;border-radius:1px;background:var(--fc)}.part.voor::before{top:-7px}.part.voor:first-child::before{top:-3px}.part.voor:has(.lk)::before{top:22px}.part.na::after{bottom:-7px}
.pm{opacity:0}.part:hover .pm,.part:focus-within .pm,.pm[aria-expanded="true"]{opacity:1}
.wod{margin:0;white-space:pre-line;font-size:13px;line-height:20px}.nm{font-weight:600;font-size:13px}.src{font-size:12px;line-height:16px;color:var(--tx3)}
.wt{display:block;width:calc(100% + 12px);margin:0 -6px;padding:2px 6px;border:0;border-radius:6px;background:transparent;color:var(--tx);font:400 13px/20px Inter,sans-serif;text-align:left;cursor:text}.wt:hover{background:var(--hv)}
.pb{margin:0 -6px;padding:4px 6px 6px;border-radius:6px;background:var(--prbg)}.pb .acts{opacity:0;transition:opacity .12s}.part:hover .acts,.part:focus-within .acts,.col.sel .acts{opacity:1}
@media (pointer:coarse){.pm,.pb .acts,.grip{opacity:1}.part .gp{opacity:0}.part{padding-right:24px}}
.ed{display:block;width:100%;box-sizing:border-box;border:1px solid var(--ln2);border-radius:6px;background:var(--sf);color:var(--tx);resize:vertical;padding:6px 8px;font:400 13px/20px Inter,sans-serif}.ed::placeholder{color:var(--tx3)}
.u{text-decoration:underline dotted var(--atd) 2px;text-underline-offset:3px}.dot{width:6px;height:6px;border-radius:50%;background:var(--atd);display:inline-block}
.pl{left:6px;right:auto}.ib.off{color:var(--tx3);opacity:.5;cursor:default}.ib.off:hover{background:transparent}
.mnote{padding:6px 10px 4px;font-size:12px;line-height:16px;color:var(--tx3)}.mh{padding:4px 10px 2px;font-size:12px;font-weight:500;color:var(--tx3)}
.app{min-width:988px}
.ol{font-size:12px;font-weight:500;color:var(--tx3)}.dlgw{position:fixed;inset:0;z-index:25;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.4)}.dlg.pop{position:static;box-sizing:border-box;max-height:100%;overflow:auto;padding:16px 20px;gap:12px;outline:none}.dh2{display:flex;align-items:center;gap:8px}.kr4{display:grid;grid-template-columns:20px minmax(0,1.1fr) minmax(0,.8fr) minmax(0,1.6fr);gap:8px;align-items:center;min-height:30px;font-size:13px;cursor:pointer}.kr4+.kr4{border-top:1px solid var(--ln)}.kr4 input{margin:0;width:16px;height:16px;accent-color:var(--fc)}.msg{font-size:13px;color:var(--tx2)}.lk{display:flex;align-items:center;gap:6px;padding-right:20px;cursor:grab}.lb{display:inline-flex;align-items:center;gap:4px;margin:0 -6px;padding:2px 6px;border:0;border-radius:6px;background:transparent;color:var(--tx2);font:500 12px/18px Inter,sans-serif;text-align:left;cursor:pointer}.lb:hover{background:var(--hv);color:var(--tx)}.plus{margin:0;color:var(--tx3)}.dl1{align-self:flex-start}.chev{transition:transform .12s;display:inline-flex}.rot{transform:rotate(-90deg)}
.lst{display:flex;flex-direction:column;gap:12px;padding:0 12px 14px}`;

const day = `<sc-for list="{{days}}" as="c" hint-placeholder-count="7">
<div class="{{c.cls}}" onDragEnter="{{c.eenOver}}" onDragOver="{{c.eenOver}}" onDrop="{{c.eenDrop}}">
<div style="display: flex; align-items: flex-start">
<div class="dw" draggable="{{c.dragAttr}}" title="{{c.dragTitle}}" onDragStart="{{c.dragStart}}" onDragEnd="{{dragEnd}}">
<button class="dh" aria-label="{{c.titel}}, details" onClick="{{c.pick}}"><span class="dd"><span class="grip">${I('grip', 12)}</span>{{c.kort}}</span></button>
<button class="dh dl" title="{{c.typeUitleg}}" aria-label="{{c.typeLabel}}" aria-expanded="{{c.typeOpen}}" onClick="{{c.toggleType}}"><sc-if value="{{c.pin}}" hint-placeholder-val="{{ false }}"><span title="Moment" style="display: inline-flex">${I('pin', 13)}</span></sc-if><sc-if value="{{c.noPin}}" hint-placeholder-val="{{ true }}"><span class="cm" style="background: {{c.cm}}"></span></sc-if>{{c.label}}<span class="dc">${I('down', 12)}</span></button>
</div>
<div style="display: flex; padding: 6px 4px 0 0">
<sc-if value="{{c.warn}}" hint-placeholder-val="{{ false }}"><button class="ib" ${sm} aria-label="Bekijk aandachtspunt" title="Bekijk aandachtspunt" aria-expanded="{{c.warnOpen}}" onClick="{{c.toggleWarn}}"><span class="dot"></span></button></sc-if>
</div>
</div>
<sc-if value="{{c.typeOpen}}" hint-placeholder-val="{{ false }}"><div class="{{c.popCls}}" style="top: 62px; width: 272px">
<div class="mh">Wissel met</div>
<sc-for list="{{c.doelen}}" as="e" hint-placeholder-count="6"><button class="{{e.cls}}" onClick="{{e.go}}"><span class="cm" style="background: {{e.cm}}"></span><span style="flex: 1 1 auto">{{e.type}}</span><span style="font-size: 12px; color: var(--tx3)">{{e.dag}}</span></button></sc-for>
<div class="mnote">Het type en alle delen gaan samen. De andere lessen van de dag blijven staan.</div>
${sep}<div class="mh">Of kies een ander lestype</div>
<div style="display: flex; gap: 8px; padding: 4px 10px"><select class="fld" aria-label="Ander lestype" value="{{c.type}}" onChange="{{c.setType}}"><sc-for list="{{typeOpts}}" as="o" hint-placeholder-count="16"><option>{{o.v}}</option></sc-for></select></div>
<div class="mnote">{{c.planNote}}</div>
<sc-if value="{{c.custom}}" hint-placeholder-val="{{ false }}"><button class="mi" onClick="{{c.reset}}">Terug naar het weekritme</button></sc-if>
</div></sc-if>
<sc-if value="{{c.warnOpen}}" hint-placeholder-val="{{ false }}"><div class="{{c.popCls}}" style="top: 40px; width: 280px; padding: 4px"><sc-for list="{{c.warns}}" as="w" hint-placeholder-count="1">${warnBox('w')}</sc-for></div></sc-if>
<div class="lst">
<sc-if value="{{c.dicht}}" hint-placeholder-val="{{ false }}"><div style="font-size: 13px; color: var(--tx2)">{{c.dichtNaam}}<div><button class="yv" onClick="{{c.open}}">Toch open</button></div></div></sc-if>
<sc-for list="{{c.parts}}" as="q" hint-placeholder-count="1">${part}</sc-for>
<sc-if value="{{c.kanDeel}}" hint-placeholder-val="{{ false }}"><button class="yv plus dl1" aria-label="{{c.deelLabel}}" title="{{c.deelLabel}}" onClick="{{c.voegDeel}}">${I('plus', 12)}Deel</button></sc-if>
</div>
</div>
</sc-for>`;

// Row 2 and further: one lesson per day, or the place to add one.
const others = `<sc-if value="{{alleLessen}}" hint-placeholder-val="{{ true }}"><sc-for list="{{rijen}}" as="r" hint-placeholder-count="3">
<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border-top: 1px solid var(--ln)">
<sc-for list="{{r.cellen}}" as="x" hint-placeholder-count="7"><div class="{{x.cls}}" onDragEnter="{{x.dragOver}}" onDragOver="{{x.dragOver}}" onDrop="{{x.drop}}"><div class="lst" style="padding-top: 8px; padding-bottom: 12px">
<sc-for list="{{x.lessen}}" as="q" hint-placeholder-count="1">${part}</sc-for>
<sc-if value="{{x.kanDeel}}" hint-placeholder-val="{{ false }}"><button class="yv plus dl1" aria-label="{{x.deelLabel}}" title="{{x.deelLabel}}" onClick="{{x.voegDeel}}">${I('plus', 12)}Deel</button></sc-if>
<sc-if value="{{x.plus}}" hint-placeholder-val="{{ false }}"><div style="position: relative">
<button class="yv plus" aria-label="{{x.plusLabel}}" aria-expanded="{{x.plusOpen}}" onClick="{{x.togglePlus}}">${I('plus', 12)}Les</button>
<sc-if value="{{x.plusOpen}}" hint-placeholder-val="{{ false }}"><div class="{{x.popCls}}" style="top: 26px; width: 240px">
<div class="mh">Les toevoegen</div>
<sc-for list="{{x.soorten}}" as="e" hint-placeholder-count="4"><button class="mi" onClick="{{e.go}}"><span class="cm" style="background: {{e.col}}"></span>{{e.naam}}</button></sc-for>
${sep}<div style="display: flex; gap: 6px; padding: 4px 10px"><input class="fld" aria-label="Naam van een nieuwe les" placeholder="Nieuwe les, typ een naam" value="{{x.naam}}" onChange="{{x.setNaam}}" onKeyDown="{{x.naamKey}}"><button class="b" aria-label="Voeg nieuwe les toe" onClick="{{x.voeg}}">${I('plus', 14)}</button></div>
<div class="mnote">Geldt alleen deze week. Elke week kan daarna via het ⋯ menu van de les.</div>
${sep}<a class="mi" href="OpzetNieuw.dc.html">${I('opzet', 14)}Beheer lestypen in Opzet</a>
</div></sc-if>
</div></sc-if>
</div></div></sc-for>
</div>
</sc-for></sc-if>`;

const dialogs = `<sc-if value="{{kopOpen}}" hint-placeholder-val="{{ false }}"><div class="dlgw"><div class="dlg pop" role="dialog" aria-modal="true" aria-label="Kopieer lessen" tabindex="-1" ref="{{dlgRef}}" style="width: 620px; max-width: 100%">
<div class="dh2"><h2>Kopieer lessen uit week {{wk}}</h2><button class="ib" style="margin-left: auto" aria-label="Sluit" onClick="{{sluit}}">${I('x')}</button></div>
<label style="display: flex; align-items: center; gap: 8px; font-size: 13px">Naar<select class="fld" style="width: 260px" value="{{naar}}" onChange="{{setNaar}}"><sc-for list="{{weekOpts}}" as="o" hint-placeholder-count="3"><option value="{{o.v}}">{{o.t}}</option></sc-for></select></label>
<div><sc-for list="{{rijenKop}}" as="y" hint-placeholder-count="8"><label class="kr4" style="{{y.st}}"><input type="checkbox" checked="{{y.aan}}" disabled="{{y.dis}}" onChange="{{y.zet}}"><span>{{y.label}}</span><span style="color: var(--tx3)">{{y.dag}}</span><span>${I('right', 12)} {{y.tekst}}</span></label></sc-for></div>
<sc-if value="{{kopLeeg}}" hint-placeholder-val="{{ false }}"><div class="msg">In deze week staat nog niets vast om te kopiëren.</div></sc-if>
<div class="hint">Elke les gaat naar de dag waar die les in de andere week staat. Wat daar al vaststaat, blijft staan. Momenten, blokken en voorstellen gaan niet mee.</div>
<div style="display: flex; justify-content: flex-end; gap: 8px"><button class="b" onClick="{{sluit}}">Annuleer</button><button class="{{kopCls}}" onClick="{{kopieer}}">{{kopLabel}}</button></div>
</div></div></sc-if>
<sc-if value="{{expOpen}}" hint-placeholder-val="{{ false }}"><div class="dlgw"><div class="dlg pop" role="dialog" aria-modal="true" aria-label="Exporteer week" tabindex="-1" ref="{{dlgRef}}" style="width: 1000px; max-width: 100%">
<div class="dh2"><h2>Exporteer week {{wk}}</h2><button class="ib" style="margin-left: auto" aria-label="Sluit" onClick="{{sluit}}">${I('x')}</button></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px"><div class="seg" role="group" aria-label="Vorm"><button style="padding: 0 12px" class="{{segBeeld}}" onClick="{{naarBeeld}}">Afbeelding</button><button style="padding: 0 12px" class="{{segTekst}}" onClick="{{naarTekst}}">Tekst</button></div><div class="seg" role="group" aria-label="Welke lessen"><button style="padding: 0 12px" class="{{segExAlle}}" onClick="{{exAlles}}">Alle lessen</button><button style="padding: 0 12px" class="{{segExEen}}" onClick="{{exEen}}">Eerste les</button></div></div>
<sc-if value="{{exProps}}" hint-placeholder-val="{{ false }}"><div class="msg" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px"><span class="dot"></span>{{exPropText}}<button class="b" onClick="{{acceptAll}}">Zet vast</button></div></sc-if>
<sc-if value="{{exLeeg}}" hint-placeholder-val="{{ false }}"><div class="msg" style="display: flex; align-items: center; gap: 8px"><span class="dot"></span>{{exLeegText}}</div></sc-if>
<sc-if value="{{exBeeld}}" hint-placeholder-val="{{ true }}"><canvas class="exc" ref="{{exRef}}" role="img" aria-label="Voorbeeld van de week als afbeelding" style="display: block; width: 100%; border: 1px solid var(--ln); border-radius: 6px; box-sizing: border-box"></canvas></sc-if>
<sc-if value="{{exTekst}}" hint-placeholder-val="{{ false }}"><textarea class="ed" aria-label="De week als tekst" rows="18" readOnly="{{exTekst}}" value="{{exText}}"></textarea></sc-if>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px"><span class="msg" role="status" style="flex: 1 1 200px">{{exMsg}}</span><sc-if value="{{exBeeld}}" hint-placeholder-val="{{ true }}"><button class="b" onClick="{{exDown}}">${I('download', 14)}Download</button></sc-if><button class="b p" onClick="{{exKopie}}">${I('copy', 14)}{{exKnop}}</button></div>
</div></div></sc-if>`;

const body = `<div style="display: flex; flex-wrap: wrap; align-items: flex-start">
<main style="flex: 999 1 988px; min-width: 988px; box-sizing: border-box; padding: 16px 24px 32px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
<div style="display: flex; align-items: center; gap: 4px">
<button class="{{terugCls}}" aria-label="Vorige week" title="Vorige week" aria-disabled="{{terugDis}}" onClick="{{terug}}">${I('left')}</button>
<button class="{{verderCls}}" aria-label="Volgende week" title="Volgende week" aria-disabled="{{verderDis}}" onClick="{{verder}}">${I('right')}</button>
</div>
<h1>Week {{wk}}</h1>
<span style="color: var(--tx3); font-size: 14px">{{datum}}</span>
<sc-if value="{{nietNu}}" hint-placeholder-val="{{ false }}"><button class="b g" onClick="{{naarNu}}">Deze week</button></sc-if>
<div style="margin-left: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
<div class="seg" role="group" aria-label="Welke lessen zie je"><button style="padding: 0 10px" class="{{segAlle}}" onClick="{{toonAlle}}">Alle lessen</button><button style="padding: 0 10px" class="{{segReg}}" onClick="{{toonReg}}">Eerste les</button></div>
<sc-if value="{{attShow}}" hint-placeholder-val="{{ true }}">
<div style="position: relative">
<button class="b g" aria-expanded="{{attOpen}}" onClick="{{toggleAtt}}"><span class="dot"></span>{{attLabel}}</button>
<sc-if value="{{attOpen}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="width: 320px; padding: 4px">
<sc-for list="{{warns}}" as="w" hint-placeholder-count="2">${warnBox('w')}</sc-for>
</div>
</sc-if>
</div>
</sc-if>
<button class="b p" onClick="{{fillEmpty}}">${I('sparkle', 14)}Vul lege lessen</button>
<button class="ib" aria-label="Exporteer week" title="Exporteer week" onClick="{{openExp}}">${I('download')}</button>
<div style="position: relative">
<button class="ib" aria-label="Weekmenu" aria-expanded="{{weekOpen}}" onClick="{{toggleWeek}}">${I('more')}</button>
<sc-if value="{{weekOpen}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="width: 248px">
<button class="mi" onClick="{{openKopie}}">${I('copy', 14)}Kopieer lessen naar andere week</button>
<button class="{{propsCls}}" onClick="{{acceptAll}}">${I('check', 14)}Zet alle voorstellen vast</button>
<button class="{{propsCls}}" onClick="{{rejectAll}}">${I('x', 14)}Verwerp alle voorstellen</button>
${sep}
<div style="padding: 4px 10px; font-size: 12px; color: var(--tx3)">{{tplText}}</div>
</div>
</sc-if>
</div>
</div>
</div>
<div style="background: var(--sf); border: 1px solid var(--ln); border-radius: 8px" class="wks">
<div style="min-width: 938px">
<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr))">
${day}
</div>
${others}
</div>
</div>
</main>
<sc-if value="{{panelOpen}}" hint-placeholder-val="{{ false }}">
<aside aria-label="Details van de dag" style="flex: 1 1 270px; min-width: 270px; align-self: stretch; background: var(--sf); border-left: 1px solid var(--ln); padding: 16px 20px; display: flex; flex-direction: column; gap: 16px; box-sizing: border-box">
<div style="display: flex; align-items: center; gap: 8px">
<h2>{{d.titel}}</h2>
<button class="ib" style="margin-left: auto" aria-label="Sluit details" onClick="{{closePanel}}">${I('x')}</button>
</div>
<div style="display: flex; flex-direction: column">
<div class="pr"><span>Type</span><span>{{d.dagtype}}</span></div>
<sc-for list="{{d.all}}" as="q" hint-placeholder-count="2"><div class="pr"><span>{{q.label}}</span><span>{{q.status}}</span></div></sc-for>
<div class="pr"><span>Blok</span><span>{{d.blok}}</span></div>
<div class="pr"><span>Bewegingen</span><span>{{d.bew}}</span></div>
<sc-if value="{{d.hasAsks}}" hint-placeholder-val="{{ false }}"><div class="pr"><span>Telt niet mee</span><span>{{d.askText}}</span></div></sc-if>
</div>
<sc-if value="{{d.hasAsks}}" hint-placeholder-val="{{ false }}"><div style="border: 1px solid var(--ln); border-radius: 8px"><sc-for list="{{d.asks}}" as="a" hint-placeholder-count="1">${askBox('a')}</sc-for></div></sc-if>
<div class="hint">Elke les heeft zijn eigen ⋯ menu. Klik op het type of de naam van een les om te wisselen, of sleep de les.</div>
</aside>
</sc-if>
</div>
<sc-if value="{{noteShow}}" hint-placeholder-val="{{ false }}"><div class="note" role="status">{{noteText}}<button class="ib" style="width: 28px; height: 28px" aria-label="Sluit melding" onClick="{{closeNote}}">${I('x', 14)}</button></div></sc-if>
${dialogs}`;

page('WeekNieuw', 'Weekplanner, nieuwe stijl', 1040, css, body, ['plan-logic', 'moves-logic', 'blok-logic', 'week-data', 'teken', 'week-logic', 'week-acties'].map((f) => fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8')).join('\n'));
console.log('week built');
