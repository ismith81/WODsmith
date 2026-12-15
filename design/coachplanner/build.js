// Builds the four new-style screens and their dark wrappers from shared parts.
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'project');

const P = {
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  week: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  jaar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M3 10h18"/><path d="M8 2v4"/><path d="M17 14h-6"/><path d="M13 18H7"/><path d="M7 14h.01"/><path d="M17 18h.01"/>',
  opzet: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  lib: '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  dumbbell: '<path d="M14.4 14.4 9.6 9.6"/><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/>',
  sparkle: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  calplus: '<path d="M8 2v4"/><path d="M16 2v4"/><path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"/><path d="M3 10h18"/><path d="M16 19h6"/><path d="M19 16v6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'
};
const I = (n, sz = 16) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

const CSS = `body{margin:0}
.lt{--bg:#F7F7F8;--sf:#FFFFFF;--ln:#E7E7EA;--ln2:#D4D4D8;--tx:#18181B;--tx2:#52525B;--tx3:#71717A;--hv:#F2F2F4;--fc:#2563EB;--pr:#4F46E5;--prbg:#F5F5FF;--at:#B45309;--atd:#F59E0B;--kort:#22A55A;--lang:#C026D3;--int:#0891B2;--wk:#71717A;--btn:#18181B;--btx:#FFFFFF;--sh:0 8px 24px rgba(0,0,0,.08),0 0 0 1px #E7E7EA}
.dk{--bg:#0F0F11;--sf:#17171A;--ln:#2A2A30;--ln2:#3A3A42;--tx:#EDEDEF;--tx2:#A1A1AA;--tx3:#8B8B94;--hv:#1F1F23;--fc:#60A5FA;--pr:#A5B4FC;--prbg:#1E1B3A;--at:#FBBF24;--atd:#FBBF24;--kort:#4ADE80;--lang:#E879F9;--int:#22D3EE;--wk:#A1A1AA;--btn:#EDEDEF;--btx:#17171A;--sh:0 8px 24px rgba(0,0,0,.5),0 0 0 1px #2A2A30}
.app{background:var(--bg);color:var(--tx);font:400 14px/20px Inter,system-ui,sans-serif;min-height:{{MINH}}px;font-variant-numeric:tabular-nums}.app a{color:var(--tx2);text-decoration:none}.app a:hover{color:var(--tx)}
.tab{display:inline-flex;align-items:center;gap:6px;height:48px;padding:0 10px;font-weight:500;font-size:14px}.app a.tab.on{color:var(--tx);box-shadow:inset 0 -2px 0 var(--tx)}
.ib{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:6px;background:transparent;color:var(--tx2);cursor:pointer;flex-shrink:0}.ib:hover{background:var(--hv);color:var(--tx)}
.b{height:32px;padding:0 10px;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--ln2);border-radius:6px;background:var(--sf);color:var(--tx);font:500 13px Inter,sans-serif;cursor:pointer;white-space:nowrap}.b:hover{background:var(--hv)}.b.p{background:var(--btn);border-color:var(--btn);color:var(--btx)}.b.g{border-color:transparent;background:transparent;color:var(--tx2)}.b.g:hover{background:var(--hv);color:var(--tx)}
@media (pointer:coarse){.ib,.b,.li,.sn,.cell{min-height:44px;min-width:44px}}
.app button:focus-visible,.app a:focus-visible,.app input:focus-visible,.app select:focus-visible{outline:2px solid var(--fc);outline-offset:1px}
.pop{position:absolute;top:calc(100% + 4px);right:0;z-index:20;background:var(--sf);border-radius:8px;box-shadow:var(--sh);padding:6px;display:flex;flex-direction:column;gap:2px}
.mi{display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 10px;border:0;border-radius:6px;background:transparent;color:var(--tx);font:400 13px Inter,sans-serif;text-align:left;cursor:pointer}.mi:hover{background:var(--hv)}
.seg{display:flex;padding:2px;border-radius:6px;background:var(--hv)}.seg button{flex:1 1 0;height:28px;display:inline-flex;align-items:center;justify-content:center;gap:4px;border:0;border-radius:4px;background:transparent;color:var(--tx2);font:500 12px Inter,sans-serif;cursor:pointer;white-space:nowrap}.seg button.on{background:var(--sf);color:var(--tx);box-shadow:0 0 0 1px var(--ln)}
.cm{width:8px;height:8px;border-radius:2px;display:inline-block;flex-shrink:0}.q{text-decoration:underline dotted var(--tx3) 1.5px;text-underline-offset:3px;cursor:pointer}.q:hover{color:var(--tx2)}.wb{padding:10px 10px 8px;display:flex;flex-direction:column;gap:8px}.wb+.wb{border-top:1px solid var(--ln)}
.pr{display:grid;grid-template-columns:112px minmax(0,1fr);gap:8px;align-items:center;font-size:13px;line-height:20px;min-height:32px}.pr>span:first-child,.pr>label{color:var(--tx3)}
.pv{justify-self:start;max-width:100%;height:28px;padding:0 6px;margin-left:-6px;border:0;border-radius:6px;background:transparent;color:var(--tx);font:400 13px Inter,sans-serif;cursor:pointer;text-align:left}.pv:hover{background:var(--hv)}
.fld{height:32px;width:100%;box-sizing:border-box;border:1px solid var(--ln2);border-radius:6px;background:var(--sf);color:var(--tx);font:400 13px Inter,sans-serif;padding:0 8px}
.t{width:100%;border-collapse:separate;border-spacing:0;overflow:clip;font-size:13px}.t th,.t td{text-align:left;font-weight:400;padding:0 12px;height:36px;border-bottom:1px solid var(--ln)}.t thead th{font-size:12px;font-weight:500;color:var(--tx3);height:32px}.t tbody tr:last-child th,.t tbody tr:last-child td{border-bottom:0}.t tbody tr:hover th,.t tbody tr:hover td{background:var(--hv)}
.sw{position:relative;width:32px;height:18px;border:0;border-radius:9px;background:var(--ln2);cursor:pointer;flex-shrink:0;padding:0}.sw::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--sf);transition:left .12s}.sw.on{background:var(--tx)}.sw.on::after{left:16px}
.sn{display:flex;align-items:center;width:100%;height:32px;padding:0 10px;border:0;border-radius:6px;background:transparent;color:var(--tx2);font:400 13px Inter,sans-serif;text-align:left;cursor:pointer}.sn:hover{background:var(--hv);color:var(--tx)}.sn.on{background:var(--hv);color:var(--tx);font-weight:500}
.li{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;width:100%;min-height:44px;padding:4px 10px;border:0;border-radius:6px;background:transparent;color:var(--tx);font:400 13px Inter,sans-serif;text-align:left;cursor:pointer}.li:hover{background:var(--hv)}.li.on{background:var(--hv)}.li.on .nm{font-weight:600}.li .sub{font-size:12px;color:var(--tx3)}
.mi.off,.b.off{color:var(--tx3);cursor:default}.mi.off:hover,.b.off:hover{background:transparent}.hint{font-size:12px;line-height:16px;color:var(--tx3)}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:4px;max-width:calc(100% - 48px);padding:4px 4px 4px 14px;border-radius:8px;background:var(--btn);color:var(--btx);font-size:13px;box-shadow:var(--sh)}.toast .b{border-color:transparent;background:transparent;color:var(--btx);text-decoration:underline;text-underline-offset:3px}.toast .ib{color:var(--btx)}.toast .ib:hover,.toast .b:hover{background:transparent;color:var(--btx)}
h1{margin:0;font-size:20px;line-height:28px;font-weight:600}h2{margin:0;font-size:15px;line-height:22px;font-weight:600}p{margin:0}`;

const helmet = (minH, extra = '') => `<helmet>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
${CSS.replace('{{MINH}}', minH)}
${extra}
</style>
</helmet>`;

const TABS = [['week', 'WeekNieuw', 'Week'], ['jaar', 'JaarNieuw', 'Jaar'], ['opzet', 'OpzetNieuw', 'Opzet'], ['lib', 'WodsNieuw', 'Eigen WODs'], ['dumbbell', 'BewegingenNieuw', 'Bewegingen']];
const header = (active) => `<header style="height: 48px; padding: 0 16px; display: flex; align-items: center; gap: 24px; background: var(--sf); border-bottom: 1px solid var(--ln)">
<strong style="font-size: 15px; font-weight: 600; letter-spacing: -0.01em">WODsmith</strong>
<nav aria-label="Hoofdmenu" style="display: flex; gap: 2px; min-width: 0; overflow-x: auto">
${TABS.map(([ic, f, l]) => `<a class="tab${f === active ? ' on' : ''}" href="${f}.dc.html"${f === active ? ' aria-current="page"' : ''}>${I(ic)}${l}</a>`).join('\n')}
</nav>
<div style="margin-left: auto; position: relative">
<button class="ib" aria-label="Menu" aria-expanded="{{appOpen}}" onClick="{{toggleApp}}">${I('more')}</button>
<sc-if value="{{appOpen}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="width: 248px">
<button class="mi">Bewaar reservekopie</button>
<div style="height: 1px; background: var(--ln); margin: 4px 0"></div>
<div style="padding: 4px 10px 2px; font-size: 12px; font-weight: 500; color: var(--tx3)">Thema</div>
<div class="seg" role="group" aria-label="Thema" style="margin: 0 4px 4px">
<button class="{{segLicht}}" onClick="{{setLicht}}">${I('sun', 14)}Licht</button>
<button class="{{segDonker}}" onClick="{{setDonker}}">${I('moon', 14)}Donker</button>
<button class="{{segSys}}" onClick="{{setSys}}">${I('monitor', 14)}Systeem</button>
</div>
<div style="padding: 4px 10px; font-size: 12px; color: var(--tx3)">Opgeslagen op dit apparaat</div>
</div>
</sc-if>
</div>
</header>`;

