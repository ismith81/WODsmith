// Lesson types are the coach's own building blocks, in one list and in the coach's own order: name, time domain, category, colour and description. Every property but the name may be empty.
// A block lands in a lesson when its workout is short enough, see ruimte. telt: the lesson counts in the balance and the rules. slot: the pool WODsmith proposes from, when it is not the category.
var FOCUS_WEEK = ['LBS', 'UBS', 'GYM', 'OLY', 'INT'];
var TYPEN = [['0–3 INT', '0–3', 'INT', 'int', 'Short pieces at a high pace, with rest in between.']].concat(['3–8', '8–15'].reduce(function (l, t) { return l.concat(['LBS', 'UBS', 'GYM', 'OLY'].map(function (f) { return [t + ' ' + f, t, f, 'kort', '']; })); }, []), ['15–25', '25–45'].reduce(function (l, t) { return l.concat(['GYM', 'OLY'].map(function (f) { return [t + ' ' + f, t, f, 'lang', '']; })); }, []), [['15–25', '15–25', '', 'wk', 'A longer workout in the weekend.'], ['25–45', '25–45', '', 'wk', 'A longer workout in the weekend.'], ['Buddy', '', '', 'wk', 'A workout with a buddy.']]).map(function (x) { return { naam: x[0], tijd: x[1], cat: x[2], kl: x[3], uit: x[4], telt: true }; })
.concat([['50+', '50', 'Workout, sometimes with strength', ''], ['Powerlift', 'pl', 'Own cycles with percentages', ''], ['Oly', 'oly', 'Own cycles with percentages', 'OLY'], ['Ouder & kind', 'ok', 'Warm-up, skill, workout and game', '']].map(function (x) { return { naam: x[0], tijd: '', cat: x[3], kl: 'wk', uit: x[2], telt: false, slot: x[1] }; }));
// A place in the first row that holds no lesson.
var GEEN = 'No class';
// The lessons below the first row: 'row,day'. id is the name of any lesson type. n: it repeats every n weeks (1 to 4); met: the class in the weeks between, if any.
// Without n a place with met repeats every 2 weeks, so older data keeps working.
var ROOSTER = { '2,0': { id: '50+' }, '3,0': { id: 'Powerlift', met: 'Oly' }, '2,2': { id: '50+' }, '3,2': { id: 'Oly', met: 'Powerlift' }, '2,4': { id: '50+' }, '2,5': { id: 'Ouder & kind' } };
// The class a place holds in week i of the rotation, counted from 0; '' is no class that week.
var beurt = function (x, i) { var n = x.n || (x.met ? 2 : 1); return i % n === 0 ? x.id : x.met || ''; };
var typeVan = function (naam, lijst) { return (lijst || TYPEN).filter(function (x) { return x.naam === naam; })[0] || { naam: naam, tijd: '', cat: '', kl: 'wk', uit: '' }; };
// The coach's own categories, each with a name, an abbreviation and a description. A type points at the id, so a rename breaks nothing.
var CATS = [['LBS', 'Lower Body Strength', 'Squats and lifts, strength from the legs.'], ['UBS', 'Upper Body Strength', 'Push and pull with the upper body.'], ['GYM', 'Gymnastics', 'Exercises with your own body weight.'], ['OLY', 'Olympic Weightlifting', 'Clean, jerk and snatch.'], ['INT', 'Interval Training', 'Work on your conditioning.']].map(function (x) { return { id: x[0], naam: x[1], kort: x[0], uit: x[2] }; });
// The time domains that are always on offer. Another one exists as long as a type has it.
var TIJDEN = ['0–3', '3–8', '8–15', '15–25', '25–45'];
// Ten colours that stay apart in light and dark. Orange is for signals, so it is not here.
var PALET = [['kort', 'green'], ['k9', 'dark green'], ['int', 'light blue'], ['k5', 'blue'], ['lang', 'magenta'], ['k8', 'pink'], ['k6', 'red'], ['k7', 'brown'], ['k10', 'black'], ['wk', 'grey']];
var catIds = function (cs) { return (cs || CATS).map(function (x) { return x.id; }); };
var catVanId = function (id, cs) { return (cs || CATS).filter(function (x) { return x.id === id; })[0] || { id: id, naam: id, kort: '', uit: '' }; };
var toonCat = function (id, cs) { var x = catVanId(id, cs); return x.kort || x.naam; };
// What a colour stands for: the lessons with a strength or skill part when it covers exactly those, otherwise the types that have it.
var kleurUitleg = function (lijst) {
return PALET.map(function (k) { return lijst.filter(function (t) { return t.kl === k[0]; }); }).filter(function (l) { return l.length; }).map(function (l) {
var heel = l.every(function (t) { return krVan(t); }) && lijst.every(function (t) { return !krVan(t) || t.kl === l[0].kl; });
return { kl: l[0].kl, naam: heel ? 'With cycle' : l.map(function (t) { return t.naam; }).join(', '), uit: heel ? 'Your running cycle goes into these classes.' : '' };
});
};
// The description of a type: the coach's own, or else what its category says.
var omschrijf = function (t, cs) { return t.cat ? catVanId(t.cat, cs).uit : ''; };
var uitlegVan = function (t, cs) { return t.uit || omschrijf(t, cs); };
var typeCol = function (naam) { return 'var(--' + typeVan(naam).kl + ')'; };
// Only a lesson that counts is in the rules and the balance, whatever row it stands on.
var teltMee = function (naam) { return !!typeVan(naam).telt; };
// The coach's limit from Setup, Rules: a block fits next to a workout of at most this many minutes.
var BLOK_MIN = 15;
// A block on every lesson skips these categories. A block that names one runs there.
var BLOK_NIET = ['INT'];
// Room for a block: the lesson counts and the longest time of its workout is within the limit. '8–15' is 15.
var ruimte = function (t, min) { var m = /(\d+)\s*$/.exec(t.tijd || ''); return !!t.telt && !!m && +m[1] <= (min == null ? BLOK_MIN : min); };
var krVan = function (t, min) { return ruimte(t, min) && BLOK_NIET.indexOf(t.cat) < 0; };
var metKracht = function (naam) { return krVan(typeVan(naam)); };
var fitIn = function (list, x) { return list.indexOf(x) >= 0 ? x : list[0]; };
var parsePlan = function (label) { if (label === 'Buddy') return { f: 'Buddy', t: 'None' }; if (label === GEEN || TYPEN.some(function (x) { return x.naam === label && !x.telt; })) return { f: 'No focus', t: 'None' }; var p = label.split(' '); return { f: p[1] || 'No focus', t: p[0] }; };
var planLabel = function (f, t) { return f === 'Buddy' ? 'Buddy' : f === 'No focus' ? t : t + ' ' + f; };
// The time domains the coach has a type for in this category.
var tijdFor = function (f) { return TYPEN.filter(function (x) { return x.telt && parsePlan(x.naam).f === f; }).map(function (x) { return x.tijd; }); };
// The coach's limit from Setup, Rules.
var MAX_KEER = 2;
