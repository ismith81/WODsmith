// Fill weeks on the year screen. The coach picks blocks, the weeks without a block, or the rest of the year. The past stays as it is.
(function () {
var zoek = function (weken, wat) { var l = []; weken.forEach(function (w) { for (var i = 0; i < 7; i++) if (wat.indexOf(staat(w, i)) >= 0) l.push(w + '-' + i); }); return l; };
var les = function (n) { return n === 1 ? '1 les' : n + ' lessen'; }, vst = function (n) { return n === 1 ? '1 voorstel' : n + ' voorstellen'; };
var naar = function (l, w) { var o = Object.assign({}, vulling); l.forEach(function (k) { o[k] = w; }); return o; };
var rest = [], ook = !!s.vulOok; for (var w = NU; w <= 53; w++) rest.push(w);
var per = L.blocks.map(function (b) { return { id: b.x.id, naam: b.x.n, w: rest.filter(function (w) { return occ[w] && occ[w].x === b.x; }) }; }).concat([{ id: 'vrij', naam: 'Weken zonder blok', w: rest.filter(function (w) { return !occ[w]; }) }]).filter(function (x) { return x.w.length; });
per.forEach(function (x) { x.l = zoek(x.w, ook ? ['leeg', 'voorstel'] : ['leeg']); });
// Starts on the block that runs now, or else the first one with something to fill.
var eerst = per.filter(function (x) { return x.l.length; })[0], kies = s.vulPer || (eerst ? [eerst.id] : []), gekozen = per.filter(function (x) { return kies.indexOf(x.id) >= 0; }), alles = gekozen.length === per.length;
var doel = gekozen.reduce(function (l, x) { return l.concat(x.l); }, []), voorstel = zoek(rest, ['voorstel']), opnieuw = doel.filter(function (k) { return voorstel.indexOf(k) >= 0; }).length, nieuw = doel.length - opnieuw;
var dw = gekozen.filter(function (x) { return x.l.length; }).reduce(function (l, x) { return l.concat(x.l.map(function (k) { return +k.split('-')[0]; })); }, []).sort(function (a, b) { return a - b; }), dz = dw[dw.length - 1];
var rij = function (naam, weken, n, on, flip, st) { return { naam: naam, weken: 'Week ' + wekenTekst(weken), n: n ? les(n) : ook ? 'alles vast' : 'niets leeg', col: n ? 'var(--tx2)' : 'var(--tx3)', on: on, flip: flip, st: st || '' }; };
v.vul = { open: menu === 'vul', toggle: () => set({ menu: menu === 'vul' ? null : 'vul', vulPer: null, vulOok: false }),
per: per.map(function (x) { var on = kies.indexOf(x.id) >= 0; return rij(x.naam, x.w, x.l.length, on, () => set({ vulPer: on ? kies.filter(function (y) { return y !== x.id; }) : kies.concat([x.id]) })); }).concat([rij('De rest van 2026', rest, per.reduce(function (m, x) { return m + x.l.length; }, 0), alles, () => set({ vulPer: alles ? [] : per.map(function (x) { return x.id; }) }), 'font-weight: 500')]),
leegCls: ook ? '' : 'on', leegOn: ook ? 'false' : 'true', leeg: () => set({ vulOok: false, vulPer: kies }), ookCls: ook ? 'on' : '', ookOn: ook ? 'true' : 'false', ook: () => set({ vulOok: true, vulPer: kies }),
tekst: !gekozen.length ? 'Kies een of meer periodes.' : !doel.length ? (ook ? 'Hier staat alles vast.' : 'Hier is niets leeg.') : les(doel.length) + ' in week ' + dw[0] + (dz === dw[0] ? '' : ' t/m ' + dz) + (opnieuw ? ', waarvan ' + opnieuw + ' met al een voorstel' : '') + '. Alles komt erin als voorstel, jij zet het vast.',
knop: doel.length ? 'Vul ' + les(doel.length) : 'Niets te vullen', cls: doel.length ? 'b p' : 'b off', dis: doel.length ? 'false' : 'true',
doe: () => { if (doel.length) act((nieuw ? vst(nieuw) + ' toegevoegd' + (opnieuw ? ', ' + opnieuw + ' vernieuwd' : '') : vst(opnieuw) + ' vernieuwd'), { vul: naar(doel, 'voorstel') }, ['vul']); } };
var n = voorstel.length, alle = n === 1 ? 'het voorstel' : 'alle ' + n + ' voorstellen';
v.alleCls = n ? 'mi' : 'mi off'; v.alleDis = n ? 'false' : 'true'; v.vastLabel = n ? 'Zet ' + alle + ' vast' : 'Zet alle voorstellen vast'; v.wegLabel = n ? 'Verwerp ' + alle : 'Verwerp alle voorstellen';
v.alleVast = () => { if (n) act(vst(n) + ' vastgezet', { vul: naar(voorstel, 'vast') }, ['vul']); };
v.alleWeg = () => { if (n) act(vst(n) + ' verworpen', { vul: naar(voorstel, 'leeg') }, ['vul']); };
})();