const BASE = `base() {
var s = this.state || {};
var set = (p) => this.setState(p);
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
rootCls: 'app ' + (dark ? 'dk' : 'lt'), appOpen: menu === 'app', toggleApp: toggle('app'),
segLicht: theme === 'licht' ? 'on' : '', segDonker: theme === 'donker' ? 'on' : '', segSys: theme === 'systeem' ? 'on' : '',
setLicht: () => set({ theme: 'licht' }), setDonker: () => set({ theme: 'donker' }), setSys: () => set({ theme: 'systeem' })
} };
}`;

// One question about one unknown movement, and the suggestions while typing. Same in Week and Eigen WODs.
const askBox = (o) => `<div class="wb">
<div><div style="font-weight: 500">{{${o}.kop}}</div><div style="color: var(--tx2); font-size: 13px">{{${o}.text}}</div></div>
<sc-if value="{{${o}.near}}" hint-placeholder-val="{{ false }}"><div><button class="b" onClick="{{${o}.fix}}">{{${o}.fixLabel}}</button></div></sc-if>
<select class="fld" aria-label="Hetzelfde als" value="" onChange="{{${o}.same}}"><option value="">Hetzelfde als…</option><sc-for list="{{${o}.opts}}" as="n" hint-placeholder-count="4"><option value="{{n.v}}">{{n.v}}</option></sc-for></select>
<div style="display: flex; flex-wrap: wrap; gap: 2px; margin-left: -10px"><button class="b g" onClick="{{${o}.nieuw}}">Nieuwe beweging</button><button class="b g" onClick="{{${o}.plat}}">Gewoon tekst</button></div>
</div>`;
const sugList = (o) => { const p = o ? o + '.' : ''; return `<sc-if value="{{${p}hasSug}}" hint-placeholder-val="{{ false }}"><div role="group" aria-label="Bewegingen uit je lijst" style="display: flex; flex-direction: column"><sc-for list="{{${p}sugs}}" as="n" hint-placeholder-count="2"><button class="mi" style="height: 28px; padding: 0 8px" onMouseDown="{{n.hold}}" onClick="{{n.go}}"><span style="flex: 1 1 auto">{{n.naam}}</span><sc-if value="{{n.eerste}}" hint-placeholder-val="{{ false }}"><span style="font-size: 12px; color: var(--tx3)">Tab</span></sc-if></button></sc-for></div></sc-if>`; };

const page = (file, title, minH, extraCss, body, logic) => {
  const html = `<!doctype html>
<html lang="nl">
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
${body}
<sc-if value="{{undoShow}}" hint-placeholder-val="{{ false }}"><div class="toast" role="status">{{undoText}}<button class="b" onClick="{{undo}}">Ongedaan maken</button><button class="ib" style="width: 28px; height: 28px" aria-label="Sluit melding" onClick="{{closeUndo}}">${I('x', 14)}</button></div></sc-if>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"theme":{"editor":"enum","options":["licht","donker","systeem"],"default":"licht"},"$preview":{"width":1440,"height":${minH}}}'>
class Component extends DCLogic {
${BASE}
renderVals() {
var b = this.base(), s = b.s, set = b.set, menu = b.menu, toggle = b.toggle, act = b.act, editOn = b.editOn, editOff = b.editOff, v = b.v;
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
<html lang="nl">
<head>
<meta charset="utf-8">
<title>${title}, donker</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
body{margin:0;background:#0F0F11}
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
const BLOK = fs.readFileSync(path.join(__dirname, 'blok-logic.js'), 'utf8');

// ---------- Jaar ----------
const sqLegend = (st, label) => `<div style="display: flex; align-items: center; gap: 10px"><span class="sq" style="${st}"></span>${label}</div>`;
page('JaarNieuw', 'Jaarplanner, nieuwe stijl', 820,
  `.wk{display:flex;align-items:center;gap:8px;height:28px;padding:0 8px;border-radius:6px;font-size:12px}.app a.wk{color:var(--tx)}.app a.wk:hover{background:var(--hv);color:var(--tx)}.app a.wk.nu{background:var(--hv);font-weight:600}
.sq{width:20px;height:20px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;flex-shrink:0}.evd{width:6px;height:6px;border-radius:50%;background:var(--sf)}
.bk{position:relative;width:6px;height:28px;margin-left:6px;flex-shrink:0}.bar{position:absolute;left:1px;width:4px;background:var(--tx3)}.mk{position:absolute;left:-2px;top:9px;width:10px;height:10px;border-radius:50%;background:var(--sf);box-shadow:inset 0 0 0 2px var(--tx3)}
.rm{opacity:0}.app div:hover>.rm,.rm:focus-visible,.rm[aria-expanded="true"]{opacity:1}@media (pointer:coarse){.rm{opacity:1}}.dot{width:6px;height:6px;border-radius:50%;background:var(--atd);display:inline-block}`,
  `<main style="padding: 16px 24px 32px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
<h1>2026</h1>
<span style="color: var(--tx3); font-size: 14px">{{vastText}}</span>
<div style="margin-left: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
<div style="position: relative">
<button class="ib" aria-label="Uitleg kleuren" aria-expanded="{{infoOpen}}" onClick="{{toggleInfo}}">${I('info')}</button>
<sc-if value="{{infoOpen}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="width: 260px; padding: 12px; gap: 8px; font-size: 13px">
${sqLegend('background: var(--kort)', 'Vast')}
${sqLegend('background: color-mix(in srgb, var(--kort) 28%, transparent)', 'Voorstel')}
${sqLegend('box-shadow: inset 0 0 0 1.5px var(--kort)', 'Leeg vak uit het weekritme')}
<div style="display: flex; align-items: center; gap: 10px"><span class="sq" style="background: var(--int)"><span class="evd"></span></span>Moment</div>
${sqLegend('background: repeating-linear-gradient(45deg, var(--ln2) 0 2px, transparent 2px 5px); box-shadow: inset 0 0 0 1px var(--ln2)', 'Dicht')}
<div style="height: 1px; background: var(--ln); margin: 2px 0"></div>
<div style="display: flex; align-items: center; gap: 10px"><span class="cm" style="background: var(--kort)"></span>3–8 en 8–15</div>
<div style="display: flex; align-items: center; gap: 10px"><span class="cm" style="background: var(--lang)"></span>15–25 en 25–45</div>
<div style="display: flex; align-items: center; gap: 10px"><span class="cm" style="background: var(--int)"></span>0–3 INT</div>
<div style="display: flex; align-items: center; gap: 10px"><span class="cm" style="background: var(--wk)"></span>Weekend</div>
<div style="height: 1px; background: var(--ln); margin: 2px 0"></div>
<div style="color: var(--tx2)">De grijze balk is een kracht/skill-blok. Het rondje is de test of retest. Gestippeld is een overgeslagen week, door jou of door een gesloten blokdag. Het blok schuift dan op, met de blokken erna.</div>
</div>
</sc-if>
</div>
<button class="b p">${I('sparkle', 14)}Vul lege weken</button>
<div style="position: relative">
<button class="ib" aria-label="Jaarmenu" aria-expanded="{{yearOpen}}" onClick="{{toggleYear}}">${I('more')}</button>
<sc-if value="{{yearOpen}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="width: 220px">
<button class="mi">Kopieer uit 2025</button>
<button class="mi">Zet alle voorstellen vast</button>
<button class="mi">Verwerp alle voorstellen</button>
</div>
</sc-if>
</div>
</div>
</div>
<sc-if value="{{over}}" hint-placeholder-val="{{ false }}"><div style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--tx2)"><span class="dot"></span>{{overText}}</div></sc-if>
<div style="background: var(--sf); border: 1px solid var(--ln); border-radius: 8px; padding: 8px; display: flex; flex-wrap: wrap; gap: 8px 24px">
<sc-for list="{{cols}}" as="col" hint-placeholder-count="3">
<div style="flex: 1 1 340px; min-width: 0; display: flex; flex-direction: column">
<div style="display: flex; align-items: center; gap: 8px; height: 28px; padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3)">
<span style="width: 72px">Week</span>
<span style="display: flex; gap: 4px" aria-hidden="true"><span style="width: 20px; text-align: center">M</span><span style="width: 20px; text-align: center">D</span><span style="width: 20px; text-align: center">W</span><span style="width: 20px; text-align: center">D</span><span style="width: 20px; text-align: center">V</span><span style="width: 20px; text-align: center">Z</span><span style="width: 20px; text-align: center">Z</span></span>
<span style="padding-left: 14px">Blok</span>
</div>
<sc-for list="{{col.weeks}}" as="w" hint-placeholder-count="18">
<div style="position: relative" onMouseEnter="{{w.enter}}" onMouseLeave="{{w.leave}}">
<a class="{{w.cls}}" href="WeekNieuw.dc.html" aria-label="{{w.aria}}">
<span style="width: 72px; display: flex; gap: 8px; flex-shrink: 0"><span style="width: 18px; text-align: right; color: var(--tx3)">{{w.nr}}</span><span>{{w.date}}</span></span>
<span style="display: flex; gap: 4px" aria-hidden="true"><sc-for list="{{w.cells}}" as="c" hint-placeholder-count="7"><span class="sq" style="background: {{c.bg}}; box-shadow: {{c.sh}}"><sc-if value="{{c.ev}}" hint-placeholder-val="{{ false }}"><span class="evd"></span></sc-if></span></sc-for></span>
<span class="bk" aria-hidden="true"><span class="bar" style="display: block; {{w.bar}}"></span><sc-if value="{{w.mark}}" hint-placeholder-val="{{ false }}"><span class="mk"></span></sc-if></span>
<span style="min-width: 0; font-size: 12px; color: {{w.blokCol}}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 28px">{{w.blok}}</span>
</a>
<button class="ib rm" style="position: absolute; right: 2px; top: 0; width: 28px; height: 28px" aria-label="{{w.menuLabel}}" aria-expanded="{{w.menuOpen}}" onClick="{{w.toggleMenu}}">${I('more', 14)}</button>
<sc-if value="{{w.menuOpen}}" hint-placeholder-val="{{ false }}"><div class="pop" style="top: 30px; width: 260px">
<sc-if value="{{w.canSkip}}" hint-placeholder-val="{{ false }}"><button class="mi" onClick="{{w.skip}}">Sla blokweek over</button></sc-if>
<sc-if value="{{w.skipped}}" hint-placeholder-val="{{ false }}"><button class="mi" onClick="{{w.unskip}}">{{w.unskipLabel}}</button></sc-if>
<sc-if value="{{w.noBlock}}" hint-placeholder-val="{{ true }}"><button class="mi off" aria-disabled="true">Sla blokweek over</button></sc-if>
<a class="mi" href="WeekNieuw.dc.html">Open week</a>
<div style="height: 1px; background: var(--ln); margin: 4px 0"></div>
<div style="padding: 4px 10px 6px; font-size: 12px; line-height: 16px; color: var(--tx3)">{{w.menuNote}}</div>
</div></sc-if>
<sc-if value="{{w.hov}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="top: 100%; left: 80px; right: auto; width: 250px; padding: 10px 12px; gap: 2px; pointer-events: none">
<div style="font-weight: 500; font-size: 13px">{{w.title}}</div>
<div style="font-size: 12px; color: var(--tx3); margin-bottom: 4px">{{w.blokLine}}</div>
<sc-for list="{{w.lines}}" as="l" hint-placeholder-count="7"><div style="display: flex; gap: 8px; font-size: 12px; line-height: 18px"><span style="width: 20px; color: var(--tx3)">{{l.d}}</span><span style="color: var(--tx2)">{{l.t}}</span></div></sc-for>
</div>
</sc-if>
</div>
</sc-for>
</div>
</sc-for>
</div>
</main>`,
  `${PLAN}
