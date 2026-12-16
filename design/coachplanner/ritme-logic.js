// The rhythm is a list of weeks, each with seven lesson types. A recipe is what a week holds, whatever the day; it is read from the weeks, so the two can never disagree.
var sleutel = function (rij) { return rij.slice().sort().join('|'); };
// Letters stay with a recipe: rn holds the letter per key, a new recipe takes the first free one.
var recepten = function (ritme, rn) {
var uit = [], weg = {};
ritme.forEach(function (rij, i) { var k = sleutel(rij), x = uit.filter(function (y) { return y.k === k; })[0]; if (x) x.weken.push(i); else uit.push({ k: k, rij: rij, weken: [i] }); });
uit.forEach(function (x) { var l = rn[x.k]; if (l && !weg[l]) { x.l = l; weg[l] = 1; } });
uit.forEach(function (x) { if (x.l) return; var n = 0, l; do { l = n < 26 ? String.fromCharCode(65 + n) : '' + (n + 1); n++; } while (weg[l]); x.l = l; weg[l] = 1; });
return uit.sort(function (a, b) { return a.l.length - b.l.length || (a.l < b.l ? -1 : 1); });
};
// Another recipe in the same week: what both recipes hold stays on its day.
var zetRecept = function (rij, doel) {
var over = doel.slice(), uit = rij.map(function (x) { var i = over.indexOf(x); if (i < 0) return null; over.splice(i, 1); return x; });
return uit.map(function (x) { return x || over.shift(); });
};
// Most weeks in a row without this value on one of these days. The rhythm repeats, so the count runs over the end. Never: all weeks.
var langstZonder = function (ritme, dagen, isHet) {
var n = ritme.length, h = [], m = 0; ritme.forEach(function (rij, i) { if (dagen.some(function (d) { return isHet(rij[d]); })) h.push(i); });
if (!h.length) return n;
h.forEach(function (x, i) { m = Math.max(m, (i + 1 < h.length ? h[i + 1] : h[0] + n) - x - 1); }); return m;
};
var PERMS = (function p(l) { return l.length < 2 ? [l] : l.reduce(function (o, x, i) { return o.concat(p(l.slice(0, i).concat(l.slice(i + 1))).map(function (r) { return [x].concat(r); })); }, []); })([0, 1, 2, 3, 4]);
// Looks for a better order from Monday to Friday, week by week. The content of a week never changes, and every moved lesson must be worth it.
var stelVoor = function (ritme, cat, kracht, opt) {
var R = ritme.map(function (r) { return r.slice(); }), cats = [];
R.forEach(function (r) { r.slice(0, 5).forEach(function (x) { if (cat(x) && cats.indexOf(cat(x)) < 0) cats.push(cat(x)); }); });
var score = function () {
var t = 0;
if (opt.gat) [0, 1, 2, 3, 4].forEach(function (d) { cats.forEach(function (c) { var g = langstZonder(R, [d], function (x) { return cat(x) === c; }); t += g * g; }); });
R.forEach(function (r, i) { for (var d = 0; d < 5; d++) { if (opt.wod && d < 4 && !kracht(r[d]) && !kracht(r[d + 1])) t += 150; if (r[d] !== ritme[i][d]) t += 4; } });
return t;
};
for (var ronde = 0, beter = true; beter && ronde < 6; ronde++) {
beter = false;
R.forEach(function (r, i) {
var best = score(), keus = r;
PERMS.forEach(function (p) { R[i] = p.map(function (j) { return r[j]; }).concat(r.slice(5)); var t = score(); if (t < best) { best = t; keus = R[i]; beter = true; } });
R[i] = keus;
});
}
return R;
};
