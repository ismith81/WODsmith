// Events: what comes back every year on a day, before the rotation. A day is a fixed date or a holiday whose date moves; every year works out its own dates.
// Shared by Setup (the list) and the week (the reminders in the bell).
var EVSOORT = ['Closed', 'Workout', 'Note'], EVMAAND = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var EVDAG = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], EVKORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Easter Sunday by the Gregorian rule; the other moving holidays count from it.
var pasen = function (j) {
var a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mnd = Math.floor((h + l - 7 * m + 114) / 31), dag = ((h + l - 7 * m + 114) % 31) + 1;
return new Date(j, mnd - 1, dag);
};
var naPasen = function (n) { return function (j) { var p = pasen(j); return new Date(j, p.getMonth(), p.getDate() + n); }; };
var vast = function (d, m) { return function (j) { return new Date(j, m - 1, d); }; };
var FEEST = [['New Year’s Day', vast(1, 1)], ['Good Friday', naPasen(-2)], ['Easter Sunday', naPasen(0)], ['Easter Monday', naPasen(1)], ['King’s Day', vast(27, 4)], ['Ascension Day', naPasen(39)], ['Whit Sunday', naPasen(49)], ['Whit Monday', naPasen(50)], ['Christmas Day', vast(25, 12)], ['Boxing Day', vast(26, 12)]];
var EVDATA = [
{ id: 'e1', feest: 'New Year’s Day', soort: 'Closed', wat: '' },
{ id: 'e2', feest: 'Easter Monday', soort: 'Closed', wat: '' },
{ id: 'e3', feest: 'King’s Day', soort: 'Closed', wat: '' },
{ id: 'e4', feest: 'Ascension Day', soort: 'Workout', wat: 'MURPH' },
{ id: 'e5', feest: 'Whit Monday', soort: 'Closed', wat: '' },
{ id: 'e6', d: 1, m: 12, soort: 'Note', wat: 'Share the Christmas schedule with the coaches' },
{ id: 'e7', feest: 'Christmas Day', soort: 'Closed', wat: '' },
{ id: 'e8', feest: 'Boxing Day', soort: 'Closed', wat: '' }
];
var evDatum = function (x, j) { if (x.feest) { var f = FEEST.filter(function (y) { return y[0] === x.feest; })[0]; return f ? f[1](j) : null; } return new Date(j, (x.m || 1) - 1, x.d || 1); };
var evWanneer = function (x) { return x.feest || (x.d + ' ' + EVMAAND[(x.m || 1) - 1]); };
var evOpDag = function (dt) { return EVDAG[dt.getDay()] + ' ' + dt.getDate() + ' ' + EVKORT[dt.getMonth()]; };
var evWat = function (x) { return x.soort === 'Closed' ? 'Closed' : x.soort === 'Workout' ? 'Workout: ' + (x.wat || 'not picked yet') : x.wat || 'A note without text'; };
// Workouts that come back on a fixed day are events too, read-only here.
var evVanWods = function (wods) { return wods.filter(function (w) { return w.jaar; }).map(function (w) { return { id: 'w:' + w.naam, d: w.jaar.d, m: w.jaar.m, soort: 'Workout', wat: w.naam, uitWods: true }; }); };
