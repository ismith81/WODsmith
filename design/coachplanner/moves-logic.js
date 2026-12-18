// The coach's movements and how the coach writes them. Case, hyphens, spaces and plurals are normalised, so only real variants need an alias.
// Row: [name, equipment, classes it stood in in the 48 schedules (r regular, 5 50+, p Powerlift, y Oly, o Ouder & kind; not used, kept so the columns keep their place), substitute 50+, on, times in the 48 schedules, spelling, variants]
// Movements in CrossFit's three modalities: weightlifting, gymnastics and monostructural.
var MOVES = [
['Weightlifting', [
['back squat', 'barbell, rack', 'r5p', 'box squat', 1, 57, 'backsquat', ''],
['front squat', 'barbell, rack', 'rp', 'goblet squat', 1, 41, 'front squats', ''],
['deadlift', 'barbell', 'r5p', 'KB deadlift', 1, 103, 'deadlifts', 'DL'],
['sumo deadlift', 'barbell', 'r5', 'KB deadlift', 1, 14, 'sumo deadlift', ''],
['romanian deadlift', 'barbell', 'p', 'KB deadlift', 1, 5, 'romanian deadlifts', 'RDL|stiffleg deadlift|split stance rom DL|split stance rom deadlift'],
['KB deadlift', 'kettlebell', 'r5o', '', 1, 12, 'KB deadlifts', 'DB deadlift|DB/KB deadlift'],
['box squat', 'barbell, box', '5', '', 1, 8, 'box squats', ''],
['goblet squat', 'kettlebell', 'r5', '', 1, 19, 'goblet squats', 'DB goblet squat|KB goblet squat'],
['cyclist squat', 'barbell', 'r5p', 'goblet squat', 1, 16, 'cyclist squats', 'goblet cyclist squat|barbell cyclist squat|KB cyclist squat'],
['DB squat', 'dumbbells', 'r5', 'goblet squat', 1, 3, 'DB squats', 'DB FR squat'],
['split squats', 'dumbbells', 'rpo', 'lunges', 1, 13, 'split squats', 'bulgarian split squat|bulg split squat|elevated split squat'],
['wallballs', 'medball', 'r5', 'medball squat', 1, 100, 'wallballs', 'WB|wall ball shot'],
['DB lunges', 'dumbbells', 'r', 'lunges', 1, 18, 'DB lunges', 'OH DB lunge|walking OH DB lunge|goblet lunge|DB FR lunge|OH KB lunge'],
['plate OH lunges', 'plate', 'r5o', 'lunges', 1, 9, 'plate OH lunges', 'OH plate lunge|medball lunge'],
['barbell lunges', 'barbell', 'r', 'lunges', 1, 4, 'barbell lunges', 'back rack lunge|FR lunge|front rack lunge|reverse barbell lunge'],
['bench press', 'barbell, bench', 'r5p', 'DB bench press', 1, 64, 'bench press', 'bench'],
['DB bench press', 'dumbbells, bench', 'rp', '', 1, 23, 'DB bench press', 'DB bench|incline DB bench|incline DB bench press|DB incline bench press|close grip DB bench|close grip incline DB bench|DB floor press|incline alt bench press|incline single arm bench press'],
['strict press', 'barbell, rack', 'r5p', 'DB press', 1, 24, 'strict press', 'shoulder press'],
['DB press', 'dumbbells', 'p', '', 1, 5, 'DB press', 'arnold press|DB arnold press|DB z press|z press'],
['push press', 'barbell', 'r5p', 'DB push press', 1, 20, 'push press', 'BTN push press|BTN snatch grip push press'],
['DB push press', 'dumbbells', 'r5', '', 1, 18, 'DB push press', 'KB push press'],
['incline DB row', 'dumbbells, bench', 'r5p', '', 1, 20, 'incline DB row', 'DB row|3 point row|bent over row|gorilla row|landmine row'],
['DB fly', 'dumbbells, bench', 'p', '', 1, 6, 'DB fly', 'reverse fly|incline reverse fly'],
['DB side raises', 'dumbbells', 'p', '', 1, 6, 'DB side raises', 'side raise|seated side raise'],
['french press', 'dumbbells', 'p', '', 1, 8, 'french press', 'DB french press|skullcrusher|DB skullcrusher'],
['curls', 'barbell', 'p', '', 1, 2, 'curls', 'barbell curl'],
['clean & jerk', 'barbell', 'ry', 'DB clean & jerk', 1, 72, 'clean & jerks', 'C&J|hang clean & jerk|hang C&J|squat clean & jerk|power clean & jerk|hang power clean & jerk'],
['DB clean & jerk', 'dumbbells', 'r5o', '', 1, 36, 'DB C&J', 'DB C&J|DB hang C&J|DB hang clean & jerk'],
['snatch', 'barbell', 'ry', 'DB snatch', 1, 76, 'snatches', 'squat snatch|hang snatch|hang squat snatch|hang sq snatch'],
['power snatch', 'barbell', 'ry', 'DB snatch', 1, 47, 'power snatches', 'p snatch|hang power snatch|low hang power snatch|muscle snatch'],
['DB snatch', 'dumbbell', 'r5', '', 1, 66, 'DB snatches', 'hang DB snatch|DB hang snatch|KB snatch'],
['power clean', 'barbell', 'ry', 'DB clean', 1, 38, 'power cleans', 'p clean|hang power clean|H.P clean|muscle clean'],
['squat clean', 'barbell', 'ry', 'DB clean', 1, 34, 'squat cleans', 'clean|SQ clean|SQ CL|hang clean|hang squat clean|tall clean'],
['DB clean', 'dumbbells', 'r5', '', 1, 12, 'DB cleans', 'DB hang clean|H DB clean|DB squat clean|DB sq clean|DB hang power clean|KB clean|KB squat clean|medball clean'],
['push jerk', 'barbell', 'ry', 'DB push press', 1, 31, 'push jerks', 'jerk|split jerk|DB push jerk'],
['thrusters', 'barbell', 'r', 'DB thrusters', 1, 39, 'thrusters', ''],
['DB thrusters', 'dumbbells', 'r5o', '', 1, 12, 'DB thrusters', 'thruster DB|PVC thruster'],
['oh squat', 'barbell', 'ry', 'goblet squat', 1, 19, 'oh squats', 'overhead squat|OHS|OH SQ'],
['snatch balance', 'barbell', 'y', '', 1, 6, 'snatch balance', ''],
['snatch pull', 'barbell', 'ry', '', 1, 23, 'snatch pull', 'snatch grip deadlift|snatch deadlift|high pull'],
['clean pull', 'barbell', 'y', '', 1, 14, 'clean pull', 'clean deadlift'],
['SDHP', 'barbell', 'r', 'KB swings', 1, 9, 'SDHP', 'sumo deadlift high pull'],
['KB swings', 'kettlebell', 'r5', '', 1, 84, 'KB swings', 'USA KB swing|KB swing USA|russian KB swing|american KB swing|kettlebell swing'],
['devil press', 'dumbbells', 'r', 'DB push press', 1, 15, 'devil presses', 'DB devil press'],
['plate G2OH', 'plate', 'r5o', '', 1, 11, 'plate G2OH', 'G2OH|plate GR2OH|plate g20h|plate ground 2 overhead']
]],
['Gymnastics', [
['air squats', 'none', 'r5o', '', 1, 45, 'air squats', 'bw squat|bodyweight squat'],
['jumping squats', 'none', 'o', 'air squats', 1, 6, 'jumping squats', ''],
['lunges', 'none', 'r5po', 'step ups', 1, 23, 'lunges', 'bw lunge|walking lunge|samson lunge|static lunge'],
['jumping lunges', 'none', 'ro', 'lunges', 1, 3, 'jumping lunges', ''],
['box step ups', 'box', 'r5', '', 1, 15, 'box step ups', 'step up|DB step up|DB box step up'],
['hip thrusters', 'bench', 'rp', '', 1, 6, 'hip thrusters', 'single leg hip thruster'],
['push ups', 'none', 'r5', 'box push ups', 1, 89, 'push ups', 'HRPU|hand release push up|HR push up|box push up|kiddy bar push up|yoga push up|DB push up|knee push up'],
['ring dips', 'rings', 'p', '', 1, 4, 'ring dips', ''],
['pull ups', 'rig', 'r5', 'jumping pull ups', 1, 88, 'pull ups', 'PU|chin up|negative pull up|negative'],
['jumping pull ups', 'rig', '5', '', 1, 16, 'jumping pull ups', ''],
['chest 2 bar pull ups', 'rig', 'r', 'ring rows', 1, 13, 'chest 2 bar pull ups', 'C2B|Ch2B|chest 2 bar|C2B pull up|Ch2B pull up'],
['bar muscle ups', 'rig', 'r', 'pull ups', 0, 3, 'bar muscle ups', 'BMU|muscle up'],
['kipping swings', 'rig', 'r', '', 1, 9, 'kipping swings', 'swing|kip swing'],
['ring rows', 'rings', '5o', '', 1, 20, 'ring rows', 'kiddy bar row|bodyweight kiddy bar row'],
['toes 2 bar', 'rig', 'ro', 'knee raises', 1, 61, 'toes 2 bar', 'T2B|TTB'],
['knee raises', 'rig', 'r5o', '', 1, 33, 'knee raises', 'knees 2 elbow|K2E|leg raise|knee tuck|knee tuck hold'],
['HSPU', 'wall', 'r', 'DB push press', 1, 57, 'HSPU', 'handstand push up|deficit HSPU'],
['handstand hold', 'wall', 'o', '', 1, 3, 'handstand hold', 'headstand hold|HS hold'],
['handstand walk', 'wall', 'r', '', 1, 1, 'handstand walk', 'HS walk'],
['wallclimbs', 'wall', 'ro', 'ring rows', 1, 40, 'wallclimbs', 'wall walk'],
['rope climb', 'rope', 'r', 'ring rows', 0, 16, 'rope climbs', ''],
['box jumps', 'box', 'r5o', 'step ups', 1, 52, 'box jumps', ''],
['box jump overs', 'box', 'r', 'step ups', 1, 11, 'box jump overs', 'BJ over'],
['plate jumps', 'plate', '5o', '', 1, 9, 'plate jumps', ''],
['burpees', 'none', 'r5o', '', 1, 89, 'burpees', 'burp|reverse burpee|rev burpee|sh supp burpee|sh sup burpee|sh supp burp'],
['burpees over bar', 'barbell', 'r5o', 'burpees', 1, 43, 'burpees o bar', 'burpee bar|bar facing burpee|burp over bar|burpee over DB|burpee over row|burp over row|burpee over buddy'],
['burpees 2 target', 'rig', 'r5o', 'burpees', 1, 16, 'burpees 2 target', 'burpee 2 plate'],
['burpee box jumps', 'box', 'r', 'burpees', 1, 8, 'burpee box jumps', 'burpee box jump over'],
['burpee broad jumps', 'none', 'r', 'burpees', 1, 5, 'burpee broad jumps', ''],
['burpee pull ups', 'rig', 'r', 'burpees', 1, 3, 'burpee pull ups', ''],
['sit ups', 'none', 'r5o', '', 1, 47, 'sit ups', 'DB sit up|DB weighted sit up|medball sit up|high five sit up|zombie sit up'],
['v ups', 'none', 'r', 'sit ups', 1, 5, 'v ups', 'v tuck|v rock|v hold'],
['plank', 'none', 'o', '', 1, 3, 'plank', 'plank tuck|plank hold|hollow hold'],
['shoulder taps', 'none', 'o', '', 1, 5, 'shoulder taps', ''],
['calf raises', 'none', 'o', '', 1, 14, 'calf raises', 'toe touch'],
['leg throws', 'none', 'o', '', 1, 6, 'leg throws', ''],
['dead hang', 'rig', 'o', '', 1, 5, 'deadhang', '']
]],
['Monostructural', [
['run', 'none', 'r5', 'row', 1, 61, 'run', 'sprint|hardlopen'],
['shuttle sprints', 'none', 'r5', 'row', 1, 18, 'shuttle sprints', 'shuttle run'],
['row', 'rower', 'r5', '', 1, 116, 'row', 'rower|roeien'],
['ski', 'skierg', 'r5o', '', 1, 33, 'ski', 'ski erg|skiing'],
['assault bike', 'bike', 'r5', '', 1, 45, 'assault bike', 'bike|assbike|echo bike|echo'],
['double unders', 'jump rope', 'r', 'singles', 1, 71, 'double unders', 'DU'],
['singles', 'jump rope', '5', '', 1, 11, 'singles', 'single under'],
['jumping jacks', 'none', 'o', '', 1, 5, 'jumping jacks', 'star jump']
]]
];
// Words around a movement that are not part of its name.
var FILL = {};
('amrap emom e mom rft round ronde for time cap tc rest rust min sec second s set every each side kant buddy up warming warmup skill game wod buy in cash out cashout cashin then rx rep m km k kg cal calorie something max maximal alt alternating alternate heavy light single double dbl triple strict banded band kipping kip elevated seated def unbroken synch sync weighted l r left right links rechts a b c d p of en of the or and & with met per keer x to 2 find build work rm top at total score samen together distance meter after before na voor switch team in on off aan uit between part afap minute minuten seconden remaining new no more any within go you i u complete full do exercise start end chipper tabata ladder effort more other od even first last rope touw time inch knee touw inc weight week little bit below etc xmax complex point w retest block test parallel as posible possible high make if needed this that')
  .split(' ').forEach(function (w) { FILL[w] = 1; });
