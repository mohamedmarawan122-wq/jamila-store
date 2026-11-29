(function () {
  'use strict';
  var CFG = window.JAMILA, P = window.PRODUCTS, CUR = CFG.currency, MAXQ = 10;
  var $ = function (s) { return document.querySelector(s); };
  var view = $('#view'), drawer = $('#drawer'), scrim = $('#scrim'), dbody = $('#dbody'), dfoot = $('#dfoot'), dtitle = $('#dtitle');
  var cart = {}, step = 'cart', lastOrder = null;
  try { cart = JSON.parse(localStorage.getItem('jamila_cart') || '{}') || {}; } catch (e) { cart = {}; }
  // drop unknown ids
  Object.keys(cart).forEach(function (k) { if (!find(+k)) delete cart[k]; });

  function find(id) { return P.filter(function (p) { return p.id === id; })[0]; }
  function maxOf(p) { return p.max || MAXQ; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function save() { try { localStorage.setItem('jamila_cart', JSON.stringify(cart)); } catch (e) {} }
  function lines() { return P.filter(function (p) { return cart[p.id]; }).map(function (p) { return { p: p, q: cart[p.id] }; }); }
  function count() { return lines().reduce(function (n, l) { return n + l.q; }, 0); }
  function total() { return lines().reduce(function (n, l) { return n + l.q * l.p.price; }, 0); }
  function igLink(p) { return 'https://www.instagram.com/p/' + p.post + '/'; }
  function money(n) { return '<bdi>' + n + '</bdi> ' + CUR; }

  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('show'); }, 1800); }
  function sync() { var n = count(); var b = $('#cartCount'); b.textContent = n; b.setAttribute('data-n', n); save(); }

  function add(id, q) {
    var p = find(id), cur = cart[id] || 0, room = maxOf(p) - cur;
    if (room <= 0) { toast('وصلتي للحد الأقصى لهذه القطعة'); return false; }
    cart[id] = cur + Math.min(q || 1, room); sync(); toast('تمت الإضافة للسلة ✓');
    if (drawer.classList.contains('open')) renderDrawer();
    refreshCards();
    return true;
  }
  function setQ(id, q) { var p = find(id); if (q <= 0) delete cart[id]; else cart[id] = Math.min(q, maxOf(p)); sync(); renderDrawer(); refreshCards(); }

  // ---------- cards ----------
  var BAG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 016 0"/></svg>';
  function tagsHtml(p) {
    var h = '';
    if (p.tags.indexOf('new') > -1) h += '<span class="tag">جديد</span>';
    if (!CFG.pricesAreTest && p.tags.indexOf('limited') > -1) h += '<span class="tag lim">' + (p.max === 1 ? 'قطعة واحدة' : 'كمية محدودة') + '</span>';
    return h ? '<div class="tags">' + h + '</div>' : '';
  }
  function cardHtml(p) {
    var full = (cart[p.id] || 0) >= maxOf(p);
    return '<article class="card"><div class="phw"><a class="ph" href="#/p/' + p.id + '" aria-label="' + esc(p.name) + '"><img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy">' + tagsHtml(p) + '</a>' +
      '<button type="button" class="qa" data-add="' + p.id + '" aria-label="أضيفي ' + esc(p.name) + ' للسلة"' + (full ? ' disabled' : '') + '>' + BAG + '</button></div>' +
      '<div class="cinfo"><h3 class="cname"><a href="#/p/' + p.id + '" style="text-decoration:none">' + esc(p.name) + '</a></h3><p class="cprice">' + money(p.price) + '</p></div></article>';
  }
  function refreshCards() { document.querySelectorAll('[data-add]').forEach(function (b) { var p = find(+b.getAttribute('data-add')); b.disabled = (cart[p.id] || 0) >= maxOf(p); }); }

  // ---------- views ----------
  function home() {
    document.title = 'جميلة | إكسسوارات وحلي';
    view.innerHTML =
      '<section class="hero" style="background-image:url(p3.jpg)"><div class="hero-in"><h1>لأنك تستاهلي حاجة مختلفة</h1><p>عقود وأطقم وإكسسوارات بألوان تلفت الانتباه</p><a class="btn light" href="#shop">تسوقي دلوقتي</a></div></section>' +
      '<section class="sec" id="shop"><h2>القطع المتاحة</h2><p class="sub">' + P.length + ' قطعة' + (CFG.pricesAreTest ? ' · <span class="test">الأسعار الحالية تجريبية</span>' : '') + '</p><div class="grid">' + P.map(cardHtml).join('') + '</div></section>' +
      '<section class="strip"><p>' + (CFG.pricesAreTest ? 'نسخة تجريبية: الأسعار والتوفر مش نهائيين ولسه بيتأكدوا.' : 'كل قطعة بتتعمل بحب وبألوان مميزة. الكميات محدودة، فاطلبي قطعتك قبل ما تخلص.') + '</p></section>';
    window.scrollTo(0, 0);
  }
  function detail(id) {
    var p = find(id); if (!p) { location.hash = '#/'; return; }
    document.title = p.name + ' | جميلة';
    var cur = cart[p.id] || 0;
    view.innerHTML = '<div class="pd"><a class="back" href="#/">→ رجوع للمتجر</a><div class="pdgrid">' +
      '<div><div class="gal"><img src="' + p.img + '" alt="' + esc(p.name) + '"></div><div class="thumbs"><img src="' + p.img + '" alt=""></div></div>' +
      '<div class="pinfo"><h1>' + esc(p.name) + '</h1><p class="price">' + money(p.price) + '</p>' + (CFG.pricesAreTest ? '<p class="note test" style="text-align:start">سعر تجريبي</p>' : '') +
      '<span class="avail">' + (CFG.pricesAreTest ? 'التوفر لسه بيتأكد' : p.max === 1 ? 'متاح قطعة واحدة فقط' : p.tags.indexOf('limited') > -1 ? 'كمية محدودة' : 'اسألي عن التوفر') + '</span>' +
      '<p class="lead">' + esc(p.note) + '</p>' + (p.details.length ? '<ul>' + p.details.filter(function (d) { return !CFG.pricesAreTest || !/متوفر|متاح|محدود/.test(d); }).map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' : '') +
      '<p><a href="' + igLink(p) + '" target="_blank" rel="noopener" style="color:var(--deep)">شوفي القطعة على إنستغرام</a></p></div></div>' +
      '<h2 style="font-family:var(--disp);color:var(--deep);margin:26px 0 10px">قطع تانية تعجبك</h2><div class="grid">' + P.filter(function (x) { return x.id !== p.id; }).slice(0, 4).map(cardHtml).join('') + '</div></div>' +
      '<div class="buybar"><div class="qty"><button type="button" class="qb" id="dm" aria-label="تقليل">−</button><span class="qn" id="dq">1</span><button type="button" class="qb" id="dp" aria-label="زيادة">+</button></div><button type="button" class="btn" id="dadd">أضيفي للسلة</button></div>';
    var q = 1, dq = $('#dq');
    function room() { return maxOf(p) - (cart[p.id] || 0); }
    function upd() { var r = room(); q = Math.max(1, Math.min(q, Math.max(r, 1))); dq.textContent = q; $('#dp').disabled = q >= r; $('#dm').disabled = q <= 1; $('#dadd').disabled = r <= 0; $('#dadd').textContent = r <= 0 ? 'وصلتي للحد الأقصى' : 'أضيفي للسلة'; }
    $('#dm').onclick = function () { q--; upd(); };
    $('#dp').onclick = function () { q++; upd(); };
    $('#dadd').onclick = function () { if (add(p.id, q)) { q = 1; upd(); } };
    upd(); window.scrollTo(0, 0);
  }
  function route() {
    var h = location.hash, m = h.match(/^#\/p\/(\d+)/);
    if (m) detail(+m[1]); else if (h === '#shop') { if (!$('#shop')) home(); $('#shop').scrollIntoView(); } else home();
  }

  // ---------- drawer ----------
  function openDrawer(s) { step = s || 'cart'; renderDrawer(); scrim.hidden = false; drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; $('#closeCart').focus(); }
  function closeDrawer() { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); scrim.hidden = true; document.body.style.overflow = ''; }

  function waText() {
    var L = lines();
    if (!L.length) return 'أهلاً جميلة، عايزة أطلب من الإكسسوارات';
    return ['أهلاً جميلة، عايزة أطلب:', ''].concat(L.map(function (l, i) { return (i + 1) + ') ' + l.p.name + '\nالكمية: ' + l.q + ' × ' + l.p.price + ' = ' + l.q * l.p.price + ' ' + CUR + '\n' + igLink(l.p); }), ['', 'الإجمالي: ' + total() + ' ' + CUR]).join('\n');
  }
  function waLink(t) { if (CFG.pricesAreTest) return '#'; return 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(t); }

  function renderDrawer() {
    var L = lines();
    if (step === 'done') { dtitle.textContent = 'تم استلام طلبك'; dbody.innerHTML = '<div class="done"><div class="tick">✓</div><h3>شكراً ليكي!</h3><p>طلبك رقم <bdi>' + esc(lastOrder.id) + '</bdi> وصلنا. هنكلمك على <bdi>' + esc(lastOrder.phone) + '</bdi> لتأكيد التوفر والتوصيل. الدفع عند الاستلام.</p></div>'; dfoot.innerHTML = '<button type="button" class="btn wide" id="dc">كمّلي تسوق</button>'; $('#dc').onclick = closeDrawer; return; }
    if (!L.length) {
      step = 'cart'; dtitle.textContent = 'سلتك';
      dbody.innerHTML = '<div class="empty"><h3>سلتك فاضية</h3><p>ضيفي قطعك المفضلة وهتلاقيها هنا.</p></div><div class="sug-h">يمكن تعجبك</div><div class="sug">' + P.slice(0, 5).map(cardHtml).join('') + '</div>';
      dfoot.innerHTML = '<button type="button" class="btn wide" id="dc">تسوقي القطع</button>'; $('#dc').onclick = function () { closeDrawer(); if (location.hash.indexOf('#/p/') === 0) location.hash = '#/'; setTimeout(function () { var s = $('#shop'); if (s) s.scrollIntoView(); }, 50); };
      return;
    }
    if (step === 'cart') {
      dtitle.textContent = 'سلتك (' + count() + ')';
      dbody.innerHTML = L.map(function (l) { return '<div class="line"><img src="' + l.p.img + '" alt=""><div><div class="lname">' + esc(l.p.name) + '</div><small style="color:var(--mute)">' + money(l.p.price) + ' للقطعة</small></div><div class="lsum">' + money(l.q * l.p.price) + '</div>' +
        '<div class="lctl"><div class="qty"><button class="qb" type="button" data-m="' + l.p.id + '" aria-label="تقليل">−</button><span class="qn">' + l.q + '</span><button class="qb" type="button" data-p="' + l.p.id + '" aria-label="زيادة"' + (l.q >= maxOf(l.p) ? ' disabled' : '') + '>+</button></div><button type="button" class="rm" data-r="' + l.p.id + '">حذف</button></div></div>'; }).join('');
      dfoot.innerHTML = '<div class="tot"><span>الإجمالي</span><span>' + money(total()) + '</span></div><button type="button" class="btn wide" id="go">تأكيد الطلب</button><p class="note">' + (CFG.pricesAreTest ? 'الأسعار تجريبية. ' : '') + 'التوصيل بنأكده معاكي بعد الطلب.</p>';
      $('#go').onclick = function () { step = 'checkout'; renderDrawer(); };
    } else {
      dtitle.textContent = 'تأكيد الطلب';
      var f = CFG.form, canSubmit = !!f.action;
      dbody.innerHTML = '<div class="sumbox">' + L.map(function (l) { return '<div class="sline"><img src="' + l.p.img + '" alt=""><div>' + esc(l.p.name) + '<small>الكمية <bdi>' + l.q + '</bdi> × <bdi>' + l.p.price + '</bdi> ' + CUR + '</small></div><strong>' + money(l.q * l.p.price) + '</strong></div>'; }).join('') + '</div>' +
        '<div class="tot" style="margin-top:10px"><span>الإجمالي</span><span>' + money(total()) + '</span></div><div class="cod">' + (CFG.pricesAreTest ? 'نسخة تجريبية: الأسعار والتوفر مش مؤكدين. ' : '') + 'الدفع عند الاستلام. الشحن والتوصيل بنأكدهم معاكي في المكالمة.</div>' +
        '<form class="form" id="of" novalidate autocomplete="on"><label for="fn">الاسم</label><input id="fn" name="name" autocomplete="name" required><div class="err" id="en"></div>' +
        '<label for="fp">رقم الموبايل</label><input id="fp" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="01xxxxxxxxx" style="text-align:right" required><div class="err" id="ep"></div>' +
        '<label for="fa">العنوان بالتفصيل</label><textarea id="fa" name="address" rows="3" autocomplete="street-address" required></textarea><div class="err" id="ea"></div>' +
        '<label for="fo">ملاحظات (اختياري)</label><textarea id="fo" name="notes" rows="2"></textarea>' +
        '<input type="text" name="website" id="hp" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;height:0;opacity:0" aria-hidden="true">' +
        '<div class="err" id="eg" style="margin-top:8px"></div>' +
        '<button type="submit" class="btn wide" id="sub" style="margin-top:8px"' + (canSubmit ? '' : ' disabled') + '>' + (canSubmit ? 'تأكيد الطلب (دفع عند الاستلام)' : 'الطلب من الموقع غير متاح حالياً') + '</button></form>' +
        '<a class="btn wa wide" id="wa" href="' + waLink(waText()) + '" ' + (CFG.pricesAreTest ? 'onclick="return false" aria-disabled="true" style="margin-top:10px;opacity:.5;cursor:not-allowed"' : 'target="_blank" rel="noopener" style="margin-top:10px"') + '>' + (CFG.pricesAreTest ? 'واتساب غير مفعّل (نسخة تجريبية)' : 'اطلبي عبر واتساب') + '</a><button type="button" class="rm" id="bk" style="display:block;margin:6px auto 0">← رجوع للسلة</button>';
      dfoot.innerHTML = '';
      $('#bk').onclick = function () { step = 'cart'; renderDrawer(); };
      $('#of').onsubmit = submitOrder;
    }
  }
  dbody.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.add) { add(+t.dataset.add, 1); return; }
    if (t.dataset.m) setQ(+t.dataset.m, cart[t.dataset.m] - 1);
    else if (t.dataset.p) setQ(+t.dataset.p, cart[t.dataset.p] + 1);
    else if (t.dataset.r) setQ(+t.dataset.r, 0);
  });

  function normPhone(v) { var s = v.replace(/[\s\-()]/g, '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }); if (s.indexOf('+20') === 0) s = '0' + s.slice(3); else if (s.indexOf('0020') === 0) s = '0' + s.slice(4); else if (/^20\d{10}$/.test(s)) s = '0' + s.slice(2); return s; }
  function setErr(id, msg, inputId) { $('#' + id).textContent = msg || ''; if (inputId) { var i = $('#' + inputId); if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); } return !msg; }
  function submitOrder(e) {
    e.preventDefault();
    var name = $('#fn').value.trim(), phone = normPhone($('#fp').value), addr = $('#fa').value.trim(), notes = $('#fo').value.trim();
    var ok = true;
    ok = setErr('en', name.length < 2 ? 'اكتبي اسمك' : '', 'fn') && ok;
    ok = setErr('ep', /^01[0125]\d{8}$/.test(phone) ? '' : 'اكتبي رقم موبايل مصري صحيح (11 رقم)', 'fp') && ok;
    ok = setErr('ea', addr.length < 8 ? 'اكتبي العنوان بالتفصيل' : '', 'fa') && ok;
    if (!ok) { var first = document.querySelector('[aria-invalid=true]'); if (first) first.focus(); return; }
    if ($('#hp').value) return;
    var f = CFG.form, id = 'J' + Date.now().toString(36).toUpperCase();
    var items = lines().map(function (l, i) { return (i + 1) + ') ' + l.p.name + ' | الكمية ' + l.q + ' × ' + l.p.price + ' = ' + l.q * l.p.price + ' ' + CUR + ' | ' + igLink(l.p); }).join('\n');
    var body = new URLSearchParams();
    body.append(f.entries.orderId, id); body.append(f.entries.name, name); body.append(f.entries.phone, phone); body.append(f.entries.address, addr);
    body.append(f.entries.notes, notes || '-'); body.append(f.entries.items, items); body.append(f.entries.total, total() + ' ' + CUR);
    var btn = $('#sub'); btn.disabled = true; btn.textContent = 'جاري إرسال الطلب...'; setErr('eg', '');
    fetch(f.action, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
      lastOrder = { id: id, phone: phone }; cart = {}; sync(); refreshCards(); step = 'done'; renderDrawer();
    }).catch(function () {
      btn.disabled = false; btn.textContent = 'تأكيد الطلب (دفع عند الاستلام)';
      setErr('eg', 'حصلت مشكلة في الإرسال. جربي تاني أو ابعتي الطلب عبر واتساب.');
    });
  }

  // ---------- wire ----------
  $('#announce').textContent = (CFG.pricesAreTest ? 'نسخة تجريبية · ' : '') + CFG.announcement;
  $('#openCart').onclick = function () { openDrawer('cart'); };
  $('#closeCart').onclick = closeDrawer; scrim.onclick = closeDrawer;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-add]'); if (b && !dbody.contains(b)) { e.preventDefault(); add(+b.dataset.add, 1); } });
  var tt = $('#toTop'); window.addEventListener('scroll', function () { tt.hidden = window.scrollY < 500; }, { passive: true });
  tt.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
  window.addEventListener('hashchange', route);
  sync(); route();
})();