${BLOK}
var M = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
var EV = { '9-4': 'Open 26.1', '10-4': 'Open 26.2', '11-4': 'Open 26.3', '20-3': 'MURPH', '22-5': 'Box Throwdown', '36-1': 'Woodline 9 jaarswod', '49-5': 'Pietenwod', '52-3': 'Kerst WOD' };
var skip = s.skip || [], force = s.force || [];
var L = layout(skip, force), occ = L.occ;
var endOf = function (lay, x) { return lay.blocks.filter(function (b) { return b.x === x; })[0].nz; };
var late = L.blocks.filter(function (b) { return b.nz > 53; });
v.over = late.length > 0; v.overText = late.map(function (b) { return b.x.n + ' loopt nu tot week ' + b.nz; }).join(', ') + ', na het einde van het jaar. Zet een overgeslagen week terug of kort een blok in bij Opzet.';
var hov = s.hov == null ? null : s.hov;
var weeks = [], vast = 0;
for (var n = 1; n <= 53; n++) {
var d = new Date(2025, 11, 29 + (n - 1) * 7), e = new Date(2025, 11, 29 + (n - 1) * 7 + 6);
var labels = tplOf(n), dagen = n === 20 ? WEEK20 : labels.map(function () { return n <= 22 ? 'vast' : n <= 28 ? 'voorstel' : 'leeg'; });
if (dagen.every(function (x) { return x === 'vast'; })) vast++;
var cells = [], lines = [];
for (var i = 0; i < 7; i++) {
var col = planCol(parsePlan(labels[i]).t, i >= 5), state = dagen[i], key = n + '-' + i;
if (DI[key]) { cells.push({ bg: 'repeating-linear-gradient(45deg, var(--ln2) 0 2px, transparent 2px 5px)', sh: 'inset 0 0 0 1px var(--ln2)', ev: false }); lines.push({ d: DG[i], t: 'Dicht, ' + DI[key] }); }
else if (EV[key]) { cells.push({ bg: col, sh: 'none', ev: true }); lines.push({ d: DG[i], t: EV[key] }); }
else if (state === 'vast') { cells.push({ bg: col, sh: 'none', ev: false }); lines.push({ d: DG[i], t: labels[i] }); }
else if (state === 'voorstel') { cells.push({ bg: 'color-mix(in srgb, ' + col + ' 28%, transparent)', sh: 'none', ev: false }); lines.push({ d: DG[i], t: labels[i] + ', voorstel' }); }
else { cells.push({ bg: 'transparent', sh: 'inset 0 0 0 1.5px ' + col, ev: false }); lines.push({ d: DG[i], t: labels[i] + ', leeg' }); }
}
var o = occ[n], bar = 'display: none', mark = false, blok = '', blokCol = 'var(--tx2)', blokLine = 'Geen blok';
if (o && o.gap) { bar = 'top: 0; bottom: 0; background: repeating-linear-gradient(var(--tx3) 0 3px, transparent 3px 6px)'; blok = 'overgeslagen' + (o.why ? ', ' + o.why.name : ''); blokCol = 'var(--tx3)'; blokLine = o.x.n + ', week overgeslagen' + (o.why ? ' (' + o.why.name + ')' : ''); }
else if (o) {
var first = o.i === 1, lastW = o.i === o.need, shift = endOf(L, o.x) - o.x.z;
bar = (first ? 'top: 4px; ' : 'top: 0; ') + (lastW ? 'bottom: 4px; ' : 'bottom: 0; ') + 'border-radius: ' + (first ? '2px 2px ' : '0 0 ') + (lastW ? '2px 2px' : '0 0');
mark = !!o.x.t && (first || lastW);
blok = first ? o.x.n : lastW && shift ? (o.x.t ? 'retest, ' : 'einde, ') + shift + (shift === 1 ? ' week' : ' weken') + ' later' : lastW && o.x.t ? 'retest' : '';
blokCol = first ? 'var(--tx2)' : 'var(--tx3)';
blokLine = o.x.n + ', week ' + o.i + ' van ' + o.need + (o.x.t && first ? ', test' : o.x.t && lastW ? ', retest' : '');
}
var inBlock = !!o && !o.gap, after = inBlock ? layout(skip.concat([n]), force) : null;
var skipText = inBlock ? 'Week ' + n + ' overgeslagen. ' + o.x.n + ' loopt nu tot week ' + endOf(after, o.x) + (after.blocks.some(function (b, j) { return b.x !== o.x && b.nz !== L.blocks[j].nz; }) ? ', de blokken erna schuiven mee.' : '.') : '';
weeks.push({
nr: n, date: d.getDate() + ' ' + M[d.getMonth()], cls: n === 20 ? 'wk nu' : 'wk',
aria: 'Open week ' + n + ', ' + d.getDate() + ' ' + M[d.getMonth()],
cells: cells, bar: bar, mark: mark, blok: blok, blokCol: blokCol, blokLine: blokLine, hov: hov === n && menu !== 'wk:' + n,
menuLabel: 'Acties voor week ' + n, menuOpen: menu === 'wk:' + n, toggleMenu: toggle('wk:' + n),
canSkip: inBlock, skipped: !!o && !!o.gap, noBlock: !o,
skip: (function (k, txt) { return () => act(txt, { skip: skip.concat([k]) }, ['skip', 'force']); })(n, skipText),
unskipLabel: o && o.why ? 'Tel toch als blokweek' : 'Zet blokweek terug',
unskip: (function (k, auto) { return () => act('Week ' + k + ' is weer een blokweek', auto ? { force: force.concat([k]) } : { skip: skip.filter(function (x) { return x !== k; }) }, ['skip', 'force']); })(n, !!(o && o.why)),
menuNote: inBlock ? 'Het blok schuift een week op, inclusief ' + (o.x.t ? 'retest' : 'einde') + '. Blokken erna schuiven mee als ze anders overlappen.' : o && o.why ? o.why.name + ' valt op de ' + o.why.f + '-dag (' + o.why.dag + ') van dit blok. Daarom schuift het blok op.' : o ? 'Zet je de week terug, dan loopt het blok weer zoals gepland.' : 'In deze week loopt geen blok.',
title: 'Week ' + n + ' \\u00b7 ' + d.getDate() + ' ' + M[d.getMonth()] + ' \\u2013 ' + e.getDate() + ' ' + M[e.getMonth()],
lines: lines,
enter: (function (k) { return () => set({ hov: k }); })(n), leave: () => set({ hov: null })
});
}
v.vastText = vast + ' van 53 weken vast';
v.cols = [{ weeks: weeks.slice(0, 18) }, { weeks: weeks.slice(18, 36) }, { weeks: weeks.slice(36) }];
v.infoOpen = menu === 'info'; v.toggleInfo = toggle('info');
v.yearOpen = menu === 'year'; v.toggleYear = toggle('year');`);

// ---------- Opzet ----------
const tr = (cells) => '<tr>' + cells.map((c, i) => i === 0 ? `<th scope="row" style="font-weight: 500">${c}</th>` : `<td>${c || '<br>'}</td>`).join('') + '</tr>';
const sectionHead = (title, sub, btn) => `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-height: 32px">
<h1>${title}</h1>${sub ? `<span style="color: var(--tx3); font-size: 14px">${sub}</span>` : ''}${btn ? `<button class="b" style="margin-left: auto">${I('plus', 14)}${btn}</button>` : ''}
</div>`;
page('OpzetNieuw', 'Opzet, nieuwe stijl', 900,
  `.cell{width:100%;height:32px;display:flex;align-items:center;gap:6px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--tx);font:400 13px Inter,sans-serif;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden}.cell:hover{background:var(--hv)}.cell.on{background:var(--hv);box-shadow:inset 0 0 0 1.5px var(--fc)}