delete FILL.rope; delete FILL.knee; delete FILL.up;

var FOLD = { over: 'o', to: '2', and: '&', en: '&' };
var one = function (w) {
w = w.toLowerCase().replace(/'s$/, '');
if (/(ch|sh|ss)es$/.test(w)) w = w.slice(0, -2); else if (w.length > 2 && /[^s]s$/.test(w)) w = w.slice(0, -1);
return FOLD[w] || w;
};
var toks = function (line) {
var out = [], re = /\d+(?:[.,]\d+)?|[a-zà-ÿ]+(?:'s)?|&/gi, m;
while ((m = re.exec(line))) out.push({ w: one(m[0]), s: m.index, e: m.index + m[0].length });
return out;
};
var keyOf = function (x) { return toks(x).map(function (t) { return t.w; }).join(''); };
var variants = function (r) { return r[7] ? r[7].split('|') : []; };
var ROW = {}, KEYS = {};
MOVES.forEach(function (g) { g[1].forEach(function (r) { ROW[r[0]] = r; [r[0], r[6]].concat(variants(r)).forEach(function (x) { KEYS[keyOf(x)] = r[0]; }); }); });

// Edit distance where two swapped letters count as one mistake.
var dist = function (a, b) {
var d = [], i, j;
for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 99) : j; }
return d[a.length][b.length];
};
// Names under five letters (row, run, ski, T2B) are never guessed.
var nearOf = function (key) {
var best = '', bd = 9, lim = key.length < 5 ? 0 : key.length < 9 ? 1 : 2;
if (lim) Object.keys(KEYS).forEach(function (k) { if (k.length < 5 || Math.abs(k.length - key.length) > lim + 1) return; var x = Math.min(dist(key, k), dist(key, k + 's')); if (x <= lim && x < bd) { bd = x; best = KEYS[k]; } });
return best;
};
var fillish = function (w) { return /^\d/.test(w) || !!FILL[w] || (w.length > 4 && Object.keys(FILL).some(function (f) { return f.length > 4 && dist(w, f) < 2; })); };

