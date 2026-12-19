// Draws the week for export, always in light colours: one column per day, one row per lesson, like the coach's own sheet.
var focusDlg = function (el) { if (el && !el.getAttribute('data-open')) { el.setAttribute('data-open', '1'); el.focus(); } };
var TEKENKL = { kort: '#15803D', lang: '#A21CAF', int: '#0E7490', wk: '#52525B', k5: '#1D4ED8', k6: '#B91C1C', k7: '#854D0E', k8: '#BE185D', k9: '#14532D', k10: '#18181B' };
var tekenWeek = function (el, titel, datum, dagen) {
var g = el.getContext && el.getContext('2d'); if (!g) return;
var B = 1600, M = 32, KOL = (B - 2 * M) / 7, PAD = 10, RH = 20, F = 'px Roboto, Arial, sans-serif';
var breek = function (l) { // wraps on words
var uit = [[]], br = 0;
(l.b ? [{ t: l.t, b: 1 }] : vetRuns(l.t)).forEach(function (r) { (r.t.match(/\S+|\s+/g) || []).forEach(function (w) {
g.font = (r.b ? '600 ' : '400 ') + 14 + F; var m = g.measureText(w).width;
if (br && br + m > KOL - 2 * PAD) { uit.push([]); br = 0; if (!w.trim()) return; }
uit[uit.length - 1].push({ t: w, b: r.b, x: br }); br += m;
}); });
return uit;
};
var breekAlles = function (l) { return l.reduce(function (a, x) { return a.concat(breek(x)); }, []); };
var nrs = []; dagen.forEach(function (d) { Object.keys(d.rij).forEach(function (r) { if (nrs.indexOf(+r) < 0) nrs.push(+r); }); }); nrs.sort(function (a, b) { return a - b; });
var rijen = [dagen.map(function (d) { return !d.kop ? null : { kop: d.kop, kl: TEKENKL[d.kl], l: breekAlles(d.l) }; })].concat(nrs.map(function (r) { return dagen.map(function (d) { var x = d.rij[r]; return x ? { kop: x.kop, kl: TEKENKL[x.kl], l: breekAlles(x.l) } : null; }); }));
var hoog = rijen.map(function (r) { return 28 + 8 + RH * Math.max.apply(null, r.map(function (x) { return x ? x.l.length : 0; })) + 12; });
var H = M + 44 + 24 + hoog.reduce(function (a, b) { return a + b; }, 0) + M;
el.width = B * 2; el.height = H * 2; g.scale(2, 2); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, B, H); g.textBaseline = 'middle';
var schrijfop = function (t, x, y, f, k) { g.font = f + F; g.fillStyle = k; g.fillText(t, x, y); };
schrijfop(titel, M, M + 14, '600 24', '#18181B'); var tw = g.measureText(titel).width; schrijfop(datum, M + tw + 12, M + 16, '400 16', '#52525B');
var y = M + 44; dagen.forEach(function (d, i) { schrijfop(d.kort, M + i * KOL + PAD, y + 10, '600 13', '#52525B'); }); y += 24;
var top = y;
rijen.forEach(function (r, j) { r.forEach(function (x, i) {
var X = M + i * KOL; if (!x) return;
g.fillStyle = x.kl; g.fillRect(X, y, KOL, 28); schrijfop(x.kop, X + PAD, y + 15, '600 14', '#FFFFFF');
x.l.forEach(function (l, n) { l.forEach(function (w) { schrijfop(w.t, X + PAD + w.x, y + 28 + 8 + RH * n + 10, (w.b ? '600' : '400') + ' 14', '#18181B'); }); });
}); y += hoog[j]; });
g.strokeStyle = '#D4D4D8'; g.lineWidth = 1; for (var i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(M + i * KOL, top); g.lineTo(M + i * KOL, y); g.stroke(); }
var yy = top; hoog.concat([0]).forEach(function (h) { g.beginPath(); g.moveTo(M, yy); g.lineTo(B - M, yy); g.stroke(); yy += h; });
};
// Draws the year for export, in the same light colours: three columns of weeks, one square per day and the cycle next to it.
var tekenJaar = function (el, titel, weken) {
var g = el.getContext && el.getContext('2d'); if (!g) return;
var B = 1600, M = 32, RH = 28, N = Math.ceil(weken.length / 3), KOL = (B - 2 * M) / 3, H = M + 44 + 24 + N * RH + M, F = 'px Roboto, Arial, sans-serif';
el.width = B * 2; el.height = H * 2; g.scale(2, 2); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, B, H); g.textBaseline = 'middle';
var schrijfop = function (t, x, y, f, k) { g.font = f + F; g.fillStyle = k; g.fillText(t, x, y); };
schrijfop(titel, M, M + 14, '600 24', '#18181B');
weken.forEach(function (w, n) {
var X = M + Math.floor(n / N) * KOL, y = M + 44 + 24 + (n % N) * RH;
if (n % N === 0) ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach(function (d, i) { schrijfop(d, X + 116 + i * 26, y - 14, '600 12', '#52525B'); });
schrijfop(w.nr, X, y + 10, '400 14', '#52525B'); schrijfop(w.date, X + 34, y + 10, '400 14', '#18181B');
w.tk.forEach(function (c, i) {
var x = X + 110 + i * 26, k = TEKENKL[c.col] || TEKENKL.wk;
if (c.st === 'leeg' || c.st === 'dicht') { g.strokeStyle = c.st === 'dicht' ? '#A1A1AA' : k; g.lineWidth = 1.5; g.strokeRect(x + 1, y + 1, 18, 18); if (c.st === 'dicht') { g.beginPath(); g.moveTo(x + 1, y + 19); g.lineTo(x + 19, y + 1); g.stroke(); } return; }
g.globalAlpha = c.st === 'voorstel' ? 0.3 : 1; g.fillStyle = k; g.fillRect(x, y, 20, 20); g.globalAlpha = 1;
if (c.st === 'moment') { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + 10, y + 10, 3, 0, 7); g.fill(); }
});
if (w.tb.in) { g.fillStyle = '#71717A'; g.fillRect(X + 300, y - 4, 4, RH); }
if (w.tb.naam) schrijfop(w.tb.naam, X + 312, y + 10, '400 14', '#18181B');
});
};