.mx{display:grid;grid-template-columns:40px repeat(7,minmax(0,1fr));column-gap:4px;row-gap:2px}@media (max-width:900px){.mxw{overflow-x:auto}.mx{min-width:820px}}
.rule{display:flex;align-items:center;gap:12px;min-height:48px;border-bottom:1px solid var(--ln);font-size:14px}.num{width:44px;height:28px;box-sizing:border-box;border:1px solid var(--ln2);border-radius:6px;background:var(--sf);color:var(--tx);font:500 13px Inter,sans-serif;text-align:center;margin:0 4px}`,
  `<div style="display: flex; flex-wrap: wrap; align-items: flex-start">
<nav aria-label="Onderdelen van Opzet" style="flex: 1 1 200px; max-width: 240px; padding: 16px 8px 16px 16px; display: flex; flex-direction: column; gap: 2px; box-sizing: border-box">
<sc-for list="{{secs}}" as="x" hint-placeholder-count="5"><button class="{{x.cls}}" aria-current="{{x.cur}}" onClick="{{x.go}}">{{x.label}}</button></sc-for>
</nav>
<main style="flex: 999 1 640px; min-width: 0; padding: 16px 24px 40px; display: flex; flex-direction: column; gap: 16px">
<sc-if value="{{secMomenten}}" hint-placeholder-val="{{ true }}">
${sectionHead('Momenten', 'Gaan voor op het weekritme', 'Nieuw moment')}
<div style="background: var(--sf); border: 1px solid var(--ln); border-radius: 8px; overflow-x: auto">
<table class="t" style="min-width: 680px">
<thead><tr><th scope="col" style="width: 26%">Wanneer</th><th scope="col" style="width: 20%">Soort</th><th scope="col" style="width: 32%">WOD</th><th scope="col" style="width: 22%">Herhaalt</th></tr></thead>
<tbody>
${[['Hemelvaart', 'Eigen WOD', 'MURPH', 'Elk jaar'], ['24 december', 'Eigen WOD', 'Kerst WOD', 'Elk jaar'], ['5 december', 'Eigen WOD', 'Pietenwod', 'Elk jaar'], ['1 september', 'Eigen WOD', 'Jubileum WOD', 'Elk jaar'], ['Open, drie vrijdagen', 'Vak openhouden', 'Volgt na bekendmaking', 'Elk jaar'], ['Feestdagen', 'Dicht', '', 'Elk jaar'], ['Week 30 t/m 33', 'Vakantierooster', 'Geen Powerlift en Oly', 'Alleen 2026']].map(tr).join('\n')}
</tbody>
</table>
</div>
</sc-if>
<sc-if value="{{secBlokken}}" hint-placeholder-val="{{ false }}">
${sectionHead('Kracht/Skill-blokken', '', 'Nieuw blok')}
<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start">
<div style="flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 2px">
<sc-for list="{{blocks}}" as="k" hint-placeholder-count="4"><button class="{{k.cls}}" onClick="{{k.pick}}"><span class="nm">{{k.naam}}</span><span class="sub">{{k.weken}}</span></button></sc-for>
</div>
<div style="flex: 1.6 1 420px; min-width: 0; background: var(--sf); border: 1px solid var(--ln); border-radius: 8px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
<h2>{{blk.naam}}</h2>
<div style="display: flex; flex-direction: column">
<div class="pr"><span>Dagen</span><button class="pv">{{blk.dagen}}</button></div>
<div class="pr"><span>Weken</span><button class="pv">{{blk.weken}}</button></div>
<sc-if value="{{blk.later}}" hint-placeholder-val="{{ false }}"><div class="pr"><span>Gepland</span><span style="padding-left: 0; color: var(--tx2)">{{blk.gepland}}</span></div></sc-if>
</div>
<div style="overflow-x: auto; border-top: 1px solid var(--ln)">
<table class="t" style="min-width: 460px">
<thead><tr><th scope="col" style="width: 16%">Week</th><th scope="col" style="width: 40%">Schema</th><th scope="col" style="width: 44%">Belasting</th></tr></thead>
<tbody>
<sc-for list="{{blk.rows}}" as="r" hint-placeholder-count="8"><tr><th scope="row" style="color: var(--tx3)">{{r.wk}}</th><td>{{r.schema}}</td><td style="color: var(--tx2)">{{r.last}}</td></tr></sc-for>
</tbody>
</table>
</div>
<div class="hint">Sla je in de week of het jaar een blokweek over, of valt een blokdag op een gesloten dag, dan schuift het blok een week op, inclusief retest. Blokken erna schuiven mee als ze anders overlappen.</div>
</div>
</div>
</sc-if>
<sc-if value="{{secRitme}}" hint-placeholder-val="{{ false }}">
${sectionHead('Weekritme', '12 weken, begint in week 16', 'Nieuwe template')}
<div class="mxw" style="background: var(--sf); border: 1px solid var(--ln); border-radius: 8px; padding: 8px">
<div class="mx">
<span></span><span style="padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px">Maandag</span><span style="padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px">Dinsdag</span><span style="padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px">Woensdag</span><span style="padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px">Donderdag</span><span style="padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px">Vrijdag</span><span style="padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px">Zaterdag</span><span style="padding: 0 8px; font-size: 12px; font-weight: 500; color: var(--tx3); line-height: 28px">Zondag</span>
<sc-for list="{{rows}}" as="r" hint-placeholder-count="12">
<span style="line-height: 32px; padding-left: 8px; font-size: 13px; {{r.nrSt}}">{{r.nr}}</span>
<sc-for list="{{r.cells}}" as="c" hint-placeholder-count="7">
<div style="position: relative; min-width: 0">
<button class="{{c.cls}}" aria-expanded="{{c.open}}" onClick="{{c.pick}}"><span class="cm" style="background: {{c.col}}"></span>{{c.label}}</button>
<sc-if value="{{c.open}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="{{c.side}} width: 240px; padding: 12px; gap: 10px">
<div style="font-size: 13px; font-weight: 500">{{c.title}}</div>
<label style="display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--tx3)">Focus<select class="fld" value="{{c.f}}" onChange="{{c.setF}}"><sc-for list="{{fOpts}}" as="o" hint-placeholder-count="7"><option>{{o.v}}</option></sc-for></select></label>
<label style="display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--tx3)">Tijdsdomein<select class="fld" value="{{c.t}}" onChange="{{c.setT}}"><sc-for list="{{c.tOpts}}" as="o" hint-placeholder-count="4"><option>{{o.v}}</option></sc-for></select><span class="hint">{{c.hint}}</span></label>
<label style="display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--tx3)">Opbouw<select class="fld" value="{{c.o}}" onChange="{{c.setO}}"><sc-for list="{{c.oOpts}}" as="o" hint-placeholder-count="2"><option>{{o.v}}</option></sc-for></select></label>
<sc-if value="{{c.dup}}" hint-placeholder-val="{{ false }}"><div class="hint" style="color: var(--at)">{{c.dupText}}</div></sc-if>
<div class="hint">Wijzigt direct, vanaf week 21. Staat er in een week al een WOD die niet meer past, dan krijg je daar een melding.</div>
</div>
</sc-if>
</div>
</sc-for>
</sc-for>
</div>
</div>
</sc-if>
<sc-if value="{{secRegels}}" hint-placeholder-val="{{ false }}">
${sectionHead('Regels', 'Geven hints in de weekcheck en blokkeren niets', '')}
<div style="background: var(--sf); border: 1px solid var(--ln); border-radius: 8px; padding: 0 16px">
<sc-for list="{{rules}}" as="r" hint-placeholder-count="4">
<div class="rule"><span style="flex: 1 1 auto; min-width: 0; color: {{r.col}}">{{r.a}}<sc-if value="{{r.hasNum}}" hint-placeholder-val="{{ false }}"><input class="num" type="text" inputmode="numeric" value="{{r.num}}" onChange="{{r.setNum}}" onFocus="{{r.numOn}}" onBlur="{{r.numOff}}" aria-label="Aantal keer per week"></sc-if>{{r.b}}</span><button class="{{r.swc}}" role="switch" aria-checked="{{r.on}}" aria-label="{{r.label}}" onClick="{{r.flip}}"></button></div>
</sc-for>
</div>
</sc-if>
<sc-if value="{{secLessen}}" hint-placeholder-val="{{ false }}">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-height: 32px"><h1>Lessen</h1><span style="color: var(--tx3); font-size: 14px">Elke week, per dag</span>
<div style="position: relative; margin-left: auto"><button class="b" aria-expanded="{{nlOpen}}" onClick="{{nlToggle}}">${I('plus', 14)}Nieuwe les</button>
<sc-if value="{{nlOpen}}" hint-placeholder-val="{{ false }}"><div class="pop" style="width: 260px; padding: 12px; gap: 8px"><label style="display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--tx3)">Naam<input class="fld" value="{{nlNaam}}" onChange="{{nlSet}}" onKeyDown="{{nlKey}}"></label><div class="hint">{{nlHint}}</div><button class="b" style="align-self: flex-start" onClick="{{nlVoeg}}">Voeg toe</button></div></sc-if></div></div>
<div class="mxw" style="background: var(--sf); border: 1px solid var(--ln); border-radius: 8px; padding: 12px">
<div class="mx" style="row-gap: 6px; align-items: center">
<span></span>${['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'].map((d) => `<span style="font-size: 12px; font-weight: 500; color: var(--tx3); padding: 0 8px">${d}</span>`).join('')}
<span style="font-size: 12px; color: var(--tx3)">1</span>${'<span style="font-size: 13px; padding: 0 8px; line-height: 32px; color: var(--tx2)">Weekritme</span>'.repeat(7)}
<sc-for list="{{lesRijen}}" as="r" hint-placeholder-count="3"><span style="font-size: 12px; color: var(--tx3)">{{r.nr}}</span><sc-for list="{{r.cellen}}" as="c" hint-placeholder-count="7"><select class="fld" style="{{c.st}}" aria-label="{{c.label}}" value="{{c.val}}" onChange="{{c.zet}}"><sc-for list="{{lesOpts}}" as="o" hint-placeholder-count="6"><option value="{{o.v}}">{{o.t}}</option></sc-for></select></sc-for></sc-for>
</div>
</div>
<div class="hint">Regel 1 komt uit het weekritme: LBS, UBS, GYM, OLY, INT of Buddy. Een les wissel je in de week met een les op dezelfde regel. “Powerlift / Oly” wisselt per week: in weektemplate 1, 3, 5 enzovoort is het Powerlift, in 2, 4, 6 enzovoort Oly. “Oly / Powerlift” begint andersom.</div>
<div style="background: var(--sf); border: 1px solid var(--ln); border-radius: 8px; overflow-x: auto">
<table class="t" style="min-width: 680px">
<thead><tr><th scope="col" style="width: 18%">Les</th><th scope="col" style="width: 18%">Dagen</th><th scope="col" style="width: 36%">Hoe de les gevuld wordt</th><th scope="col" style="width: 28%">Bewegingen</th></tr></thead>
<tbody><sc-for list="{{lesLijst}}" as="x" hint-placeholder-count="5"><tr><th scope="row" style="font-weight: 500">{{x.naam}}</th><td>{{x.dagen}}</td><td>{{x.hoe}}</td><td>{{x.bew}}</td></tr></sc-for></tbody>
</table>
</div>
</sc-if>
</main>
</div>`,
  `${PLAN}