// ken = what the coach already answered: key -> movement name, or false for plain text.
// Returns the pieces worth knowing about: { s, e, naam } counts, { s, e, vraag, key, near, has } does not.
var recog = function (line, ken) {
// The marks of bold, italic and struck text count as a space, so every position stays the same.
var out = [], off = 0;
line.replace(/[*_~]/g, ' ').split(/[,+:;]/).forEach(function (part) {
var T = toks(part), hits = [], i = 0, j, k;
while (i < T.length) {
for (j = Math.min(T.length, i + 9), k = ''; j > i; j--) {
k = T.slice(i, j).map(function (t) { return t.w; }).join('');
if (ken && ken[k] === false) { hits.push({ i: i, j: j, stil: true }); break; }
if ((ken && ken[k]) || (KEYS[k] && !(k === 'single' && !/s$/i.test(part.slice(T[i].s, T[i].e))))) { hits.push({ i: i, j: j, naam: (ken && ken[k]) || KEYS[k] }); break; }
}
if (j > i) i = j; else { if (!fillish(T[i].w)) hits.push({ i: i, j: i + 1, los: true }); i++; }
}
var amount = /^\s*(\d+\s*[.)]+\s*)?(max\b|\d)/i.test(part), run = [];
var flush = function () {
if (!run.length) return;
var los = run.some(function (h) { return h.los; }), has = run.filter(function (h) { return h.naam; });
if (!los) has.forEach(function (h) { out.push({ s: off + T[h.i].s, e: off + T[h.j - 1].e, naam: h.naam }); });
else if (amount || has.length) {
var a = run[0].i, b = run[run.length - 1].j, key = T.slice(a, b).map(function (t) { return t.w; }).join('');
if (key.length > 2) out.push({ s: off + T[a].s, e: off + T[b - 1].e, vraag: part.slice(T[a].s, T[b - 1].e).replace(/\s+/g, ' '), key: key, near: nearOf(key), has: has.length ? has[has.length - 1].naam : '' });
}
run = [];
};
hits.forEach(function (h) {
var prev = run[run.length - 1];
if (prev && !(h.i === prev.j || (h.i === prev.j + 1 && T[prev.j].w === '2'))) flush();
if (h.stil) { flush(); return; }
run.push(h);
});
flush();
off += part.length + 1;
});
return out;
};
var recogText = function (text, ken) { var out = []; (text || '').split('\n').forEach(function (l) { out = out.concat(recog(l, ken)); }); return out; };
var movesIn = function (text, ken) { var out = []; recogText(text, ken).forEach(function (x) { if (x.naam && out.indexOf(x.naam) < 0) out.push(x.naam); }); return out; };
var asksIn = function (text, ken) { var out = []; recogText(text, ken).forEach(function (x) { if (x.vraag && !out.some(function (o) { return o.key === x.key; })) out.push(x); }); return out; };

