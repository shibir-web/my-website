/* ============================================================
   ads.js — অ্যাডমিন-নিয়ন্ত্রিত বিজ্ঞাপন সিস্টেম
   অ্যাডমিন সাইটে লগইন করলে "📢 বিজ্ঞাপন" বাটন পাবেন; সেখান থেকে ছবি দিয়ে
   বিজ্ঞাপন যোগ / বন্ধ / মুছুন। কোড বদলাতে হবে না।
   ============================================================ */
var AD_SETTINGS = {
  adminEmail: "tanvirahmedsifat8@gmail.com", // শুধু এই ইমেইল বিজ্ঞাপন নিয়ন্ত্রণ করতে পারবে
  delaySeconds: 3,       // লগইনের কত সেকেন্ড পর বিজ্ঞাপন আসবে
  rotateSeconds: 6       // কত সেকেন্ড পর পরের বিজ্ঞাপন
};

(function () {
  if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) return;
  var auth = firebase.auth(), db = firebase.firestore(), col = db.collection('ads');
  var ads = [], idx = 0, timer = null, started = false, unsub = null, closed = false, isAdmin = false;
  try { closed = !!sessionStorage.getItem('myAdOff'); } catch (e) {}

  /* ---------- স্টাইল ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#myAd{position:fixed;left:0;right:0;bottom:0;z-index:9990;display:none;justify-content:center;padding:6px 8px;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}' +
    '#myAd .box{position:relative;max-width:728px;width:100%}#myAd a{display:block}' +
    '#myAd img{width:100%;max-height:90px;object-fit:contain;border-radius:8px;display:block;background:#fff}' +
    '#myAd .tag{position:absolute;left:4px;top:4px;font:10px sans-serif;background:rgba(0,0,0,.65);color:#fff;padding:1px 5px;border-radius:4px}' +
    '#myAd .x{position:absolute;right:4px;top:4px;width:22px;height:22px;border:0;border-radius:50%;background:rgba(0,0,0,.7);color:#fff;font-size:14px;line-height:22px;cursor:pointer;padding:0}' +
    '#adFab{position:fixed;right:12px;bottom:190px;z-index:9995;display:none;border:0;border-radius:99px;padding:10px 16px;background:#0B6B3A;color:#fff;font:600 14px sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer}' +
    '#adPanel{position:fixed;inset:0;z-index:9999;display:none;background:rgba(0,0,0,.6);align-items:flex-start;justify-content:center;overflow:auto;padding:16px}' +
    '#adPanel .card{background:#fff;color:#173327;width:100%;max-width:520px;border-radius:16px;padding:16px;font:15px/1.5 sans-serif}' +
    '#adPanel h3{margin:0 0 10px;font-size:18px}#adPanel label{display:block;margin:10px 0 3px;font-size:13px;color:#555}' +
    '#adPanel input[type=text],#adPanel input[type=url],#adPanel input[type=date]{width:100%;padding:9px;border:1px solid #bbb;border-radius:8px;font:inherit}' +
    '#adPanel button{font:inherit;cursor:pointer}#adPanel .btn{border:0;border-radius:99px;padding:9px 18px;background:#0B6B3A;color:#fff;font-weight:600}' +
    '#adPanel .btn2{border:1px solid #bbb;border-radius:99px;padding:6px 12px;background:#fff;color:#173327;font-size:13px}' +
    '#adPanel .row{display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px solid #e3e3e3}' +
    '#adPanel .row img{width:110px;height:34px;object-fit:contain;background:#eee;border-radius:4px;flex:none}' +
    '#adPanel .row .meta{flex:1;min-width:0;font-size:12px;color:#555;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#adPanel .on{color:#0B6B3A;font-weight:700}#adPanel .off{color:#b00020;font-weight:700}#adMsg{font-size:13px;margin-top:8px;min-height:18px}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.id = 'myAd';
  box.innerHTML = '<div class="box"><span class="tag">বিজ্ঞাপন</span><button class="x" aria-label="বন্ধ">×</button><a target="_blank" rel="noopener sponsored"><img alt="বিজ্ঞাপন"></a></div>';
  document.body.appendChild(box);
  var aEl = box.querySelector('a'), imEl = box.querySelector('img');
  box.querySelector('.x').onclick = function () {
    closed = true; box.style.display = 'none'; clearInterval(timer); timer = null;
    try { sessionStorage.setItem('myAdOff', '1'); } catch (e) {}
  };
  function placeBox() { box.style.bottom = document.querySelector('nav.tabs') ? 'calc(env(safe-area-inset-bottom,0px) + 98px)' : '0'; }

  function safeUrl(u) { try { var x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : '#'; } catch (e) { return '#'; } }
  function today() { var d = new Date(), m = d.getMonth() + 1, k = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (k < 10 ? '0' + k : k); }
  function live() {
    var t = today();
    return ads.filter(function (a) { return a.on !== false && a.img && (!a.from || t >= a.from) && (!a.to || t <= a.to); });
  }
  function show() {
    var l = live();
    if (!l.length || closed) { box.style.display = 'none'; return; }
    if (idx >= l.length) idx = 0;
    aEl.href = safeUrl(l[idx].link); imEl.src = l[idx].img; placeBox(); box.style.display = 'flex';
    idx = (idx + 1) % l.length;
  }
  function restart() {
    clearInterval(timer); timer = null;
    show();
    if (live().length > 1 && !closed) timer = setInterval(show, AD_SETTINGS.rotateSeconds * 1000);
  }

  /* ---------- অ্যাডমিন প্যানেল ---------- */
  var fab, panel, selImg = '';
  function buildAdmin() {
    if (fab) { fab.style.display = 'block'; return; }
    fab = document.createElement('button'); fab.id = 'adFab'; fab.textContent = '📢 বিজ্ঞাপন'; fab.style.display = 'block';
    document.body.appendChild(fab);
    panel = document.createElement('div'); panel.id = 'adPanel';
    panel.innerHTML =
      '<div class="card"><h3>📢 বিজ্ঞাপন নিয়ন্ত্রণ</h3>' +
      '<label>বিজ্ঞাপনের ছবি (চওড়া ব্যানার, যেমন ৭২৮×৯০)</label><input type="file" id="adFile" accept="image/*">' +
      '<img id="adPrev" alt="" style="display:none;width:100%;max-height:90px;object-fit:contain;margin-top:6px;background:#eee;border-radius:6px">' +
      '<label>ক্লিক করলে যে লিংকে যাবে (ঐচ্ছিক)</label><input type="url" id="adLink" placeholder="https://...">' +
      '<label>কবে থেকে (ঐচ্ছিক)</label><input type="date" id="adFrom">' +
      '<label>কবে পর্যন্ত (ঐচ্ছিক)</label><input type="date" id="adTo">' +
      '<div style="margin-top:12px"><button class="btn" id="adAdd">বিজ্ঞাপন যোগ করুন</button> <button class="btn2" id="adClose">বন্ধ করুন</button></div>' +
      '<div id="adMsg"></div><h3 style="margin-top:14px">আপনার বিজ্ঞাপনসমূহ</h3><div id="adList"></div></div>';
    document.body.appendChild(panel);
    fab.onclick = function () { panel.style.display = 'flex'; renderList(); };
    panel.querySelector('#adClose').onclick = function () { panel.style.display = 'none'; };
    panel.onclick = function (e) { if (e.target === panel) panel.style.display = 'none'; };
    panel.querySelector('#adFile').onchange = onFile;
    panel.querySelector('#adAdd').onclick = addAd;
  }
  function msg(t, bad) { var m = document.getElementById('adMsg'); if (m) { m.textContent = t; m.style.color = bad ? '#b00020' : '#0B6B3A'; } }
  function onFile(e) {
    var f = e.target.files[0]; selImg = ''; var pv = document.getElementById('adPrev'); pv.style.display = 'none';
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var w = Math.min(im.width, 1456), h = Math.round(im.height * w / im.width);
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
        var q = 0.85, d = c.toDataURL('image/jpeg', q);
        while (d.length > 600000 && q > 0.3) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
        if (d.length > 600000) { msg('ছবিটা অনেক বড়। ছোট মাপের ছবি দিন।', true); return; }
        selImg = d; pv.src = d; pv.style.display = 'block'; msg('ছবি ঠিক আছে। এবার "যোগ করুন" চাপুন।');
      };
      im.onerror = function () { msg('ছবিটা পড়া যায়নি।', true); };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  }
  function addAd() {
    if (!selImg) { msg('আগে একটা ছবি বাছুন।', true); return; }
    var link = document.getElementById('adLink').value.trim();
    var from = document.getElementById('adFrom').value, to = document.getElementById('adTo').value;
    if (from && to && to < from) { msg('শেষ তারিখ শুরুর তারিখের আগে হতে পারে না।', true); return; }
    var data = { img: selImg, link: link, on: true, createdAt: Date.now() };
    if (from) data.from = from; if (to) data.to = to;
    col.add(data).then(function () {
      msg('বিজ্ঞাপন যোগ হয়েছে ✔'); selImg = '';
      ['adFile', 'adLink', 'adFrom', 'adTo'].forEach(function (i) { document.getElementById(i).value = ''; });
      document.getElementById('adPrev').style.display = 'none';
    }).catch(function (e) { msg('যোগ করা যায়নি: ' + (e && e.code === 'permission-denied' ? 'Firestore Rules-এ ads নিয়ম বসাননি' : (e && e.message || e)), true); });
  }
  function renderList() {
    var el = document.getElementById('adList'); if (!el) return;
    el.innerHTML = '';
    if (!ads.length) { el.textContent = 'এখনো কোনো বিজ্ঞাপন নেই।'; return; }
    ads.slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); }).forEach(function (a) {
      var row = document.createElement('div'); row.className = 'row';
      var im = document.createElement('img'); im.src = a.img; row.appendChild(im);
      var meta = document.createElement('div'); meta.className = 'meta';
      var st = document.createElement('div'); st.className = a.on === false ? 'off' : 'on'; st.textContent = a.on === false ? 'বন্ধ' : 'চালু';
      var inf = document.createElement('div'); inf.textContent = (a.from || '…') + ' → ' + (a.to || '…') + (a.link ? ' • ' + a.link : '');
      meta.appendChild(st); meta.appendChild(inf); row.appendChild(meta);
      var tg = document.createElement('button'); tg.className = 'btn2'; tg.textContent = a.on === false ? 'চালু' : 'বন্ধ';
      tg.onclick = function () { col.doc(a.id).update({ on: a.on === false }); };
      var dl = document.createElement('button'); dl.className = 'btn2'; dl.textContent = '🗑';
      dl.onclick = function () { if (confirm('বিজ্ঞাপনটা মুছবেন?')) col.doc(a.id).delete(); };
      row.appendChild(tg); row.appendChild(dl); el.appendChild(row);
    });
  }

  /* ---------- লগইন অনুযায়ী চালু ---------- */
  auth.onAuthStateChanged(function (u) {
    if (unsub) { unsub(); unsub = null; }
    clearInterval(timer); timer = null; ads = []; started = false; box.style.display = 'none';
    isAdmin = !!(u && u.email && u.email.toLowerCase() === AD_SETTINGS.adminEmail.toLowerCase() && u.emailVerified);
    if (fab) fab.style.display = isAdmin ? 'block' : 'none';
    if (!u) return;
    if (isAdmin) buildAdmin();
    setTimeout(function () {
      if (auth.currentUser !== u) return;
      unsub = col.onSnapshot(function (s) {
        ads = s.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; });
        if (panel && panel.style.display === 'flex') renderList();
        restart();
      }, function (e) { console.warn('ads:', e && e.code); });
    }, isAdmin ? 0 : AD_SETTINGS.delaySeconds * 1000);
  });
})();