${BLOK}
var sec = s.sec || 'momenten';
var SECS = [['momenten', 'Momenten'], ['blokken', 'Kracht/Skill-blokken'], ['ritme', 'Weekritme'], ['regels', 'Regels'], ['lessen', 'Lessen']];
v.secs = SECS.map(function (x) { return { label: x[1], cls: sec === x[0] ? 'sn on' : 'sn', cur: sec === x[0] ? 'page' : 'false', go: () => set({ sec: x[0], cell: null }) }; });
v.secMomenten = sec === 'momenten'; v.secBlokken = sec === 'blokken'; v.secRitme = sec === 'ritme'; v.secRegels = sec === 'regels'; v.secLessen = sec === 'lessen';
var lay = layout([], []), bk = s.blk == null ? 0 : s.blk, dagenVan = function (x) { return x.f.map(function (f) { return f + '-dag' + (x.uit && x.uit[f] ? ' (' + x.uit[f] + '-dag als ' + f + ' lang is)' : ''); }).join(' en '); };
v.blocks = lay.blocks.map(function (b, i) { return { naam: b.x.n, weken: 'Week ' + wekenTekst(b.weken) + ', ' + dagenVan(b.x), cls: bk === i ? 'li on' : 'li', pick: () => set({ blk: i }) }; });
var cur = lay.blocks[bk], dicht = Object.keys(lay.occ).filter(function (w) { return lay.occ[w].gap && +w <= cur.nz; }).map(function (w) { return lay.occ[w].why.name + ' in week ' + w; });
v.blk = { naam: cur.x.n, dagen: dagenVan(cur.x), weken: 'Week ' + wekenTekst(cur.weken), later: cur.nz !== cur.x.z, gepland: 'Week ' + cur.x.a + ' t/m ' + cur.x.z + '. Opgeschoven door ' + dicht.join(' en ') + '.',
rows: cur.x.rows.map(function (r) { return { wk: wekenTekst(cur.weken.slice(r[0] - cur.x.a, r[1] - cur.x.a + 1)), schema: r[2], last: r[3] }; }) };
var cell = s.cell || null;
var DN = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'];
var tpl = s.tpl || {}, opbs = s.opbs || {};
var lab = function (r, c) { return tpl[r + ',' + c] || T[r][c]; };
v.fOpts = optsOf(FOCUS_ALL);
v.rows = T.map(function (labels, r) {
return { nr: r + 1, nrSt: (r === 4 ? 'font-weight: 600; color: var(--tx)' : 'color: var(--tx3)'),
cells: labels.map(function (l, c) {
var open = !!cell && cell[0] === r && cell[1] === c;
var key = r + ',' + c, cur = lab(r, c), pl = parsePlan(cur), name = 'Template ' + (r + 1) + ', ' + DN[c].toLowerCase();
var oList = opbouwFor(pl.f), o = fitIn(oList, opbs[key] || (/^(3|8)/.test(pl.t) ? 'Kracht/Skill + WOD' : 'Alleen WOD'));
var put = function (f, t) { var n = Object.assign({}, tpl); n[key] = planLabel(f, fitIn(tijdFor(f), t)); act(name + ' is nu ' + n[key], { tpl: n }, ['tpl', 'opbs']); };
var twin = c < 5 && FOCUS_WEEK.indexOf(pl.f) >= 0 ? DN.slice(0, 5).filter(function (d, j) { return j !== c && parsePlan(lab(r, j)).f === pl.f; }) : [];
return { label: cur, col: planCol(pl.t, c >= 5), open: open, cls: open ? 'cell on' : 'cell', title: name,
f: pl.f, t: pl.t, o: o, tOpts: optsOf(tijdFor(pl.f)), oOpts: optsOf(oList), hint: planHint(pl.f),
dup: twin.length > 0, dupText: pl.f + ' staat in template ' + (r + 1) + ' ook op ' + twin.join(' en ').toLowerCase() + '. Je regel is elk één keer per week.',
setF: (e) => put(e.target.value, pl.t), setT: (e) => put(pl.f, e.target.value),
setO: (e) => { var n = Object.assign({}, opbs); n[key] = e.target.value; act(name + ': ' + e.target.value, { opbs: n }, ['tpl', 'opbs']); },
side: c >= 4 ? 'right: 0; left: auto;' : 'left: 0; right: auto;',
pick: () => set({ cell: open ? null : [r, c] }) };
}) };
});
v.closeCell = () => set({ cell: null });
// Fixed lessons: a value per row and weekday. One empty row is always left, so a next lesson always fits.
var rooster = s.rooster || { '2,0': '50+', '2,2': '50+', '2,4': '50+', '2,5': 'Ouder & kind', '3,0': 'Powerlift / Oly', '3,2': 'Oly / Powerlift' }, eigenLes = s.eigenLes || [], LK = ['rooster', 'eigenLes'];
var LI = [['50+', 'WOD, soms met kracht', 'Eigen selectie met vervangers'], ['Powerlift', 'Eigen blokken met percentages', 'Lifts en accessoires'], ['Oly', 'Eigen blokken met percentages', 'Lifts en accessoires'], ['Ouder & kind', 'Warming-up, skill, WOD en game', 'Eigen selectie en spellen']].concat(eigenLes.map(function (n) { return [n, 'Je vult hem zelf', 'Alle actieve']; }));
v.lesOpts = [{ v: '', t: 'Geen' }].concat(LI.map(function (x) { return x[0]; }).concat(['Powerlift / Oly', 'Oly / Powerlift']).map(function (n) { return { v: n, t: n }; }));
var rMax = Object.keys(rooster).reduce(function (m, k) { return Math.max(m, +k.split(',')[0]); }, 1) + 1; v.lesRijen = [];
for (var q = 2; q <= rMax; q++) (function (q) { v.lesRijen.push({ nr: q, cellen: DN.map(function (d, c) { var key = q + ',' + c, val = rooster[key] || ''; return { val: val, st: val ? 'min-width: 0' : 'min-width: 0; color: var(--tx3)', label: 'Les ' + q + ' op ' + d.toLowerCase(), zet: (e) => { var n = Object.assign({}, rooster), nu = e.target.value; if (nu) n[key] = nu; else delete n[key]; act(nu ? nu + ' staat nu elke ' + d.toLowerCase() : val + ' staat niet meer op ' + d.toLowerCase(), { rooster: n }, LK); } }; }) }); })(q);
v.lesLijst = [{ naam: 'LBS, UBS, GYM, OLY, INT, Buddy', dagen: 'ma t/m zo', hoe: 'Weekritme, kracht/skill-blokken en momenten', bew: 'Alle actieve' }].concat(LI.map(function (x) {
var om = false, ds = DN.filter(function (d, c) { return Object.keys(rooster).some(function (k) { var ok = +k.split(',')[1] === c && rooster[k].split(' / ').indexOf(x[0]) >= 0; if (ok && rooster[k] !== x[0]) om = true; return ok; }); }).map(function (d) { return d.slice(0, 2).toLowerCase(); });
return { naam: x[0], dagen: ds.length ? ds.join(om ? ' of ' : ', ') : 'Nog geen dag', hoe: x[1], bew: x[2] };
}));
v.nlOpen = menu === 'nl'; v.nlToggle = toggle('nl'); v.nlNaam = s.nlNaam || ''; v.nlSet = (e) => set({ nlNaam: e.target.value });
var nlN = (s.nlNaam || '').trim(), nlDub = FOCUS_ALL.some(function (x) { return x.toLowerCase() === nlN.toLowerCase(); }) || LI.some(function (x) { return x[0].toLowerCase() === nlN.toLowerCase(); });
v.nlHint = nlDub ? nlN + ' bestaat al. Kies de les in het rooster.' : 'Daarna kies je in het rooster op welke dag.';
v.nlVoeg = () => { var n = nlN; if (!n || nlDub) return; act(n + ' toegevoegd. Kies nu een dag in het rooster.', { eigenLes: eigenLes.concat([n]), nlNaam: '' }, LK); };
v.nlKey = (e) => { if (e.key === 'Enter') v.nlVoeg(); };
var ru = s.rules || {}, num = s.num == null ? '' + MAX_KEER : s.num;
var RULES = [['max', 'Dezelfde beweging hoogstens', ' keer per week, blokken tellen niet mee', true, true], ['cat', 'LBS, UBS, GYM, OLY en INT elk één keer van maandag tot en met vrijdag', '', false, true], ['lang', 'Eén lang stuk doordeweeks en één in het weekend', '', false, true], ['zwaar', 'Niet twee dagen achter elkaar dezelfde zware beweging', '', false, false]];
v.rules = RULES.map(function (x) {
var on = ru[x[0]] == null ? x[4] : ru[x[0]];
return { a: x[1], b: x[2], hasNum: x[3], num: num, on: on, swc: on ? 'sw on' : 'sw', col: on ? 'var(--tx)' : 'var(--tx3)', label: x[1] + x[2],
setNum: (e) => set({ num: e.target.value }), numOn: editOn('num', ['num']), numOff: editOff('Regel aangepast naar ' + num + ' keer per week', ['num']),
flip: () => { var o = Object.assign({}, ru); o[x[0]] = !on; act((on ? 'Regel uit: ' : 'Regel aan: ') + x[1].toLowerCase() + x[2], { rules: o }, ['rules']); } };
});`);

// ---------- Eigen WODs ----------
page('WodsNieuw', 'Eigen WODs, nieuwe stijl', 860,
  `.txt{display:block;width:100%;margin:0 -8px;padding:8px;border:0;border-radius:6px;background:transparent;color:var(--tx);font:400 14px/22px Inter,sans-serif;text-align:left;cursor:text;box-sizing:content-box}.txt:hover{background:var(--hv)}.ln{white-space:pre-wrap;min-height:22px}
