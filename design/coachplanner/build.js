// Builds the four new-style screens and their dark wrappers from shared parts.
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'project');

const P = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  week: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  jaar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M3 10h18"/><path d="M8 2v4"/><path d="M17 14h-6"/><path d="M13 18H7"/><path d="M7 14h.01"/><path d="M17 18h.01"/>',
  opzet: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  bold: '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/>',
  italic: '<line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/>',
  strike: '<path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" x2="20" y1="12" y2="12"/>',
  list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  listnum: '<path d="M10 12h11"/><path d="M10 18h11"/><path d="M10 6h11"/><path d="M4 10h2"/><path d="M4 6h1v4"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  lib: '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  dumbbell: '<path d="M14.4 14.4 9.6 9.6"/><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/>',
  sparkle: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  pen: '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  omenom: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  calplus: '<path d="M8 2v4"/><path d="M16 2v4"/><path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"/><path d="M3 10h18"/><path d="M16 19h6"/><path d="M19 16v6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'
};
const I = (n, sz = 16) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

// Colour roles of Material 3. In the scheme: --bg surface, --sf surface container, --sf2 surface container high, --ln outline variant, --ln2 outline, --tx on surface, --tx2 and --tx3 on surface variant, --hv hover layer, --fc and --btn primary, --btx on primary, --pc and --onpc primary container, --sc and --onsc secondary container, --inv and --oninv inverse surface, --scr scrim.
// Fixed, outside the scheme: --pr and --prbg for a suggestion, --at and --atd for a notice, --kort to --k10 for the classes.
// --kt is the tint of a class head in the week: 50% in light keeps dark text at 4.5:1 or more for every class colour, dark stays at 32% because more tint lowers the contrast of light text.
const CSS = `body{margin:0}
.lt{--bg:#F9F9FF;--sf:#EDEDF4;--sf2:#E7E8EE;--ln:#C4C6D0;--ln2:#74777F;--tx:#191C20;--tx2:#44474E;--tx3:#44474E;--fc:#415F91;--btn:#415F91;--btx:#FFFFFF;--pc:#D6E3FF;--onpc:#284777;--sc:#DAE2F9;--onsc:#3E4759;--inv:#2E3036;--oninv:#F0F0F7;--scr:rgba(0,0,0,.32);--hv:color-mix(in srgb,var(--tx) 8%,transparent);--sh:0 1px 2px rgba(0,0,0,.3),0 2px 6px 2px rgba(0,0,0,.15);--pr:#284777;--prbg:#D6E3FF;--at:#A04A08;--kt:50%;--gl:#FFE08B;--ongl:#241A00;--rd:#FFDAD6;--onrd:#410002;--atd:#F59E0B;--kort:#22A55A;--lang:#C026D3;--int:#0891B2;--wk:#71717A;--k5:#2563EB;--k6:#DC2626;--k7:#854D0E;--k8:#EC4899;--k9:#14532D;--k10:#18181B}
.dk{color-scheme: dark; --bg:#111318;--sf:#1D2024;--sf2:#282A2F;--ln:#44474E;--ln2:#8E9099;--tx:#E2E2E9;--tx2:#C4C6D0;--tx3:#C4C6D0;--fc:#AAC7FF;--btn:#AAC7FF;--btx:#0A305F;--pc:#284777;--onpc:#D6E3FF;--sc:#3E4759;--onsc:#DAE2F9;--inv:#E2E2E9;--oninv:#2E3036;--scr:rgba(0,0,0,.5);--hv:color-mix(in srgb,var(--tx) 8%,transparent);--sh:0 1px 2px rgba(0,0,0,.3),0 2px 6px 2px rgba(0,0,0,.15);--pr:#D6E3FF;--prbg:#284777;--at:#FBBF24;--kt:32%;--gl:#574500;--ongl:#FFE08B;--rd:#93000A;--onrd:#FFDAD6;--atd:#FBBF24;--kort:#4ADE80;--lang:#E879F9;--int:#22D3EE;--wk:#A1A1AA;--k5:#60A5FA;--k6:#F87171;--k7:#B4762F;--k8:#FBCFE8;--k9:#15803D;--k10:#FFFFFF}
.app{display:flex;align-items:flex-start;background:var(--bg);color:var(--tx);font:400 14px/20px Roboto,system-ui,sans-serif;min-height:{{MINH}}px;font-variant-numeric:tabular-nums}.app a{color:var(--tx2);text-decoration:none}.app a:hover{color:var(--tx)}
.pg{flex:1 1 0;min-width:0}.rail{flex:0 0 80px;position:sticky;top:0;z-index:21;display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px 0}.app .rail a{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:64px;border-radius:16px;font:500 12px/16px Roboto,system-ui,sans-serif;color:var(--tx2)}.rail a span{display:flex;width:56px;height:32px;border-radius:16px;align-items:center;justify-content:center}.rail a:hover span{background:var(--hv)}.app .rail a.on{color:var(--tx)}.rail a.on span{background:var(--sc);color:var(--onsc)}.rail .pop{top:0;left:calc(100% + 4px);right:auto}
.brand{width:40px;height:40px;border-radius:12px;overflow:hidden;background:var(--pc);color:var(--onpc);display:flex;align-items:center;justify-content:center;font:500 16px/24px Roboto,system-ui,sans-serif;margin-bottom:4px}
@media (max-width:700px){.app{flex-wrap:wrap}.pg{flex-basis:100%}.rail{position:static;flex:1 1 100%;flex-direction:row;justify-content:space-around;padding:8px}.brand{display:none}.rail .pop{top:calc(100% + 4px);left:auto;right:0}}
.ib{width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:20px;background:transparent;color:var(--tx2);cursor:pointer;flex-shrink:0}.ib:hover{background:var(--hv);color:var(--tx)}
.b{height:40px;padding:0 16px;display:inline-flex;align-items:center;gap:8px;border:1px solid var(--ln2);border-radius:20px;background:transparent;color:var(--btn);font:500 14px/20px Roboto,system-ui,sans-serif;cursor:pointer;white-space:nowrap}.b:hover{background:var(--hv)}.b.p{background:var(--btn);border-color:var(--btn);color:var(--btx)}.b.p:hover{background:color-mix(in srgb,var(--btx) 8%,var(--btn))}.b.g{border-color:transparent;padding:0 12px}
@media (pointer:coarse){.ib,.b,.li,.sn,.cell{min-height:44px;min-width:44px}}
.app button:focus-visible,.app a:focus-visible,.app input:focus-visible,.app select:focus-visible,.app textarea:focus-visible{outline:2px solid var(--fc);outline-offset:1px}
.pop{position:absolute;top:calc(100% + 4px);right:0;z-index:20;background:var(--sf2);border-radius:4px;box-shadow:var(--sh);padding:6px;display:flex;flex-direction:column;gap:2px}
.mi{display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:var(--tx);font:400 14px Roboto,system-ui,sans-serif;text-align:left;cursor:pointer}.mi:hover{background:var(--hv)}
.seg{display:flex;border:1px solid var(--ln2);border-radius:20px;overflow:hidden}.seg :is(button,a){flex:1 1 0;height:38px;padding:0 8px;display:inline-flex;align-items:center;justify-content:center;gap:4px;border:0;background:transparent;color:var(--tx);font:500 14px/20px Roboto,system-ui,sans-serif;cursor:pointer;white-space:nowrap}.seg :is(button,a)+:is(button,a){border-left:1px solid var(--ln2)}.seg :is(button,a):hover{background:var(--hv)}.seg :is(button,a).on{background:var(--sc);color:var(--onsc);box-shadow:inset 0 0 0 2px var(--pr)}
.seg>:first-child{border-radius:19px 0 0 19px}.seg>:last-child{border-radius:0 19px 19px 0}
.tabs{display:flex;gap:4px;margin-right:8px}.app .tabs a{position:relative;height:40px;padding:0 12px;display:inline-flex;align-items:center;border-radius:8px;font:500 14px/20px Roboto,system-ui,sans-serif;color:var(--tx2);text-decoration:none}.app .tabs a:hover{background:var(--hv)}.app .tabs a.on{color:var(--pr)}.tabs a.on::after{content:"";position:absolute;left:12px;right:12px;bottom:0;height:3px;border-radius:3px 3px 0 0;background:var(--pr)}.app .seg :is(button,a):focus-visible{outline-offset:-2px}
.vet{font-weight:500}.schuin{font-style:italic}.door{text-decoration:line-through}
.edbox{border:1px solid var(--ln2);border-radius:4px}.edbox:focus-within{border-color:var(--fc);box-shadow:0 0 0 1px var(--fc)}.edbox .ed{border:0;border-radius:4px 4px 0 0}.edbox .ed:focus{outline:none}
.obar{display:flex;flex-wrap:wrap;align-items:center;gap:0;padding:2px;border-top:1px solid var(--ln);border-radius:0 0 4px 4px;background:var(--sf2)}.obar .ib{width:28px;height:28px}.cm{width:8px;height:8px;border-radius:2px;display:inline-block;flex-shrink:0}.q{text-decoration:underline dotted var(--tx3) 1.5px;text-underline-offset:3px;cursor:pointer}.q:hover{color:var(--tx2)}.wb{padding:10px 10px 8px;display:flex;flex-direction:column;gap:8px}.wb+.wb{border-top:1px solid var(--ln)}
.pr{display:grid;grid-template-columns:112px minmax(0,1fr);gap:8px;align-items:center;font-size:14px;line-height:20px;min-height:32px}.pr>span:first-child,.pr>label{color:var(--tx3)}
.pv{justify-self:start;max-width:100%;height:28px;padding:0 6px;margin-left:-6px;border:0;border-radius:8px;background:transparent;color:var(--tx);font:400 14px Roboto,system-ui,sans-serif;cursor:pointer;text-align:left}.pv:hover{background:var(--hv)}
.fld{height:40px;width:100%;box-sizing:border-box;border:1px solid var(--ln2);border-radius:4px;background:transparent;color:var(--tx);font:400 14px/20px Roboto,system-ui,sans-serif;padding:0 12px}.fld option{background:var(--sf2);color:var(--tx)}
.t{width:100%;border-collapse:separate;border-spacing:0;overflow:clip;font-size:14px}.t th,.t td{text-align:left;font-weight:400;padding:0 12px;height:36px;border-bottom:1px solid var(--ln)}.t thead th{font-size:12px;font-weight:500;color:var(--tx3);height:32px}.t tbody tr:last-child th,.t tbody tr:last-child td{border-bottom:0}.t tbody tr:hover th,.t tbody tr:hover td{background:var(--hv)}
.sw{position:relative;width:32px;height:18px;border:0;border-radius:9px;background:var(--ln2);cursor:pointer;flex-shrink:0;padding:0}.sw::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--sf);transition:left .12s}.sw.on{background:var(--btn)}.sw.on::after{left:16px;background:var(--btx)}
.sn{display:flex;align-items:center;box-sizing:border-box;width:100%;height:40px;padding:0 16px;border:0;border-radius:20px;background:transparent;color:var(--tx2);font:500 14px/20px Roboto,system-ui,sans-serif;text-align:left;cursor:pointer}.sn:hover{background:var(--hv);color:var(--tx)}.sn.on{background:var(--sc);color:var(--onsc)}
.li{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;width:100%;min-height:44px;padding:4px 10px;border:0;border-radius:8px;background:transparent;color:var(--tx);font:400 14px Roboto,system-ui,sans-serif;text-align:left;cursor:pointer}.li:hover{background:var(--hv)}.li.on{background:var(--sc);color:var(--onsc)}.li.on .nm{font-weight:500}.li .sub{font-size:12px;color:var(--tx3)}
.mi.off,.b.off{color:var(--tx3);cursor:default}.mi.off:hover,.b.off:hover{background:transparent}.hint{font-size:12px;line-height:16px;color:var(--tx3)}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:4px;max-width:calc(100% - 48px);padding:4px 4px 4px 14px;border-radius:4px;background:var(--inv);color:var(--oninv);font-size:14px;box-shadow:var(--sh)}.toast .b{border-color:transparent;background:transparent;color:var(--oninv);text-decoration:underline;text-underline-offset:3px}.toast .ib{color:var(--oninv)}.toast .ib:hover,.toast .b:hover{background:transparent;color:var(--oninv)}
.ch{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border:1px solid var(--ln2);border-radius:8px;background:transparent;color:var(--tx);font:500 14px/20px Roboto,system-ui,sans-serif;cursor:pointer;white-space:nowrap}.ch:hover{background:var(--hv)}.ch.on{background:var(--sc);border-color:transparent;color:var(--onsc)}.app a.ch{color:var(--tx)}.bdg{min-width:16px;height:16px;box-sizing:border-box;border-radius:8px;padding:0 4px;background:var(--at);color:var(--bg);font:500 11px/16px Roboto,system-ui,sans-serif;text-align:center}
h1{margin:0;font-size:22px;line-height:28px;font-weight:400}h2{margin:0;font-size:16px;line-height:24px;font-weight:500}p{margin:0}`;

const helmet = (minH, extra = '') => `<helmet>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap" rel="stylesheet">
<style>
${CSS.replace('{{MINH}}', minH)}
${extra}
</style>
</helmet>`;

