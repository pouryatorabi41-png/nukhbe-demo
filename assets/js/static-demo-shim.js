/* Static Interactive Demo Engine for GitHub Pages (Zero PHP Required) */
(function () {
  'use strict';
  var STATE_KEY = 'nukhbe_gh_demo_v1';
  var MEDIA_KEY = 'nukhbe_gh_demo_media_v1';
  var DEL_MEDIA_KEY = 'nukhbe_gh_demo_del_media_v1';
  var BUNDLED_MEDIA = [{"name": "news_ai_robotics_camp_1797099370326.jpg", "url": "assets/images/news_ai_robotics_camp_1797099370326.jpg", "ext": "jpg", "isImage": true, "isVideo": false, "sizeKb": 217.0, "mtime": 1797930792, "deletable": true, "source": "assets", "group": "تصاویر پیش‌فرض سایت"}, {"name": "news_industry_challenge_1797099371294.jpg", "url": "assets/images/news_industry_challenge_1797099371294.jpg", "ext": "jpg", "isImage": true, "isVideo": false, "sizeKb": 163.3, "mtime": 1797930792, "deletable": true, "source": "assets", "group": "تصاویر پیش‌فرض سایت"}, {"name": "news_tabriz_lab_1797099375401.jpg", "url": "assets/images/news_tabriz_lab_1797099375401.jpg", "ext": "jpg", "isImage": true, "isVideo": false, "sizeKb": 247.2, "mtime": 1797930792, "deletable": true, "source": "assets", "group": "تصاویر پیش‌فرض سایت"}, {"name": "tech_reel_3d_prototyping.jpg", "url": "assets/images/tech_reel_3d_prototyping.jpg", "ext": "jpg", "isImage": true, "isVideo": false, "sizeKb": 202.7, "mtime": 1797930792, "deletable": true, "source": "assets", "group": "تصاویر پیش‌فرض سایت"}, {"name": "tech_reel_ai_neural.jpg", "url": "assets/images/tech_reel_ai_neural.jpg", "ext": "jpg", "isImage": true, "isVideo": false, "sizeKb": 217.0, "mtime": 1797930792, "deletable": true, "source": "assets", "group": "تصاویر پیش‌فرض سایت"}, {"name": "tech_reel_robotics_arm.jpg", "url": "assets/images/tech_reel_robotics_arm.jpg", "ext": "jpg", "isImage": true, "isVideo": false, "sizeKb": 247.2, "mtime": 1797930792, "deletable": true, "source": "assets", "group": "تصاویر پیش‌فرض سایت"}, {"name": "tech_reel_smart_iot_agri.jpg", "url": "assets/images/tech_reel_smart_iot_agri.jpg", "ext": "jpg", "isImage": true, "isVideo": false, "sizeKb": 163.3, "mtime": 1797930792, "deletable": true, "source": "assets", "group": "تصاویر پیش‌فرض سایت"}];
  var bmnCatalogCache = null;

  function loadJson(key, fallback) {
    try { var raw = window.localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  }
  function saveJson(key, val) {
    try { window.localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function makeId(prefix) { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6); }
  function normText(s) {
    return String(s || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/\u200c/g, ' ').trim().toLowerCase();
  }
  function nowFa() {
    try { return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return '۱۴۰۵/۰۱/۲۵'; }
  }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  var baseState = (window.NUKHBE_DATA && window.NUKHBE_DATA.state) ? clone(window.NUKHBE_DATA.state) : null;
  var savedState = loadJson(STATE_KEY, null);
  var activeState = savedState ? Object.assign({}, baseState || {}, savedState) : baseState;

  if (activeState) {
    activeState.csrfToken = 'demo-static';
    if (!activeState.security) activeState.security = {};
    activeState.security.adminPasscodeEnabled = false;
    if (typeof activeState.security.demoModeEnabled === 'undefined') activeState.security.demoModeEnabled = true;
    if (!Array.isArray(activeState.eventRegistrations)) activeState.eventRegistrations = [];
    if (!Array.isArray(activeState.virtualExhibition)) activeState.virtualExhibition = [];
    if (!Array.isArray(activeState.techChapters)) activeState.techChapters = (window.NUKHBE_DATA && window.NUKHBE_DATA.techChapters) || [];
    if (window.NUKHBE_DATA) {
      window.NUKHBE_DATA.state = activeState;
      if (activeState.techChapters && activeState.techChapters.length) window.NUKHBE_DATA.techChapters = activeState.techChapters;
    }
    if (activeState.darkMode) document.documentElement.classList.add('dark');
    if (activeState.siteConfig) {
      var c = activeState.siteConfig;
      if (c.primaryColor) document.documentElement.style.setProperty('--color-brand-primary', c.primaryColor);
      if (c.accentColor) document.documentElement.style.setProperty('--color-brand-accent', c.accentColor);
      if (c.goldColor) document.documentElement.style.setProperty('--color-brand-gold', c.goldColor);
    }
  }

  if (window.NUKHBE_DATA && /dashboard\.html/i.test(window.location.pathname || '')) {
    var sp = new URLSearchParams(window.location.search);
    var rq = sp.get('role');
    var tb = sp.get('tab');
    var rm = window.NUKHBE_DATA.rolesMeta || {};
    if (rq && rm[rq]) {
      window.NUKHBE_DATA.activeRole = rq;
      var defU = (rm[rq] && rm[rq].defaultUser) || {};
      if (activeState) {
        activeState.auth = { isAuthenticated: true, role: rq, name: defU.name || 'کاربر دمو', organization: defU.org || '', city: defU.city || 'تبریز' };
      }
    }
    if (tb) window.NUKHBE_DATA.initialTab = tb;
  }

  function persistState() {
    if (!activeState) return;
    saveJson(STATE_KEY, activeState);
    if (window.NUKHBE_DATA) {
      window.NUKHBE_DATA.state = activeState;
      if (activeState.techChapters && activeState.techChapters.length) window.NUKHBE_DATA.techChapters = activeState.techChapters;
    }
  }

  function listMedia() {
    var uploaded = loadJson(MEDIA_KEY, []);
    var deleted = loadJson(DEL_MEDIA_KEY, {});
    return uploaded.concat(BUNDLED_MEDIA).filter(function (f) { return !deleted[f.url]; });
  }

  function scrubRefs(urls) {
    if (!activeState) return 0;
    var map = {};
    urls.forEach(function (u) { if (u) map[u] = true; });
    if (activeState.siteConfig) {
      ['logoUrl','heroImageUrl','teaserImageUrl','showcaseVideoUrl'].forEach(function (k) {
        if (map[activeState.siteConfig[k]]) activeState.siteConfig[k] = '';
      });
      (activeState.siteConfig.quotes || []).forEach(function (q) { if (map[q.avatarUrl]) q.avatarUrl = ''; });
    }
    (activeState.news || []).forEach(function (n) {
      if (map[n.imageUrl]) n.imageUrl = '';
      if (Array.isArray(n.gallery)) n.gallery = n.gallery.filter(function (g) { return !map[g]; });
    });
    (activeState.virtualExhibition || []).forEach(function (ex) {
      if (Array.isArray(ex.gallery)) ex.gallery = ex.gallery.filter(function (g) { return !map[g]; });
      if (map[ex.imageUrl]) ex.imageUrl = (ex.gallery && ex.gallery[0]) || '';
    });
    (activeState.techChapters || []).forEach(function (tc) { if (map[tc.imageUrl]) tc.imageUrl = ''; });
    (activeState.teams || []).forEach(function (tm) {
      if (map[tm.imageUrl]) tm.imageUrl = '';
      if (Array.isArray(tm.gallery)) tm.gallery = tm.gallery.filter(function (g) { return !map[g]; });
    });
    ['events','subgroups','challenges','resources','bmnPrograms'].forEach(function (col) {
      (activeState[col] || []).forEach(function (r) { if (map[r.imageUrl]) r.imageUrl = ''; });
    });
    (activeState.users || []).forEach(function (u) { if (map[u.avatarUrl]) u.avatarUrl = ''; });
  }

  function addAudit(cat, action, detail) {
    if (!activeState) return;
    if (!Array.isArray(activeState.auditLogs)) activeState.auditLogs = [];
    activeState.auditLogs.unshift({
      id: makeId('aud'), timestamp: nowFa(), category: cat || 'تنظیمات', action: action || 'عملیات دمو',
      detail: detail || '', actor: (activeState.auth && activeState.auth.name) || 'ادمین دمو'
    });
    activeState.auditLogs = activeState.auditLogs.slice(0, 80);
  }

  function jsonRes(obj, status) {
    return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  }

  var origFetch = window.fetch.bind(window);
  async function getBmnCatalog() {
    if (bmnCatalogCache) return bmnCatalogCache;
    var r = await origFetch('data/bmn_catalog.json');
    bmnCatalogCache = await r.json();
    return bmnCatalogCache;
  }

  function queryDocs(cat, p) {
    var all = (cat && cat.documents) || [];
    var q = normText(p.get('q'));
    var category = p.get('category') || '';
    var targetGroup = p.get('target_group') || '';
    var fileType = (p.get('file_type') || '').toLowerCase();
    var studentOnly = p.get('student_only') === '1' || p.get('student_only') === 'true';
    var tier = Number(p.get('tier') || 0);
    var page = Math.max(1, Number(p.get('page') || 1));
    var perPage = Math.max(1, Math.min(60, Number(p.get('per_page') || 18)));
    var filtered = all.filter(function (d) {
      if (studentOnly && !d.is_student_domain) return false;
      if (tier > 0 && Number(d.student_tier || 0) !== tier) return false;
      if (category && String(d.category || '') !== category) return false;
      if (targetGroup && String(d.target_group || '') !== targetGroup) return false;
      if (fileType && String(d.file_type || '').toLowerCase() !== fileType) return false;
      if (q) {
        var hay = normText((d.title || '') + ' ' + (d.category || '') + ' ' + (d.target_group || '') + ' ' + (d.preview || '') + ' ' + (d.id || ''));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var total = filtered.length, totalPages = Math.max(1, Math.ceil(total / perPage));
    if (page > totalPages) page = totalPages;
    return { items: filtered.slice((page - 1) * perPage, page * perPage), total: total, page: page, per_page: perPage, total_pages: totalPages };
  }

  function queryNews(cat, p) {
    var all = (cat && cat.news) || [];
    var q = normText(p.get('q'));
    var tag = p.get('tag') || '', year = p.get('year') || '', subtheme = p.get('subtheme') || '';
    var studentOnly = p.get('student_only') === '1' || p.get('student_only') === 'true';
    var hasDocs = p.get('has_docs') === '1' || p.get('has_docs') === 'true';
    var page = Math.max(1, Number(p.get('page') || 1));
    var perPage = Math.max(1, Math.min(50, Number(p.get('per_page') || 20)));
    var filtered = all.filter(function (n) {
      if (studentOnly && !n.s) return false;
      if (hasDocs && !n.docs) return false;
      if (year && String(n.y || '') !== year) return false;
      if (tag && (!Array.isArray(n.g) || n.g.indexOf(tag) === -1)) return false;
      if (subtheme && (!Array.isArray(n.st) || n.st.indexOf(subtheme) === -1)) return false;
      if (q && normText((n.t || '') + ' ' + (n.d || '')).indexOf(q) === -1) return false;
      return true;
    });
    var total = filtered.length, totalPages = Math.max(1, Math.ceil(total / perPage));
    if (page > totalPages) page = totalPages;
    return { items: filtered.slice((page - 1) * perPage, page * perPage), total: total, page: page, per_page: perPage, total_pages: totalPages };
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var rd = new FileReader();
      rd.onload = function () { resolve(String(rd.result || '')); };
      rd.onerror = function () { reject(new Error('خطا در خواندن فایل')); };
      rd.readAsDataURL(file);
    });
  }

  function triggerDownload(filename, content, mime) {
    var blob = new Blob([content], { type: mime });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="api.php?action=export_"]') : null;
    if (!a || !activeState) return;
    e.preventDefault();
    var u = new URL(a.getAttribute('href'), window.location.href);
    var act = u.searchParams.get('action') || '';
    if (act === 'export_backup_json') {
      triggerDownload('nukhbe-demo-backup.json', JSON.stringify(activeState, null, 2), 'application/json;charset=utf-8');
    } else {
      var ent = u.searchParams.get('entity') || 'data';
      var list = activeState[ent] || activeState.eventRegistrations || [];
      var csv = '\uFEFF' + JSON.stringify(list, null, 2);
      if (Array.isArray(list) && list.length && typeof list[0] === 'object') {
        var keys = Object.keys(list[0]).filter(function (k) { return typeof list[0][k] !== 'object'; });
        csv = '\uFEFF' + [keys.join(',')].concat(list.map(function (r) {
          return keys.map(function (k) { return '"' + String(r[k] == null ? '' : r[k]).replace(/"/g, '""') + '"'; }).join(',');
        })).join('\n');
      }
      triggerDownload('nukhbe-' + ent + '.csv', csv, 'text/csv;charset=utf-8');
    }
    if (window.showToast) window.showToast('خروجی فایل دمو دانلود شد.', 'success');
  });

  window.fetch = async function (input, init) {
    var urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    if (!/(^|\/)api\.php(\?|$)/i.test(urlStr)) return origFetch(input, init);
    var method = ((init && init.method) || 'GET').toUpperCase();
    var u = new URL(urlStr, window.location.href);

    if (method === 'GET') {
      var act = u.searchParams.get('action') || '';
      if (act === 'bmn_documents') return jsonRes({ ok: true, data: queryDocs(await getBmnCatalog(), u.searchParams) });
      if (act === 'bmn_news') return jsonRes({ ok: true, data: queryNews(await getBmnCatalog(), u.searchParams) });
      if (act === 'list_media') return jsonRes({ ok: true, files: listMedia() });
      if (act === 'verify_certificate') {
        var code = (u.searchParams.get('code') || '').trim().toUpperCase();
        var cert = ((activeState && activeState.certificates) || []).find(function (c) { return String(c.code || '').toUpperCase() === code; }) || null;
        return jsonRes({ ok: true, certificate: cert });
      }
      if (act === 'track_inquiry') {
        var tc = (u.searchParams.get('code') || '').trim().toUpperCase();
        var inq = ((activeState && activeState.inquiries) || []).find(function (i) { return String(i.trackingCode || '').toUpperCase() === tc; }) || null;
        return jsonRes({ ok: true, inquiry: inq });
      }
      return jsonRes({ ok: true, state: activeState });
    }

    var body = (init && init.body) || {};
    var isFD = (typeof FormData !== 'undefined') && (body instanceof FormData);
    var data = {};
    if (isFD) {
      body.forEach(function (val, key) { if (!(val instanceof File)) data[key] = val; });
    } else if (typeof body === 'string') {
      try { data = JSON.parse(body || '{}'); } catch (e) { data = {}; }
    } else if (body && typeof body === 'object') {
      data = body;
    }
    var action = data.action || '';
    var toast = 'تغییرات در حافظه مرورگر (حالت دمو) ذخیره شد.';
    if (!activeState) return jsonRes({ ok: true, toast: toast });

    if (action === 'toggle_dark_mode') { activeState.darkMode = !!data.darkMode; persistState(); return jsonRes({ ok: true, state: activeState }); }
    if (action === 'switch_demo_role' || action === 'login_or_register') {
      var role = data.role || 'student';
      var meta = (window.NUKHBE_DATA && window.NUKHBE_DATA.rolesMeta && window.NUKHBE_DATA.rolesMeta[role]) || { shortLabel: role, defaultUser: {} };
      var defU = meta.defaultUser || {};
      activeState.auth = { isAuthenticated: true, role: role, name: (data.name && data.name.trim()) || defU.name || 'کاربر دمو', organization: (data.organization && data.organization.trim()) || defU.org || '', city: data.city || defU.city || 'تبریز' };
      persistState();
      return jsonRes({ ok: true, state: activeState, toast: 'ورود به داشبورد «' + (meta.shortLabel || role) + '» (حالت دمو)' });
    }
    if (action === 'logout') { activeState.auth = Object.assign({}, activeState.auth || {}, { isAuthenticated: false }); persistState(); return jsonRes({ ok: true, state: activeState }); }
    if (action === 'admin_upload_media' || action === 'admin_upload_video') {
      var filesToRead = [];
      if (isFD) body.forEach(function (val) { if (val instanceof File && val.size > 0) filesToRead.push(val); });
      if (!filesToRead.length) return jsonRes({ ok: false, error: 'فایلی انتخاب نشده است.' }, 400);
      var uploaded = [], curMedia = loadJson(MEDIA_KEY, []);
      for (var fi = 0; fi < filesToRead.length; fi++) {
        var fl = filesToRead[fi];
        if (fl.size > 2.5 * 1024 * 1024) return jsonRes({ ok: false, error: 'در نسخه دمو GitHub Pages حجم فایل باید کمتر از ۲٫۵ مگابایت باشد.' }, 400);
        var dataUrl = await readFileAsDataUrl(fl);
        var ext = (fl.name.split('.').pop() || '').toLowerCase();
        var item = { name: fl.name, url: dataUrl, ext: ext, isImage: ['jpg','jpeg','png','webp','gif'].indexOf(ext) !== -1, isVideo: ['mp4','webm'].indexOf(ext) !== -1, sizeKb: Math.round((fl.size / 1024) * 10) / 10, mtime: Math.floor(Date.now() / 1000), deletable: true, source: 'uploads', group: 'آپلودهای مدیریت' };
        curMedia.unshift(item); uploaded.push(item);
      }
      saveJson(MEDIA_KEY, curMedia);
      return jsonRes({ ok: true, file: uploaded[0], uploaded: uploaded, files: listMedia(), state: activeState, toast: 'فایل در حالت دمو ذخیره شد.' });
    }
    if (action === 'admin_delete_media' || action === 'admin_delete_media_bulk') {
      var urls = action === 'admin_delete_media_bulk' ? (data.urls || []) : [data.url || data.name];
      var delMap = loadJson(DEL_MEDIA_KEY, {});
      saveJson(MEDIA_KEY, loadJson(MEDIA_KEY, []).filter(function (f) { return urls.indexOf(f.url) === -1 && urls.indexOf(f.name) === -1; }));
      urls.forEach(function (ux) { if (ux) delMap[ux] = true; });
      saveJson(DEL_MEDIA_KEY, delMap); scrubRefs(urls); persistState();
      return jsonRes({ ok: true, deletedUrls: urls, files: listMedia(), state: activeState, toast: 'فایل در حالت دمو حذف شد.' });
    }
    if (action === 'update_site_config' && data.siteConfig) {
      activeState.siteConfig = Object.assign({}, activeState.siteConfig || {}, data.siteConfig);
      if (activeState.siteConfig.primaryColor) document.documentElement.style.setProperty('--color-brand-primary', activeState.siteConfig.primaryColor);
      if (activeState.siteConfig.accentColor) document.documentElement.style.setProperty('--color-brand-accent', activeState.siteConfig.accentColor);
      if (activeState.siteConfig.goldColor) document.documentElement.style.setProperty('--color-brand-gold', activeState.siteConfig.goldColor);
    } else if (action === 'admin_save_teaser_cover') {
      activeState.siteConfig.teaserImageUrl = data.teaserImageUrl || '';
      if (typeof data.showcaseVideoUrl === 'string') activeState.siteConfig.showcaseVideoUrl = data.showcaseVideoUrl;
    } else if (action === 'register_event') {
      var evt = (activeState.events || []).find(function (x) { return x.id === data.eventId; });
      if (!evt) return jsonRes({ ok: false, error: 'رویداد یافت نشد.' }, 404);
      var tCode = 'EAZ-EVT-' + Math.floor(1000 + Math.random() * 8999);
      evt.registeredCount = (Number(evt.registeredCount) || 0) + 1;
      activeState.eventRegistrations.unshift({ id: makeId('er'), eventId: evt.id, eventTitle: evt.title, trackingCode: tCode, fullName: data.fullName || '', phone: data.phone || '', school: data.school || '', city: data.city || 'تبریز', grade: data.grade || 'دهم', registeredAt: nowFa() });
      persistState();
      return jsonRes({ ok: true, trackingCode: tCode, state: activeState, toast: 'ثبت‌نام دمو با کد رهگیری ' + tCode + ' ثبت شد.' });
    } else if (action === 'admin_delete_event_registration') {
      activeState.eventRegistrations = (activeState.eventRegistrations || []).filter(function (x) { return x.id !== data.id; });
    } else if (action === 'submit_inquiry') {
      var rCode = 'EAZ-REQ-' + Math.floor(4100 + Math.random() * 5800);
      activeState.inquiries.unshift({ id: makeId('inq'), trackingCode: rCode, senderName: data.senderName || '', contactInfo: data.contactInfo || '', senderRole: data.senderRole || '', subject: data.subject || '', message: data.message || '', createdAt: nowFa(), status: 'جدید', adminReply: '' });
      persistState();
      return jsonRes({ ok: true, trackingCode: rCode, state: activeState, toast: 'پیام دمو با کد رهگیری ' + rCode + ' ثبت شد.' });
    } else if (action === 'toggle_team_upvote') {
      var tm = (activeState.teams || []).find(function (x) { return x.id === data.teamId; });
      if (tm) { tm.upvotedByMe = !tm.upvotedByMe; tm.upvotes = Math.max(0, (Number(tm.upvotes) || 0) + (tm.upvotedByMe ? 1 : -1)); }
    } else if (action === 'save_news' && data.news) {
      var nw = data.news;
      if (nw.id) { var ex = (activeState.news || []).find(function (x) { return x.id === nw.id; }); if (ex) Object.assign(ex, nw); }
      else activeState.news.unshift(Object.assign({ id: makeId('news'), date: nowFa(), author: 'دبیرخانه کمیته', readTimeMinutes: 3 }, nw));
    } else if (action === 'delete_news') {
      activeState.news = (activeState.news || []).filter(function (x) { return x.id !== data.id; });
    } else if (action === 'admin_toggle_news_pin') {
      var np = (activeState.news || []).find(function (x) { return x.id === data.id; }); if (np) np.pinned = !np.pinned;
    } else if (action === 'admin_save_exhibition_item' && data.item) {
      var it = data.item;
      if (it.id) { var exI = (activeState.virtualExhibition || []).find(function (x) { return x.id === it.id; }); if (exI) Object.assign(exI, it); }
      else activeState.virtualExhibition.unshift(Object.assign({ id: makeId('exh') }, it));
    } else if (action === 'admin_delete_exhibition_item') {
      activeState.virtualExhibition = (activeState.virtualExhibition || []).filter(function (x) { return x.id !== data.id; });
    } else if (action === 'admin_reorder_exhibition') {
      var el = activeState.virtualExhibition || [], ei = el.findIndex(function (x) { return x.id === data.id; }), et = ei + (Number(data.direction) < 0 ? -1 : 1);
      if (ei >= 0 && et >= 0 && et < el.length) { var te = el[ei]; el[ei] = el[et]; el[et] = te; }
    } else if (action === 'admin_save_tech_chapter' && data.chapter) {
      var ch = data.chapter;
      if (ch.id) { var exC = (activeState.techChapters || []).find(function (x) { return x.id === ch.id; }); if (exC) Object.assign(exC, ch); }
      else activeState.techChapters.push(Object.assign({ id: makeId('ch') }, ch));
    } else if (action === 'admin_delete_tech_chapter') {
      activeState.techChapters = (activeState.techChapters || []).filter(function (x) { return x.id !== data.id; });
    } else if (action === 'admin_reorder_tech_chapter') {
      var cl = activeState.techChapters || [], ci = cl.findIndex(function (x) { return x.id === data.id; }), ct = ci + (Number(data.direction) < 0 ? -1 : 1);
      if (ci >= 0 && ct >= 0 && ct < cl.length) { var tc2 = cl[ci]; cl[ci] = cl[ct]; cl[ct] = tc2; }
    } else if (action === 'admin_clear_audit_logs') {
      activeState.auditLogs = [];
    } else if (action === 'reset_all_data' || action === 'admin_reset_all_data') {
      window.localStorage.removeItem(STATE_KEY); window.localStorage.removeItem(MEDIA_KEY); window.localStorage.removeItem(DEL_MEDIA_KEY);
      window.location.reload(); return jsonRes({ ok: true, state: baseState });
    } else if (action === 'admin_toggle_demo_mode') {
      activeState.security.demoModeEnabled = !!data.enabled;
    } else if (action === 'mark_inquiry_reviewed') {
      var mq = (activeState.inquiries || []).find(function (x) { return x.id === data.inquiryId; });
      if (mq) { mq.status = 'بررسی شده'; mq.adminReply = data.adminReply || mq.adminReply; }
    } else if (action === 'admin_delete_inquiry') {
      activeState.inquiries = (activeState.inquiries || []).filter(function (x) { return x.id !== data.id; });
    } else if (action === 'admin_reopen_inquiry') {
      var rq2 = (activeState.inquiries || []).find(function (x) { return x.id === data.id; }); if (rq2) rq2.status = 'جدید';
    } else if (action === 'admin_save_event' && data.event) {
      var ev = data.event;
      if (ev.id) { var exEv = (activeState.events || []).find(function (x) { return x.id === ev.id; }); if (exEv) Object.assign(exEv, ev); }
      else activeState.events.unshift(Object.assign({ id: makeId('evt') }, ev));
    } else if (action === 'admin_delete_event') {
      activeState.events = (activeState.events || []).filter(function (x) { return x.id !== data.eventId; });
    } else if (action === 'admin_issue_certificate' && data.certificate) {
      activeState.certificates.unshift(Object.assign({ issuedDate: nowFa(), status: 'معتبر', academicYear: activeState.siteConfig.academicYear || '۱۴۰۵–۱۴۰۶' }, data.certificate));
    } else if (action === 'admin_delete_certificate') {
      activeState.certificates = (activeState.certificates || []).filter(function (x) { return x.code !== data.code; });
    } else if (action === 'admin_toggle_certificate_status') {
      var ct3 = (activeState.certificates || []).find(function (x) { return x.code === data.code; });
      if (ct3) ct3.status = (ct3.status === 'باطل‌شده' ? 'معتبر' : 'باطل‌شده');
    } else if (action === 'admin_save_faq' && data.faq) {
      var fq = data.faq;
      if (fq.id) { var exf = (activeState.faqs || []).find(function (x) { return x.id === fq.id; }); if (exf) { exf.q = fq.q; exf.a = fq.a; exf.question = fq.q; exf.answer = fq.a; } }
      else activeState.faqs.push({ id: makeId('faq'), q: fq.q, a: fq.a, question: fq.q, answer: fq.a });
    } else if (action === 'admin_delete_faq') {
      activeState.faqs = (activeState.faqs || []).filter(function (x, idx) { return data.id ? x.id !== data.id : idx !== data.index; });
    } else if (action === 'broadcast_notification') {
      activeState.notifications.unshift({ id: makeId('ntf'), title: data.title || '', targetRole: data.targetRole || 'all', message: data.message || '', date: nowFa(), readByRoles: [] });
    } else if (action === 'admin_delete_notification') {
      activeState.notifications = (activeState.notifications || []).filter(function (x) { return x.id !== data.id; });
    }

    if (action && action !== 'toggle_dark_mode') addAudit('تنظیمات', action, toast);
    persistState();
    return jsonRes({ ok: true, state: activeState, toast: toast });
  };
})();
