// Export, the same window in Week and Year: an image, a CSV file, or an Excel file with one sheet per week.
// The screen gives exBron: the title, the file name, the drawing, and one sheet per week.
var ex = s.exp || {}, exVorm = ex.vorm || 'beeld', zetEx = function (o) { return () => set({ exp: Object.assign({ vorm: exVorm }, o, { msg: o.msg || '' }) }); };
v.expOpen = menu === 'export'; v.openExp = () => set({ menu: 'export', exp: {} }); v.dlgRef = focusDlg; v.sluit = () => set({ menu: null });
v.exBeeld = exVorm === 'beeld'; v.exCsv = exVorm === 'csv'; v.exXls = exVorm === 'xls';
v.segBeeld = v.exBeeld ? 'on' : ''; v.segCsv = v.exCsv ? 'on' : ''; v.segXls = v.exXls ? 'on' : ''; v.naarBeeld = zetEx({ vorm: 'beeld' }); v.naarCsv = zetEx({ vorm: 'csv' }); v.naarXls = zetEx({ vorm: 'xls' });
v.exMsg = ex.msg || ''; v.exTitel = ''; v.exText = ''; v.exKop = []; v.exRijen = []; v.exBladen = []; v.exXlsNote = ''; v.exRef = () => {}; v.exKopie = () => {}; v.exDown = () => {};
if (v.expOpen) {
var E = exBron(), nb = E.bladen.length, cel = function (t) { t = '' + t; return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
var csv = [['Week'].concat(E.kop)].concat(E.bladen.reduce(function (a, b) { return a.concat(b.rijen.map(function (r) { return [b.wk].concat(r); })); }, [])).map(function (r) { return r.map(cel).join(','); }).join('\n');
v.exTitel = E.titel; v.exText = csv;
// The Excel preview shows the first sheet and names the others.
v.exKop = E.kop.map(function (t) { return { t: t }; }); v.exRijen = E.bladen[0].rijen.map(function (r) { return { c: r.map(function (t) { return { t: t }; }) }; });
v.exBladen = E.bladen.slice(0, 8).map(function (b, i) { return { naam: 'Week ' + b.wk, cls: i ? '' : 'on' }; }).concat(nb > 8 ? [{ naam: 'and ' + (nb - 8) + ' more', cls: '' }] : []);
v.exXlsNote = nb === 1 ? 'One sheet, Week ' + E.bladen[0].wk + '.' : 'One sheet per week, ' + nb + ' sheets. This is the first one.';
v.exRef = function (el) { if (el) E.teken(el); };
var klaar = function (goed, fout, werk) { var ok = zetEx({ msg: goed }), nee = zetEx({ msg: fout }); try { werk().then(ok, nee); } catch (e) { nee(); } };
var beeld = function () { return new Promise(function (ok) { document.querySelector('.exc').toBlob(ok, 'image/png'); }); };
var bewaar = function (b, naam) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = naam; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); };
v.exKopie = () => klaar('Image copied. Paste it in your message.', 'Copying is blocked here. Right-click the image to copy it.', function () { return navigator.clipboard.write([new ClipboardItem({ 'image/png': beeld() })]); });
// shortcut: the design writes no Excel file, because an xlsx file is a zip and the design has no library for it; write it when the planner is built.
v.exDown = () => v.exXls ? zetEx({ msg: 'The design does not write the Excel file yet. ' + E.naam + '.xlsx gets ' + (nb === 1 ? 'one sheet.' : nb + ' sheets, one per week.') })()
: v.exCsv ? klaar(E.naam + '.csv downloaded.', 'Downloading is blocked here. Click in the text and press Ctrl+A and Ctrl+C.', function () { bewaar(new Blob(['\ufeff' + csv], { type: 'text/csv' }), E.naam + '.csv'); return Promise.resolve(); })
: klaar(E.naam + '.png downloaded.', 'Downloading is blocked here. Right-click the image to save it.', function () { return beeld().then(function (b) { bewaar(b, E.naam + '.png'); }); });
}