const TABS = [['week', 'WeekNieuw', 'Schedule'], ['opzet', 'OpzetNieuw', 'Setup']];
// Year is a view of Schedule. Workouts and Movements are parts of Setup.
const RAIL = { JaarNieuw: 'WeekNieuw', WodsNieuw: 'OpzetNieuw', BewegingenNieuw: 'OpzetNieuw' };
// Week and Year are two views of the schedule: tabs on a fixed place, left of the title.
const viewTabs = (jaar) => `<nav class="tabs" aria-label="View"><a${jaar ? ' href="WeekNieuw.dc.html"' : ' class="on" aria-current="page"'}>Week</a><a${jaar ? ' class="on" aria-current="page"' : ' href="JaarNieuw.dc.html"'}>Year</a></nav>`;
// The line under the title: plain text that says where the week or year stands. Notices stand in the first line, next to the status.
const SUB = 'display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px; line-height: 20px; color: var(--tx2)';
// One publish block for Week and Year: the status next to the title, and on the right the version on screen and the one filled button of the screen.
const pubStatus = '<span role="status" style="font-size: 14px; color: var(--tx2)">{{pubText}}</span>';
const pubBlok = `<sc-if value="{{pubKan}}" hint-placeholder-val="{{ true }}"><button class="b p" onClick="{{publiceer}}">${I('send', 14)}{{pubKnop}}</button></sc-if>
<div class="seg" role="group" aria-label="Version"><button class="{{segPlan}}" style="padding: 0 16px" aria-pressed="{{toonPlan}}" onClick="{{naarPlan}}">Planned</button><button class="{{segPub}}" style="padding: 0 16px" aria-pressed="{{toonPub}}" onClick="{{naarPub}}">Published</button></div>`;
const SETUP = [['typen', 'Classes'], ['blokken', 'Cycles'], ['ritme', 'Rotation'], ['momenten', 'Events'], ['regels', 'Rules']];
const setupNav = (file) => `<nav aria-label="Parts of Setup" style="flex: 1 1 200px; max-width: 240px; padding: 16px 8px 16px 16px; display: flex; flex-direction: column; gap: 2px; box-sizing: border-box">
${file === 'OpzetNieuw' ? '<sc-for list="{{secs}}" as="x" hint-placeholder-count="5"><button class="{{x.cls}}" aria-current="{{x.cur}}" onClick="{{x.go}}">{{x.label}}</button></sc-for>' : SETUP.map(([, l]) => `<a class="sn" href="OpzetNieuw.dc.html#${l.toLowerCase().replace(/ /g, '-')}">${l}</a>`).join('\n')}
${[['WodsNieuw', 'Workouts'], ['BewegingenNieuw', 'Movements']].map(([f, l]) => f === file ? `<a class="sn on" aria-current="page">${l}</a>` : `<a class="sn" href="${f}.dc.html">${l}</a>`).join('\n')}
</nav>`;
const header = (active) => `<nav class="rail" aria-label="Main menu">
<div class="brand"><img src="logo.png" alt="WODsmith" width="40" height="40" style="display: block"></div>
${TABS.map(([ic, f, l]) => `<a${f === (RAIL[active] || active) ? ' class="on" aria-current="page"' : ''} href="${f}.dc.html"><span>${I(ic, 20)}</span>${l}</a>`).join('\n')}
<div style="position: relative">
<button class="ib" aria-label="Menu" aria-expanded="{{appOpen}}" onClick="{{toggleApp}}">${I('more', 20)}</button>
<sc-if value="{{appOpen}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="width: 288px">
<button class="mi">Back up</button>
<div style="height: 1px; background: var(--ln); margin: 4px 0"></div>
<div style="padding: 4px 10px 2px; font-size: 12px; font-weight: 500; color: var(--tx3)">Theme</div>
<div class="seg" role="group" aria-label="Theme" style="margin: 0 4px 4px">
<button class="{{segLicht}}" onClick="{{setLicht}}">${I('sun', 14)}Light</button>
<button class="{{segDonker}}" onClick="{{setDonker}}">${I('moon', 14)}Dark</button>
<button class="{{segSys}}" onClick="{{setSys}}">${I('monitor', 14)}System</button>
</div>
<div style="padding: 4px 10px; font-size: 12px; color: var(--tx3)">Saved on this device</div>
</div>
</sc-if>
</div>
</nav>`;

// base(st) and renderVals(st) take another state, so a page can run its own logic for another week.
const BASE = `base(st) {
var s = st || this.state || {};
// The published weeks, the version on screen, the open week and the rules with their numbers are what the screens share, so that they say the same.
// shortcut: the session storage of the browser tab, and no sharing where a frame blocks it; the planner reads both screens from its stored plan.
var DEEL = ['pub', 'zicht', 'wk', 'nums', 'rules'], deel = {};
try { deel = JSON.parse(sessionStorage.getItem('coachplanner-deel')) || {}; } catch (e) {}
s = Object.assign({}, deel, s);
var set = (p) => { if (DEEL.some(function (k) { return k in p; })) { try { var g = {}; DEEL.forEach(function (k) { g[k] = k in p ? p[k] : s[k]; }); sessionStorage.setItem('coachplanner-deel', JSON.stringify(g)); } catch (e) {} } this.setState(p); };
var zicht = s.zicht === 'pub';
var theme = s.theme || this.props.theme || 'licht';
var dark = theme === 'donker' || (theme === 'systeem' && typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
var menu = s.menu || null;
var toggle = (m) => () => set({ menu: menu === m ? null : m });
var keep = function (keys) { var o = {}; keys.forEach(function (k) { o[k] = s[k]; }); return o; };
var act = function (text, patch, keys) { set(Object.assign({ undo: { text: text, snap: keep(keys) }, menu: null, editing: null }, patch)); };
var editOn = function (id, keys) { return function () { if (s.editing !== id) set({ editing: id, esnap: keep(keys) }); }; };
var editOff = function (text, keys, extra) { return function () { var e = s.esnap || {}; var ch = keys.some(function (k) { return JSON.stringify(s[k]) !== JSON.stringify(e[k]); }); set(Object.assign(ch ? { editing: null, esnap: null, undo: { text: text, snap: e } } : { editing: null, esnap: null }, extra || {})); }; };
return { s: s, set: set, menu: menu, toggle: toggle, act: act, editOn: editOn, editOff: editOff, v: {
undoShow: !!s.undo, undoText: s.undo ? s.undo.text : '', undo: () => set(Object.assign({ undo: null }, s.undo ? s.undo.snap : {})), closeUndo: () => set({ undo: null }),
// A menu closes with a click next to it or with Escape, on every screen.
rootClick: (e) => { if (menu && !e.target.closest('button, a, select, .pop, .q, [role="button"]')) set({ menu: null }); }, rootKey: (e) => { if (menu && e.key === 'Escape') set({ menu: null }); },
toonPlan: !zicht, toonPub: zicht, segPlan: zicht ? '' : 'on', segPub: zicht ? 'on' : '', naarPlan: () => set({ zicht: null, menu: null }), naarPub: () => set({ zicht: 'pub', menu: null, editing: null }),
rootCls: 'app ' + (dark ? 'dk' : 'lt'), appOpen: menu === 'app', toggleApp: toggle('app'),
segLicht: theme === 'licht' ? 'on' : '', segDonker: theme === 'donker' ? 'on' : '', segSys: theme === 'systeem' ? 'on' : '',
setLicht: () => set({ theme: 'licht' }), setDonker: () => set({ theme: 'donker' }), setSys: () => set({ theme: 'systeem' })
} };
}`;

// One question about one unknown movement, and the suggestions while typing. Same in Week and Workouts.
const askBox = (o) => `<div class="wb">
<div><div style="font-weight: 500">{{${o}.kop}}</div><div style="color: var(--tx2); font-size: 14px">{{${o}.text}}</div></div>
<sc-if value="{{${o}.near}}" hint-placeholder-val="{{ false }}"><div><button class="b" onClick="{{${o}.fix}}">{{${o}.fixLabel}}</button></div></sc-if>
<select class="fld" aria-label="Same as" value="" onChange="{{${o}.same}}"><option value="">Same as…</option><sc-for list="{{${o}.opts}}" as="n" hint-placeholder-count="4"><option value="{{n.v}}">{{n.v}}</option></sc-for></select>
<div style="display: flex; flex-wrap: wrap; gap: 2px; margin-left: -10px"><button class="b g" onClick="{{${o}.nieuw}}">New movement</button><button class="b g" onClick="{{${o}.plat}}">Plain text</button></div>
</div>`;
const sugList = (o) => { const p = o ? o + '.' : ''; return `<sc-if value="{{${p}hasSug}}" hint-placeholder-val="{{ false }}"><div role="group" aria-label="Movements from your list" style="display: flex; flex-direction: column"><sc-for list="{{${p}sugs}}" as="n" hint-placeholder-count="2"><button class="mi" style="height: 28px; padding: 0 8px" onMouseDown="{{n.hold}}" onClick="{{n.go}}"><span style="flex: 1 1 auto">{{n.naam}}</span><sc-if value="{{n.eerste}}" hint-placeholder-val="{{ false }}"><span style="font-size: 12px; color: var(--tx3)">Tab</span></sc-if></button></sc-for></div></sc-if>`; };

// Bold is the only markup a coach gets. The mouse must not take the focus, or the selection is gone.
// The bar under a workout field: bold, italic, struck, a list with dots or numbers, and what the page adds after them. The buttons keep the focus in the field.
const OPMAAK = [['vet', 'Bold', 'Ctrl+B', 'bold'], ['schuin', 'Italic', 'Ctrl+I', 'italic'], ['door', 'Strikethrough', '', 'strike'], ['bol', 'Bulleted list', '', 'list'], ['num', 'Numbered list', '', 'listnum']];
const opmaakBalk = (o, extra) => { const p = o ? o + '.' : ''; return `<div class="obar" role="toolbar" aria-label="Format" onMouseDown="{{${p}hold}}">${OPMAAK.map(([k, t, sk, ic]) => `<button class="ib" aria-label="${t}" title="${t}${sk ? ' (' + sk + ')' : ''}" onClick="{{${p}ops.${k}}}">${I(ic, 16)}</button>`).join('')}${extra || ''}</div>`; };

const page = (file, title, minH, extraCss, body, logic) => {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
${helmet(minH, extraCss)}
<div class="{{rootCls}}" tabindex="-1" style="outline: none" onClick="{{rootClick}}" onKeyDown="{{rootKey}}">
${header(file)}
<div class="pg">
${body}
<sc-if value="{{undoShow}}" hint-placeholder-val="{{ false }}"><div class="toast" role="status">{{undoText}}<button class="b" onClick="{{undo}}">Undo</button><button class="ib" style="width: 28px; height: 28px" aria-label="Close message" onClick="{{closeUndo}}">${I('x', 14)}</button></div></sc-if>
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"theme":{"editor":"enum","options":["licht","donker","systeem"],"default":"licht"},"$preview":{"width":1440,"height":${minH}}}'>
class Component extends DCLogic {
${BASE}
renderVals(st) {
var b = this.base(st), s = b.s, set = b.set, menu = b.menu, toggle = b.toggle, act = b.act, editOn = b.editOn, editOff = b.editOff, v = b.v;
${logic}
return v;
}
}
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, file + '.dc.html'), html);
  const dark = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}, dark</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap" rel="stylesheet">
<style>
body{margin:0;background:${CSS.match(/\.dk\{[^}]*--bg:(#\w+)/)[1]}}
</style>
</helmet>
<div>
<dc-import name="${file}" theme="donker" hint-size="100%,${minH}px"></dc-import>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${minH}}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, file + 'Donker.dc.html'), dark);
};

const PLAN = fs.readFileSync(path.join(__dirname, 'plan-logic.js'), 'utf8');
const MOVES = fs.readFileSync(path.join(__dirname, 'moves-logic.js'), 'utf8');
const [WODSDATA, EVDATAJS, EVENTS] = ['workouts-data.js', 'events-data.js', 'events-scherm.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8'));
const RITME = ['ritme-logic.js', 'ritme-scherm.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n');
const [BLOK, BLOKKEN, LESSEN, TEKEN, EXPORT] = ['blok-logic.js', 'blok-scherm.js', 'spec-scherm.js', 'teken.js', 'export-logic.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8'));