.ttl{width:100%;border:0;background:transparent;color:var(--tx);font:600 24px/32px Inter,sans-serif;padding:0;outline:none}
.ed{display:block;width:100%;box-sizing:border-box;border:1px solid var(--ln2);border-radius:6px;background:var(--sf);color:var(--tx);resize:vertical;padding:8px;font:400 14px/22px Inter,sans-serif}`,
  `<div style="display: flex; flex-wrap: wrap; align-items: stretch">
<aside style="flex: 1 1 300px; max-width: 380px; min-width: 0; padding: 16px 12px; display: flex; flex-direction: column; gap: 12px; background: var(--sf); border-right: 1px solid var(--ln); box-sizing: border-box">
<div style="display: flex; align-items: center; gap: 8px; padding: 0 4px">
<h1>Eigen WODs</h1>
<button class="b p" style="margin-left: auto">${I('plus', 14)}Nieuwe WOD</button>
</div>
<div class="seg" role="group" aria-label="Filter op soort">
<sc-for list="{{filters}}" as="f" hint-placeholder-count="5"><button class="{{f.cls}}" onClick="{{f.go}}">{{f.label}}</button></sc-for>
</div>
<div style="display: flex; flex-direction: column; gap: 2px">
<sc-for list="{{items}}" as="w" hint-placeholder-count="10"><button class="{{w.cls}}" onClick="{{w.pick}}"><span class="nm">{{w.naam}}</span><span class="sub">{{w.sub}}</span></button></sc-for>
</div>
</aside>
<main style="flex: 999 1 560px; min-width: 0; padding: 16px 32px 40px; display: flex; flex-direction: column; gap: 16px; max-width: 820px; box-sizing: border-box">
<div style="display: flex; justify-content: flex-end; gap: 6px">
<div style="position: relative">
<button class="b" aria-expanded="{{placeOpen}}" onClick="{{togglePlace}}">${I('calplus', 14)}Plaats op datum</button>
<sc-if value="{{placeOpen}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="width: 290px; padding: 12px; gap: 10px">
<label style="display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--tx3)">Datum<input class="fld" type="date" value="{{date}}" onChange="{{setDate}}"></label>
<label style="display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--tx3)">Herhalen<select class="fld"><option>Niet herhalen</option><option>Elk jaar op deze datum</option></select></label>
<div style="font-size: 13px; color: var(--tx2)">Staat er die dag al een WOD, dan komt deze erbij als voorstel. Jij kiest in de week.</div>
<div style="display: flex; justify-content: flex-end"><button class="b p" onClick="{{place}}">Plaats</button></div>
</div>
</sc-if>
</div>
<div style="position: relative">
<button class="ib" aria-label="Meer acties" aria-expanded="{{wodOpen}}" onClick="{{toggleWod}}">${I('more')}</button>
<sc-if value="{{wodOpen}}" hint-placeholder-val="{{ false }}">
<div class="pop" style="width: 200px">
<button class="mi">Dupliceer</button>
<button class="mi">Maak een 50+ versie</button>
<div style="height: 1px; background: var(--ln); margin: 4px 0"></div>
<button class="mi" onClick="{{del}}">Verwijder</button>
</div>
</sc-if>
</div>
</div>
<label><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Naam van de WOD</span><input class="ttl" type="text" value="{{cur.naam}}" onChange="{{setNaam}}" onFocus="{{naamOn}}" onBlur="{{naamOff}}"></label>
<div style="display: flex; flex-direction: column">
<div class="pr"><span>Soort</span><button class="pv">{{cur.soort}}</button></div>
<div class="pr"><span>Ingepland</span><button class="pv">{{cur.meta}}</button></div>
</div>
<div style="border-top: 1px solid var(--ln); padding-top: 16px; display: flex; flex-direction: column; gap: 8px">
<sc-if value="{{editing}}" hint-placeholder-val="{{ false }}">
<label><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">WOD-tekst</span><textarea class="ed" rows="14" ref="{{textRef}}" value="{{cur.text}}" onChange="{{setText}}" onKeyDown="{{key}}" onFocus="{{textOn}}" onBlur="{{textOff}}"></textarea></label>
${sugList('')}
</sc-if>
<sc-if value="{{viewing}}" hint-placeholder-val="{{ true }}">
<button class="txt" onClick="{{startEdit}}" aria-label="Bewerk WOD-tekst">
<sc-if value="{{hasText}}" hint-placeholder-val="{{ true }}"><sc-for list="{{cur.lines}}" as="l" hint-placeholder-count="10"><span class="ln" style="display: block"><sc-for list="{{l.segs}}" as="g" hint-placeholder-count="2"><span class="{{g.cls}}">{{g.t}}</span></sc-for></span></sc-for></sc-if>
<sc-if value="{{noText}}" hint-placeholder-val="{{ false }}"><span style="color: var(--tx3)">Nog niet geschreven. Klik om te beginnen.</span></sc-if>
</button>
<sc-if value="{{hasAsks}}" hint-placeholder-val="{{ false }}"><div style="max-width: 360px; border: 1px solid var(--ln); border-radius: 8px"><sc-for list="{{asks}}" as="a" hint-placeholder-count="1">${askBox('a')}</sc-for></div></sc-if>
</sc-if>
<div class="hint">{{cur.inNote}}</div>
</div>
</main>
</div>`,
  `${MOVES}
