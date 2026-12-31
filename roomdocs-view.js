/* ID wall-coordination batch + MEP / ELV / red-line / coordination documents of a room (data: roomdocs.js) */
window.RoomDocs = (function () {
  var ID = window.ROOM_ID || {}, LIB = window.ROOM_DOC_LIB || {}, RD = window.ROOM_DOCS || {}, PL = window.PART_DOCS || {}, META = window.ROOM_ID_META || {};
  var MEAN = { A: 'Approved', B: 'Approved with comments', C: 'No objection', D: 'Rejected', E: 'Revise & resubmit', G: 'Approved with comments – resubmit', R: 'Returned' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lnk(t, u) { return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + '</a>' : esc(t); }
  function kind(c) { if (/^closed/i.test(c || '')) return 'ok'; if (/^(open|comment|return|under|archived)/i.test(c || '')) return 'warn'; return { A: 'ok', B: 'ok', C: 'ok', D: 'bad', E: 'bad', R: 'bad', G: 'warn' }[(c || '').charAt(0)] || 'none'; }
  function chip(c, sb) { return '<span class="' + (sb ? 'sbc ' : 'cchip ') + kind(c) + '">' + esc(c || '–') + '</span>'; }
  function status(e) {
    if (e.x) return 'Room excluded from this submission';
    if (e.tr) return e.c ? 'Code ' + e.c + ' – ' + (MEAN[e.c] || '') : 'With JCDC – no reply yet';
    return (e.s || 'No status') + (e.src ? ' (clearance tracker)' : ' – not submitted to JCDC');
  }
  function rowId(e, sb) {
    var c = e.x ? '' : e.c;
    return '<tr><td><b>' + esc(/^B\d/.test(e.b) ? 'Batch ' + e.b.slice(1) : e.b || 'No batch number') + '</b>' + (sb && c ? ' ' + chip(c, sb) : '') + '<div>' + esc(status(e)) + '</div>' +
      '<div class="small sbs">Coordination drawing: ' + (e.d ? lnk(e.d, e.u) : 'not issued') + (e.tr ? ' · ' + esc(e.tr) : '') + '</div>' +
      (e.n ? '<div class="small sbs">' + esc(e.n) + '</div>' : '') + '</td>' + (sb ? '' : '<td>' + chip(c) + '</td>') + '</tr>';
  }
  function tbl(rows, sb) { return (sb ? '<div class="sbtbl">' : '<div class="rp-tbl card">') + '<table>' + '<tbody>' + rows + '</tbody></table></div>'; }
  function docRow(no, sb) { var d = LIB[no]; return d ? '<tr><td>' + lnk(no, d.u) + (sb && d.c ? ' ' + chip(d.c, sb) : '') + (d.t && d.t !== no ? '<div class="small sbs">' + esc(d.t) + '</div>' : '') + '</td>' + (sb ? '' : '<td>' + chip(d.c) + '</td>') + '</tr>' : ''; }
  function groups(list) { var g = {}, o = []; list.forEach(function (n) { var d = LIB[n]; if (!d) return; if (!g[d.g]) { g[d.g] = []; o.push(d.g); } g[d.g].push(n); }); return o.sort().map(function (k) { return [k, g[k]]; }); }
  function partKeys(k, lv) { return [k.charAt(0) + '|' + lv]; }
  function html(k, lv, o) {
    var sb = !!(o && o.sb), H = sb ? function (t) { return '<h2>' + t + '</h2>'; } : function (t) { return '<h2 class="sec">' + t + '</h2>'; };
    var W = function (x) { return sb ? '<section>' + x + '</section>' : x; };
    var L = ID[k] || [], h = '';
    h += W(H('ID wall coordination') + (L.length ? tbl(L.map(function (e) { return rowId(e, sb); }).join(''), sb) : '<div class="' + (sb ? 'sbna' : 'card small rp-pad') + '">No ID batch assigned to this room.</div>') +
      '<div class="small sbs">' + esc(META.src || '') + '</div>');
    var shown = {}; L.forEach(function (e) { if (e.d) shown[e.d] = 1; }); ((o && o.skip) || []).forEach(function (n) { shown[n] = 1; });
    var docs = (RD[k] || []).filter(function (n) { return !shown[n]; });
    if (docs.length) h += W(H('MEP, ELV &amp; other drawings') + groups(docs).map(function (g) { return '<div class="rp-tq-g sbs">' + esc(g[0]) + '</div>' + tbl(g[1].map(function (n) { return docRow(n, sb); }).join(''), sb); }).join(''));
    var pl = []; partKeys(k, lv).forEach(function (q) { (PL[q] || []).forEach(function (n) { if (!shown[n]) pl.push(n); }); });
    if (pl.length && !sb) h += '<details class="rp-tq-other"><summary>Part ' + esc(k.charAt(0)) + ' – Level ' + esc(lv) + ' drawings without room numbers (' + pl.length + ')</summary>' + groups(pl).map(function (g) { return '<div class="rp-tq-g">' + esc(g[0]) + '</div>' + tbl(g[1].map(function (n) { return docRow(n); }).join('')); }).join('') + '</details>';
    return h;
  }
  function actions(k) {
    return (ID[k] || []).filter(function (e) { return !e.x && /^[DEGR]/.test(e.c || ''); }).map(function (e) { return 'Resubmit ID batch ' + e.b + ' (' + e.tr + ', Code ' + e.c + ')'; });
  }
  return { html: html, actions: actions, id: function (k) { return ID[k] || []; } };
})();