// The notices of all weeks from now on, grouped per week. A notice of the open week has its own fix; another week opens that week.
// shortcut: Year and Setup show the notices of the sample weeks, filled in by week.js when the design is built; the planner computes them from its stored plan, as the week does.
const BELSTATIC = `var BELWEKEN = /*BEL*/[]/*BEL*/; if (typeof BEL === 'undefined') var BEL = [];
BELWEKEN.forEach(function (g) { BEL.push({ kop: g.kop || 'Week ' + g.n, items: g.items.map(function (w) { return { title: w.title, text: w.text, hasLink: true, fixLabel: 'Open week ' + w.wk, fix: () => set({ wk: w.wk }) }; }) }); });
var nBel = BEL.reduce(function (m, g) { return m + g.items.length; }, 0);
v.bel = BEL; v.attN = nBel > 9 ? '9+' : nBel; v.attShow = nBel > 0; v.attLeeg = !nBel; v.attLeegText = 'No notices from this week to the end of the year.'; v.attLabel = nBel ? 'Notices, ' + nBel : 'Notices, none'; v.attOpen = menu === 'att'; v.toggleAtt = toggle('att');`;
const belLijst = `<sc-for list="{{bel}}" as="g" hint-placeholder-count="2"><div style="padding: 10px 10px 0; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--tx3)">{{g.kop}}</div>
<sc-for list="{{g.items}}" as="w" hint-placeholder-count="2"><div class="wb">
<div><div style="font-weight: 500">{{w.title}}</div><div style="color: var(--tx2); font-size: 14px">{{w.text}}</div></div>
<div style="display: flex; flex-wrap: wrap; gap: 6px"><sc-if value="{{w.hasFix}}" hint-placeholder-val="{{ true }}"><button class="b" onClick="{{w.fix}}">{{w.fixLabel}}</button></sc-if><sc-if value="{{w.hasLink}}" hint-placeholder-val="{{ false }}"><a class="b" href="WeekNieuw.dc.html" onClick="{{w.fix}}">{{w.fixLabel}}</a></sc-if><sc-if value="{{w.hasIgn}}" hint-placeholder-val="{{ true }}"><button class="b g" onClick="{{w.ign}}">Ignore</button></sc-if></div>
</div></sc-for></sc-for>`;
// The bell: the notices of the planning and the reminders, always the last icon top right, on every screen of Schedule and Setup.
const belKnop = `<div style="position: relative">
<button class="ib" style="position: relative" aria-label="{{attLabel}}" title="Notices" aria-expanded="{{attOpen}}" onClick="{{toggleAtt}}">${I('bell')}<sc-if value="{{attShow}}" hint-placeholder-val="{{ true }}"><span class="bdg" aria-hidden="true" style="position: absolute; top: 4px; right: 2px">{{attN}}</span></sc-if></button>
<sc-if value="{{attOpen}}" hint-placeholder-val="{{ false }}"><div class="pop" style="top: 44px; right: 0; left: auto; width: 360px; max-height: 560px; overflow: auto; padding: 4px">
${belLijst}
<sc-if value="{{attLeeg}}" hint-placeholder-val="{{ false }}"><div style="padding: 8px 12px; font-size: 14px; color: var(--tx2)">{{attLeegText}}</div></sc-if>
</div></sc-if>
</div>`;
// The right side of the header is the same in Week and Year: Publish, the version, the export and the bell.
// The bell carries the number of notices and opens the list.
const rechts = `<div style="margin-left: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
${pubBlok}
<button class="ib" aria-label="Export" title="Export" onClick="{{openExp}}">${I('download')}</button>
${belKnop}
</div>`;
// One export window for Week and Year: an image, a CSV file, or an Excel file with one sheet per week.
const DLGCSS = '.dlgw{position:fixed;inset:0;z-index:25;display:flex;align-items:center;justify-content:center;padding:24px;background:var(--scr)}.dlg.pop{position:static;border-radius:28px;box-sizing:border-box;max-height:100%;overflow:auto;padding:24px;gap:16px;outline:none}.dlg.pop>*{flex-shrink:0}.dh2{display:flex;align-items:center;gap:8px}.msg{font-size:14px;color:var(--tx2)}.xc{display:block;width:100%;box-sizing:border-box;border:1px solid var(--ln2);border-radius:4px;background:transparent;color:var(--tx);resize:vertical;padding:8px;font:400 12px/18px ui-monospace,Consolas,monospace}.xl table{border-collapse:collapse;width:100%;font-size:14px;line-height:20px}.xl :is(th,td){border:1px solid var(--ln);padding:4px 8px;text-align:left;vertical-align:top;white-space:pre-line}.xl th{font-weight:500;color:var(--tx2);background:var(--sf2)}.xt{display:flex;flex-wrap:wrap;gap:2px;border-top:1px solid var(--ln2)}.xt span{padding:4px 12px;border-radius:0 0 6px 6px;font-size:12px;color:var(--tx2)}.xt .on{background:var(--sc);color:var(--onsc);font-weight:500}';
const exportDlg = (extra) => `<sc-if value="{{expOpen}}" hint-placeholder-val="{{ false }}"><div class="dlgw"><div class="dlg pop" role="dialog" aria-modal="true" aria-label="Export" tabindex="-1" ref="{{dlgRef}}" style="width: 1000px; max-width: 100%">
<div class="dh2"><h2>{{exTitel}}</h2><button class="ib" style="margin-left: auto" aria-label="Close" onClick="{{sluit}}">${I('x')}</button></div>
<div class="seg" role="group" aria-label="Format" style="align-self: flex-start"><button style="padding: 0 16px" class="{{segBeeld}}" aria-pressed="{{exBeeld}}" onClick="{{naarBeeld}}">Image</button><button style="padding: 0 16px" class="{{segCsv}}" aria-pressed="{{exCsv}}" onClick="{{naarCsv}}">CSV</button><button style="padding: 0 16px" class="{{segXls}}" aria-pressed="{{exXls}}" onClick="{{naarXls}}">Excel</button></div>
${extra}
<sc-if value="{{exBeeld}}" hint-placeholder-val="{{ true }}"><canvas class="exc" ref="{{exRef}}" role="img" aria-label="Preview of the image" style="display: block; width: 100%; border: 1px solid var(--ln); border-radius: 8px; box-sizing: border-box"></canvas></sc-if>
<sc-if value="{{exCsv}}" hint-placeholder-val="{{ false }}"><textarea class="xc" aria-label="The CSV file" rows="18" readOnly="{{exCsv}}" value="{{exText}}"></textarea></sc-if>
<sc-if value="{{exXls}}" hint-placeholder-val="{{ false }}"><div class="xl" style="display: flex; flex-direction: column; gap: 8px">
<div style="max-height: 420px; overflow: auto"><table><thead><tr><sc-for list="{{exKop}}" as="l" hint-placeholder-count="3"><th scope="col">{{l.t}}</th></sc-for></tr></thead>
<tbody><sc-for list="{{exRijen}}" as="y" hint-placeholder-count="7"><tr><sc-for list="{{y.c}}" as="l" hint-placeholder-count="3"><td>{{l.t}}</td></sc-for></tr></sc-for></tbody></table></div>
<div class="xt" role="list" aria-label="Sheets"><sc-for list="{{exBladen}}" as="e" hint-placeholder-count="1"><span class="{{e.cls}}" role="listitem">{{e.naam}}</span></sc-for></div>
<div class="hint">{{exXlsNote}}</div>
</div></sc-if>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px"><span class="msg" role="status" style="flex: 1 1 200px">{{exMsg}}</span><sc-if value="{{exBeeld}}" hint-placeholder-val="{{ true }}"><button class="b" onClick="{{exKopie}}">${I('copy', 14)}Copy image</button></sc-if><button class="b p" onClick="{{exDown}}">${I('download', 14)}Download</button></div>
</div></div></sc-if>`;

// ---------- Year ----------
page('JaarNieuw', 'Year view', 820,
  `${DLGCSS}.wk{display:flex;align-items:center;gap:8px;height:28px;padding:0 8px;border-radius:8px;font-size:12px}.app a.wk{color:var(--tx)}.app a.wk:hover{background:var(--hv);color:var(--tx)}.app a.wk.nu{background:var(--sc);color:var(--onsc);font-weight:500}
.sq{width:20px;height:20px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;flex-shrink:0}.evd{width:6px;height:6px;border-radius:50%;background:var(--sf)}
.bk{position:relative;width:6px;height:28px;margin-left:6px;flex-shrink:0}.bar{position:absolute;left:1px;width:4px;background:var(--tx3)}.mk{position:absolute;left:-2px;top:9px;width:10px;height:10px;border-radius:50%;background:var(--sf);box-shadow:inset 0 0 0 2px var(--tx3)}
.dot{width:6px;height:6px;border-radius:50%;background:var(--atd);display:inline-block}`,
  `<main style="box-sizing: border-box; padding: 16px 16px 32px 8px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
${viewTabs(true)}
<h1>2026</h1>
${pubStatus}
${rechts}
</div>
<div style="${SUB}">
<span>{{cycChip}}</span><span aria-hidden="true" style="color: var(--tx3)">·</span><span>Rotation of 12 weeks</span>
</div>
<sc-if value="{{toonPub}}" hint-placeholder-val="{{ false }}"><div class="hint">This is what the coaches see. A week that is not published is empty.</div></sc-if>
<div style="background: var(--sf); border-radius: 12px; padding: 8px; display: flex; flex-wrap: wrap; gap: 8px 24px">
<sc-for list="{{cols}}" as="col" hint-placeholder-count="3">
<div style="flex: 1 1 340px; min-width: 0; display: flex; flex-direction: column">
<div style="display: flex; align-items: center; gap: 8px; height: 28px; padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3)">
<span style="width: 72px">Week</span>
<span style="display: flex; gap: 4px" aria-hidden="true"><span style="width: 20px; text-align: center">M</span><span style="width: 20px; text-align: center">T</span><span style="width: 20px; text-align: center">W</span><span style="width: 20px; text-align: center">T</span><span style="width: 20px; text-align: center">F</span><span style="width: 20px; text-align: center">S</span><span style="width: 20px; text-align: center">S</span></span>
<span style="padding-left: 14px">Cycle</span>
</div>
<sc-for list="{{col.weeks}}" as="w" hint-placeholder-count="18">
<div style="position: relative" onMouseEnter="{{w.enter}}" onMouseLeave="{{w.leave}}">
<a class="{{w.cls}}" href="WeekNieuw.dc.html" aria-label="{{w.aria}}" onClick="{{w.open}}">
<span style="width: 72px; display: flex; gap: 8px; flex-shrink: 0"><span style="width: 18px; text-align: right; color: var(--tx3)">{{w.nr}}</span><span>{{w.date}}</span></span><span style="display: flex; gap: 4px" aria-hidden="true"><sc-for list="{{w.cells}}" as="c" hint-placeholder-count="7"><span class="sq" style="background: {{c.bg}}; box-shadow: {{c.sh}}"><sc-if value="{{c.ev}}" hint-placeholder-val="{{ false }}"><span class="evd"></span></sc-if></span></sc-for></span>
<span class="bk" aria-hidden="true"><span class="bar" style="display: block; {{w.bar}}"></span><sc-if value="{{w.mark}}" hint-placeholder-val="{{ false }}"><span class="mk"></span></sc-if></span>
<span style="min-width: 0; font-size: 12px; color: {{w.blokCol}}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 8px">{{w.blok}}</span>
</a>
<sc-if value="{{w.hov}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="top: 100%; left: 80px; right: auto; width: 250px; padding: 10px 12px; gap: 2px; pointer-events: none">
<div style="font-weight: 500; font-size: 14px">{{w.title}}</div>
<div style="font-size: 12px; color: var(--tx3); margin-bottom: 4px">{{w.blokLine}}</div>
<sc-for list="{{w.lines}}" as="l" hint-placeholder-count="7"><div style="display: flex; gap: 8px; font-size: 12px; line-height: 18px"><span style="width: 20px; color: var(--tx3)">{{l.d}}</span><span style="color: var(--tx2)">{{l.t}}</span></div></sc-for>
</div>
</sc-if>
</div>
</sc-for>
</div>
</sc-for>
</div>
</main>
${exportDlg('')}`,
  `${PLAN}
${BLOK}
${TEKEN}
var skip = s.skip || [], force = s.force || [];
var L = layout(skip, force), occ = L.occ;
var endOf = function (lay, x) { return lay.blocks.filter(function (b) { return b.x === x; })[0].nz; };
var late = L.blocks.filter(function (b) { return b.nz > 53; });
v.over = late.length > 0; v.overText = late.map(function (b) { return b.x.n + ' now runs to week ' + wkNr(b.nz); }).join(', ') + ', after the end of the year. Put a skipped week back or shorten a cycle in Setup.';
var BEL = [];
if (v.over) BEL.push({ kop: 'The year', items: [{ title: 'A cycle runs past the end of the year', text: v.overText }] });
${BELSTATIC} v.cycChip = L.blocks.length + ' cycles in 2026';
var hov = s.hov == null ? null : s.hov;
// What a lesson of the week rhythm holds. A closed day and a moment are fixed, whatever is filled in around them.
var staat = function (n, i) { var k = n + '-' + i; return DI[k] || EV[k] ? 'vast' : (n === NU ? WEEK20[i] : n <= 22 ? 'vast' : n <= 28 ? 'voorstel' : 'leeg'); };
var weeks = [], vast = 0, bladen = [];
// shortcut: the sample counts every week before now as published; read it from the published weeks once they are stored.
// In the published version a week shows what the coaches see: nothing if it is not published, and no suggestion or empty class if it is.
var pub = s.pub || {}, zicht = s.zicht === 'pub', isPub = function (n) { return n < NU || !!pub.alle || !!pub[n]; };
for (var n = 1; n <= 53; n++) {
var d = new Date(2025, 11, 29 + (n - 1) * 7), e = new Date(2025, 11, 29 + (n - 1) * 7 + 6);
var labels = tplOf(n), dagen = labels.map(function (x, i) { return staat(n, i); });
if (dagen.every(function (x) { return x === 'vast'; })) vast++;
var cells = [], lines = [], exr = [], tk = [];
for (var i = 0; i < 7; i++) {
var col = typeCol(labels[i]), state = dagen[i], key = n + '-' + i, dd = new Date(2025, 11, 29 + (n - 1) * 7 + i);
// The export holds the planned year, whatever version is on screen.
exr.push([DG[i] + ' ' + dd.getDate() + ' ' + MND[dd.getMonth()]].concat(DI[key] ? ['', 'Closed, ' + DI[key]] : EV[key] ? [EV[key][0], 'Event'] : [labels[i], state === 'vast' ? 'Confirmed' : state === 'voorstel' ? 'Suggestion' : 'Empty']));
tk.push({ col: col.replace('var(--', '').replace(')', ''), st: DI[key] ? 'dicht' : EV[key] ? 'moment' : state });
if (zicht && !(isPub(n) && (DI[key] || EV[key] || state === 'vast'))) { cells.push({ bg: 'transparent', sh: 'inset 0 0 0 1px var(--ln)', ev: false }); continue; }
if (DI[key]) { cells.push({ bg: 'repeating-linear-gradient(45deg, var(--ln2) 0 2px, transparent 2px 5px)', sh: 'inset 0 0 0 1px var(--ln2)', ev: false }); lines.push({ d: DG[i], t: 'Closed, ' + DI[key] }); }
else if (EV[key]) { cells.push({ bg: col, sh: 'none', ev: true }); lines.push({ d: DG[i], t: EV[key][0] }); }
else if (state === 'vast') { cells.push({ bg: col, sh: 'none', ev: false }); lines.push({ d: DG[i], t: labels[i] }); }
else if (state === 'voorstel') { cells.push({ bg: 'color-mix(in srgb, ' + col + ' 28%, transparent)', sh: 'none', ev: false }); lines.push({ d: DG[i], t: labels[i] + ', suggestion' }); }
else { cells.push({ bg: 'transparent', sh: 'inset 0 0 0 1.5px ' + col, ev: false }); lines.push({ d: DG[i], t: labels[i] + ', empty' }); }
}
var dicht = zicht && !isPub(n), o = dicht ? null : occ[n], bar = 'display: none', mark = false, blok = '', blokCol = 'var(--tx2)', blokLine = dicht ? 'Not published' : 'No cycle';
if (o && o.gap) { bar = 'top: 0; bottom: 0; background: repeating-linear-gradient(var(--tx3) 0 3px, transparent 3px 6px)'; blok = 'skipped'; blokCol = 'var(--tx3)'; blokLine = o.x.n + ', week skipped' + (o.why ? ' (' + o.why.name + ')' : ''); }
else if (o) {
var first = o.i === 1, lastW = o.i === o.need, shift = endOf(L, o.x) - o.x.z;
bar = (first ? 'top: 4px; ' : 'top: 0; ') + (lastW ? 'bottom: 4px; ' : 'bottom: 0; ') + 'border-radius: ' + (first ? '2px 2px ' : '0 0 ') + (lastW ? '2px 2px' : '0 0');
var tst = testVan(o.x, o.i);
mark = !!tst;
// The label is one word or the cycle name; why a week was skipped and how far the cycle moved are in the hover.
blok = first ? o.x.n : lastW ? tst : '';
blokCol = first ? 'var(--tx2)' : 'var(--tx3)';
blokLine = o.x.n + ', week ' + o.i + ' of ' + o.need + (tst ? ', ' + tst : '') + (lastW && shift ? ', ' + shift + (shift === 1 ? ' week' : ' weeks') + ' later than planned' : '');
}
var oo = occ[n], cyc = !oo ? '' : oo.gap ? oo.x.n + ', skipped' : oo.x.n + ', week ' + oo.i + ' of ' + oo.need;
exr.forEach(function (r) { r.push(cyc); }); bladen.push({ wk: n, rijen: exr });
weeks.push({
nr: n, date: d.getDate() + ' ' + MND[d.getMonth()], cls: n === 20 ? 'wk nu' : 'wk', tk: tk, tb: { in: !!oo && !oo.gap, naam: oo && !oo.gap && oo.i === 1 ? oo.x.n : '' },
aria: 'Open week ' + n + ', ' + d.getDate() + ' ' + MND[d.getMonth()] + (isPub(n) ? ', published' : zicht ? ', not published' : ''), pub: isPub(n),
cells: cells, bar: bar, mark: mark, blok: blok, blokCol: blokCol, blokLine: blokLine, hov: hov === n, open: (function (k) { return () => set({ wk: k }); })(n),
title: 'Week ' + n + ' \\u00b7 ' + d.getDate() + ' ' + MND[d.getMonth()] + ' \\u2013 ' + e.getDate() + ' ' + MND[e.getMonth()],
lines: lines,
enter: (function (k) { return () => set({ hov: k }); })(n), leave: () => set({ hov: null })
});
}
// Publish all weeks is the same step as Publish in a week, for every week at once. A change after it waits in that week for Publish changes.
var nPub = weeks.filter(function (w) { return w.pub; }).length;
v.pubText = vast + ' of 53 weeks confirmed, ' + nPub + ' published'; v.pubKan = nPub < 53; v.pubKnop = 'Publish all weeks';
v.publiceer = () => act('All 53 weeks published for the coaches', { pub: Object.assign({}, pub, { alle: true }) }, ['pub']);
v.cols = [{ weeks: weeks.slice(0, 18) }, { weeks: weeks.slice(18, 36) }, { weeks: weeks.slice(36) }];
var exBron = function () { return { titel: 'Export 2026', naam: 'year-2026', kop: ['Day', 'Class', 'Status', 'Cycle'], bladen: bladen, teken: function (el) { tekenJaar(el, '2026', weeks); } }; };
${EXPORT}`);

