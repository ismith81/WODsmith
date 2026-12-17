// Lesson types are the coach's own building blocks: name, format, time domain, category, and one colour for the whole. Every property but the name may be empty.
var KRACHT = 'Kracht/Skill + WOD', FOCUS_WEEK = ['LBS', 'UBS', 'GYM', 'OLY', 'INT'];
var TYPEN = [['0–3 INT', 'Intervallen', '0–3', 'INT']].concat(['3–8', '8–15'].reduce(function (l, t) { return l.concat(['LBS', 'UBS', 'GYM', 'OLY'].map(function (f) { return [t + ' ' + f, KRACHT, t, f]; })); }, []), ['15–25', '25–45'].reduce(function (l, t) { return l.concat(['GYM', 'OLY'].map(function (f) { return [t + ' ' + f, 'Alleen WOD', t, f]; })); }, []), [['15–25', 'Weekend-WOD', '15–25', ''], ['25–45', 'Weekend-WOD', '25–45', ''], ['Buddy', 'Weekend-WOD', '', '']]).map(function (x) { return { naam: x[0], vorm: x[1], tijd: x[2], cat: x[3], kl: { 'Kracht/Skill + WOD': 'kort', 'Alleen WOD': 'lang', Intervallen: 'int', 'Weekend-WOD': 'wk' }[x[1]] }; });
// Specialties: lesson types beside the WODs, without format, time or category. slot is the pool WODsmith proposes from.
var SPEC = [['50+', '50', 'WOD, soms met kracht'], ['Powerlift', 'pl', 'Eigen blokken met percentages'], ['Oly', 'oly', 'Eigen blokken met percentages'], ['Ouder & kind', 'ok', 'Warming-up, skill, WOD en game']].map(function (x) { return { naam: x[0], slot: x[1], uit: x[2], kl: 'wk' }; });
// A place in the first row that holds no lesson.
var GEEN = 'Geen les';
// The lessons below the first row, the same every week: 'row,day'. id is the name of any lesson type; met is the one it takes turns with, week by week.
var ROOSTER = { '2,0': { id: '50+' }, '3,0': { id: 'Powerlift', met: 'Oly' }, '2,2': { id: '50+' }, '3,2': { id: 'Oly', met: 'Powerlift' }, '2,4': { id: '50+' }, '2,5': { id: 'Ouder & kind' } };
var typeVan = function (naam, lijst) { return (lijst || TYPEN.concat(SPEC)).filter(function (x) { return x.naam === naam; })[0] || { naam: naam, vorm: '', tijd: '', cat: '', kl: 'wk' }; };
// What a property can hold: the coach's own values, each with a name, an abbreviation and a description. A type points at the id, so a rename breaks nothing.
// kr: lessons with this format have a strength or skill part, so blocks land there.
var WAARDEN = {
vorm: [{ id: KRACHT, naam: KRACHT, kort: '', uit: 'Een kracht- of skilldeel, daarna een korte WOD.', kr: true }, { id: 'Alleen WOD', naam: 'Alleen WOD', kort: '', uit: 'Eén langere WOD, zonder kracht of skill.' }, { id: 'Intervallen', naam: 'Intervallen', kort: '', uit: 'Korte stukken op hoog tempo, met rust ertussen.' }, { id: 'Weekend-WOD', naam: 'Weekend-WOD', kort: '', uit: 'Een langere WOD of een buddy workout.' }],
tijd: ['0–3', '3–8', '8–15', '15–25', '25–45'].map(function (x) { return { id: x, naam: x + ' minuten', kort: x, uit: '' }; }),
cat: [['LBS', 'Lower Body Strength', 'Squatten en tillen, kracht uit de benen.'], ['UBS', 'Upper Body Strength', 'Duwen en trekken met het bovenlijf.'], ['GYM', 'Gymnastics', 'Oefeningen met het eigen lichaamsgewicht.'], ['OLY', 'Olympic Weightlifting', 'Clean, jerk en snatch.'], ['INT', 'Interval Training', 'Werken aan je conditie.']].map(function (x) { return { id: x[0], naam: x[1], kort: x[0], uit: x[2] }; })
};
// Ten colours that stay apart in light and dark. Orange is for signals and purple for what WODsmith proposes, so they are not here.
var PALET = [['kort', 'groen'], ['k9', 'donkergroen'], ['int', 'lichtblauw'], ['k5', 'blauw'], ['lang', 'magenta'], ['k8', 'roze'], ['k6', 'rood'], ['k7', 'bruin'], ['k10', 'zwart'], ['wk', 'grijs']];
var waarden = function (prop, ws) { return (ws || WAARDEN)[prop].map(function (x) { return x.id; }); };
var waarde = function (prop, id, ws) { return (ws || WAARDEN)[prop].filter(function (x) { return x.id === id; })[0] || { id: id, naam: id, kort: '', uit: '' }; };
var toonW = function (prop, id, ws) { var x = waarde(prop, id, ws); return x.kort || x.naam; };
// What a colour stands for: the format when it covers exactly that format, otherwise the types that have it.
var kleurUitleg = function (lijst, ws) {
return PALET.map(function (k) { return lijst.filter(function (t) { return t.kl === k[0]; }); }).filter(function (l) { return l.length; }).map(function (l) {
var f = l[0].vorm, x = waarde('vorm', f, ws), heel = f && l.every(function (t) { return t.vorm === f; }) && lijst.every(function (t) { return t.vorm !== f || t.kl === l[0].kl; });
return { kl: l[0].kl, naam: heel ? x.naam : l.map(function (t) { return t.naam; }).join(', '), uit: heel ? x.uit : '' };
});
};
// The description of a type: the coach's own, or else what its category and format say.
var omschrijf = function (t, ws) { return ['cat', 'vorm'].map(function (p) { return t[p] ? waarde(p, t[p], ws).uit : ''; }).filter(Boolean).join(' '); };
var uitlegVan = function (t, ws) { return t.uit || ['vorm', 'cat'].filter(function (p) { return t[p]; }).map(function (p) { var x = waarde(p, t[p], ws); return x.naam + (x.uit ? ': ' + x.uit : ''); }).join('\n'); };
var typeCol = function (naam) { return 'var(--' + typeVan(naam).kl + ')'; };
// Only a WOD counts in the rules and the balance, whatever row it stands on.
var isWod = function (naam) { return TYPEN.some(function (x) { return x.naam === naam; }); };
var metKracht = function (naam) { return !!waarde('vorm', typeVan(naam).vorm).kr; };
var fitIn = function (list, x) { return list.indexOf(x) >= 0 ? x : list[0]; };
var parsePlan = function (label) { if (label === 'Buddy') return { f: 'Buddy', t: 'Geen' }; if (label === GEEN || SPEC.some(function (x) { return x.naam === label; })) return { f: 'Geen focus', t: 'Geen' }; var p = label.split(' '); return { f: p[1] || 'Geen focus', t: p[0] }; };
var planLabel = function (f, t) { return f === 'Buddy' ? 'Buddy' : f === 'Geen focus' ? t : t + ' ' + f; };
// The time domains the coach has a type for in this category.
var tijdFor = function (f) { return TYPEN.filter(function (x) { return parsePlan(x.naam).f === f; }).map(function (x) { return x.tijd; }); };
// The coach's limit from Opzet, Regels.
var MAX_KEER = 2;