var W = [
{ naam: 'MURPH', soort: 'Hero', meta: 'Elk jaar op Hemelvaart', text: 'For time\\n1600 m run\\n100 pull ups\\n200 push ups\\n300 air squats\\n1600 m run' },
{ naam: 'The Suus', soort: 'Hero', meta: 'vr 17 apr 2026', text: 'For time\\n400 m run\\n80 double unders\\n70 KB swings\\n60 wallballs\\n50 sit ups\\n40 burpees\\n30 clean & jerks\\n20 snatches\\n10 oh squats\\n400 m run' },
{ naam: 'JADE', soort: 'Hero', meta: 'ma 11 mei 2026', text: '5 RFT\\n20 jumping lunges\\n20 alt DB C&J\\n20 DB squats\\n20 (elevated) push ups\\ncashout: 11 x 250 m run\\nTC 40 min' },
{ naam: 'The Nova', soort: 'Hero', meta: 'ma 1 jun 2026', text: '20 min amrap\\n12 power cleans\\n9 pull ups\\n6 front squats\\n1 rope climb' },
{ naam: 'Woodline 9 jaarswod', soort: 'Jubileum', meta: 'di 1 sep 2026', text: '9 rounds\\n3 min amrap\\n9 hang clean & jerks 70/55\\n9 chest 2 bar pull ups\\nmax wallballs\\n3 min rest' },
{ naam: 'Jeroen BDay wod', soort: 'Jubileum', meta: 'di 22 sep 2026', text: 'Buddy wod, 6 rounds for time\\n24 plate G2OH\\n20 plate OH lunges\\n16 box jumps\\n200 m synch run\\n35 min cap' },
{ naam: 'Optimus Prime', soort: 'Benchmark', meta: 'ma 7 sep 2026', text: '8 rounds\\n10 deadlifts\\n8 hang power cleans\\n6 front squats\\n4 push jerks\\nRX 80/55\\n18 min time cap' },
{ naam: 'Leaping fran', soort: 'Benchmark', meta: 'ma 7 dec 2026', text: 'For time\\n60 double unders\\n21 thrusters\\n21 pull ups\\n60 double unders\\n15 thrusters\\n15 pull ups\\n60 double unders\\n9 thrusters\\n9 pull ups\\n15 min cap' },
{ naam: 'Kerst WOD', soort: 'Feestdag', meta: 'Elk jaar op 24 december', text: '' },
{ naam: 'Pietenwod', soort: 'Feestdag', meta: 'Elk jaar op 5 december', text: '' }
];
var names = s.names || {}, texts = s.texts || {};
var f = s.f || 'Alle';
var sel = s.w == null ? 1 : s.w;
v.filters = ['Alle', 'Hero', 'Jubileum', 'Benchmark', 'Feestdag'].map(function (x) { return { label: x, cls: f === x ? 'on' : '', go: () => set({ f: x }) }; });
var gone = s.del || {};
if (gone[sel]) sel = W.map(function (w, i) { return i; }).filter(function (i) { return !gone[i]; })[0];
v.items = W.map(function (w, i) { return { i: i, w: w }; }).filter(function (o) { return !gone[o.i] && (f === 'Alle' || o.w.soort === f); }).map(function (o) {
return { naam: names[o.i] != null ? names[o.i] : o.w.naam, sub: o.w.soort + ' \\u00b7 ' + o.w.meta, cls: sel === o.i ? 'li on' : 'li', pick: () => set({ w: o.i, edit: false, menu: null }) };
});
var w = W[sel], text = texts[sel] != null ? texts[sel] : w.text;
var ken = s.ken || {}, TK = ['texts', 'ken'];
var write = function (t, pos) { var o = Object.assign({}, texts); o[sel] = t; set({ texts: o, tpos: pos }); };
var seg = function (line) { return segsOf(line, ken, function (x) { return x.vraag ? 'q' : ''; }, function () { return function () {}; }); };
var help = typeHelp(text, s.edit ? s.tpos : null, ken, function (t) { write(t, null); }, function () { set({ tpos: null }); });
v.textRef = focusOnce; v.hasSug = help.hasSug; v.sugs = help.sugs; v.key = help.key;
v.asks = s.edit ? [] : asksIn(text, ken).map(function (x) { return askOf(x, ken, act, TK, function (to) { var o = Object.assign({}, texts); o[sel] = swapIn(text, ken, function (y) { return y.key === x.key; }, to); act('“' + x.vraag + '” is nu ' + to, { texts: o }, TK); }); });
v.hasAsks = v.asks.length > 0;
var nm = names[sel] != null ? names[sel] : w.naam;
v.cur = { naam: nm, soort: w.soort, meta: w.meta, text: text, lines: text ? text.split('\\n').map(seg) : [],
inNote: /^Elk jaar/.test(w.meta) ? 'Komt elk jaar terug. Pas je de tekst aan, dan krijgt de eerstvolgende keer een voorstel. Wat daar al staat, blijft staan.' : 'Ingepland op ' + w.meta + '. Pas je de tekst aan, dan krijgt die dag een voorstel. Wat daar al staat, blijft staan.' };
v.textOn = editOn('text', TK); v.textOff = editOff('Tekst van ' + nm + ' aangepast', TK, { edit: false, tpos: null });
v.naamOn = editOn('naam', ['names']); v.naamOff = editOff('Naam aangepast naar ' + nm, ['names']);
v.del = () => { var o = Object.assign({}, gone); o[sel] = true; act(nm + ' verwijderd', { del: o, edit: false }, ['del', 'w']); };
v.place = () => act(nm + ' ingepland op ' + (s.date || '2027-04-16').split('-').reverse().join('-'), { placed: (s.placed || 0) + 1 }, ['placed']);
v.editing = !!s.edit; v.viewing = !s.edit; v.hasText = !!text; v.noText = !text;
v.startEdit = () => set({ edit: true });
v.setText = (e) => write(e.target.value, e.target.selectionStart);
v.setNaam = (e) => { var o = Object.assign({}, names); o[sel] = e.target.value; set({ names: o }); };
v.date = s.date || '2027-04-16'; v.setDate = (e) => set({ date: e.target.value });
v.placeOpen = menu === 'place'; v.togglePlace = toggle('place');
v.wodOpen = menu === 'wod'; v.toggleWod = toggle('wod');`);

// ---------- Bewegingen ----------
page('BewegingenNieuw', 'Bewegingen, nieuwe stijl', 1300,
  `.nmb{border:0;background:transparent;color:var(--tx);font:500 13px Inter,sans-serif;padding:0;cursor:pointer;text-align:left}.nmb:hover{text-decoration:underline}
.t tr.off th,.t tr.off td,.t tr.off .nmb{color:var(--tx3)}.t tr.on th,.t tr.on td{background:var(--hv)}
.al{display:inline-flex;align-items:center;height:26px;padding-left:8px;border-radius:6px;background:var(--hv);font-size:13px}.ck{display:flex;align-items:center;gap:8px;min-height:28px;font-size:13px;color:var(--tx)}.ck input{width:16px;height:16px;margin:0}`,
  `<div style="display: flex; flex-wrap: wrap; align-items: stretch">
<main style="flex: 999 1 640px; min-width: 0; padding: 16px 24px 40px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px">
<h1>Bewegingen</h1>
<span style="color: var(--tx3); font-size: 14px">{{count}}</span>
<div class="seg" role="group" aria-label="Filter op categorie" style="flex: 0 1 460px"><sc-for list="{{cats}}" as="f" hint-placeholder-count="6"><button class="{{f.cls}}" onClick="{{f.go}}">{{f.label}}</button></sc-for></div>
<div style="margin-left: auto; display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
<label style="position: relative; display: block; width: 220px"><span style="position: absolute; left: 8px; top: 8px; color: var(--tx3); display: flex">${I('search')}</span><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Zoek een beweging</span><input class="fld" type="search" placeholder="Zoek" value="{{q}}" onChange="{{setQ}}" style="padding-left: 30px"></label>
<button class="b p" onClick="{{newMove}}">${I('plus', 14)}Nieuwe beweging</button>
</div>
</div>
<sc-for list="{{groups}}" as="g" hint-placeholder-count="5">
<div style="display: flex; flex-direction: column; gap: 6px; margin-top: 8px">
<h2>{{g.cat}} <span style="font-weight: 400; color: var(--tx3)">{{g.n}}</span></h2>
<div style="background: var(--sf); border: 1px solid var(--ln); border-radius: 8px; overflow-x: auto">
<table class="t" style="min-width: 680px">
<thead><tr><th scope="col" style="width: 24%">Beweging</th><th scope="col" style="width: 16%">Materiaal</th><th scope="col" style="width: 30%">Lessen</th><th scope="col" style="width: 20%">Vervanger 50+</th><th scope="col" style="width: 10%">Aan</th></tr></thead>
<tbody>
<sc-for list="{{g.rows}}" as="r" hint-placeholder-count="5"><tr class="{{r.cls}}"><th scope="row"><button class="nmb" onClick="{{r.pick}}">{{r.naam}}</button></th><td>{{r.mat}}</td><td>{{r.les}}</td><td>{{r.verv}}</td><td><button class="{{r.swc}}" role="switch" aria-checked="{{r.on}}" aria-label="{{r.swl}}" onClick="{{r.flip}}"></button></td></tr></sc-for>
</tbody>
</table>
</div>
</div>
</sc-for>
</main>
<sc-if value="{{panelOpen}}" hint-placeholder-val="{{ false }}">
<aside aria-label="Beweging bewerken" style="flex: 1 1 320px; min-width: 0; background: var(--sf); border-left: 1px solid var(--ln); padding: 16px 20px; display: flex; flex-direction: column; gap: 14px; box-sizing: border-box">
<div style="display: flex; align-items: center; gap: 8px"><h2>{{p.title}}</h2><button class="ib" style="margin-left: auto" aria-label="Sluit" onClick="{{closePanel}}">${I('x')}</button></div>
<div style="display: flex; flex-direction: column; gap: 6px">
<div class="pr"><label for="f-naam">Naam</label><input id="f-naam" class="fld" type="text" value="{{p.naam}}" onChange="{{p.setNaam}}" onFocus="{{p.on}}" onBlur="{{p.off}}"></div>
<div class="pr"><label for="f-cat">Categorie</label><select id="f-cat" class="fld" value="{{p.cat}}" onChange="{{p.setCat}}"><option>LBS</option><option>UBS</option><option>OLY</option><option>GYM</option><option>Conditioning</option></select></div>
<div class="pr"><label for="f-mat">Materiaal</label><input id="f-mat" class="fld" type="text" value="{{p.mat}}" onChange="{{p.setMat}}" onFocus="{{p.on}}" onBlur="{{p.off}}"></div>
<div class="pr"><label for="f-lijkt">Lijkt op</label><select id="f-lijkt" class="fld" value="{{p.lijkt}}" onChange="{{p.setLijkt}}"><sc-for list="{{allNames}}" as="o" hint-placeholder-count="6"><option>{{o}}</option></sc-for></select></div>
<div class="pr"><label for="f-verv">Vervanger 50+</label><input id="f-verv" class="fld" type="text" value="{{p.verv}}" onChange="{{p.setVerv}}" onFocus="{{p.on}}" onBlur="{{p.off}}"></div>
</div>
<div style="font-size: 12px; color: var(--tx3)">Tempo en belasting komen van de beweging waar hij op lijkt.</div>
<div role="group" aria-label="Ook geschreven als" style="display: flex; flex-direction: column; gap: 6px">
<div style="font-size: 13px; color: var(--tx3)">Ook geschreven als</div>
<div style="display: flex; flex-wrap: wrap; gap: 4px"><sc-for list="{{p.ook}}" as="o" hint-placeholder-count="2"><span class="al">{{o.t}}<button class="ib" style="width: 24px; height: 24px" aria-label="{{o.wegLabel}}" onClick="{{o.weg}}">${I('x', 12)}</button></span></sc-for></div>
<div style="display: flex; gap: 6px"><input class="fld" type="text" aria-label="Nieuwe schrijfwijze" placeholder="Bijvoorbeeld T2B" value="{{p.nv}}" onChange="{{p.setNv}}" onKeyDown="{{p.nvKey}}"><button class="b" onClick="{{p.addOok}}">Voeg toe</button></div>
<sc-if value="{{p.hasFout}}" hint-placeholder-val="{{ false }}"><div role="alert" style="font-size: 12px; color: var(--at)">{{p.fout}}</div></sc-if>
<div style="font-size: 12px; color: var(--tx3)">Hoofdletters, streepjes, spaties en meervoud tellen vanzelf mee.</div>
</div>
<fieldset style="border: 0; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 2px">
<legend style="font-size: 13px; color: var(--tx3); padding: 0; margin-bottom: 4px">Lessen</legend>
<sc-for list="{{p.lessen}}" as="l" hint-placeholder-count="4"><label class="ck"><input type="checkbox" checked="{{l.on}}" onChange="{{l.flip}}">{{l.naam}}</label></sc-for>
</fieldset>
<div class="hint">Een nieuwe les maak je in Opzet, bij Lessen. Daarna kies je hem hier.</div>
</aside>
</sc-if>
</div>`,
  `${MOVES}