// ---------- Setup ----------
const tr = (cells) => '<tr>' + cells.map((c, i) => i === 0 ? `<th scope="row" style="font-weight: 500">${c}</th>` : `<td>${c || '<br>'}</td>`).join('') + '</tr>';
// One menu with every lesson type in the coach's order, the same in Week and in Rotation.
const kiezer = (o) => `<div class="tk"><sc-for list="{{${o}.keuze}}" as="e" hint-placeholder-count="4"><button class="{{e.cls}}" title="{{e.titel}}" aria-pressed="{{e.on}}" onClick="{{e.go}}"><span class="cm" style="background: {{e.col}}"></span>{{e.naam}}</button></sc-for></div>`;
const KIESCSS = '.tk{display:grid;grid-template-columns:1fr 1fr;gap:2px}.mi.on{background:var(--hv);font-weight:500}';
// A row to read with one window to edit it, the same for a lesson type and a category.
const bewerkCel = (titel, velden) => `<td style="position: relative; white-space: nowrap; text-align: right; padding-left: 0"><button class="ib" style="width: 28px; height: 28px" aria-label="Edit {{x.naam}}" title="Edit" aria-expanded="{{x.open}}" onClick="{{x.pick}}">${I('pen', 14)}</button><button class="{{x.wegCls}}" style="width: 28px; height: 28px" aria-label="Delete {{x.naam}}" title="{{x.wegTitel}}" aria-disabled="{{x.wegDis}}" onClick="{{x.weg}}">${I('x', 14)}</button>
<sc-if value="{{x.open}}" hint-placeholder-val="{{ false }}"><div class="pop" role="group" tabindex="-1" ref="{{x.ref}}" aria-label="Edit {{x.naam}}" style="outline: none; width: 328px; box-sizing: border-box; padding: 12px; gap: 10px; white-space: normal; text-align: left; font-size: 14px; color: var(--tx); cursor: default">
<div style="display: flex; align-items: center; justify-content: space-between; margin: -4px -4px -4px 0"><strong style="font-weight: 500">${titel}</strong><button class="ib" style="width: 28px; height: 28px" aria-label="Close" onClick="{{x.sluit}}">${I('x', 14)}</button></div>
${velden}
</div></sc-if></td>`;
const ja = (v) => `<td><sc-if value="{{${v}}}" hint-placeholder-val="{{ true }}"><span role="img" aria-label="Yes" style="display: inline-flex; vertical-align: middle; color: var(--tx2)">${I('check', 14)}</span></sc-if></td>`;
const omTd = 'style="font-size: 12px; line-height: 16px; padding-top: 8px; padding-bottom: 8px"';
const typRij = `<tr class="{{x.rijCls}}" draggable="{{x.sleep}}" onDragStart="{{x.start}}" onDragEnd="{{x.einde}}" onDragEnter="{{x.over}}" onDragOver="{{x.over}}" onDrop="{{x.drop}}"><th scope="row"><span style="display: flex; align-items: center; gap: 10px; font-weight: 500"><span style="width: 12px; height: 12px; border-radius: 3px; flex-shrink: 0; background: {{x.col}}"></span>{{x.naam}}</span></th>
<td title="{{x.catTitel}}">{{x.catT}}</td><td style="white-space: nowrap">{{x.tijdT}}</td>${ja('x.telt')}<td ${omTd}><span style="{{x.uitSt}}">{{x.uitToon}}</span></td>
${bewerkCel('Class', `<label class="lb">Name<input class="fld" value="{{x.naamNu}}" onChange="{{x.setNaam}}" onBlur="{{x.naamUit}}" onKeyDown="{{x.naamKey}}"></label>
<div class="hint" role="status" style="{{x.naamSt}}">{{x.naamHint}}</div>
<div class="lb" role="group" aria-label="Colour of {{x.naam}}">Colour<div style="display: flex; margin-left: -6px"><sc-for list="{{x.kleuren}}" as="k" hint-placeholder-count="10"><button class="{{k.cls}}" title="{{k.label}}" aria-label="{{k.label}}" aria-pressed="{{k.on}}" onClick="{{k.go}}"><span style="background: {{k.col}}"></span></button></sc-for></div></div>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px"><sc-for list="{{x.velden}}" as="f" hint-placeholder-count="2"><label class="lb">{{f.naam}}<sc-if value="{{f.kies}}" hint-placeholder-val="{{ true }}"><select class="fld" aria-label="{{f.label}}" value="{{f.val}}" onChange="{{f.zet}}"><option value="">None</option><sc-for list="{{f.opts}}" as="o" hint-placeholder-count="4"><option value="{{o.v}}">{{o.t}}</option></sc-for><option value="+">New…</option></select></sc-if><sc-if value="{{f.typ}}" hint-placeholder-val="{{ false }}"><input class="fld" ref="{{f.ref}}" aria-label="{{f.label}}" placeholder="{{f.ph}}" onBlur="{{f.klaar}}" onKeyDown="{{f.key}}"></sc-if></label></sc-for></div>
<sc-for list="{{x.standen}}" as="f" hint-placeholder-count="2"><div style="display: flex; align-items: center; gap: 8px"><span style="flex: 1 1 auto">{{f.naam}}<span class="hint" style="display: block">{{f.uit}}</span></span><button class="{{f.cls}}" role="switch" aria-checked="{{f.on}}" aria-label="{{f.naam}}" onClick="{{f.zet}}"></button></div></sc-for>
<label class="lb">Description<textarea class="fld" style="height: 56px; padding: 6px 8px; line-height: 20px; resize: none" placeholder="{{x.uitPh}}" value="{{x.uitNu}}" onChange="{{x.setUit}}" onBlur="{{x.uitKlaar}}" onKeyDown="{{x.uitKey}}"></textarea></label>
<div style="display: flex; gap: 8px"><button class="{{x.hoogCls}}" aria-disabled="{{x.hoogDis}}" onClick="{{x.hoger}}">Move up</button><button class="{{x.laagCls}}" aria-disabled="{{x.laagDis}}" onClick="{{x.lager}}">Move down</button></div>`)}</tr>`;
const catRij = `<tr><th scope="row"><span style="font-weight: 500">{{x.kortT}}</span></th><td>{{x.naam}}</td><td ${omTd}><span style="color: var(--tx2)">{{x.uitT}}</span></td>
${bewerkCel('Category', `<div style="display: grid; grid-template-columns: minmax(0, 1fr) 88px; gap: 8px"><label class="lb">Name<input class="fld" value="{{x.v.naam.w}}" onChange="{{x.v.naam.zet}}" onBlur="{{x.v.naam.uit}}" onKeyDown="{{x.v.naam.key}}"></label><label class="lb">Abbreviation<input class="fld" value="{{x.v.kort.w}}" onChange="{{x.v.kort.zet}}" onBlur="{{x.v.kort.uit}}" onKeyDown="{{x.v.kort.key}}"></label></div>
<sc-if value="{{x.hint}}" hint-placeholder-val="{{ false }}"><div class="hint" role="status" style="color: var(--at)">{{x.hint}}</div></sc-if>
<label class="lb">Description<textarea class="fld" style="height: 56px; padding: 6px 8px; line-height: 20px; resize: none" value="{{x.v.uit.w}}" onChange="{{x.v.uit.zet}}" onBlur="{{x.v.uit.uit}}" onKeyDown="{{x.v.uit.key}}"></textarea></label>`)}</tr>`;
const nieuwKnop = (o, tekst, kop) => `<div style="position: relative; align-self: flex-start${kop ? '; margin-left: auto' : ''}"><button class="${kop ? 'b p' : 'b'}" aria-expanded="{{${o}.open}}" onClick="{{${o}.toggle}}">${I('plus', 14)}${tekst}</button>
<sc-if value="{{${o}.open}}" hint-placeholder-val="{{ false }}"><div class="pop" style="${kop ? 'top: calc(100% + 4px); right: 0; left: auto' : 'top: auto; bottom: calc(100% + 4px); left: 0; right: auto'}; width: 260px; padding: 12px; gap: 8px"><label class="lb">Name<input class="fld" ref="{{${o}.ref}}" value="{{${o}.naam}}" onChange="{{${o}.set}}" onKeyDown="{{${o}.key}}"></label><div class="hint" role="status">{{${o}.hint}}</div><button class="b" style="align-self: flex-start" onClick="{{${o}.voeg}}">Add</button></div></sc-if></div>`;
const opties = (l) => `<sc-for list="{{${l}}}" as="o" hint-placeholder-count="16"><option>{{o.v}}</option></sc-for>`;
const sectionHead = (title, sub, btn, klik) => `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-height: 32px">
<h1>${title}</h1>${sub ? `<span style="color: var(--tx3); font-size: 14px">${sub}</span>` : ''}${btn ? `<button class="b p" style="margin-left: auto" onClick="${klik}">${I('plus', 14)}${btn}</button>` : '<span style="margin-left: auto"></span>'}${belKnop}
</div>`;
page('OpzetNieuw', 'Setup', 900,
  `.cell{width:100%;height:32px;display:flex;align-items:center;gap:6px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--tx);font:400 14px Roboto,system-ui,sans-serif;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden}.cell:hover{background:var(--hv)}.cell.on{background:var(--hv);box-shadow:inset 0 0 0 1.5px var(--fc)}
.mx{display:grid;grid-template-columns:40px repeat(7,minmax(0,1fr));column-gap:4px;row-gap:2px}@media (max-width:900px){.mxw{overflow-x:auto}.mx{min-width:820px}.mxw .pop{position:fixed;left:16px!important;right:16px!important;top:auto;bottom:80px;width:auto!important;max-height:70vh;overflow-y:auto}}
.rc{display:flex;flex-wrap:wrap;gap:4px 12px;padding:6px 0}.rc+.rc{border-top:1px solid var(--ln)}.mh{padding:4px 10px 2px;font-size:12px;font-weight:500;color:var(--tx3)}.dot{width:6px;height:6px;border-radius:50%;background:var(--atd);display:inline-block}.ib.off{opacity:.38;cursor:default}.ib.off:hover{background:transparent;color:var(--tx2)}
tr[draggable="true"]{cursor:grab}tr.weg{opacity:.45}tr.voor>*{box-shadow:inset 0 2px 0 var(--fc)}tr.na>*{box-shadow:inset 0 -2px 0 var(--fc)}.t.tv{overflow:visible}.tv tbody tr:last-child>:first-child{border-bottom-left-radius:8px}.tv tbody tr:last-child>:last-child{border-bottom-right-radius:8px}
.vk{width:28px;height:28px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;cursor:pointer}.vk span{width:16px;height:16px;border-radius:4px}.vk:hover{background:var(--hv)}.vk.on{box-shadow:inset 0 0 0 2px var(--tx)}.lb{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx3)}textarea.fld:focus-visible{outline:2px solid var(--fc);outline-offset:1px}
.in{width:100%;height:28px;box-sizing:border-box;border:0;border-radius:8px;padding:0 6px;margin-left:-6px;background:transparent;color:var(--tx);font:400 14px Roboto,system-ui,sans-serif;cursor:pointer}.in:hover{background:var(--hv)}input.in,textarea.in{cursor:text}textarea.in{display:block;height:auto;padding:4px 6px;font-size:12px;line-height:16px;resize:none;field-sizing:content}.in option{background:var(--sf);color:var(--tx)}select.in{padding:0 2px}select.in:disabled{padding:0 6px}.in:disabled{opacity:1;color:var(--tx);cursor:default;appearance:none}.in:disabled:hover{background:transparent}.in::placeholder{color:var(--tx3)}.in.bn{flex:1 1 auto;min-width:0;height:32px;font:500 16px Roboto,system-ui,sans-serif}.ch:disabled{cursor:default}.ch:disabled:hover{background:transparent}.ch.on:disabled:hover{background:var(--sc)}.sw:disabled{opacity:.6;cursor:default}.ck{display:flex;align-items:center;gap:8px;min-height:28px;font-size:14px;color:var(--tx)}.ck input{width:16px;height:16px;margin:0}
.mx .pop{max-height:min(560px,70vh);overflow-y:auto}${KIESCSS}
.t tr.uit th,.t tr.uit td{color:var(--tx2)}.rule{display:flex;align-items:center;gap:12px;min-height:48px;border-bottom:1px solid var(--ln);font-size:14px}.num{width:44px;height:28px;box-sizing:border-box;border:1px solid var(--ln2);border-radius:4px;background:transparent;color:var(--tx);font:500 14px Roboto,system-ui,sans-serif;text-align:center;margin:0 4px}`,
  `<div style="display: flex; flex-wrap: wrap; align-items: flex-start">
${setupNav('OpzetNieuw')}
<main style="flex: 999 1 640px; min-width: 0; padding: 16px 16px 40px 24px; display: flex; flex-direction: column; gap: 16px">
<sc-if value="{{secMomenten}}" hint-placeholder-val="{{ true }}">
${sectionHead('Events', '{{evSub}}', 'New event', '{{nieuwEvent}}')}
<div class="mxw" style="background: var(--sf); border-radius: 12px">
<table class="t tv" style="min-width: 600px">
<thead><tr><th scope="col" style="width: 26%">Every year on</th><th scope="col" style="width: 18%">In 2026</th><th scope="col" style="width: 16%">Kind</th><th scope="col" style="width: 30%">Workout or note</th><th scope="col" style="width: 10%"><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Actions</span></th></tr></thead>
<tbody>
<sc-for list="{{events}}" as="x" hint-placeholder-count="10"><tr class="{{x.cls}}"><th scope="row" style="font-weight: 500">{{x.naam}}</th><td>{{x.datum}}</td><td>{{x.soort}}</td><td>{{x.watT}}</td>
<sc-if value="{{x.grijs}}" hint-placeholder-val="{{ false }}"><td style="text-align: right"><a class="ib" style="width: 28px; height: 28px" href="WodsNieuw.dc.html" aria-label="{{x.label}}" title="{{x.label}}">${I('pen', 14)}</a></td></sc-if>
<sc-if value="{{x.eigen}}" hint-placeholder-val="{{ true }}">${bewerkCel('Event', `<div class="lb" role="group" aria-label="Every year on">Every year on
<select class="fld" aria-label="Date or holiday" value="{{x.vorm}}" onChange="{{x.setVorm}}"><option value="datum">A date</option><option value="feest">A holiday</option></select>
<sc-if value="{{x.isDatum}}" hint-placeholder-val="{{ true }}"><div style="display: flex; gap: 6px"><select class="fld" aria-label="Day" style="width: 80px" value="{{x.dag}}" onChange="{{x.setDag}}"><sc-for list="{{evDagen}}" as="o" hint-placeholder-count="31"><option value="{{o.v}}">{{o.v}}</option></sc-for></select><select class="fld" aria-label="Month" value="{{x.maand}}" onChange="{{x.setMaand}}"><sc-for list="{{evMaanden}}" as="o" hint-placeholder-count="12"><option value="{{o.v}}">{{o.t}}</option></sc-for></select></div></sc-if>
<sc-if value="{{x.isFeest}}" hint-placeholder-val="{{ false }}"><select class="fld" aria-label="Holiday" value="{{x.feest}}" onChange="{{x.setFeest}}"><sc-for list="{{x.feesten}}" as="o" hint-placeholder-count="10"><option>{{o.v}}</option></sc-for></select><div class="hint">The date moves every year; the planner works it out.</div></sc-if>
</div>
<label class="lb">Kind<select class="fld" value="{{x.soortV}}" onChange="{{x.setSoort}}"><sc-for list="{{x.soorten}}" as="o" hint-placeholder-count="3"><option>{{o.v}}</option></sc-for></select></label>
<sc-if value="{{x.isWorkout}}" hint-placeholder-val="{{ false }}"><label class="lb">Workout<select class="fld" value="{{x.wat}}" onChange="{{x.setWat}}"><sc-for list="{{x.wods}}" as="o" hint-placeholder-count="10"><option>{{o.v}}</option></sc-for></select></label></sc-if>
<sc-if value="{{x.isNote}}" hint-placeholder-val="{{ false }}"><label class="lb">Note<input class="fld" value="{{x.wat}}" placeholder="For example share the Christmas schedule" onChange="{{x.setWat}}"></label></sc-if>`)}</sc-if></tr></sc-for>
</tbody>
</table>
</div>
<div class="hint">Two weeks before the day, a reminder shows in the bell. A workout that comes back on a fixed day, such as a birthday, you set in Workouts; it shows here in grey.</div>
</sc-if>
<sc-if value="{{secBlokken}}" hint-placeholder-val="{{ false }}">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-height: 32px"><h1>Cycles</h1><span style="color: var(--tx3); font-size: 14px">{{blokSub}}</span>
<div style="position: relative; margin-left: auto"><button class="b p" aria-expanded="{{nb.open}}" onClick="{{nb.toggle}}">${I('plus', 14)}New cycle</button>
<sc-if value="{{nb.open}}" hint-placeholder-val="{{ false }}"><div class="pop" role="group" aria-label="New cycle" style="width: 320px; box-sizing: border-box; padding: 12px; gap: 10px">
<label class="lb">Name<input class="fld" placeholder="{{nb.ph}}" value="{{nb.naam}}" onChange="{{nb.setNaam}}" onKeyDown="{{nb.key}}"></label>
<label class="lb">Start with<select class="fld" value="{{nb.van}}" onChange="{{nb.setVan}}"><sc-for list="{{nb.bron}}" as="o" hint-placeholder-count="6"><option value="{{o.v}}">{{o.t}}</option></sc-for></select></label>
<sc-if value="{{nb.leeg}}" hint-placeholder-val="{{ true }}"><label class="lb">Number of weeks<select class="fld" value="{{nb.weken}}" onChange="{{nb.setWeken}}"><sc-for list="{{nb.wOpts}}" as="o" hint-placeholder-count="10"><option value="{{o.v}}">{{o.v}}</option></sc-for></select></label>
</sc-if>
<label class="lb">Starts in<select class="fld" value="{{nb.start}}" onChange="{{nb.setStart}}"><sc-for list="{{nb.starts}}" as="o" hint-placeholder-count="10"><option value="{{o.v}}">{{o.t}}</option></sc-for></select></label>
<div role="status" style="font-size: 14px; line-height: 20px; color: var(--tx)">{{nb.tekst}}</div>
<button class="b p" style="align-self: flex-end" onClick="{{nb.voeg}}">Add</button>
</div></sc-if></div>${belKnop}</div>
<div class="rule" style="border: 0; border-radius: 12px; background: var(--sf); padding: 0 16px"><span style="flex: 1 1 auto; min-width: 0; color: {{ruimte.col}}">{{ruimte.a}}<input class="num" type="text" inputmode="numeric" value="{{ruimte.num}}" onChange="{{ruimte.setNum}}" onFocus="{{ruimte.numOn}}" onBlur="{{ruimte.numOff}}" aria-label="Minutes">{{ruimte.b}}</span><button class="{{ruimte.sw}}" role="switch" aria-checked="{{ruimte.aan}}" aria-label="{{ruimte.label}}" onClick="{{ruimte.flip}}"></button></div>
<sc-if value="{{overBlok}}" hint-placeholder-val="{{ false }}"><div style="display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--tx2)"><span class="dot" style="flex-shrink: 0"></span><span>{{overBlokText}}</span></div></sc-if>
<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start">
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 2px">
<sc-for list="{{blocks}}" as="k" hint-placeholder-count="4"><button class="{{k.cls}}" onClick="{{k.pick}}"><span class="nm">{{k.naam}}</span><span class="sub">{{k.weken}}</span></button></sc-for>
</div>
<div style="flex: 1.6 1 420px; min-width: 0; background: var(--sf); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; align-items: center; gap: 8px"><input class="in bn" aria-label="Name of the cycle" value="{{blk.titel.w}}" disabled="{{blk.af}}" onChange="{{blk.titel.zet}}" onBlur="{{blk.titel.uit}}" onKeyDown="{{blk.titel.key}}"><button class="b" style="flex-shrink: 0" onClick="{{blk.opnieuw}}">${I('copy', 14)}Use again</button><button class="{{blk.wegCls}}" style="flex-shrink: 0" aria-label="Delete cycle" title="{{blk.wegTitel}}" aria-disabled="{{blk.wegDis}}" onClick="{{blk.weg}}">${I('trash')}</button></div>
<sc-if value="{{blk.af}}" hint-placeholder-val="{{ false }}"><div class="hint">This cycle is done and no longer changes. With “Use again” you make a new cycle from it.</div></sc-if>
<div style="display: flex; flex-direction: column">
<div class="pr"><label for="f-start">Starts in</label><select id="f-start" class="in" style="width: auto; max-width: 100%; justify-self: start" value="{{blk.start}}" disabled="{{blk.begonnen}}" onChange="{{blk.setStart}}"><sc-for list="{{blk.starts}}" as="o" hint-placeholder-count="10"><option value="{{o.v}}">{{o.t}}</option></sc-for></select></div>
<div class="pr"><span>Runs</span><span>{{blk.weken}}</span></div>
<sc-if value="{{blk.later}}" hint-placeholder-val="{{ false }}"><div class="pr"><span>Planned</span><span style="color: var(--tx2)">{{blk.gepland}}</span></div></sc-if>
<div class="pr" style="align-items: start; padding: 2px 0"><label for="f-per" style="line-height: 28px">Classes a week</label><div style="display: flex; flex-direction: column"><select id="f-per" class="in" style="width: auto; max-width: 100%; align-self: flex-start" value="{{blk.per}}" disabled="{{blk.af}}" onChange="{{blk.setPer}}"><sc-for list="{{blk.perOpts}}" as="o" hint-placeholder-count="4"><option value="{{o.v}}">{{o.t}}</option></sc-for></select><span class="hint">{{blk.perHint}}</span></div></div>
<div class="pr" style="align-items: start; padding: 2px 0 6px"><label for="f-lift" style="line-height: 28px">Exercises</label><div style="display: flex; flex-direction: column"><input id="f-lift" class="in" placeholder="As in the scheme" value="{{blk.lift.w}}" disabled="{{blk.af}}" onChange="{{blk.lift.zet}}" onBlur="{{blk.lift.uit}}" onKeyDown="{{blk.lift.key}}"><span class="hint">More than one? Put a comma between them and they take turns.</span></div></div>
</div>
<div style="overflow-x: auto; border-top: 1px solid var(--ln)">
<table class="t" style="min-width: 520px">
<thead><tr><th scope="col" style="width: 10%">Week</th><th scope="col" style="width: 19%">Days</th><th scope="col" style="width: 32%">Scheme</th><th scope="col" style="width: 32%">Load</th><th scope="col" style="width: 7%"><br></th></tr></thead>
<tbody>
<sc-for list="{{blk.rows}}" as="r" hint-placeholder-count="8"><tr><th scope="row" style="color: var(--tx3)">{{r.wk}}</th><td style="color: var(--tx2)">{{r.dagen}}</td><td><input class="in" aria-label="{{r.sAria}}" placeholder="E.g. 5 x 5" title="{{r.schema.w}}" value="{{r.schema.w}}" disabled="{{r.af}}" onChange="{{r.schema.zet}}" onBlur="{{r.schema.uit}}" onKeyDown="{{r.schema.key}}"></td><td><input class="in" aria-label="{{r.bAria}}" placeholder="E.g. 70 / 75 / 80 %" title="{{r.last.w}}" value="{{r.last.w}}" disabled="{{r.af}}" onChange="{{r.last.zet}}" onBlur="{{r.last.uit}}" onKeyDown="{{r.last.key}}"></td><td><button class="{{r.wegCls}}" style="width: 28px; height: 28px" aria-label="{{r.wegAria}}" title="{{r.wegTitel}}" aria-disabled="{{r.wegDis}}" onClick="{{r.weg}}">${I('x', 14)}</button></td></tr></sc-for>
</tbody>
</table>
</div>
<sc-if value="{{blk.open}}" hint-placeholder-val="{{ true }}"><button class="b g" style="align-self: flex-start; margin-left: -10px" onClick="{{blk.regel}}">${I('plus', 14)}Week</button></sc-if>
<div class="hint">Each row is one week. Write a test or retest in the row of that week. Days are the classes of the cycle in that week. If you skip a cycle week in the week, or a cycle day falls on a closed day, the cycle moves up a week. Cycles after it move along if they would overlap.</div>
</div>
</div>
</sc-if>
<sc-if value="{{secTypen}}" hint-placeholder-val="{{ false }}">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-height: 32px"><h1>Classes</h1><span style="color: var(--tx3); font-size: 14px">{{typSub}}</span>${nieuwKnop('nw', 'New class', true)}${belKnop}</div>
<div class="mxw" style="background: var(--sf); border-radius: 12px">
<table class="t tv" style="min-width: 640px">
<thead><tr>${[['Class', 20], ['Category', 12], ['Time', 10], ['Follows rules', 12], ['Description', 37], ['<br>', 9]].map(([n, b]) => `<th scope="col" style="width: ${b}%; white-space: nowrap">${n}</th>`).join('')}</tr></thead>
<tbody><sc-for list="{{typen}}" as="x" hint-placeholder-count="20">${typRij}</sc-for></tbody>
</table>
</div>
<div class="hint">Drag a row to set the order. Every menu shows them in that order. You pick the day of a class in Rotation, and for one week in the week itself. A cycle can land in a class with a short workout. You set how short in Cycles. Another category, time or switch counts from week 21. What you already wrote stays.</div>
<div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; margin-top: 8px"><h2>Categories</h2><span class="hint">The focus of a class</span></div>
<div class="mxw" style="background: var(--sf); border-radius: 12px">
<table class="t tv" style="min-width: 640px">
<thead><tr>${[['Abbreviation', 15], ['Name', 25], ['Description', 51], ['<br>', 9]].map(([n, b]) => `<th scope="col" style="width: ${b}%; white-space: nowrap">${n}</th>`).join('')}</tr></thead>
<tbody><sc-for list="{{cats}}" as="x" hint-placeholder-count="5">${catRij}</sc-for></tbody>
</table>
</div>
${nieuwKnop('nc', 'New category')}
</sc-if>
<sc-if value="{{secRitme}}" hint-placeholder-val="{{ false }}">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-height: 32px"><h1>Rotation</h1><span style="color: var(--tx3); font-size: 14px">Which class on which day</span><span style="margin-left: auto; font-size: 14px; color: var(--tx2)">{{nuBlok}}</span>${belKnop}</div>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px"><h2>Class 1</h2><span class="hint">{{ritmeSub}}</span>
<div style="margin-left: auto; display: flex; gap: 8px"><div style="position: relative"><button class="b" aria-expanded="{{beginOpen}}" onClick="{{beginToggle}}">Start over</button>
<sc-if value="{{beginOpen}}" hint-placeholder-val="{{ false }}"><div class="pop" style="width: 270px"><sc-for list="{{begin}}" as="o" hint-placeholder-count="3"><button class="mi" style="height: auto; padding: 6px 10px" onClick="{{o.go}}"><span><span style="display: block">{{o.label}}</span><span class="hint" style="display: block">{{o.sub}}</span></span></button></sc-for></div></sc-if></div></div></div>
<div class="mxw" style="background: var(--sf); border-radius: 12px; padding: 8px">
<div class="mx" style="grid-template-columns: 64px repeat(7,minmax(0,1fr))">
<span style="font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px; padding-left: 8px">Week</span>${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => `<span style="padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px">${d}</span>`).join('')}
<sc-for list="{{rows}}" as="r" hint-placeholder-count="12">
<div style="position: relative"><button class="cell" style="{{r.nrSt}}" aria-expanded="{{r.open}}" aria-label="{{r.aria}}" onClick="{{r.pick}}"><span style="width: 16px; text-align: right">{{r.nr}}</span><span style="font-weight: 500; color: var(--tx)">{{r.l}}</span></button>
<sc-if value="{{r.open}}" hint-placeholder-val="{{ false }}"><div class="pop" style="left: 0; right: auto; width: 250px"><div class="mh">Recipe for week {{r.nr}} of the rotation</div><sc-for list="{{r.kies}}" as="o" hint-placeholder-count="5"><button class="{{o.cls}}" aria-disabled="{{o.dis}}" onClick="{{o.go}}"><span style="width: 16px; font-weight: 500">{{o.l}}</span><span style="color: var(--tx3); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{o.sub}}</span></button></sc-for>
<div style="height: 1px; background: var(--ln); margin: 4px 0"></div><button class="{{r.wegCls}}" aria-disabled="{{r.wegDis}}" onClick="{{r.weg}}">Remove from the rotation</button></div></sc-if></div>
<sc-for list="{{r.cells}}" as="c" hint-placeholder-count="7">
<div style="position: relative; min-width: 0" onDragOver="{{c.over}}" onDrop="{{c.drop}}">
<button class="{{c.cls}}" draggable="{{c.sleep}}" onDragStart="{{c.start}}" aria-expanded="{{c.open}}" title="{{c.uitleg}}" aria-label="{{c.aria}}" onClick="{{c.pick}}"><span class="cm" style="background: {{c.col}}"></span>{{c.label}}<sc-if value="{{c.kr}}" hint-placeholder-val="{{ false }}"><span title="A cycle can land here" style="margin-left: auto; display: inline-flex; color: var(--tx3)">${I('dumbbell', 12)}</span></sc-if></button>
<sc-if value="{{c.open}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="{{c.side}} width: 250px"><div class="mh">Swap with</div>
<sc-for list="{{c.wissel}}" as="o" hint-placeholder-count="6"><button class="mi" onClick="{{o.go}}"><span class="cm" style="background: {{o.col}}"></span><span style="flex: 1 1 auto">{{o.label}}</span><span style="font-size: 12px; color: var(--tx3)">{{o.dag}}</span></button></sc-for>
<div style="height: 1px; background: var(--ln); margin: 4px 0"></div><div class="mh">Or pick another class</div>
<div style="padding: 4px 10px"><select class="fld" aria-label="Another class" value="{{c.label}}" onChange="{{c.zet}}">${opties('c.opts')}<option>No class</option></select></div>
<sc-if value="{{c.dup}}" hint-placeholder-val="{{ false }}"><div class="hint" style="padding: 0 10px 4px; color: var(--at)">{{c.dupText}}</div></sc-if>
<div class="hint" style="padding: 0 10px 6px">A swap keeps the recipe the same. Another class counts for this week only and gives another recipe.</div>
</div>
</sc-if>
</div>
</sc-for>
</sc-for>
</div>
<button class="b g" style="margin-top: 4px" onClick="{{weekErbij}}">${I('plus', 14)}Week</button>
</div>
<div class="hint" style="display: flex; align-items: center; gap: 6px">${I('dumbbell', 12)}{{krUitleg}}</div>
<div class="hint">Changes count from week 21. If a workout is already there that no longer fits, you get a notice in that week.</div>
<div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; margin-top: 8px"><h2>Fixed classes</h2><span class="hint">Every week on a fixed day</span></div>
<div class="mxw" style="background: var(--sf); border-radius: 12px; padding: 8px">
<div class="mx" style="grid-template-columns: 64px repeat(7,minmax(0,1fr))">
<span></span>${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => `<span style="padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px">${d}</span>`).join('')}
<sc-for list="{{spRijen}}" as="r" hint-placeholder-count="3"><span style="font-size: 12px; line-height: 32px; white-space: nowrap; color: var(--tx3); padding-left: 8px">{{r.kop}}</span>
<sc-for list="{{r.cellen}}" as="c" hint-placeholder-count="7"><div style="position: relative; min-width: 0; min-height: 32px" onDragEnter="{{c.over}}" onDragOver="{{c.over}}" onDrop="{{c.drop}}">
<sc-if value="{{c.vol}}" hint-placeholder-val="{{ false }}"><button class="{{c.cls}}" draggable="true" onDragStart="{{c.start}}" aria-expanded="{{c.open}}" title="{{c.uitleg}}" aria-label="{{c.aria}}" onClick="{{c.pick}}"><span class="cm" style="background: {{c.col}}"></span>{{c.naam}}<sc-if value="{{c.omEnOm}}" hint-placeholder-val="{{ false }}"><span title="{{c.omTitel}}" style="display: inline-flex; color: var(--tx3)">${I('omenom', 13)}</span></sc-if></button></sc-if>
<sc-if value="{{c.plus}}" hint-placeholder-val="{{ false }}"><button class="{{c.cls}}" style="color: var(--tx3)" aria-expanded="{{c.kies}}" aria-label="{{c.aria}}" title="{{c.aria}}" onClick="{{c.pick}}">${I('plus', 12)}</button></sc-if>
<sc-if value="{{c.kies}}" hint-placeholder-val="{{ false }}"><div class="pop" style="{{c.side}} width: 290px">${kiezer('c')}<div style="height: 1px; background: var(--ln); margin: 4px 0"></div><button class="mi" onClick="{{spNieuw}}">Make a new class<span style="margin-left: auto; color: var(--tx3); display: flex">${I('right', 14)}</span></button></div></sc-if>
<sc-if value="{{c.open}}" hint-placeholder-val="{{ false }}"><div class="pop" style="{{c.side}} width: 250px"><div class="mh">To another day</div>
<sc-for list="{{c.doelen}}" as="o" hint-placeholder-count="6"><button class="mi" onClick="{{o.go}}"><span class="cm" style="background: {{o.col}}"></span><span style="flex: 1 1 auto">{{o.label}}</span><span style="font-size: 12px; color: var(--tx3)">{{o.dag}}</span></button></sc-for>
<div style="height: 1px; background: var(--ln); margin: 4px 0"></div><div class="mh">Or pick another class</div>
<div style="padding: 4px 10px"><select class="fld" aria-label="Another class" value="{{c.naam}}" onChange="{{c.zet}}">${opties('c.opts')}</select></div>
<div class="mh">Take turns</div>
<div style="padding: 4px 10px"><select class="fld" aria-label="Take turns" value="{{c.met}}" onChange="{{c.zetMet}}"><option value="">No</option>${opties('c.metOpts')}</select></div>
<div class="hint" style="padding: 0 10px 4px">{{c.metUitleg}}</div>
<div style="height: 1px; background: var(--ln); margin: 4px 0"></div><button class="mi" onClick="{{c.weg}}">${I('x', 14)}Remove</button></div></sc-if>
</div></sc-for></sc-for>
</div>
</div>
<div class="hint">{{spHint}}You make an exception for one week in the week itself.</div>
<div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; margin-top: 8px"><h2>Week recipes</h2></div>
<div class="hint">Which classes a week holds as class 1, whatever the day. A change counts for all weeks with that recipe.</div>
<div style="background: var(--sf); border-radius: 12px; padding: 4px 12px">
<sc-for list="{{recepten}}" as="x" hint-placeholder-count="5"><div class="rc"><strong style="font-weight: 500; line-height: 28px; width: 20px">{{x.l}}</strong>
<div style="flex: 1 1 640px; display: flex; flex-wrap: wrap; gap: 4px"><sc-for list="{{x.les}}" as="c" hint-placeholder-count="7"><div style="position: relative"><button class="ch" aria-expanded="{{c.open}}" title="{{c.uitleg}}" aria-label="{{c.aria}}" onClick="{{c.pick}}"><span class="cm" style="background: {{c.col}}"></span>{{c.label}}</button>
<sc-if value="{{c.open}}" hint-placeholder-val="{{ false }}"><div class="pop" style="left: 0; right: auto; width: 230px; padding: 12px; gap: 8px"><label style="display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--tx3)">Replace with<select class="fld" value="{{c.label}}" onChange="{{c.zet}}">${opties('c.opts')}<option>No class</option></select></label><div class="hint">{{x.hint}}</div></div></sc-if></div></sc-for></div>
<span class="hint" style="line-height: 28px">{{x.weken}}</span></div></sc-for>
</div>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-top: 8px"><h2>Balance</h2>
<div class="seg" role="group" aria-label="Count per"><sc-for list="{{balOpts}}" as="o" hint-placeholder-count="3"><button style="padding: 0 12px" class="{{o.cls}}" aria-pressed="{{o.on}}" onClick="{{o.go}}">{{o.label}}</button></sc-for></div>
<span style="font-size: 14px; color: var(--tx3)">Member trains on</span>
<div role="group" aria-label="Member trains on" style="display: flex; flex-wrap: wrap; gap: 8px"><sc-for list="{{balDagen}}" as="o" hint-placeholder-count="7"><button class="ch {{o.cls}}" aria-pressed="{{o.on}}" onClick="{{o.go}}">{{o.label}}</button></sc-for></div></div>
<div style="background: var(--sf); border-radius: 12px; overflow-x: auto">
<table class="t" style="min-width: 680px">
<thead><tr><th scope="col" style="width: 24%">{{balKop}}</th><sc-for list="{{balDagen}}" as="o" hint-placeholder-count="7"><th scope="col" style="{{o.st}}">{{o.label}}</th></sc-for><th scope="col" style="width: 24%">Longest without, this member</th></tr></thead>
<tbody><sc-for list="{{balans}}" as="x" hint-placeholder-count="5"><tr><th scope="row"><span title="{{x.titel}}">{{x.naam}}</span></th><sc-for list="{{x.cellen}}" as="c" hint-placeholder-count="7"><td style="{{c.st}}" title="{{c.titel}}">{{c.n}}</td></sc-for><td style="{{x.st}}">{{x.gat}}</td></tr></sc-for></tbody>
</table>
</div>
<div class="hint">{{balTekst}}</div>
</sc-if>
<sc-if value="{{secRegels}}" hint-placeholder-val="{{ false }}">
${sectionHead('Rules', 'They signal, they never block', '')}
<div style="background: var(--sf); border-radius: 12px; padding: 0 16px">
<sc-for list="{{rules}}" as="r" hint-placeholder-count="4">
<div class="rule"><span style="flex: 1 1 auto; min-width: 0; color: {{r.col}}">{{r.a}}<sc-if value="{{r.hasNum}}" hint-placeholder-val="{{ false }}"><input class="num" type="text" inputmode="numeric" value="{{r.num}}" onChange="{{r.setNum}}" onFocus="{{r.numOn}}" onBlur="{{r.numOff}}" aria-label="Number"></sc-if>{{r.b}}</span><button class="{{r.sw}}" role="switch" aria-checked="{{r.aan}}" aria-label="{{r.label}}" onClick="{{r.flip}}"></button></div>
</sc-for>
</div>

</sc-if>
</main>
</div>`,
  `${PLAN}
${BLOK}
var SECS = ${JSON.stringify(SETUP)};
var hash = typeof window !== 'undefined' && window.location ? window.location.hash.slice(1) : '';
var sec = s.sec || (SECS.find(function (x) { return x[1].toLowerCase().replace(/ /g, '-') === hash; }) || SECS[0])[0];
v.secs = SECS.map(function (x) { return { label: x[1], cls: sec === x[0] ? 'sn on' : 'sn', cur: sec === x[0] ? 'page' : 'false', go: () => set({ sec: x[0], menu: null }) }; });
v.secMomenten = sec === 'momenten'; v.secBlokken = sec === 'blokken'; v.secRitme = sec === 'ritme'; v.secTypen = sec === 'typen'; v.secRegels = sec === 'regels';
${BLOKKEN}
${RITME}
${LESSEN}
${WODSDATA}
${EVDATAJS}
${EVENTS}
${BELSTATIC}`);

