/* Plans-only app: plan browse, room page with register info, Site Note with room plan snap + photos/videos */
(function () {
  var REG = window.REGISTER_DATA || {};
  function lastLvl() { try { var l = localStorage.getItem('joh_last_level'); if (l && LEVELS.indexOf(l) >= 0) return l; } catch (x) {} return LEVELS.indexOf('00') >= 0 ? '00' : LEVELS[0]; }
  function chip(c) {
    c = String(c || '').trim(); var k = { A: 'ok', B: 'ok', C: 'ok', O: 'info', E: 'bad', D: 'bad', G: 'warn' }[c.charAt(0).toUpperCase()] || 'none';
    return '<span class="cchip ' + k + '">' + esc(c || '–') + '</span>';
  }
  function lnk(t, u) { return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + '</a>' : esc(t); }
  var LIB = window.FINISH_LIB || {};
  function tqCard(x, T) {
    var t = T[x[0]] || {}, ans = t.h || t.r || '';
    return '<div class="card rp-tq"><div class="rp-tq-h">' + lnk(x[0], t.u) + ' <span class="rp-tq-st st-' + esc((t.st || '').split(' ')[0].toLowerCase()) + '">' + esc(t.st || '') + '</span>' + (t.dis ? ' <span class="small">' + esc(t.dis) + '</span>' : '') +
      ((t.lv || []).length ? ' <span class="rp-tq-lv">' + t.lv.map(function (l) { return 'L' + esc(l); }).join(' ') + '</span>' : '') + '</div>' +
      '<div class="rp-tq-s">' + esc(t.s || '') + '</div><div class="rp-tq-why">' + esc(x[1]) + '</div>' +
      (ans ? '<div class="rp-tq-r"><b>Reply:</b> ' + esc(ans) + '</div>' : '') +
      (t.d ? '<details class="small"><summary>Query</summary>' + esc(t.d) + '</details>' : '') + '</div>';
  }
  function tqBlock(r, lv) {
    var T = window.REGISTER_TQ || {}, L = r.tq || [];
    if (!L.length) return '';
    var here = [], all = [], other = [];
    L.forEach(function (x) { var l = (T[x[0]] || {}).lv || []; if (/^Applied to this room/.test(x[1]) || (lv && l.indexOf(lv) >= 0)) here.push(x); else if (!l.length || !lv) all.push(x); else other.push(x); });
    var h = '<h2 class="sec">Technical queries &amp; instructions</h2>';
    if (here.length) h += '<div class="rp-tq-g">Level ' + esc(lv) + '</div><div class="rp-list">' + here.map(function (x) { return tqCard(x, T); }).join('') + '</div>';
    if (all.length) h += '<div class="rp-tq-g">' + (here.length ? 'All levels / no level given' : 'Technical queries') + '</div><div class="rp-list">' + all.map(function (x) { return tqCard(x, T); }).join('') + '</div>';
    if (other.length) h += '<details class="rp-tq-other"><summary>Other levels (' + other.length + ')</summary><div class="rp-list">' + other.map(function (x) { return tqCard(x, T); }).join('') + '</div></details>';
    return h;
  }
  function mm(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function lvlTxt(v) { var a = Math.abs(v) / 1000; return (v < 0 ? '-' : '+') + a.toFixed(3); }
  function htLine(k, part) {
    var H = window.HEIGHTS_DATA && HEIGHTS_DATA[k]; if (!H) return '';
    var d = H[CURLV] || {}, c = d.c || [], t = '';
    if (part === 'c') t = c.length ? 'Ceiling height above FFL: <b>' + c.map(mm).join(' / ') + ' mm</b>' : '';
    else if (part === 'w') t = c.length ? 'Wall height: <b>' + (c.length > 1 ? mm(c[0]) + ' – ' + mm(c[c.length - 1]) : mm(c[0])) + ' mm</b> from FFL up to the ceiling' : '';
    else if (part === 'f') {
      var a = [];
      if (d.ffl != null) a.push('FFL <b>' + lvlTxt(d.ffl) + '</b>');
      if (H.f && H.f.length) a.push('Thickness FFL to slab: <b>' + H.f.map(function (x) { return x[1] + ' mm</b> (' + esc(x[0]) + ')'; }).join(' · <b>'));
      t = a.join(' · ');
    }
    return t ? '<div class="rp-ht">' + t + '</div>' : '';
  }
  function finBlock(label, ifc, ids, k, part) {
    var h = '<div class="card rp-fin"><div class="rp-fin-h"><span class="rp-fin-lab">' + esc(label) + '</span>' + (ifc ? (/^As similar function finishing/.test(ifc) ? '<span class="rp-sim">As similar function finishing</span><span class="small">' + esc(ifc.replace(/^As similar function finishing – /, '')) + '</span>' : /^TQ-/.test(ifc) ? '<span class="rp-tqsrc">' + esc(ifc) + '</span>' : '<span class="small">' + esc(ifc) + '</span>') : '') + '</div>' + htLine(k, part);
    (ids || []).forEach(function (id) {
      var f = LIB[id]; if (!f) return;
      h += '<div class="rp-sys"><div class="rp-sys-t"><b>' + esc(f.code) + '</b> ' + esc(f.t) + '</div>';
      if (f.m.length) h += '<div class="rp-mts">' + f.m.map(function (m) {
        var ok = /^Approved/.test(m.s);
        return '<span class="rp-mt ' + (ok ? 'ok' : 'tbc') + '">' + (m.u ? '<a href="' + esc(m.u) + '" target="_blank" rel="noopener">' + esc(m.c) + '</a>' : esc(m.c)) + ' · ' + esc(m.d) + ' – <i>' + esc(m.s) + '</i></span>';
      }).join('') + '</div>';
      h += '<ol class="rp-layers">' + f.l.slice().reverse().map(function (l, i) { return '<li class="' + (i === 0 ? 'top' : '') + '">' + esc(l) + '</li>'; }).join('') + '</ol>';
      if (f.n) h += '<div class="small rp-note">' + esc(f.n) + '</div>';
      h += '</div>';
    });
    if (!ids || !ids.length) h += '<div class="rp-gap">Not on drawings or Room Finishes Schedule · RFI</div>';
    if (k) {
      var v = getProg(k, part);
      h += '<div class="rp-prog"><div class="rp-prog-h"><span>Site progress</span><b id="pg-' + part + '">' + v + '%</b></div>' +
        '<input type="range" min="0" max="100" step="5" value="' + v + '" style="--p:' + v + '%" oninput="RoomPage.setProg(\'' + esc(k) + '\',\'' + part + '\',this)"></div>';
      if (window.RoomStatus && !window.Cloud) h += RoomStatus.block(k, part);
    }
    return h + '</div>';
  }
  function progAll() { try { return JSON.parse(localStorage.getItem('ope_prog') || '{}'); } catch (x) { return {}; } }
  function getProg(k, part) { if (window.Cloud && Cloud.prog && Cloud.prog(k)) return Cloud.prog(k)[part] || 0; if (window.RoomStatus && RoomStatus.prog(k) && RoomStatus.prog(k)[part] != null) return RoomStatus.prog(k)[part]; var a = progAll(); return (a[k] && a[k][part]) || 0; }
  function partOf(k) { var p = k.charAt(0); return /^[1-5]$/.test(p) ? '00' + p : ROOMS[k] && ROOMS[k].zone || ''; }

  /* ---------- routing: plans only ---------- */
  window.route = function () {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean).map(decodeURIComponent);
    window.scrollTo(0, 0);
    if (window.showSearch) showSearch(false);
    if (parts[0] === 'room' && parts[1]) return openRoom(parts[1], parts[2] && parts[2].charAt(0) === '@' ? parts[2].slice(1) : null);
    if (parts[0] === 'story' && parts[1] && window.Storyboard) return Storyboard.open(parts[1]);
    if (parts[0] === 'hd' && window.HD) return HD.page(parts[1], parts[2] || lastLvl(), parts[3] || '');
    var lv = parts[0] === 'plan' && parts[1] ? parts[1] : lastLvl();
    try { localStorage.setItem('joh_last_level', lv); } catch (x) {}
    openPlanBrowse(lv);
  };

  window.openPlanBrowse = function (level) {
    if (LEVELS.indexOf(level) < 0) level = LEVELS[0];
    var h = (window.Search ? Search.bar(level) : '') + '<div class="levelpicker">';
    LEVELS.forEach(function (l) { h += '<button class="' + (l === level ? 'active' : '') + '" onclick="location.hash=\'#/plan/' + l + '\'">Level ' + l + '</button>'; });
    h += '</div>';
    h += '<div class="planwrap" id="pvb"><canvas></canvas><div class="dotlayer" style="position:absolute;inset:0;pointer-events:none"></div>' +
      '<div id="pvlvl">LEVEL ' + esc(level) + '</div><div class="pvstat-el" id="pvstat"></div>' + '</div>';
    h += '<p class="small rp-hint">Tap a room point to open the room.</p>';
    app.innerHTML = h;
    document.querySelector('#pvb .dotlayer').style.pointerEvents = 'auto';
    if (window.Search) Search.mountBar();
    Viewer.openBrowse(level, 'pvb', function (roomId) { var r = ROOMS[roomId] || {}; location.hash = '#/room/' + encodeURIComponent(roomId) + (r.baseLevel !== level ? '/@' + level : ''); });
  };

  /* ---------- room page ---------- */
  var CURLV = null;
  function levelsOf(d) { var L = d.posL ? Object.keys(d.posL) : []; if (d.baseLevel && L.indexOf(d.baseLevel) < 0) L.unshift(d.baseLevel); return LEVELS.filter(function (l) { return L.indexOf(l) >= 0; }); }
  window.openRoom = function (k, lv) {
    var d = ROOMS[k]; if (!d) { app.innerHTML = '<div class="emptystate">Room not found.</div>'; return; }
    var LVS = levelsOf(d); if (!lv || LVS.indexOf(lv) < 0) lv = d.baseLevel; CURLV = lv;
    var r = REG[k] || null, g = window.Grid && Grid.ofRoom(k);
    var h = '<div class="rtop"><button class="btn ghost" onclick="location.hash=\'#/plan/' + esc(lv) + '\'">←</button>' +
      '<div class="rhead"><div class="rn">' + esc(k) + '</div><div class="rt">' + esc((r && r.ifc.n) || d.name || '') + '</div>' +
      '<div class="small">Level ' + esc(lv) + (lv !== d.baseLevel ? ' (from Level ' + esc(d.baseLevel) + ')' : '') + ' · Part ' + esc(partOf(k)) + (g ? ' · Grid ' + esc(g.text) : '') + (d.area ? ' · ' + d.area + ' m²' : '') + '</div>' +
      (LVS.length > 1 ? '<div class="rp-lvls">' + LVS.map(function (l) { return '<button class="' + (l === lv ? 'on' : '') + '" onclick="location.replace(\'#/room/' + encodeURIComponent(k) + '/@' + l + '\')">' + esc(l) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="rp-topbtns"><button class="btn ghost rp-notebtn" onclick="RoomPage.openNote(\'' + esc(k) + '\')">Note</button>' +
      '<button class="btn brass rp-stbtn" onclick="location.hash=\'#/story/' + esc(k) + '\'">Status</button></div></div>';
    h += '<div class="hero small-hero rp-plan">';
    if (d.pos || (d.posL && d.posL[lv])) h += '<div class="frame" id="pv"><canvas></canvas><div class="dotlayer mini" style="position:absolute;inset:0"></div><div class="mk"></div><div id="pvlvl">LEVEL ' + esc(lv) + '</div><div class="pvstat-el" id="pvstat">loading…</div>' +
      '<div id="pvctl"><button onclick="Viewer.zoomBy(1.4)">+</button><button onclick="Viewer.zoomBy(0.72)">−</button><button onclick="Viewer.centerRoom()">◎</button></div></div>';
    else h += '<div class="frame rp-noloc">Location not yet mapped on the Level ' + esc(lv) + ' plan.</div>';
    h += '</div>';
    if (window.HD) h += '<div class="rp-res"><span class="small">Drawings – opens on this room:</span>' + HD.chips(lv, d.custom ? '' : k) + '</div>';

    if (r) {
      h += '<div class="rp-scope"><span>Sub-contractor</span><b>' + esc(r.sc) + '</b></div>';
      h += '<h2 class="sec">Finishes – approved materials &amp; build-up</h2>' + finBlock('Walls', r.ifc.w, r.fx && r.fx.w, k, 'w') + finBlock('Floor', r.ifc.f, r.fx && r.fx.f, k, 'f') + finBlock('Ceiling', r.ifc.c, r.fx && r.fx.c, k, 'c');
      h += tqBlock(r, lv);
      if (r.dr.length) {
        h += '<h2 class="sec">Doors</h2><div class="rp-list">';
        r.dr.forEach(function (x) { h += '<div class="card rp-item"><b>' + esc(x.tag) + ' · ' + esc(x.type) + '</b><span>' + esc([x.fire, x.ac, x.size, x.th].filter(Boolean).join(' · ')) + '</span>' + (x.fin ? '<span class="small">' + esc(x.fin) + '</span>' : '') + (x.hw ? '<span class="small">' + esc(x.hw) + '</span>' : '') + '</div>'; });
        h += '</div>';
      }
      var sdTbl = function (L) { return '<div class="rp-tbl card"><table><tbody>' + L.map(function (s) { return '<tr><td>' + lnk(s.no, s.u) + '<div class="small">' + esc(s.t) + '</div></td><td>' + chip(s.c) + '</td></tr>'; }).join('') + '</tbody></table></div>'; };
      var multi = LVS.length > 1, sdHere = lv === d.baseLevel ? r.sd : ((r.sdL || {})[lv] || []);
      h += '<h2 class="sec">Shop drawings &amp; approvals' + (multi ? ' – Level ' + esc(lv) : '') + '</h2>';
      h += sdHere.length ? sdTbl(sdHere) : '<div class="card small rp-pad">No shop drawing found in the register for this room' + (multi ? ' at Level ' + esc(lv) : '') + '.</div>';
      if (multi) {
        var oth = LVS.filter(function (l) { return l !== lv && (l === d.baseLevel ? r.sd.length : ((r.sdL || {})[l] || []).length); });
        if (oth.length) h += '<details class="rp-tq-other"><summary>Other levels (' + oth.map(function (l) { return 'L' + l; }).join(', ') + ')</summary>' + oth.map(function (l) { return '<div class="rp-tq-g">Level ' + esc(l) + '</div>' + sdTbl(l === d.baseLevel ? r.sd : r.sdL[l]); }).join('') + '</details>';
      }
      if (window.RoomDocs) h += RoomDocs.html(k, lv, { skip: r.sd.concat((r.sdL || {})[lv] || []).map(function (s) { return s.no; }).concat((r.tq || []).map(function (x) { return x[0]; })) });
      if (r.it.length) {
        h += '<h2 class="sec">Furniture, equipment &amp; fit-out</h2><div class="rp-list">';
        r.it.forEach(function (x) { h += '<div class="card rp-item"><b>' + esc(x.tag) + ' – ' + esc(x.pk) + '</b><span>' + esc(x.d) + '</span>' + (x.f ? '<span class="small">' + esc(x.f) + '</span>' : '') + (x.mts ? '<span class="small">' + esc(x.mts) + '</span>' : '') + '</div>'; });
        h += '</div>';
      }
      if (r.mt.length) {
        h += '<h2 class="sec">Materials (MTS)</h2><div class="rp-tbl card"><table><tbody>';
        r.mt.forEach(function (m) { h += '<tr><td>' + lnk(m.c, m.u) + '</td><td>' + esc(m.m) + (m.p ? ' – ' + esc(m.p) : '') + '</td></tr>'; });
        h += '</tbody></table></div>';
      }
    } else {
      h += '<h2 class="sec">Room info</h2><table class="kv card"><tbody>' + row2('Room name', d.name) + row2('Zone', d.zone) + row2('Function', d.function) + '</tbody></table>';
    }

    /* Site Note (popup) + room photos */
    h += '<div class="rp-wa" hidden></div>';
    h += '<button class="btn ghost rp-status" onclick="location.hash=\'#/story/' + esc(k) + '\'">📊 Status – room storyboard</button>' +
      '<button class="btn ghost rp-status" style="margin-top:-14px" onclick="askClaude(\'' + esc(k) + '\')">Ask in the project chat</button>';
    app.innerHTML = h;
    if (d.pos || (d.posL && d.posL[lv])) Viewer.openRoom(k, 'pv', lv, function (id) { var r2 = ROOMS[id] || {}; location.hash = '#/room/' + encodeURIComponent(id) + (r2.baseLevel !== lv ? '/@' + lv : ''); });
    SNAP = null; ADDED = [];
    if (window.RoomStatus && !window.Cloud) RoomStatus.mount(k);
    try { localStorage.setItem('joh_cur_room', JSON.stringify({ id: k, t: Date.now() })); } catch (x) {}
    if (window.Cloud && Cloud.onRoom) Cloud.onRoom(k);
  };

  function waText(k, note) {
    var d = ROOMS[k] || {}, r = REG[k], g = window.Grid && Grid.ofRoom(k), L = [];
    L.push('#OPE ' + k + ' | ' + ((r && r.ifc.n) || d.name || ''));
    L.push('Level ' + (CURLV || d.baseLevel || '') + ' · Part ' + partOf(k) + (g ? ' · Grid ' + g.text : ''));
    if (r && r.sc) L.push('Sub-contractor: ' + r.sc);
    if (note) { L.push(''); L.push(note); }
    return L.join('\n');
  }
  var SNAP = null, ADDED = [];
  function labelled(k) {
    var c = Viewer.snapshot && Viewer.snapshot(); if (!c) return null;
    var d = ROOMS[k] || {}, r = REG[k], sc = Math.max(1, c.width / 800), band = Math.round(70 * sc);
    var o = document.createElement('canvas'); o.width = c.width; o.height = c.height + band;
    var x = o.getContext('2d'); x.fillStyle = '#1E2A33'; x.fillRect(0, 0, o.width, band); x.drawImage(c, 0, band);
    x.fillStyle = '#fff'; x.font = 'bold ' + Math.round(26 * sc) + 'px Arial'; x.textBaseline = 'middle';
    x.fillText(k + '  –  ' + ((r && r.ifc.n) || d.name || ''), 16 * sc, band * 0.38);
    x.font = Math.round(15 * sc) + 'px Arial'; x.fillStyle = '#D9C9A8';
    x.fillText('Jeddah Opera House · Level ' + (CURLV || d.baseLevel || '') + ' · Part ' + partOf(k) + ' · ' + new Date().toLocaleDateString('en-GB'), 16 * sc, band * 0.76);
    return o;
  }
  function planBlob(k) {
    return new Promise(function (res) {
      if (SNAP) return res(SNAP);
      try { var c = labelled(k); if (!c) return res(null); c.toBlob(function (b) { SNAP = b; res(b); }, 'image/jpeg', 0.9); } catch (e) { res(null); }
    });
  }
  function msg(t) { var e = document.getElementById('wa-msg'); if (e) e.textContent = t; }

  window.RoomPage = {
    level: function () { return CURLV; },
    labelled: function (k) { return labelled(k); },
    added: function () { return ADDED.slice(); },
    clear: function () { ADDED = []; SNAP = null; },
    setProg: function (k, part, el) {
      var a = progAll(); a[k] = a[k] || {}; a[k][part] = +el.value; a[k].t = Date.now();
      try { localStorage.setItem('ope_prog', JSON.stringify(a)); } catch (x) {}
      el.style.setProperty('--p', el.value + '%'); var b = document.getElementById('pg-' + part); if (b) b.textContent = el.value + '%';
      if (window.Cloud && Cloud.saveProg) Cloud.saveProg(k, part, +el.value);
      else if (window.RoomStatus) RoomStatus.saveProg(k, part, +el.value);
    },
    snap: function (k) {
      SNAP = null;
      planBlob(k).then(function (b) {
        var e = document.getElementById('sn-snap');
        if (!b) { e.innerHTML = '<div class="small">Plan not ready – wait for it to load and try again.</div>'; return; }
        e.innerHTML = '<img src="' + URL.createObjectURL(b) + '" alt="Room ' + esc(k) + ' on plan">';
      });
    },
    openNote: function (k) {
      var m = document.getElementById('sn-modal'); if (m) m.remove();
      var d = ROOMS[k] || {}, r = REG[k];
      document.body.insertAdjacentHTML('beforeend', '<div id="sn-modal" class="sn-modal" role="dialog" aria-modal="true" aria-label="Note"><div class="sn-box">' +
        '<div class="sn-head"><div><b>' + esc(k) + '</b> ' + esc((r && r.ifc.n) || d.name || '') + '</div><button class="btn ghost" onclick="RoomPage.closeNote()" aria-label="Close">✕</button></div>' +
        '<div id="sn-snap" class="rp-snap"><div class="small">Preparing the room snap…</div></div>' +
        '<div class="sn-btns"><label class="btn ghost">📷 Photo<input id="sn-cam" type="file" accept="image/*" capture="environment" hidden></label>' +
        '<label class="btn ghost">🎥 Video<input id="sn-vid" type="file" accept="video/*" capture="environment" hidden></label>' +
        '<label class="btn ghost">🖼 Gallery<input id="sn-gal" type="file" accept="image/*,video/*" multiple hidden></label></div>' +
        '<div id="wa-thumbs" class="rp-thumbs"></div>' +
        '<textarea id="wa-note" rows="3" placeholder="Comment…"></textarea>' +
        '<button id="sn-send" class="btn brass sc-big" onclick="RoomPage.sendWA(\'' + esc(k) + '\')">Send</button><div id="wa-msg" class="small"></div></div></div>');
      ADDED = []; SNAP = null;
      ['sn-cam', 'sn-vid', 'sn-gal'].forEach(function (id) {
        var fi = document.getElementById(id);
        fi.addEventListener('change', function () {
          ADDED = ADDED.concat(Array.prototype.slice.call(fi.files)); fi.value = '';
          var t = document.getElementById('wa-thumbs'); t.innerHTML = '';
          ADDED.forEach(function (f, i) {
            var u = URL.createObjectURL(f);
            t.insertAdjacentHTML('beforeend', '<span class="sn-th">' + (f.type.indexOf('video') === 0 ? '<video src="' + u + '" muted></video>' : '<img src="' + u + '" alt="">') + '<button onclick="RoomPage.dropMedia(' + i + ')" aria-label="Remove">✕</button></span>');
          });
        });
      });
      planBlob(k).then(function (b) { var e = document.getElementById('sn-snap'); if (e) e.innerHTML = b ? '<img src="' + URL.createObjectURL(b) + '" alt="Room ' + esc(k) + ' on plan">' : '<div class="small">Plan not ready.</div>'; });
    },
    closeNote: function () { var m = document.getElementById('sn-modal'); if (m) m.remove(); },
    dropMedia: function (i) {
      ADDED.splice(i, 1); var t = document.getElementById('wa-thumbs'); t.innerHTML = '';
      ADDED.forEach(function (f, j) { var u = URL.createObjectURL(f); t.insertAdjacentHTML('beforeend', '<span class="sn-th">' + (f.type.indexOf('video') === 0 ? '<video src="' + u + '" muted></video>' : '<img src="' + u + '" alt="">') + '<button onclick="RoomPage.dropMedia(' + j + ')" aria-label="Remove">✕</button></span>'); });
    },
    sendWA: function (k) {
      if (window.Cloud && Cloud.saveNote) return Cloud.saveNote(k);
      var note = (document.getElementById('wa-note').value || '').trim();
      var text = waText(k, note);
      var picked = ADDED.slice();
      planBlob(k).then(function (b) {
        var files = picked.slice();
        if (b) files.unshift(new File([b], 'Room_' + k + '_plan.jpg', { type: 'image/jpeg' }));
        var data = { text: text, files: files };
        if (files.length && navigator.canShare && navigator.canShare({ files: files })) {
          navigator.share(data).then(function () { msg('Sent.'); setTimeout(RoomPage.closeNote, 800); }, function (e) { if (e && e.name !== 'AbortError') msg('Sharing failed: ' + e.message); });
          return;
        }
        if (!files.length && navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
        /* desktop fallback: download the plan and open WhatsApp with the text */
        if (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Room_' + k + '_plan.jpg'; document.body.appendChild(a); a.click(); a.remove(); }
        window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
        msg(files.length ? 'WhatsApp opened with the text. The plan image was downloaded – attach it and your photos in WhatsApp.' : 'WhatsApp opened with the room details.');
      });
    }
  };
  if (window.ROOMS && Object.keys(ROOMS).length) route();
})();
