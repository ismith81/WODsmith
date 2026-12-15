var FOCUS_WEEK = ['LBS', 'UBS', 'GYM', 'OLY', 'INT'];
var FOCUS_ALL = FOCUS_WEEK.concat(['Buddy', 'Geen focus']);
var tijdFor = function (f) { return f === 'INT' ? ['0–3'] : f === 'Buddy' ? ['Geen'] : ['3–8', '8–15', '15–25', '25–45']; };
var opbouwFor = function (f) { return f === 'INT' ? ['Intervallen', 'Kracht/Skill + intervallen'] : f === 'Buddy' ? ['Partner-WOD'] : ['Kracht/Skill + WOD', 'Alleen WOD']; };
var fitIn = function (list, x) { return list.indexOf(x) >= 0 ? x : list[0]; };
var parsePlan = function (label) { if (label === 'Buddy') return { f: 'Buddy', t: 'Geen' }; var p = label.split(' '); return { f: p[1] || 'Geen focus', t: p[0] }; };
var planLabel = function (f, t) { return f === 'Buddy' ? 'Buddy' : f === 'Geen focus' ? t : t + ' ' + f; };
var planCol = function (t, weekend) { return weekend ? 'var(--wk)' : t === '0–3' ? 'var(--int)' : (t === '15–25' || t === '25–45') ? 'var(--lang)' : 'var(--kort)'; };
var planHint = function (f) { return f === 'INT' ? 'INT is altijd 0–3.' : f === 'Buddy' ? 'Buddy heeft geen vast tijdsdomein.' : '0–3 hoort bij INT.'; };
var optsOf = function (list) { return list.map(function (x) { return { v: x }; }); };
// The coach's limit from Opzet, Regels.
var MAX_KEER = 2;