var R = 'Weekritme', F = '50+', PL = 'Powerlift', OL = 'Oly', OK = 'Ouder & kind';
var LES = { r: R, '5': F, o: OK };
var D = MOVES.map(function (g) { return [g[0], g[1].map(function (r) { return [r[0], r[1], r[2].split('').map(function (x) { return x === 'p' ? (g[0] === 'OLY' ? OL : PL) : LES[x]; }), r[3], r[4]]; })]; });
var USES = { row: 'woensdag en zondag', run: 'maandag en donderdag', 'pull ups': 'donderdag', 'burpee box jumps': 'zondag', 'clean & jerk': 'zondag', 'DB clean & jerk': 'maandag' };
var off = s.off || {}, q = (s.q || '').toLowerCase(), ed = s.ed || {}, m = s.m == null ? null : s.m;
var isOn = function (r) { return off[r[0]] == null ? !!r[4] : !off[r[0]]; };
var total = 0, active = 0, all = [];
D.forEach(function (g) { g[1].forEach(function (r) { total++; if (isOn(r)) active++; all.push(r[0]); }); });
v.count = active + ' van ' + total + ' aan';
var f = s.f || 'LBS';
v.cats = ['Alle'].concat(D.map(function (g) { return g[0]; })).map(function (x) { return { label: x, cls: !q && f === x ? 'on' : '', go: () => set({ f: x, q: '' }) }; });
v.q = s.q || ''; v.setQ = (e) => set({ q: e.target.value });
var ook = function (n) { var e = ed[n]; return e && e.ook ? e.ook : ROW[n] ? variants(ROW[n]) : []; };
v.groups = D.filter(function (g) { return q || f === 'Alle' || f === g[0]; }).map(function (g) {
var rows = g[1].filter(function (r) { return !q || [r[0]].concat(ook(r[0])).some(function (x) { return x.toLowerCase().indexOf(q) >= 0 || (keyOf(q) && keyOf(x).indexOf(keyOf(q)) === 0); }); }).map(function (r) {
var on = isOn(r);
return { naam: r[0], mat: r[1], les: r[2].join(', '), verv: r[3] || '\\u2013', on: on, swc: on ? 'sw on' : 'sw', swl: r[0] + ' gebruiken in voorstellen',
cls: (m === r[0] ? 'on' : '') + (on ? '' : ' off'), pick: () => set({ m: r[0], nv: '', nvFout: '' }),
flip: () => { var o = Object.assign({}, off); o[r[0]] = on; var u = USES[r[0]]; act(r[0].charAt(0).toUpperCase() + r[0].slice(1) + (on ? ' staat uit' + (u ? '. In week 20 staat het op ' + u + ', daar krijg je een melding.' : '.') : ' staat weer aan.'), { off: o }, ['off']); } };
});
return { cat: g[0], n: rows.length, rows: rows };
}).filter(function (g) { return g.rows.length; });
v.allNames = all;
var found = null, fcat = 'LBS';
D.forEach(function (g) { g[1].forEach(function (r) { if (r[0] === m) { found = r; fcat = g[0]; } }); });
var base = found ? { naam: found[0], cat: fcat, mat: found[1], lijkt: found[0], verv: found[3], les: found[2] } : { naam: '', cat: 'OLY', mat: '', lijkt: 'power clean', verv: '', les: [R] };
var e = ed[m] || {};
var val = function (k) { return e[k] != null ? e[k] : base[k]; };
var setF = function (k) { return (ev) => { var o = Object.assign({}, ed); o[m] = Object.assign({}, e); o[m][k] = ev.target.value; set({ ed: o }); }; };
var les = val('les');
var mine = m === 'nieuw' ? ((ed.nieuw || {}).ook || []) : ook(m), nv = s.nv || '', naamNu = val('naam') || 'Deze beweging';
var eigenaar = function (k) { var hit = ''; all.concat(['nieuw']).forEach(function (n) { if (!hit && (n === 'nieuw' ? ((ed.nieuw || {}).ook || []) : [n, ROW[n][6]].concat(ook(n))).some(function (x) { return keyOf(x) === k; })) hit = n; }); return hit; };
var setOok = function (list, text) { var o = Object.assign({}, ed); o[m] = Object.assign({}, e, { ook: list }); act(text, { ed: o, nv: '', nvFout: '' }, ['ed']); };
var addOok = function () {
var x = nv.trim(), k = keyOf(x), wie = k ? eigenaar(k) : '';
if (!k) return set({ nv: '', nvFout: '' });
if (wie) return set({ nvFout: wie === m ? '“' + x + '” telt al mee als ' + naamNu + '.' : '“' + x + '” hoort al bij ' + (wie === 'nieuw' ? 'de nieuwe beweging' : wie) + '.' });
setOok(mine.concat([x]), '“' + x + '” telt voortaan als ' + naamNu);
};
v.panelOpen = m !== null; v.closePanel = () => set({ m: null });
v.newMove = () => set({ m: 'nieuw', nv: '', nvFout: '' });
v.p = { title: found ? base.naam : 'Nieuwe beweging',
ook: mine.map(function (x) { return { t: x, wegLabel: 'Verwijder ' + x, weg: () => setOok(mine.filter(function (y) { return y !== x; }), '“' + x + '” telt niet meer als ' + naamNu) }; }),
nv: nv, setNv: (e) => set({ nv: e.target.value, nvFout: '' }), nvKey: (e) => { if (e.key === 'Enter') { e.preventDefault(); addOok(); } }, addOok: addOok, fout: s.nvFout || '', hasFout: !!s.nvFout, naam: val('naam'), cat: val('cat'), mat: val('mat'), lijkt: val('lijkt'), verv: val('verv'),
on: editOn('veld', ['ed']), off: editOff((val('naam') || 'Beweging') + ' aangepast', ['ed']),
setNaam: setF('naam'), setCat: setF('cat'), setMat: setF('mat'), setLijkt: setF('lijkt'), setVerv: setF('verv'),
lessen: [R, F, PL, OL, OK].map(function (n) { var on = les.indexOf(n) >= 0; return { naam: n, on: on, flip: () => { var o = Object.assign({}, ed); o[m] = Object.assign({}, e, { les: on ? les.filter(function (x) { return x !== n; }) : les.concat([n]) }); act((val('naam') || 'Beweging') + (on ? ' niet meer in ' : ' nu ook in ') + n, { ed: o }, ['ed']); } }; }) };`);

console.log('built');
module.exports = { page, I, P, askBox, sugList };