var schrijf = function (naam) { return ROW[naam] ? ROW[naam][6] : naam; };
// Replaces every piece the test accepts, last one first so the positions stay right.
var swapIn = function (text, ken, test, to) {
return text.split('\n').map(function (l) { recog(l, ken).filter(test).reverse().forEach(function (x) {
// A piece that holds one bold mark gets it back, before or after the new name.
var los = l.slice(x.s, x.e).split('**').length % 2 === 0, dicht = l.slice(0, x.s).split('**').length % 2 === 0; // shortcut: only a bold mark is carried over, not italic or struck.
l = l.slice(0, x.s) + (los && !dicht ? '**' : '') + to + (los && dicht ? '**' : '') + l.slice(x.e);
}); return l; }).join('\n');
};
// The markup the coach can type: **bold**, _italic_ and ~~struck~~, each within one line. A single star stays a star.
// shortcut: marks do not nest, **_x_** shows the inner marks; nesting needs a real parser.
var MARK = /\*\*([^\s*](?:[^*]*[^\s*])?)\*\*|~~([^\s~](?:[^~]*[^\s~])?)~~|_([^\s_](?:[^_]*[^\s_])?)_/g;
var markVan = function (m) { return m.slice(0, 2) === '**' ? [2, 'vet'] : m.slice(0, 2) === '~~' ? [2, 'door'] : [1, 'schuin']; };
// A line that starts with "- " shows a dot, as a list. A numbered line stays as typed.
var bol = function (out) { if (out[0] && /^\s*- /.test(out[0].t)) out[0] = Object.assign({}, out[0], { t: out[0].t.replace(/^(\s*)- /, '$1• ') }); return out; };
var vetRuns = function (line) {
var out = [], at = 0; line.replace(MARK, function (m, x, y, z, i) { if (i > at) out.push({ t: line.slice(at, i) }); var k = markVan(m)[1]; out.push({ t: x || y || z, b: k === 'vet' ? 1 : 0, cls: k }); at = i + m.length; return m; });
if (at < line.length || !out.length) out.push({ t: line.slice(at) }); return out;
};
var vetSegs = function (line) { return { segs: bol(vetRuns(line || ' ').map(function (r) { return { t: r.t, cls: r.cls || '' }; })) }; };
// WhatsApp writes bold with one star and struck text with one tilde.
var voorApp = function (text) { return text.replace(MARK, function (m, x, y, z) { return x ? '*' + x + '*' : y ? '~' + y + '~' : '_' + z + '_'; }); };
// A mark button or its shortcut: the mark on or off for the selection, or for the word at the caret. Several lines each get their own marks.
var zetMark = function (text, s, e, m) {
var n = m.length, esc = m.replace(/[*~]/g, '\\$&'), heel = new RegExp('^\\s*' + esc + '[^' + esc.slice(0, n === 1 ? 1 : 2) + ']+' + esc + '\\s*$');
if (s === e) { while (s && /\S/.test(text[s - 1])) s--; while (e < text.length && /\S/.test(text[e])) e++; }
while (s < e && /\s/.test(text[s])) s++; while (e > s && /\s/.test(text[e - 1])) e--;
if (s === e) return { text: text.slice(0, s) + m + m + text.slice(s), s: s + n, e: s + n };
if (text.slice(s - n, s) === m && text.slice(e, e + n) === m) { s -= n; e += n; }
var L = text.slice(s, e).split('\n'), vol = function (l) { return !l.trim() || heel.test(l); }, uit = L.every(vol);
var nieuw = L.map(function (l) { var k = l.split(m).join(''); return uit || !k.trim() ? k : k.replace(/^(\s*)(.*?)(\s*)$/, function (x, a, b, c) { return a + m + b + m + c; }); }).join('\n'), rand = uit || L.length > 1 ? 0 : n;
return { text: text.slice(0, s) + nieuw + text.slice(e), s: s + rand, e: s + nieuw.length - rand };
};
var zetVet = function (text, s, e) { return zetMark(text, s, e, '**'); };
// The list buttons put "- " or "1. ", "2. " in front of every line of the selection, or take it off when every line has it.
var LIJST = { bol: /^\s*[-•]\s+/, num: /^\s*\d+[.)]\s+/ };
var zetLijst = function (text, s, e, soort) {
var a = text.lastIndexOf('\n', s - 1) + 1, z = text.indexOf('\n', e > s && text[e - 1] === '\n' ? e - 1 : e); if (z < 0) z = text.length;
var L = text.slice(a, z).split('\n'), uit = L.every(function (l) { return !l.trim() || LIJST[soort].test(l); }), i = 0;
var nieuw = L.map(function (l) { var k = l.replace(LIJST.bol, '').replace(LIJST.num, ''); if (uit || (!k.trim() && L.length > 1)) return k; i++; return (soort === 'bol' ? '- ' : i + '. ') + k; }).join('\n');
return { text: text.slice(0, a) + nieuw + text.slice(z), s: L.length > 1 ? a : a + nieuw.length, e: a + nieuw.length };
};
var segsOf = function (line, ken, cls, ask) {
var out = [], stil = function () {}, van = 0, knip = [];
line.replace(MARK, function (m, x, y, z, i) { var k = markVan(m); knip.push([i, i + m.length, k[0], k[1]]); return m; });
// Cuts a piece at the marks, and leaves the marks out.
var duw = function (tot, c, go) {
knip.concat([[tot, tot, 0, '']]).forEach(function (b) {
if (b[0] >= van && b[0] < tot) { if (b[0] > van) out.push({ t: line.slice(van, b[0]), cls: c, go: go }); van = b[0] + b[2]; }
if (b[0] < van && b[1] > van && b[1] - b[2] <= tot && b[1] > b[0]) { if (b[1] - b[2] > van) out.push({ t: line.slice(van, b[1] - b[2]), cls: (c + ' ' + b[3]).trim(), go: go }); van = b[1]; }
});
if (tot > van) { var in1 = knip.filter(function (b) { return b[0] < van && b[1] > van; })[0]; out.push({ t: line.slice(van, tot), cls: (c + (in1 ? ' ' + in1[3] : '')).trim(), go: go }); van = tot; }
};
recog(line, ken).forEach(function (x) {
var c = cls(x); if (!c) return;
if (x.s > van) duw(x.s, '', stil);
duw(x.e, c, x.vraag ? ask(x) : stil);
});
duw(line.length, '', stil); if (!out.length) out.push({ t: ' ', cls: '', go: stil });
return { segs: bol(out) };
};
// Completes the words before the caret, only at the end of a line and only from the coach's own list.
var sugsOf = function (text, pos, ken) {
if (pos == null || /^[^\n]*\S/.test(text.slice(pos))) return [];
var start = Math.max.apply(null, ['\n', ',', '+', ':'].map(function (c) { return text.lastIndexOf(c, pos - 1); })) + 1, T = toks(text.slice(start, pos)), i, key, got;
if (!T.length || start + T[T.length - 1].e !== pos) return [];
var all = [], vol = function (k) { return !!KEYS[k] || ken[k] != null; };
Object.keys(ROW).forEach(function (n) { all.push([keyOf(n), n], [keyOf(schrijf(n)), n]); });
Object.keys(ken).forEach(function (k) { if (ken[k]) all.push([keyOf(ken[k]), ken[k]]); });
for (i = 0; i < T.length; i++) {
key = T.slice(i).map(function (t) { return t.w; }).join('');
if (vol(key)) return [];
if (key.length < 3 || /^\d/.test(key)) continue;
got = [];
all.forEach(function (a) { if (a[0].indexOf(key) === 0 && got.indexOf(a[1]) < 0) got.push(a[1]); });
if (got.length) return got.sort(function (a, b) { return (ROW[b] ? ROW[b][5] : 0) - (ROW[a] ? ROW[a][5] : 0); }).slice(0, 4).map(function (n) { return { naam: schrijf(n), text: text.slice(0, start + T[i].s) + schrijf(n) + text.slice(pos), pos: start + T[i].s + schrijf(n).length }; });
}
return [];
};
// ref for a field that the coach just opened: the caret goes to the end, once. The canvas runtime ignores autofocus.
var focusOnce = function (el) { if (!el || el.getAttribute('data-open')) return; el.setAttribute('data-open', '1'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); };
var noFocus = function (el) { if (el) el.removeAttribute('data-open'); };
// Typing help for one textarea. write(text) stores it; the caret goes back behind the inserted name.
var typeHelp = function (text, pos, ken, write, stop) {
var sugs = sugsOf(text, pos, ken);
var doe = function (f, el) { if (!el || !el.setSelectionRange) return; var g = f(text, el.selectionStart, el.selectionEnd); write(g.text); setTimeout(function () { el.focus(); el.setSelectionRange(g.s, g.e); }, 0); };
var schuinF = function (t, s, e) { return zetMark(t, s, e, '_'); }, vet = function (el) { doe(zetVet, el); }, schuin = function (el) { doe(schuinF, el); };
var knop = function (f) { return function () { doe(f, typeof document !== 'undefined' ? document.activeElement : null); }; };
var take = function (g) { var el = typeof document !== 'undefined' ? document.activeElement : null; write(g.text); if (el && el.setSelectionRange) setTimeout(function () { el.setSelectionRange(g.pos, g.pos); }, 0); };
return { hasSug: sugs.length > 0, sugs: sugs.map(function (g, i) { return { naam: g.naam, eerste: i === 0, hold: function (e) { if (e && e.preventDefault) e.preventDefault(); }, go: function () { take(g); } }; }),
hold: function (e) { if (e && e.preventDefault) e.preventDefault(); }, vet: function () { vet(document.activeElement); },
ops: { vet: knop(zetVet), schuin: knop(schuinF), door: knop(function (t, s, e) { return zetMark(t, s, e, '~~'); }), bol: knop(function (t, s, e) { return zetLijst(t, s, e, 'bol'); }), num: knop(function (t, s, e) { return zetLijst(t, s, e, 'num'); }) },
key: function (e) { if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'b' || e.key === 'B')) { e.preventDefault(); return vet(e.target); } if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'i' || e.key === 'I')) { e.preventDefault(); return schuin(e.target); } if (!sugs.length) return; if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); take(sugs[0]); } else if (e.key === 'Escape') stop(); } };
};
// The question about one unknown piece. Every answer is stored in ken and then holds everywhere.
var askOf = function (x, ken, act, keys, fix) {
var leer = function (val, text) { var o = Object.assign({}, ken); o[x.key] = val; act(text, { ken: o }, keys); };
var q = '“' + x.vraag + '”', eerst = [x.near, x.has].filter(function (n, i, l) { return n && l.indexOf(n) === i; });
return { key: x.key, kop: q, text: x.near ? 'Do you mean ' + schrijf(x.near) + '? This way it does not count.' : 'Not in your movements and does not count.',
near: !!x.near, fixLabel: 'Correct to ' + (x.near ? schrijf(x.near) : ''), fix: function () { fix(schrijf(x.near)); },
opts: eerst.concat(Object.keys(ROW).sort().filter(function (n) { return eerst.indexOf(n) < 0; })).map(function (n) { return { v: n }; }),
same: function (e) { if (e.target.value) leer(e.target.value, q + ' now counts as ' + e.target.value); },
nieuw: function () { leer(x.vraag, q + ' is now in your movements'); }, plat: function () { leer(false, q + ' is plain text from now on'); } };
};