// ---------- Workouts ----------
page('WodsNieuw', 'Workouts', 860,
  `.txt{display:block;width:100%;margin:0 -8px;padding:8px;border:0;border-radius:8px;background:transparent;color:var(--tx);font:400 14px/22px Roboto,system-ui,sans-serif;text-align:left;cursor:text;box-sizing:content-box}.txt:hover{background:var(--hv)}.ln{white-space:pre-wrap;min-height:22px}
.ttl{width:100%;border:0;background:transparent;color:var(--tx);font:400 22px/28px Roboto,system-ui,sans-serif;padding:0;outline:none}
.ed{display:block;width:100%;box-sizing:border-box;border:1px solid var(--ln2);border-radius:4px;background:transparent;color:var(--tx);resize:vertical;padding:8px;font:400 14px/22px Roboto,system-ui,sans-serif}
.lb{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx3)}.al{display:inline-flex;align-items:center;height:26px;padding-left:8px;border-radius:8px;background:var(--hv);font-size:14px;color:var(--tx)}
.tg{display:inline-flex;align-items:center;height:24px;padding:0 8px;border-radius:6px;background:var(--hv);font-size:12px;color:var(--tx2)}`,
  `<div style="display: flex; flex-wrap: wrap; align-items: stretch">
${setupNav('WodsNieuw')}
<main style="flex: 999 1 640px; min-width: 0; padding: 16px 16px 40px 24px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px">
<h1>Workouts</h1>
<span style="color: var(--tx3); font-size: 14px">{{count}}</span>
<div style="margin-left: auto; display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
<label style="position: relative; display: block; width: 220px"><span style="position: absolute; left: 8px; top: 8px; color: var(--tx3); display: flex">${I('search')}</span><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Search a workout</span><input class="fld" type="search" placeholder="Search" value="{{q}}" onChange="{{setQ}}" style="padding-left: 32px; width: 100%; box-sizing: border-box"></label>
<button class="b p" onClick="{{nieuw}}">${I('plus', 14)}New workout</button>
${belKnop}
</div>
</div>
<div role="group" aria-label="Filter by tag" style="display: flex; flex-wrap: wrap; gap: 6px"><sc-for list="{{filters}}" as="f" hint-placeholder-count="5"><button class="{{f.cls}}" aria-pressed="{{f.on}}" onClick="{{f.go}}">{{f.label}}</button></sc-for><sc-if value="{{hasMeer}}" hint-placeholder-val="{{ true }}"><div style="position: relative"><button class="ch" aria-expanded="{{meerOpen}}" aria-haspopup="menu" onClick="{{toggleMeer}}">More tags${I('down', 14)}</button><sc-if value="{{meerOpen}}" hint-placeholder-val="{{ false }}"><div class="pop" role="menu" style="left: 0; right: auto; width: 240px; max-height: 360px; overflow: auto"><sc-for list="{{meer}}" as="t" hint-placeholder-count="8"><button class="{{t.cls}}" role="menuitem" onClick="{{t.go}}"><span style="flex: 1 1 auto">{{t.label}}</span><span style="font-size: 12px; color: var(--tx3)">{{t.n}}</span></button></sc-for></div></sc-if></div></sc-if></div>
<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start">
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 2px">
<sc-for list="{{items}}" as="w" hint-placeholder-count="10"><button class="{{w.cls}}" onClick="{{w.pick}}"><span class="nm">{{w.naam}}</span><span class="sub">{{w.sub}}</span></button></sc-for>
<sc-if value="{{geenItems}}" hint-placeholder-val="{{ false }}"><div class="hint" style="padding: 8px">No workout with this name or tag.</div></sc-if>
</div>
<div style="flex: 1.6 1 420px; min-width: 0; background: var(--sf); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 12px; box-sizing: border-box">
<sc-if value="{{viewing}}" hint-placeholder-val="{{ true }}">
<div style="display: flex; align-items: flex-start; gap: 12px"><h2 style="flex: 1 1 auto; font-size: 22px; line-height: 28px">{{cur.naam}}</h2><button class="b" onClick="{{startEdit}}">${I('pen', 14)}Edit</button></div>
<sc-if value="{{cur.hasMeta}}" hint-placeholder-val="{{ true }}"><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px"><sc-for list="{{cur.tags}}" as="t" hint-placeholder-count="2"><span class="tg">{{t.t}}</span></sc-for><sc-if value="{{cur.jaarlijks}}" hint-placeholder-val="{{ false }}"><span style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--tx2)">${I('calplus', 14)}{{cur.jaarTekst}}</span></sc-if></div></sc-if>
<div style="border-top: 1px solid var(--ln); padding-top: 16px; display: flex; flex-direction: column; gap: 8px">
<sc-if value="{{hasText}}" hint-placeholder-val="{{ true }}"><div style="font-size: 14px; line-height: 22px"><sc-for list="{{cur.lines}}" as="l" hint-placeholder-count="10"><span class="ln" style="display: block"><sc-for list="{{l.segs}}" as="g" hint-placeholder-count="2"><span class="{{g.cls}}">{{g.t}}</span></sc-for></span></sc-for></div></sc-if>
<sc-if value="{{noText}}" hint-placeholder-val="{{ false }}"><span style="color: var(--tx3)">No text yet. Click Edit to write it.</span></sc-if>
<sc-if value="{{hasAsks}}" hint-placeholder-val="{{ false }}"><div style="max-width: 360px; border: 1px solid var(--ln); border-radius: 12px"><sc-for list="{{asks}}" as="a" hint-placeholder-count="1">${askBox('a')}</sc-for></div></sc-if>
</div>
</sc-if>
<sc-if value="{{editing}}" hint-placeholder-val="{{ false }}">
<label class="lb">Name<input class="fld" ref="{{naamRef}}" value="{{cur.naam}}" placeholder="For example a birthday workout" onChange="{{setNaam}}"></label>
<sc-if value="{{naamFout}}" hint-placeholder-val="{{ false }}"><div role="alert" style="font-size: 12px; color: var(--at)">A workout needs a name.</div></sc-if>
<div class="lb" role="group" aria-label="Tags">Tags
<div style="display: flex; flex-wrap: wrap; gap: 4px"><sc-for list="{{cur.tags}}" as="t" hint-placeholder-count="2"><span class="al">{{t.t}}<button class="ib" style="width: 24px; height: 24px" aria-label="{{t.wegLabel}}" onClick="{{t.weg}}">${I('x', 12)}</button></span></sc-for></div>
<div style="display: flex; gap: 6px"><input class="fld" aria-label="New tag" placeholder="Type a tag and press Enter" value="{{nt}}" onChange="{{setNt}}" onKeyDown="{{ntKey}}"><button class="ib" aria-label="Add tag" title="Add tag" onClick="{{addTag}}">${I('plus', 16)}</button></div>
<sc-if value="{{hasTagSug}}" hint-placeholder-val="{{ true }}"><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px">Used before:<sc-for list="{{tagSug}}" as="t" hint-placeholder-count="3"><button class="ch" style="height: 28px" onClick="{{t.go}}">{{t.t}}</button></sc-for></div></sc-if>
</div>
<div class="lb" role="group" aria-label="Comes back every year">
<div style="display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--tx)"><button class="{{jaarSw}}" role="switch" aria-checked="{{cur.jaarlijks}}" aria-label="Comes back every year on a fixed date" onClick="{{flipJaar}}"></button>Comes back every year on a fixed date</div>
<sc-if value="{{cur.jaarlijks}}" hint-placeholder-val="{{ false }}"><div style="display: flex; gap: 6px"><select class="fld" aria-label="Day" style="width: 80px" value="{{cur.dag}}" onChange="{{setDag}}"><sc-for list="{{dagen}}" as="o" hint-placeholder-count="31"><option value="{{o.v}}">{{o.v}}</option></sc-for></select><select class="fld" aria-label="Month" style="width: 160px" value="{{cur.maand}}" onChange="{{setMaand}}"><sc-for list="{{maanden}}" as="o" hint-placeholder-count="12"><option value="{{o.v}}">{{o.t}}</option></sc-for></select></div>
<div class="hint">Every year that day gets this workout as a suggestion in the week. Good for a birthday. A day that moves, such as Ascension Day, is an event in Setup.</div></sc-if>
</div>
<div class="edbox"><label><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Workout text</span><textarea class="ed" rows="14" value="{{cur.text}}" onChange="{{setText}}" onKeyDown="{{key}}"></textarea></label>${opmaakBalk('')}</div>
${sugList('')}
<div style="display: flex; align-items: center; gap: 8px"><button class="b g" onClick="{{del}}">Delete workout</button><button class="b p" style="margin-left: auto" onClick="{{klaar}}">Done</button></div>
</sc-if>
</div>
</div>
</main>
</div>`,
  `${MOVES}
${WODSDATA}
var W = WODS;
var MAANDEN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var ed = s.ed || {}, weg = s.weg || {}, extra = s.nieuw || [], q = (s.q || '').toLowerCase(), tag = s.tag || 'All';
var put = function (o, k, val) { var n = Object.assign({}, o); n[k] = val; return n; };
var lijst = W.map(function (w, i) { return Object.assign({ id: 'w' + i }, w); }).concat(extra).filter(function (w) { return !weg[w.id]; }).map(function (w) { return Object.assign({}, w, ed[w.id] || {}); });
var alleTags = []; lijst.forEach(function (w) { (w.tags || []).forEach(function (t) { if (alleTags.indexOf(t) < 0) alleTags.push(t); }); });
alleTags.sort(function (x, y) { return x.localeCompare(y, 'en', { sensitivity: 'base' }); });
if (tag !== 'All' && alleTags.indexOf(tag) < 0) tag = 'All';
var jaarTekst = function (j) { return 'Every year on ' + j.d + ' ' + MAANDEN[j.m - 1]; };
v.count = lijst.length + ' workouts';
// One line of chips: the most used tags first, the rest behind More tags. A tag picked from the menu joins the line.
var telTag = function (t) { return lijst.filter(function (w) { return (w.tags || []).indexOf(t) >= 0; }).length; };
var opGebruik = alleTags.slice().sort(function (x, y) { return telTag(y) - telTag(x) || x.localeCompare(y, 'en', { sensitivity: 'base' }); });
var RIJ = 6, inRij = opGebruik.slice(0, RIJ);
if (tag !== 'All' && inRij.indexOf(tag) < 0) inRij.push(tag);
var chip = function (t) { return { label: t === 'All' ? t : t + ' ' + telTag(t), on: tag === t, cls: tag === t ? 'ch on' : 'ch', go: () => set({ tag: t, menu: null }) }; };
v.filters = ['All'].concat(inRij).map(chip);
v.hasMeer = alleTags.length > RIJ; v.meerOpen = menu === 'tags'; v.toggleMeer = toggle('tags');
v.meer = alleTags.map(function (t) { return { label: t, n: '' + telTag(t), cls: tag === t ? 'mi on' : 'mi', go: () => set({ tag: t, menu: null }) }; });
v.q = s.q || ''; v.setQ = (e) => set({ q: e.target.value });
var zicht = lijst.filter(function (w) { return (tag === 'All' || (w.tags || []).indexOf(tag) >= 0) && (!q || [w.naam || ''].concat(w.tags || []).some(function (x) { return x.toLowerCase().indexOf(q) >= 0; })); });
// A to Z by name; a new workout without a name stays at the end until it gets one.
zicht.sort(function (x, y) { return !x.naam !== !y.naam ? (x.naam ? -1 : 1) : (x.naam || '').localeCompare(y.naam || '', 'en', { sensitivity: 'base' }); });
var sel = s.w && lijst.some(function (w) { return w.id === s.w; }) ? s.w : (zicht[0] || lijst[0] || {}).id;
// A new workout that still has no name is dropped once the coach leaves it; one with a name stays, also without Done.
var laatLos = function () { var leeg = extra.filter(function (x) { return x.id === sel && !((ed[x.id] || {}).naam || x.naam || '').trim(); }).length; return leeg ? { nieuw: extra.filter(function (x) { return x.id !== sel; }) } : {}; };
v.items = zicht.map(function (w) { return { naam: w.naam || 'New workout', sub: (w.tags || []).join(', ') + (w.jaar ? ((w.tags || []).length ? ' \\u00b7 ' : '') + jaarTekst(w.jaar) : ''), cls: sel === w.id ? 'li on' : 'li', pick: () => set(Object.assign({ w: w.id, edit: false, esnap: null, naamFout: false, nt: '' }, w.id === sel ? {} : laatLos())) }; });
v.geenItems = !zicht.length;
var w = lijst.filter(function (x) { return x.id === sel; })[0] || { id: null, naam: '', text: '', tags: [] }, text = w.text || '', tags = w.tags || [];
var zet = function (patch) { set({ ed: put(ed, w.id, Object.assign({}, ed[w.id] || {}, patch)) }); };
var ken = s.ken || {}, TK = ['ed', 'nieuw', 'weg', 'ken'];
var seg = function (line) { return segsOf(line, ken, function (x) { return x.vraag ? 'q' : ''; }, function () { return function () {}; }); };
var write = function (t, pos) { set({ ed: put(ed, w.id, Object.assign({}, ed[w.id] || {}, { text: t })), tpos: pos }); };
var help = typeHelp(text, s.edit ? s.tpos : null, ken, function (t) { write(t, null); }, function () { set({ tpos: null }); });
v.hasSug = help.hasSug; v.sugs = help.sugs; v.key = help.key; v.vet = help.vet; v.hold = help.hold; v.ops = help.ops;
v.asks = s.edit ? [] : asksIn(text, ken).map(function (x) { return askOf(x, ken, act, TK, function (to) { act('\\u201c' + x.vraag + '\\u201d is now ' + to, { ed: put(ed, w.id, Object.assign({}, ed[w.id] || {}, { text: swapIn(text, ken, function (y) { return y.key === x.key; }, to) })) }, TK); }); });
v.hasAsks = v.asks.length > 0;
var nm = w.naam || '';
v.cur = { naam: nm, text: text, lines: text ? text.split('\\n').map(seg) : [], jaarlijks: !!w.jaar, jaarTekst: w.jaar ? jaarTekst(w.jaar) : '', dag: w.jaar ? '' + w.jaar.d : '1', maand: w.jaar ? '' + w.jaar.m : '1',
hasMeta: tags.length > 0 || !!w.jaar,
tags: tags.map(function (t) { return { t: t, wegLabel: 'Remove tag ' + t, weg: () => zet({ tags: tags.filter(function (x) { return x !== t; }) }) }; }) };
v.viewing = !s.edit; v.editing = !!s.edit; v.hasText = !!text; v.noText = !text;
// One edit session is one undo: Edit takes a snapshot, Done gives the undo.
v.startEdit = () => set({ edit: true, editing: 'wod', esnap: { ed: s.ed, nieuw: s.nieuw, weg: s.weg, ken: s.ken }, nt: '' });
v.naamRef = focusOnce;
v.naamFout = !!s.edit && !nm.trim() && !!s.naamFout;
v.klaar = () => { if (!nm.trim()) return set({ naamFout: true }); var e = s.esnap || {}; var nieuwe = !(e.nieuw || []).some(function (x) { return x.id === w.id; }) && extra.some(function (x) { return x.id === w.id; }); set({ edit: false, editing: null, esnap: null, naamFout: false, nt: '', undo: { text: (nieuwe ? nm + ' added' : nm + ' changed'), snap: e } }); };
v.setNaam = (e) => zet({ naam: e.target.value });
v.setText = (e) => write(e.target.value, e.target.selectionStart);
var nt = s.nt || '';
var voegTag = function (t) { t = (t || '').trim(); if (!t) return set({ nt: '' }); var al = alleTags.filter(function (x) { return x.toLowerCase() === t.toLowerCase(); })[0] || t; zet({ tags: tags.indexOf(al) >= 0 ? tags : tags.concat([al]) }); set({ nt: '' }); };
v.nt = nt; v.setNt = (e) => set({ nt: e.target.value }); v.ntKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); voegTag(nt); } }; v.addTag = () => voegTag(nt);
v.tagSug = (nt ? alleTags.filter(function (t) { return t.toLowerCase().indexOf(nt.toLowerCase()) === 0; }) : opGebruik).filter(function (t) { return tags.indexOf(t) < 0; }).slice(0, nt ? 99 : RIJ).map(function (t) { return { t: t, go: () => voegTag(t) }; });
v.hasTagSug = v.tagSug.length > 0;
v.jaarSw = w.jaar ? 'sw on' : 'sw'; v.flipJaar = () => zet({ jaar: w.jaar ? null : { d: 1, m: 1 } });
v.setDag = (e) => zet({ jaar: { d: +e.target.value, m: w.jaar ? w.jaar.m : 1 } }); v.setMaand = (e) => zet({ jaar: { d: w.jaar ? w.jaar.d : 1, m: +e.target.value } });
v.dagen = Array.from({ length: 31 }, function (x, i) { return { v: '' + (i + 1) }; }); v.maanden = MAANDEN.map(function (m, i) { return { v: '' + (i + 1), t: m }; });
v.nieuw = () => { var los = laatLos().nieuw || extra, id = 'n' + (Date.now() % 100000); set({ nieuw: los.concat([{ id: id, naam: '', text: '', tags: tag === 'All' ? [] : [tag] }]), w: id, edit: true, editing: 'wod', esnap: { ed: s.ed, nieuw: s.nieuw, weg: s.weg, ken: s.ken }, q: '', nt: '', naamFout: false }); };
v.del = () => act((nm || 'The new workout') + ' deleted', { weg: put(weg, w.id, true), edit: false, esnap: null, w: null }, ['weg', 'w']);
${BELSTATIC}`);

