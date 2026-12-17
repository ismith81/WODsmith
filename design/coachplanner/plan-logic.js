// Lesson types are the coach's own building blocks, in one list and in the coach's own order: name, time domain, category, colour and description. Every property but the name may be empty.
// kr: the lesson has a strength or skill part, so blocks land there. telt: the lesson counts in the balance and the rules. slot: the pool WODsmith proposes from, when it is not the category.
var FOCUS_WEEK = ['LBS', 'UBS', 'GYM', 'OLY', 'INT'];
var TYPEN = [['0–3 INT', '0–3', 'INT', 'int', 'Korte stukken op hoog tempo, met rust ertussen.']].concat(['3–8', '8–15'].reduce(function (l, t) { return l.concat(['LBS', 'UBS', 'GYM', 'OLY'].map(function (f) { return [t + ' ' + f, t, f, 'kort', '']; })); }, []), ['15–25', '25–45'].reduce(function (l, t) { return l.concat(['GYM', 'OLY'].map(function (f) { return [t + ' ' + f, t, f, 'lang', '']; })); }, []), [['15–25', '15–25', '', 'wk', 'Een langere WOD in het weekend.'], ['25–45', '25–45', '', 'wk', 'Een langere WOD in het weekend.'], ['Buddy', '', '', 'wk', 'Een workout met een buddy.']]).map(function (x) { return { naam: x[0], tijd: x[1], cat: x[2], kl: x[3], uit: x[4], kr: x[3] === 'kort', telt: true }; })
.concat([['50+', '50', 'WOD, soms met kracht', ''], ['Powerlift', 'pl', 'Eigen blokken met percentages', ''], ['Oly', 'oly', 'Eigen blokken met percentages', 'OLY'], ['Ouder & kind', 'ok', 'Warming-up, skill, WOD en game', '']].map(function (x) { return { naam: x[0], tijd: '', cat: x[3], kl: 'wk', uit: x[2], kr: false, telt: false, slot: x[1] }; }));
// A place in the first row that holds no lesson.
var GEEN = 'Geen les';
// The lessons below the first row, the same every week: 'row,day'. id is the name of any lesson type; met is the one it takes turns with, week by week.
var ROOSTER = { '2,0': { id: '50+' }, '3,0': { id: 'Powerlift', met: 'Oly' }, '2,2': { id: '50+' }, '3,2': { id: 'Oly', met: 'Powerlift' }, '2,4': { id: '50+' }, '2,5': { id: 'Ouder & kind' } };
var typeVan = function (naam, lijst) { return (lijst || TYPEN).filter(function (x) { return x.naam === naam; })[0] || { naam: naam, tijd: '', cat: '', kl: 'wk', uit: '' }; };
// The coach's own categories, each with a name, an abbreviation and a description. A type points at the id, so a rename breaks nothing.
var CATS = [['LBS', 'Lower Body Strength', 'Squatten en tillen, kracht uit de benen.'], ['UBS', 'Upper Body Strength', 'Duwen en trekken met het bovenlijf.'], ['GYM', 'Gymnastics', 'Oefeningen met het eigen lichaamsgewicht.'], ['OLY', 'Olympic Weightlifting', 'Clean, jerk en snatch.'], ['INT', 'Interval Training', 'Werken aan je conditie.']].map(function (x) { return { id: x[0], naam: x[1], kort: x[0], uit: x[2] }; });
// The time domains that are always on offer. Another one exists as long as a type has it.
var TIJDEN = ['0–3', '3–8', '8–15', '15–25', '25–45'];
// Ten colours that stay apart in light and dark. Orange is for signals and purple for what WODsmith proposes, so they are not here.
var PALET = [['kort', 'groen'], ['k9', 'donkergroen'], ['int', 'lichtblauw'], ['k5', 'blauw'], ['lang', 'magenta'], ['k8', 'roze'], ['k6', 'rood'], ['k7', 'bruin'], ['k10', 'zwart'], ['wk', 'grijs']];
var catIds = function (cs) { return (cs || CATS).map(function (x) { return x.id; }); };
var catVanId = function (id, cs) { return (cs || CATS).filter(function (x) { return x.id === id; })[0] || { id: id, naam: id, kort: '', uit: '' }; };
var toonCat = function (id, cs) { var x = catVanId(id, cs); return x.kort || x.naam; };
// What a colour stands for: the lessons with a strength or skill part when it covers exactly those, otherwise the types that have it.
var kleurUitleg = function (lijst) {
return PALET.map(function (k) { return lijst.filter(function (t) { return t.kl === k[0]; }); }).filter(function (l) { return l.length; }).map(function (l) {
var heel = l.every(function (t) { return t.kr; }) && lijst.every(function (t) { return !t.kr || t.kl === l[0].kl; });
return { kl: l[0].kl, naam: heel ? 'Met trainingsblok' : l.map(function (t) { return t.naam; }).join(', '), uit: heel ? 'Je lopende blok komt in deze lessen.' : '' };
});
};
// The description of a type: the coach's own, or else what its category and the switch say.
var omschrijf = function (t, cs) { return [t.cat ? catVanId(t.cat, cs).uit : '', t.kr ? 'Met trainingsblok.' : ''].filter(Boolean).join(' '); };
var uitlegVan = function (t, cs) { return t.uit || omschrijf(t, cs); };
var typeCol = function (naam) { return 'var(--' + typeVan(naam).kl + ')'; };
// Only a lesson that counts is in the rules and the balance, whatever row it stands on.
var teltMee = function (naam) { return !!typeVan(naam).telt; };
var metKracht = function (naam) { return !!typeVan(naam).kr; };
var fitIn = function (list, x) { return list.indexOf(x) >= 0 ? x : list[0]; };
var parsePlan = function (label) { if (label === 'Buddy') return { f: 'Buddy', t: 'Geen' }; if (label === GEEN || TYPEN.some(function (x) { return x.naam === label && !x.telt; })) return { f: 'Geen focus', t: 'Geen' }; var p = label.split(' '); return { f: p[1] || 'Geen focus', t: p[0] }; };
var planLabel = function (f, t) { return f === 'Buddy' ? 'Buddy' : f === 'Geen focus' ? t : t + ' ' + f; };
// The time domains the coach has a type for in this category.
var tijdFor = function (f) { return TYPEN.filter(function (x) { return x.telt && parsePlan(x.naam).f === f; }).map(function (x) { return x.tijd; }); };
// The coach's limit from Opzet, Regels.
var MAX_KEER = 2;