// ---------- Movements ----------
// The category choice and the field for other spellings, on the Movements screen.
const CATOPT = '<option>Weightlifting</option><option>Gymnastics</option><option>Monostructural</option>';
const ookVeld = (o) => `<div class="lb" role="group" aria-label="Also written as">Also written as
<div style="display: flex; flex-wrap: wrap; gap: 4px"><sc-for list="{{${o}.ook}}" as="a" hint-placeholder-count="2"><span class="al">{{a.t}}<button class="ib" style="width: 24px; height: 24px" aria-label="{{a.wegLabel}}" onClick="{{a.weg}}">${I('x', 12)}</button></span></sc-for></div>
<div style="display: flex; gap: 6px"><input class="fld" aria-label="New spelling" placeholder="For example T2B" value="{{${o}.nv}}" onChange="{{${o}.setNv}}" onKeyDown="{{${o}.nvKey}}"><button class="ib" aria-label="Add spelling" title="Add spelling" onClick="{{${o}.addOok}}">${I('plus', 16)}</button></div>
<sc-if value="{{${o}.hasFout}}" hint-placeholder-val="{{ false }}"><div role="alert" style="font-size: 12px; color: var(--at)">{{${o}.fout}}</div></sc-if>
<div class="hint">Capitals, hyphens, spaces and plurals count by themselves.</div>
</div>`;
page('BewegingenNieuw', 'Movements', 1300,
  `.t tr.on th,.t tr.on td{background:var(--hv)}.lb{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx3)}
.al{display:inline-flex;align-items:center;height:26px;padding-left:8px;border-radius:8px;background:var(--hv);font-size:14px;color:var(--tx)}`,
  `<div style="display: flex; flex-wrap: wrap; align-items: stretch">
${setupNav('BewegingenNieuw')}
<main style="flex: 999 1 640px; min-width: 0; padding: 16px 16px 40px 24px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px">
<h1>Movements</h1>
<span style="color: var(--tx3); font-size: 14px">{{count}}</span>
<div style="margin-left: auto; display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
<label style="position: relative; display: block; width: 220px"><span style="position: absolute; left: 8px; top: 8px; color: var(--tx3); display: flex">${I('search')}</span><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Search a movement</span><input class="fld" type="search" placeholder="Search" value="{{q}}" onChange="{{setQ}}" style="padding-left: 30px"></label>
<div style="position: relative"><button class="b p" aria-expanded="{{nb.open}}" onClick="{{nb.toggle}}">${I('plus', 14)}New movement</button>
<sc-if value="{{nb.open}}" hint-placeholder-val="{{ false }}"><div class="pop" role="group" aria-label="New movement" style="width: 328px; box-sizing: border-box; padding: 12px; gap: 10px; font-size: 14px; color: var(--tx)">
<div style="display: flex; align-items: center; justify-content: space-between; margin: -4px -4px -4px 0"><strong style="font-weight: 500">New movement</strong><button class="ib" style="width: 28px; height: 28px" aria-label="Close" onClick="{{nb.toggle}}">${I('x', 14)}</button></div>
<label class="lb">Name<input class="fld" ref="{{nb.ref}}" value="{{nb.naam}}" onChange="{{nb.setNaam}}" onKeyDown="{{nb.key}}"></label>
<label class="lb">Category<select class="fld" value="{{nb.cat}}" onChange="{{nb.setCat}}">${CATOPT}</select></label>
${ookVeld('nb')}
<button class="b p" style="align-self: flex-end" onClick="{{nb.voeg}}">Add</button>
</div></sc-if></div>
${belKnop}
</div>
</div>
<div class="seg" role="group" aria-label="Filter by category" style="align-self: flex-start; max-width: 100%; overflow-x: auto; scrollbar-width: none"><sc-for list="{{cats}}" as="f" hint-placeholder-count="4"><button class="{{f.cls}}" onClick="{{f.go}}">{{f.label}}</button></sc-for></div>
<sc-for list="{{groups}}" as="g" hint-placeholder-count="3">
<div style="display: flex; flex-direction: column; gap: 6px; margin-top: 8px">
<h2>{{g.cat}} <span style="font-weight: 400; color: var(--tx3)">{{g.n}}</span></h2>
<div style="background: var(--sf); border-radius: 12px; overflow-x: auto">
<table class="t">
<thead><tr><th scope="col" style="width: 36%">Movement</th><th scope="col" style="width: 52%">Also written as</th><th scope="col" style="width: 12%"><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Actions</span></th></tr></thead>
<tbody>
<sc-for list="{{g.rows}}" as="x" hint-placeholder-count="8"><tr class="{{x.cls}}"><th scope="row" style="font-weight: 500">{{x.naam}}</th><td style="color: var(--tx2)">{{x.ookT}}</td>
${bewerkCel('Movement', `<label class="lb">Name<input class="fld" value="{{x.naamNu}}" onChange="{{x.setNaam}}" onFocus="{{x.on}}" onBlur="{{x.off}}"></label>
<sc-if value="{{x.hasNaamFout}}" hint-placeholder-val="{{ false }}"><div role="alert" style="font-size: 12px; color: var(--at)">{{x.naamFout}}</div></sc-if>
<label class="lb">Category<select class="fld" value="{{x.cat}}" onChange="{{x.setCat}}">${CATOPT}</select></label>
${ookVeld('x')}`)}</tr></sc-for>
</tbody>
</table>
</div>
</div>
</sc-for>
</main>
</div>`,
  `${MOVES}
// The movements are a word list: a name, a category, and the other ways the coach writes a movement. The week reads them to recognise what the coach types.
var CATS = MOVES.map(function (g) { return g[0]; });
var ed = s.ed || {}, weg = s.weg || {}, extra = s.nieuw || [], q = (s.q || '').toLowerCase(), m = s.m == null ? null : s.m, nb = s.nb || null, nv = s.nv || '';
var put = function (o, k, val) { var n = Object.assign({}, o); n[k] = val; return n; };
var lijst = [];
MOVES.forEach(function (g) { g[1].forEach(function (r) { lijst.push({ id: r[0], naam: r[0], cat: g[0], ook: variants(r), schrijf: r[6] }); }); });
extra.forEach(function (x) { lijst.push(x); });
lijst = lijst.filter(function (x) { return !weg[x.id]; }).map(function (x) { return Object.assign({}, x, ed[x.id] || {}); });
// Who already holds a spelling or a name, so one word never counts for two movements.
var eigenaar = function (k, behalve) { var hit = null; lijst.forEach(function (x) { if (!hit && x.id !== behalve && [x.naam, x.schrijf].concat(x.ook).some(function (w) { return w && keyOf(w) === k; })) hit = x; }); return hit; };
var focusVeld = function (el) { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); } };
var ookVan = function (lijstNu, naam, zet, behalve) {
var add = function () {
var w = nv.trim(), k = keyOf(w), wie = k ? eigenaar(k, behalve) : null;
if (!k) return set({ nv: '', nvFout: '' });
if (wie) return set({ nvFout: '\u201c' + w + '\u201d already belongs to ' + wie.naam + '.' });
if (lijstNu.some(function (x) { return keyOf(x) === k; }) || (naam && keyOf(naam) === k)) return set({ nvFout: '\u201c' + w + '\u201d already counts as ' + (naam || 'the new movement') + '.' });
zet(lijstNu.concat([w]), '\u201c' + w + '\u201d now counts as ' + (naam || 'the new movement'));
};
return { ook: lijstNu.map(function (w) { return { t: w, wegLabel: 'Delete ' + w, weg: () => zet(lijstNu.filter(function (y) { return y !== w; }), '\u201c' + w + '\u201d no longer counts as ' + naam) }; }),
nv: nv, setNv: (e) => set({ nv: e.target.value, nvFout: '' }), nvKey: (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }, addOok: add, fout: s.nvFout || '', hasFout: !!s.nvFout };
};
v.count = lijst.length + ' movements';
var f = s.f || 'All';
v.cats = ['All'].concat(CATS).map(function (x) { return { label: x, cls: !q && f === x ? 'on' : '', go: () => set({ f: x, q: '' }) }; });
v.q = s.q || ''; v.setQ = (e) => set({ q: e.target.value });
var past = function (x) { return !q || [x.naam].concat(x.ook).some(function (w) { return w.toLowerCase().indexOf(q) >= 0 || (keyOf(q) && keyOf(w).indexOf(keyOf(q)) === 0); }); };
v.groups = CATS.filter(function (c) { return q || f === 'All' || f === c; }).map(function (c) {
var rows = lijst.filter(function (x) { return x.cat === c && past(x); }).sort(function (x, y) { return x.naam.localeCompare(y.naam, 'en', { sensitivity: 'base' }); }).map(function (x) {
var open = m === x.id, dubbel = eigenaar(keyOf(x.naam), x.id);
var zetEd = function (patch, tekst) { var o = put(ed, x.id, Object.assign({}, ed[x.id] || {}, patch)); if (tekst) act(tekst, { ed: o, nv: '', nvFout: '' }, ['ed']); else set({ ed: o }); };
return Object.assign({ naam: x.naam, ookT: x.ook.join(', ') || '\u2013', cls: open ? 'on' : '', open: open, ref: focusVeld,
pick: () => set({ m: open ? null : x.id, nv: '', nvFout: '' }), sluit: () => set({ m: null }),
wegCls: 'ib', wegTitel: 'Delete', wegDis: 'false', weg: () => act(x.naam + ' deleted', { weg: put(weg, x.id, true), m: null }, ['weg']),
naamNu: x.naam, setNaam: (e) => zetEd({ naam: e.target.value }), on: editOn('naam:' + x.id, ['ed']), off: editOff('Name changed to ' + x.naam, ['ed']),
hasNaamFout: !!dubbel || !x.naam.trim(), naamFout: !x.naam.trim() ? 'A movement needs a name.' : dubbel ? 'That name already belongs to ' + dubbel.naam + '.' : '',
cat: x.cat, setCat: (e) => zetEd({ cat: e.target.value }, x.naam + ' is now in ' + e.target.value) },
open ? ookVan(x.ook, x.naam, function (l, tekst) { zetEd({ ook: l }, tekst); }, x.id) : { ook: [], nv: '', fout: '', hasFout: false });
});
return { cat: c, n: rows.length, rows: rows };
}).filter(function (g) { return g.rows.length; });
var nbVal = nb || { naam: '', cat: CATS[0], ook: [] };
var voeg = function () {
var naam = nbVal.naam.trim(), wie = naam ? eigenaar(keyOf(naam), null) : null;
if (!naam) return set({ nvFout: 'A movement needs a name.' });
if (wie) return set({ nvFout: naam + ' already exists as ' + wie.naam + '.' });
act(naam + ' added to ' + nbVal.cat, { nieuw: extra.concat([{ id: 'nieuw:' + naam, naam: naam, cat: nbVal.cat, ook: nbVal.ook, schrijf: '' }]), nb: null, f: nbVal.cat, q: '', nv: '', nvFout: '' }, ['nieuw']);
};
v.nb = Object.assign({ open: !!nb, toggle: () => set({ nb: nb ? null : { naam: '', cat: f === 'All' ? CATS[0] : f, ook: [] }, m: null, nv: '', nvFout: '' }), ref: focusVeld,
naam: nbVal.naam, setNaam: (e) => set({ nb: Object.assign({}, nbVal, { naam: e.target.value }), nvFout: '' }), key: (e) => { if (e.key === 'Enter') voeg(); },
cat: nbVal.cat, setCat: (e) => set({ nb: Object.assign({}, nbVal, { cat: e.target.value }) }), voeg: voeg },
ookVan(nbVal.ook, nbVal.naam.trim(), function (l) { set({ nb: Object.assign({}, nbVal, { ook: l }), nv: '', nvFout: '' }); }, null));
${BELSTATIC}`);

console.log('built');
module.exports = { viewTabs, SUB, pubStatus, rechts, exportDlg, DLGCSS, kiezer, KIESCSS, page, I, P, askBox, sugList, opmaakBalk };
