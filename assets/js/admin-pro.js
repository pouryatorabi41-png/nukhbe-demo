/* Executive Admin Command Center — Core Shell & Modules 1-5, 9 (12-Module Architecture) */
(function () {
  'use strict';

  var PIE_COLORS = ['#1E3A8A', '#06B6D4', '#D97706', '#059669', '#6366F1', '#0EA5E9'];

  var ui = {
    currentTab: 'overview',
    opsSub: 'bookings',
    opsStatus: 'همه',
    opsSearch: '',
    progSub: 'teams',
    resSub: 'resources',
    userSearch: '',
    userRole: 'all',
    userStatus: 'all',
    cityFilter: 'all',
    selectedCity: 'تبریز',
    citySortKey: 'students',
    citySortDir: 'desc',
    // Extended module state shared with admin-pro-extra.js
    cmsSub: 'news',
    cmsSearch: '',
    cmsCat: 'همه',
    roadmapStep: 1,
    inqFilter: 'همه',
    inqSearch: '',
    auditFilter: 'همه',
    auditSearch: '',
    editingQuoteId: 'q-1',
    bmnSub: 'docs',
    bmnSchemeSearch: '',
    bmnSchemeStudent: false,
    exhSub: 'booths',
    exhSearch: '',
    exhCat: 'همه',
    mediaFilter: 'all',
    mediaSearch: '',
    mediaSelected: {},
    urlSynced: false,
    bmn: { q: '', category: '', studentOnly: false, page: 1, perPage: 12, loading: false, error: '', data: null, loadedOnce: false, reqSeq: 0 },
    bmnNews: { q: '', studentOnly: false, page: 1, perPage: 12, loading: false, error: '', data: null, loadedOnce: false, reqSeq: 0 },
    media: { files: [], loading: false, loadedOnce: false, uploading: false, error: '' }
  };

  function getS() { return (window.NUKHBE_DATA && window.NUKHBE_DATA.state) || {}; }
  function getRolesMeta() { return (window.NUKHBE_DATA && window.NUKHBE_DATA.rolesMeta) || {}; }
  function getCities() { return (window.NUKHBE_DATA && window.NUKHBE_DATA.cities) || ['تبریز', 'مراغه', 'مرند', 'میانه', 'اهر', 'سراب', 'بناب', 'شبستر', 'جلفا', 'کلیبر']; }
  function getBmnSummary() { return (window.NUKHBE_DATA && window.NUKHBE_DATA.bmnSummary) || { meta: { counts: {} }, transparency: {}, doc_facets: { categories: [], target_groups: [], file_types: [] }, news_facets: { years: [], tags: [], student_subthemes: [] }, schemes: [], services: [], portals: { core: [], provincial: [] }, schemes_count: 33, services_count: 16, portals_count: 39 }; }
  function getDiag() { return (window.NUKHBE_DATA && window.NUKHBE_DATA.serverDiagnostics) || {}; }
  function esc(v) { return window.escapeHtml(v); }
  function faNum(v) { return window.toPersianDigits(v); }
  function fmtNum(v) { return window.formatPersianNumber(v); }

  function adminIcon(name, cls) {
    var c = cls || 'w-4 h-4';
    var p = {
      'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
      'bar-chart-3': '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
      'check-square': '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/>',
      'award': '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
      'flask-conical': '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
      'database': '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
      'newspaper': '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>',
      'image': '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
      'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      'sliders': '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
      'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
      'scroll-text': '<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M15 8h-5"/><path d="M15 12h-5"/>',
      'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
      'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
      'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
      'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
      'printer': '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
      'check': '<path d="M20 6 9 17l-5-5"/>',
      'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
      'pencil': '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
      'trash-2': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
      'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
      'inbox': '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
      'server': '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
      'activity': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
      'sparkles': '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
      'calendar': '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
      'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
      'layers': '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
      'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
      'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
      'pin': '<line x1="12" x2="12" y1="17" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>',
      'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
      'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
      'trophy': '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
      'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'
    };
    return '<svg class="' + esc(c) + ' shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (p[name] || p.sparkles) + '</svg>';
  }

  function calcPendingCounts(s) {
    var bk = (s.bookings || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).length;
    var ch = (s.challenges || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).length;
    var nom = (s.nominations || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).length;
    var wr = (s.workshopRequests || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).length;
    var vis = (s.industryVisits || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).length;
    var inq = (s.inquiries || []).filter(function (x) { return x.status === 'جدید'; }).length;
    return { bookings: bk, challenges: ch, nominations: nom, workshops: wr, visits: vis, inquiries: inq, totalOps: bk + ch + nom + wr + vis };
  }

  function calcSecurityScore(s) {
    var sec = s.security || {};
    var score = 25;
    if (sec.adminPasscodeEnabled) score += 35;
    if (sec.rateLimitEnabled) score += 20;
    if (sec.strictUrlValidation) score += 10;
    if ((sec.sessionTimeoutMinutes || 30) <= 30) score += 10;
    return Math.min(100, score);
  }

  function calcJudgeTotal(sc) {
    if (!sc) return null;
    var cl = function (v) { return Math.max(0, Math.min(100, Number(v) || 0)); };
    return Math.round(cl(sc.innovation) * 0.25 + cl(sc.localImpact) * 0.25 + cl(sc.technicalQuality) * 0.20 + cl(sc.teamwork) * 0.15 + cl(sc.techEthics) * 0.15);
  }

  function statusBadge(st) {
    if (st === 'تأیید شده' || st === 'معتبر' || st === 'فعال' || st === 'بررسی شده' || st === 'در حال ثبت‌نام') {
      return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">' + esc(st) + '</span>';
    }
    if (st === 'رد شده' || st === 'لغو شده' || st === 'غیرفعال') {
      return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/20">' + esc(st) + '</span>';
    }
    return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25">' + esc(st) + '</span>';
  }

  function roleBadge(rKey) {
    var rm = getRolesMeta();
    var lbl = (rm[rKey] && rm[rKey].shortLabel) || rKey;
    var map = {
      admin: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
      student: 'bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 border-cyan-500/25',
      parent: 'bg-teal-500/12 text-teal-800 dark:text-teal-300 border-teal-500/25',
      school: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25',
      mentor: 'bg-blue-500/12 text-blue-800 dark:text-blue-300 border-blue-500/25',
      industry: 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 border-emerald-500/25'
    };
    return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ' + (map[rKey] || map.student) + '">' + esc(lbl) + '</span>';
  }

  function emptyBox(msg) {
    return '<div class="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">' + esc(msg) + '</div>';
  }

  function fieldHtml(id, label, val, type, extra) {
    return '<div><label for="' + esc(id) + '" class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">' + esc(label) + '</label>' +
      '<input id="' + esc(id) + '" type="' + esc(type || 'text') + '" value="' + esc(val === undefined || val === null ? '' : val) + '" ' + (extra || '') +
      ' class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50" /></div>';
  }

  /* ---------------- UNIVERSAL IMAGE & MULTI-IMAGE GALLERY UPLOADERS ---------------- */
  function parseGallery(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (typeof val === 'string' && val.trim()) {
      try {
        var parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed.filter(Boolean);
      } catch (ex) {
        return val.split(/[\n,]+/).map(function (x) { return x.trim(); }).filter(Boolean);
      }
    }
    return [];
  }

  function imageUploaderHtml(inputId, label, currentUrl) {
    var val = currentUrl || '';
    return '<div class="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2.5 transition-colors" ondragover="event.preventDefault();this.classList.add(\'ring-2\',\'ring-cyan-400\')" ondragleave="this.classList.remove(\'ring-2\',\'ring-cyan-400\')" ondrop="window.NukhbeAdminPro.handleDropIntoField(event,\'' + esc(inputId) + '\',this)">' +
      '<label for="' + esc(inputId) + '" class="block text-xs font-bold text-slate-700 dark:text-slate-200">' + esc(label) + '</label>' +
      '<div class="flex items-start gap-3">' +
      '<div id="prev-wrap-' + esc(inputId) + '" class="w-20 h-16 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden flex items-center justify-center shrink-0">' +
      (val ? '<img id="prev-' + esc(inputId) + '" src="' + esc(val) + '" alt="" class="w-full h-full object-cover" />' : '<span id="prev-empty-' + esc(inputId) + '" class="text-slate-400">' + adminIcon('image', 'w-5 h-5') + '</span>') +
      '</div>' +
      '<div class="flex-1 min-w-0 space-y-2">' +
      '<input id="' + esc(inputId) + '" type="text" dir="ltr" value="' + esc(val) + '" oninput="window.NukhbeAdminPro.syncImgPreview(\'' + esc(inputId) + '\')" placeholder="uploads/... یا https://..." class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-mono-tabular focus:outline-none focus:ring-2 focus:ring-cyan-500/50" />' +
      '<div class="flex flex-wrap items-center gap-1.5">' +
      '<label class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-primary text-white text-[11px] font-bold cursor-pointer hover:opacity-95">' + adminIcon('upload', 'w-3 h-3') + '<span>آپلود عکس</span><input type="file" accept="image/*" class="hidden" onchange="window.NukhbeAdminPro.uploadIntoField(this,\'' + esc(inputId) + '\')" /></label>' +
      '<button type="button" onclick="window.NukhbeAdminPro.toggleInlinePicker(\'' + esc(inputId) + '\',false)" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 border border-cyan-500/25 text-[11px] font-bold cursor-pointer">' + adminIcon('image', 'w-3 h-3') + '<span>کتابخانه رسانه</span></button>' +
      '<button type="button" onclick="window.NukhbeAdminPro.clearImgField(\'' + esc(inputId) + '\')" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 cursor-pointer">حذف تصویر</button>' +
      '</div></div></div>' +
      '<div id="picker-' + esc(inputId) + '" class="hidden pt-2 border-t border-slate-200 dark:border-slate-700"></div></div>';
  }

  function renderGalleryGridHtml(inputId, list) {
    if (!list.length) return '<div class="col-span-full text-[11px] text-slate-400 py-3 text-center">هنوز تصویری به گالری اضافه نشده است.</div>';
    return list.map(function (u, idx) {
      return '<div class="relative group rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 h-16 bg-white dark:bg-slate-900">' +
        '<img src="' + esc(u) + '" alt="" class="w-full h-full object-cover" />' +
        '<button type="button" onclick="window.NukhbeAdminPro.removeGalleryItem(\'' + esc(inputId) + '\',' + idx + ')" aria-label="حذف تصویر" class="absolute top-1 left-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow cursor-pointer">×</button>' +
        (list.length > 1 ? '<div class="absolute bottom-0.5 right-0.5 flex gap-0.5">' +
          (idx > 0 ? '<button type="button" onclick="window.NukhbeAdminPro.moveGalleryItem(\'' + esc(inputId) + '\',' + idx + ',-1)" title="جابه‌جایی به قبل" class="w-4 h-4 rounded bg-slate-950/75 text-white text-[9px] flex items-center justify-center cursor-pointer">›</button>' : '') +
          (idx < list.length - 1 ? '<button type="button" onclick="window.NukhbeAdminPro.moveGalleryItem(\'' + esc(inputId) + '\',' + idx + ',1)" title="جابه‌جایی به بعد" class="w-4 h-4 rounded bg-slate-950/75 text-white text-[9px] flex items-center justify-center cursor-pointer">‹</button>' : '') +
        '</div>' : '') +
        '</div>';
    }).join('');
  }

  function galleryUploaderHtml(inputId, label, urls) {
    var list = parseGallery(urls);
    return '<div class="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2.5 transition-colors" ondragover="event.preventDefault();this.classList.add(\'ring-2\',\'ring-cyan-400\')" ondragleave="this.classList.remove(\'ring-2\',\'ring-cyan-400\')" ondrop="window.NukhbeAdminPro.handleDropIntoGallery(event,\'' + esc(inputId) + '\',this)">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
      '<span class="text-xs font-bold text-slate-700 dark:text-slate-200">' + esc(label) + ' <span id="gal-cnt-' + esc(inputId) + '" class="text-[10px] text-slate-500 tabular-nums">(' + faNum(list.length) + ' تصویر)</span></span>' +
      '<div class="flex flex-wrap gap-1.5">' +
      '<label class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-primary text-white text-[11px] font-bold cursor-pointer hover:opacity-95">' + adminIcon('upload', 'w-3 h-3') + '<span>آپلود چند عکس</span><input type="file" accept="image/*" multiple class="hidden" onchange="window.NukhbeAdminPro.uploadIntoGallery(this,\'' + esc(inputId) + '\')" /></label>' +
      '<button type="button" onclick="window.NukhbeAdminPro.toggleInlinePicker(\'' + esc(inputId) + '\',true)" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 border border-cyan-500/25 text-[11px] font-bold cursor-pointer">' + adminIcon('plus', 'w-3 h-3') + '<span>افزودن از کتابخانه</span></button>' +
      '<button type="button" onclick="window.NukhbeAdminPro.clearGalleryField(\'' + esc(inputId) + '\')" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 cursor-pointer">پاک کردن همه</button>' +
      '</div></div>' +
      '<input id="' + esc(inputId) + '" type="hidden" value="' + esc(JSON.stringify(list)) + '" />' +
      '<div id="gal-prev-' + esc(inputId) + '" class="grid grid-cols-4 sm:grid-cols-5 gap-2">' + renderGalleryGridHtml(inputId, list) + '</div>' +
      '<div id="picker-' + esc(inputId) + '" class="hidden pt-2 border-t border-slate-200 dark:border-slate-700"></div></div>';
  }

  function syncImgPreview(inputId) {
    var inp = document.getElementById(inputId);
    var wrap = document.getElementById('prev-wrap-' + inputId);
    if (!inp || !wrap) return;
    var url = (inp.value || '').trim();
    wrap.innerHTML = url ? '<img id="prev-' + esc(inputId) + '" src="' + esc(url) + '" alt="" class="w-full h-full object-cover" />' : '<span class="text-slate-400">' + adminIcon('image', 'w-5 h-5') + '</span>';
  }

  function clearImgField(inputId) {
    var inp = document.getElementById(inputId);
    if (inp) inp.value = '';
    syncImgPreview(inputId);
  }

  function appendGalleryUrl(inputId, url) {
    var inp = document.getElementById(inputId);
    if (!inp || !url) return;
    var list = parseGallery(inp.value);
    if (list.indexOf(url) === -1 && list.length < 12) list.push(url);
    inp.value = JSON.stringify(list);
    var grid = document.getElementById('gal-prev-' + inputId);
    var cnt = document.getElementById('gal-cnt-' + inputId);
    if (grid) grid.innerHTML = renderGalleryGridHtml(inputId, list);
    if (cnt) cnt.textContent = '(' + faNum(list.length) + ' تصویر)';
  }

  function removeGalleryItem(inputId, idx) {
    var inp = document.getElementById(inputId);
    if (!inp) return;
    var list = parseGallery(inp.value);
    list.splice(idx, 1);
    inp.value = JSON.stringify(list);
    var grid = document.getElementById('gal-prev-' + inputId);
    var cnt = document.getElementById('gal-cnt-' + inputId);
    if (grid) grid.innerHTML = renderGalleryGridHtml(inputId, list);
    if (cnt) cnt.textContent = '(' + faNum(list.length) + ' تصویر)';
  }

  function clearGalleryField(inputId) {
    var inp = document.getElementById(inputId);
    if (!inp) return;
    inp.value = '[]';
    var grid = document.getElementById('gal-prev-' + inputId);
    var cnt = document.getElementById('gal-cnt-' + inputId);
    if (grid) grid.innerHTML = renderGalleryGridHtml(inputId, []);
    if (cnt) cnt.textContent = '(۰ تصویر)';
  }

  function moveGalleryItem(inputId, idx, delta) {
    var inp = document.getElementById(inputId);
    if (!inp) return;
    var list = parseGallery(inp.value);
    var target = idx + delta;
    if (target < 0 || target >= list.length) return;
    var tmp = list[idx]; list[idx] = list[target]; list[target] = tmp;
    inp.value = JSON.stringify(list);
    var grid = document.getElementById('gal-prev-' + inputId);
    if (grid) grid.innerHTML = renderGalleryGridHtml(inputId, list);
  }

  function handleDropIntoField(e, inputId, wrap) {
    e.preventDefault();
    if (wrap) wrap.classList.remove('ring-2', 'ring-cyan-400');
    var files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length) uploadIntoField({ files: files, value: '' }, inputId);
  }

  function handleDropIntoGallery(e, inputId, wrap) {
    e.preventDefault();
    if (wrap) wrap.classList.remove('ring-2', 'ring-cyan-400');
    var files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length) uploadIntoGallery({ files: files, value: '' }, inputId);
  }

  function renderInlinePickerContents(box, inputId, isGallery) {
    var files = (ui.media.files || []).filter(function (f) { return f.isImage; });
    if (!files.length) {
      box.innerHTML = '<div class="text-[11px] text-slate-400 py-2">تصویری در کتابخانه یافت نشد.</div>';
      return;
    }
    box.innerHTML = '<div class="text-[10px] font-bold text-slate-500 mb-1.5">برای انتخاب روی تصویر کلیک کنید (یا با × آن را برای همیشه حذف کنید):</div><div class="grid grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-36 overflow-y-auto admin-scroll">' +
      files.map(function (f) {
        return '<div class="relative group h-12 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 hover:border-cyan-500">' +
          '<button type="button" onclick="window.NukhbeAdminPro.pickMediaFor(\'' + esc(inputId) + '\',\'' + esc(f.url) + '\',' + (isGallery ? 'true' : 'false') + ')" class="w-full h-full block cursor-pointer" title="' + esc(f.name) + '"><img src="' + esc(f.url) + '" alt="" class="w-full h-full object-cover" /></button>' +
          '<button type="button" onclick="event.stopPropagation();window.NukhbeAdminPro.deleteMediaFromPicker(\'' + esc(f.url) + '\',\'' + esc(f.name) + '\',\'' + esc(inputId) + '\',' + (isGallery ? 'true' : 'false') + ')" title="حذف دائمی این عکس از سایت" aria-label="حذف دائمی" class="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none flex items-center justify-center shadow hover:bg-rose-700 cursor-pointer">×</button>' +
          '</div>';
      }).join('') + '</div>';
  }

  async function ensureMediaLoaded() {
    if (ui.media.loadedOnce && Array.isArray(ui.media.files) && ui.media.files.length) return ui.media.files;
    try {
      var res = await fetch('api.php?action=list_media');
      var json = await res.json();
      if (json.ok && Array.isArray(json.files)) {
        ui.media.files = json.files;
        ui.media.loadedOnce = true;
      }
    } catch (ex) { /* ignore */ }
    return ui.media.files || [];
  }

  async function toggleInlinePicker(inputId, isGallery) {
    var box = document.getElementById('picker-' + inputId);
    if (!box) return;
    if (!box.classList.contains('hidden')) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML = '<div class="text-[11px] text-slate-400 py-2">در حال بارگذاری تصاویر کتابخانه...</div>';
    var files = (await ensureMediaLoaded()).filter(function (f) { return f.isImage; });
    if (!files.length) { box.innerHTML = '<div class="text-[11px] text-slate-400 py-2">تصویری در کتابخانه یافت نشد.</div>'; return; }
    renderInlinePickerContents(box, inputId, isGallery);
  }

  async function deleteMediaFromPicker(url, name, inputId, isGallery) {
    if (!window.confirm('تصویر «' + name + '» به‌طور کامل از سرور و بخش‌های متصل حذف شود؟')) return;
    var res = await runApi('admin_delete_media', { url: url, name: name }, false);
    if (!res || !res.ok) return;
    if (Array.isArray(res.files)) {
      ui.media.files = res.files;
      ui.media.loadedOnce = true;
    }
    if (ui.mediaSelected && ui.mediaSelected[url]) delete ui.mediaSelected[url];
    var inp = document.getElementById(inputId);
    if (inp) {
      if (isGallery) {
        var list = parseGallery(inp.value).filter(function (u) { return u !== url; });
        inp.value = JSON.stringify(list);
        var grid = document.getElementById('gal-prev-' + inputId);
        var cnt = document.getElementById('gal-cnt-' + inputId);
        if (grid) grid.innerHTML = renderGalleryGridHtml(inputId, list);
        if (cnt) cnt.textContent = '(' + faNum(list.length) + ' تصویر)';
      } else if ((inp.value || '').trim() === url) {
        inp.value = '';
        syncImgPreview(inputId);
      }
    }
    var box = document.getElementById('picker-' + inputId);
    if (box && !box.classList.contains('hidden')) {
      renderInlinePickerContents(box, inputId, isGallery);
    }
  }

  function pickMediaFor(inputId, url, isGallery) {
    if (isGallery) {
      appendGalleryUrl(inputId, url);
      window.showToast('تصویر به گالری اضافه شد.', 'success');
    } else {
      var inp = document.getElementById(inputId);
      if (inp) inp.value = url;
      syncImgPreview(inputId);
      var box = document.getElementById('picker-' + inputId);
      if (box) box.classList.add('hidden');
      window.showToast('تصویر انتخاب شد.', 'success');
    }
  }

  async function uploadIntoField(fileInput, targetInputId) {
    var file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) return;
    try {
      var fd = new FormData();
      fd.append('action', 'admin_upload_media');
      fd.append('csrfToken', getS().csrfToken || '');
      fd.append('file', file);
      var res = await fetch('api.php', { method: 'POST', headers: { 'X-CSRF-Token': getS().csrfToken || '' }, body: fd });
      var json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'خطا در آپلود تصویر');
      if (Array.isArray(json.files)) { ui.media.files = json.files; ui.media.loadedOnce = true; }
      if (json.state) window.NUKHBE_DATA.state = json.state;
      var target = document.getElementById(targetInputId);
      if (target && json.file && json.file.url) {
        target.value = json.file.url;
        syncImgPreview(targetInputId);
      }
      window.showToast('تصویر آپلود و انتخاب شد.', 'success');
    } catch (ex) {
      window.showToast(ex.message || 'خطا در آپلود', 'warning');
    } finally {
      fileInput.value = '';
    }
  }

  async function uploadIntoGallery(fileInput, targetInputId) {
    var files = fileInput && fileInput.files;
    if (!files || !files.length) return;
    try {
      var fd = new FormData();
      fd.append('action', 'admin_upload_media');
      fd.append('csrfToken', getS().csrfToken || '');
      for (var i = 0; i < files.length; i++) fd.append('files[]', files[i]);
      var res = await fetch('api.php', { method: 'POST', headers: { 'X-CSRF-Token': getS().csrfToken || '' }, body: fd });
      var json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'خطا در آپلود تصاویر');
      if (Array.isArray(json.files)) { ui.media.files = json.files; ui.media.loadedOnce = true; }
      if (json.state) window.NUKHBE_DATA.state = json.state;
      (json.uploaded || []).forEach(function (f) { if (f && f.url) appendGalleryUrl(targetInputId, f.url); });
      window.showToast(json.toast || 'تصاویر به گالری اضافه شدند.', 'success');
    } catch (ex) {
      window.showToast(ex.message || 'خطا در آپلود', 'warning');
    } finally {
      fileInput.value = '';
    }
  }

  function kpiTile(label, value, sub, iconName, colorCls, goTab) {
    var click = goTab ? 'onclick="window.selectDashTab(\'' + goTab + '\')"' : '';
    return '<button type="button" ' + click + ' class="text-right w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 hover:border-cyan-400/70 dark:hover:border-cyan-500/50 hover:shadow-md transition-all cursor-pointer group">' +
      '<div class="flex items-start justify-between gap-2">' +
      '<span class="text-xs font-semibold text-slate-500 dark:text-slate-400 leading-5">' + esc(label) + '</span>' +
      '<span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ' + colorCls + '">' + adminIcon(iconName, 'w-4 h-4') + '</span></div>' +
      '<div class="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-2.5">' + esc(value) + '</div>' +
      '<div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-between gap-1"><span>' + esc(sub) + '</span>' +
      (goTab ? '<span class="opacity-0 group-hover:opacity-100 transition-opacity text-cyan-600 dark:text-cyan-400">' + adminIcon('arrow-up-right', 'w-3.5 h-3.5') + '</span>' : '') + '</div></button>';
  }

  /* ---------------- ZERO-FOCUS-LOSS RERENDER ---------------- */
  function rerender() {
    var activeEl = document.activeElement;
    var focusId = (activeEl && activeEl.id && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) ? activeEl.id : null;
    var selStart = null, selEnd = null;
    if (focusId && typeof activeEl.selectionStart === 'number') {
      selStart = activeEl.selectionStart;
      selEnd = activeEl.selectionEnd;
    }
    if (typeof window.selectDashTab === 'function') {
      window.selectDashTab(ui.currentTab);
    }
    if (focusId) {
      var nextEl = document.getElementById(focusId);
      if (nextEl) {
        nextEl.focus();
        try {
          if (selStart !== null && nextEl.setSelectionRange) {
            nextEl.setSelectionRange(selStart, selEnd);
          }
        } catch (ex) { /* ignore non-selectable inputs */ }
      }
    }
  }

  /* ---------------- DRAWER & TOOLTIP ---------------- */
  function openDrawer(title, subtitle, bodyHtml) {
    var root = document.getElementById('admin-drawer-root');
    var tEl = document.getElementById('admin-drawer-title');
    var sEl = document.getElementById('admin-drawer-subtitle');
    var bEl = document.getElementById('admin-drawer-body');
    if (!root || !bEl) return;
    if (tEl) tEl.textContent = title || '';
    if (sEl) sEl.textContent = subtitle || '';
    bEl.innerHTML = bodyHtml || '';
    root.classList.remove('hidden', 'pointer-events-none');
    root.setAttribute('aria-hidden', 'false');
    root.style.display = 'flex';
  }
  function closeDrawer() {
    var root = document.getElementById('admin-drawer-root');
    var bEl = document.getElementById('admin-drawer-body');
    if (!root) return;
    root.classList.add('hidden', 'pointer-events-none');
    root.setAttribute('aria-hidden', 'true');
    root.style.display = 'none';
    if (bEl) bEl.innerHTML = '';
    if (document.activeElement && root.contains(document.activeElement) && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
  }
  function showTooltip(evt, html) {
    var tt = document.getElementById('admin-chart-tooltip');
    if (!tt) return;
    tt.innerHTML = html;
    tt.classList.remove('hidden');
    tt.style.left = Math.max(8, Math.min(window.innerWidth - 200, (evt.clientX || 0) + 14)) + 'px';
    tt.style.top = Math.max(8, (evt.clientY || 0) - 38) + 'px';
  }
  function hideTooltip() {
    var tt = document.getElementById('admin-chart-tooltip');
    if (tt) tt.classList.add('hidden');
  }
  function toggleQuickMenu(force) {
    var el = document.getElementById('admin-quick-menu');
    if (!el) return;
    if (typeof force === 'boolean') el.classList.toggle('hidden', !force);
    else el.classList.toggle('hidden');
  }

  async function runApi(action, payload, close) {
    try {
      var res = await window.apiCall(action, payload);
      if (close) closeDrawer();
      if (res && res.bmnCounts && window.NUKHBE_DATA && window.NUKHBE_DATA.bmnSummary) {
        window.NUKHBE_DATA.bmnSummary.meta.counts = res.bmnCounts;
      }
      if (res && res.docFacets && window.NUKHBE_DATA && window.NUKHBE_DATA.bmnSummary) {
        window.NUKHBE_DATA.bmnSummary.doc_facets = res.docFacets;
      }
      if (res && Array.isArray(res.files)) {
        ui.media.files = res.files;
        ui.media.loadedOnce = true;
      }
      if (res && ui.mediaSelected) {
        if (res.deletedUrl) delete ui.mediaSelected[res.deletedUrl];
        if (Array.isArray(res.deletedUrls)) res.deletedUrls.forEach(function (u) { delete ui.mediaSelected[u]; });
      }
      rerender();
      return res;
    } catch (ex) {
      window.showToast(ex.message || 'خطا در انجام عملیات', 'warning');
      return null;
    }
  }

  /* ---------------- 4 GROUPS / 12 MODULES SIDEBAR ---------------- */
  function getNavGroups() {
    var s = getS();
    var pc = calcPendingCounts(s);
    var bmnC = (getBmnSummary().meta && getBmnSummary().meta.counts) || {};
    return [
      {
        label: 'پایش و راهبرد',
        items: [
          { id: 'overview', label: 'میز کار اجرایی', icon: 'layout-dashboard' },
          { id: 'analytics', label: 'تحلیل‌ها، عدالت و رشد', icon: 'bar-chart-3' }
        ]
      },
      {
        label: 'عملیات، تیم‌ها و زیرساخت',
        items: [
          { id: 'operations', label: 'مرکز تأیید و تطبیق', icon: 'check-square', badge: pc.totalOps },
          { id: 'programs', label: 'تیم‌ها، داوری و رویدادها', icon: 'award', badge: (s.teams || []).length },
          { id: 'resources', label: 'آزمایشگاه‌ها و منتورینگ', icon: 'flask-conical', badge: (s.resources || []).length }
        ]
      },
      {
        label: 'محتوا، رسانه و نمایشگاه',
        items: [
          { id: 'exhibition', label: 'نمایشگاه مجازی و تیزر', icon: 'sparkles', badge: (s.virtualExhibition || []).length },
          { id: 'bmn_hub', label: 'پایگاه جامع بنیاد (BMN)', icon: 'database', badge: bmnC.total_docs || 270 },
          { id: 'cms', label: 'مدیریت محتوای سایت', icon: 'newspaper' },
          { id: 'media', label: 'کتابخانه رسانه و آپلود', icon: 'image' },
          { id: 'users', label: 'کاربران و زیرگروه‌ها', icon: 'users', badge: (s.users || []).length }
        ]
      },
      {
        label: 'تنظیمات، امنیت و پایش',
        items: [
          { id: 'variables', label: 'تنظیمات و استودیو تم', icon: 'sliders' },
          { id: 'security', label: 'امنیت، میز خدمت و بکاپ', icon: 'shield-check', badge: pc.inquiries },
          { id: 'audit', label: 'گزارش وقایع سیستم', icon: 'scroll-text', badge: (s.auditLogs || []).length }
        ]
      }
    ];
  }

  function renderSidebar(activeTab) {
    var groups = getNavGroups(), all = [];
    groups.forEach(function (g) { all = all.concat(g.items); });
    if (!ui.urlSynced) {
      ui.urlSynced = true;
      try {
        var sp = new URLSearchParams(window.location.search);
        var urlTab = sp.get('tab');
        if (urlTab && all.some(function (it) { return it.id === urlTab; })) {
          activeTab = urlTab;
        }
        if (activeTab === 'exhibition' && sp.get('sub') === 'chapters') {
          ui.exhSub = 'chapters';
        }
      } catch (ex) { /* ignore */ }
    }
    if (!all.some(function (it) { return it.id === activeTab; })) activeTab = 'overview';
    ui.currentTab = activeTab;
    var nav = document.getElementById('dash-sidebar-nav');
    if (nav) {
      nav.innerHTML = groups.map(function (g) {
        var rows = g.items.map(function (it) {
          var isAct = it.id === activeTab;
          var badge = (typeof it.badge === 'number' && it.badge > 0)
            ? '<span class="text-[10px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-md ' + (isAct ? 'bg-white/20 text-white' : (it.id === 'operations' || it.id === 'security' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-300')) + '">' + faNum(it.badge) + '</span>' : '';
          return '<button type="button" onclick="window.selectDashTab(\'' + it.id + '\')" class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ' +
            (isAct ? 'bg-gradient-to-l from-cyan-600 to-blue-700 text-white shadow-md shadow-cyan-900/30' : 'text-slate-300 hover:bg-slate-800/80 hover:text-white') + '">' +
            '<span class="flex items-center gap-2.5 min-w-0">' + adminIcon(it.icon, 'w-4 h-4 ' + (isAct ? 'text-white' : 'text-slate-400')) + '<span class="truncate">' + esc(it.label) + '</span></span>' + badge + '</button>';
        }).join('');
        return '<div class="pt-2.5 first:pt-1 space-y-0.5"><div class="px-3 pb-1 text-[10px] font-bold tracking-wide text-slate-400/80">' + esc(g.label) + '</div>' + rows + '</div>';
      }).join('');
    }
    var found = all.find(function (x) { return x.id === activeTab; });
    var tEl = document.getElementById('dash-active-tab-title');
    if (tEl && found) tEl.textContent = found.label;
    return activeTab;
  }

  /* ---------------- CHARTS ---------------- */
  function buildDualBarChart(cityStats, primary, accent) {
    var w = 640, h = 250, padL = 38, padR = 16, padT = 22, padB = 46;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var maxVal = Math.max.apply(null, cityStats.map(function (c) { return Number(c.students) || 1; })) || 100;
    var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var y = padT + plotH - f * plotH;
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + y.toFixed(1) + '" stroke="rgba(148,163,184,0.22)" stroke-dasharray="3,3" />' +
        '<text x="' + (padL - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" fill="currentColor" opacity="0.65" font-size="9">' + faNum(Math.round(maxVal * f)) + '</text>';
    }).join('');
    var gW = plotW / Math.max(1, cityStats.length);
    var bars = cityStats.map(function (c, i) {
      var gx = padL + i * gW, bw = Math.max(9, Math.min(20, gW * 0.32));
      var bh1 = Math.max(3, ((Number(c.students) || 0) / maxVal) * plotH);
      var bh2 = Math.max(3, Math.min(plotH, ((Number(c.prototypes) || 0) * 6 / maxVal) * plotH));
      var tip = esc(c.city + ' | دانش‌آموز: ' + faNum(c.students) + ' · نمونه: ' + faNum(c.prototypes) + ' · کیت: ' + faNum(c.mobileKitsAssigned));
      return '<g class="cursor-pointer" onmousemove="window.NukhbeAdminPro.showTip(event,\'' + tip + '\')" onmouseleave="window.NukhbeAdminPro.hideTip()" onclick="window.NukhbeAdminPro.selectCity(\'' + esc(c.city) + '\')">' +
        '<rect x="' + (gx + gW * 0.5 - bw - 1.5).toFixed(1) + '" y="' + (padT + plotH - bh1).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh1.toFixed(1) + '" rx="4" fill="' + (c.underserved ? '#D97706' : primary) + '" />' +
        '<rect x="' + (gx + gW * 0.5 + 1.5).toFixed(1) + '" y="' + (padT + plotH - bh2).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh2.toFixed(1) + '" rx="4" fill="' + accent + '" opacity="0.9" />' +
        '<text x="' + (gx + gW * 0.5).toFixed(1) + '" y="' + (h - 20) + '" text-anchor="middle" fill="currentColor" font-size="10" font-weight="600">' + esc(c.city) + '</text>' +
        (c.underserved ? '<circle cx="' + (gx + gW * 0.5).toFixed(1) + '" cy="' + (h - 9) + '" r="2.5" fill="#D97706" />' : '') + '</g>';
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="w-full h-full text-slate-600 dark:text-slate-300">' + grid + bars + '</svg>';
  }

  function buildDualAreaChart(points, primary, accent) {
    if (!points || !points.length) return emptyBox('داده‌ای ثبت نشده است');
    var w = 560, h = 230, padL = 38, padR = 20, padT = 20, padB = 38;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var maxVal = Math.max.apply(null, points.map(function (p) { return Number(p.students) || 1; })) || 100;
    var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var y = padT + plotH - f * plotH;
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + y.toFixed(1) + '" stroke="rgba(148,163,184,0.22)" stroke-dasharray="3,3" />' +
        '<text x="' + (padL - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" fill="currentColor" opacity="0.65" font-size="9">' + faNum(Math.round(maxVal * f)) + '</text>';
    }).join('');
    var coords = points.map(function (p, i) {
      return {
        x: padL + (i * plotW / Math.max(1, points.length - 1)),
        y: padT + plotH - ((Number(p.students) || 0) / maxVal) * plotH,
        y2: padT + plotH - (Math.min(maxVal, (Number(p.prototypes) || 0) * 8) / maxVal) * plotH,
        p: p
      };
    });
    var l1 = coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
    var a1 = padL + ',' + (padT + plotH) + ' ' + l1 + ' ' + (padL + plotW) + ',' + (padT + plotH);
    var l2 = coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y2.toFixed(1); }).join(' ');
    var dots = coords.map(function (c) {
      var tip = esc(c.p.month + ' | دانش‌آموز: ' + faNum(c.p.students) + ' · نمونه اولیه: ' + faNum(c.p.prototypes || 0));
      return '<g class="cursor-pointer" onmousemove="window.NukhbeAdminPro.showTip(event,\'' + tip + '\')" onmouseleave="window.NukhbeAdminPro.hideTip()">' +
        '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="4.5" fill="' + primary + '" stroke="#fff" stroke-width="1.5" />' +
        '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y2.toFixed(1) + '" r="3.5" fill="' + accent + '" stroke="#fff" stroke-width="1.2" />' +
        '<text x="' + c.x.toFixed(1) + '" y="' + (h - 12) + '" text-anchor="middle" fill="currentColor" font-size="9.5" font-weight="600">' + esc((c.p.month || '').split(' ')[0]) + '</text></g>';
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="w-full h-full text-slate-600 dark:text-slate-300">' + grid +
      '<polygon points="' + a1 + '" fill="' + primary + '" fill-opacity="0.14" />' +
      '<polyline points="' + l1 + '" fill="none" stroke="' + primary + '" stroke-width="2.5" stroke-linejoin="round" />' +
      '<polyline points="' + l2 + '" fill="none" stroke="' + accent + '" stroke-width="2" stroke-dasharray="5,3" />' + dots + '</svg>';
  }

  function buildDonutChart(subgroups, teams) {
    var items = (subgroups || []).map(function (sg, idx) {
      var teamCount = (teams || []).filter(function (t) { return t.subgroupId === sg.id; }).length;
      return { name: sg.shortTitle || sg.title, val: Math.max(2, Math.round((Number(sg.enrolledCount) || 0) / 4)) + teamCount, color: PIE_COLORS[idx % PIE_COLORS.length] };
    });
    var total = items.reduce(function (a, b) { return a + b.val; }, 0) || 1;
    var cx = 92, cy = 92, r = 68, acc = 0;
    var paths = items.map(function (it) {
      var frac = it.val / total, s = acc * 2 * Math.PI - Math.PI / 2;
      acc += frac;
      var e = acc * 2 * Math.PI - Math.PI / 2;
      var tip = esc(it.name + ': ' + faNum(it.val) + ' پروژه (' + faNum(Math.round(frac * 100)) + '٪)');
      return '<path d="M' + cx + ',' + cy + ' L' + (cx + r * Math.cos(s)).toFixed(1) + ',' + (cy + r * Math.sin(s)).toFixed(1) + ' A' + r + ',' + r + ' 0 ' + (frac > 0.5 ? 1 : 0) + ',1 ' + (cx + r * Math.cos(e)).toFixed(1) + ',' + (cy + r * Math.sin(e)).toFixed(1) + ' Z" fill="' + it.color + '" class="cursor-pointer hover:opacity-85" onmousemove="window.NukhbeAdminPro.showTip(event,\'' + tip + '\')" onmouseleave="window.NukhbeAdminPro.hideTip()" />';
    }).join('');
    var legend = items.map(function (it) {
      return '<div class="flex items-center justify-between gap-2 text-xs py-1"><span class="flex items-center gap-2 min-w-0"><span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:' + it.color + '"></span><span class="truncate text-slate-700 dark:text-slate-200 font-medium">' + esc(it.name) + '</span></span>' +
        '<span class="font-bold tabular-nums text-slate-900 dark:text-white shrink-0">' + faNum(it.val) + ' <span class="text-slate-400 font-normal">(' + faNum(Math.round((it.val / total) * 100)) + '٪)</span></span></div>';
    }).join('');
    return '<div class="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center"><div class="sm:col-span-5 flex justify-center"><svg viewBox="0 0 184 184" class="w-44 h-44">' + paths +
      '<circle cx="92" cy="92" r="40" class="fill-white dark:fill-slate-900" /><text x="92" y="88" text-anchor="middle" class="fill-slate-900 dark:fill-white" font-size="19" font-weight="800">' + faNum(total) + '</text><text x="92" y="106" text-anchor="middle" class="fill-slate-400" font-size="10">کل پروژه</text></svg></div><div class="sm:col-span-7 divide-y divide-slate-100 dark:divide-slate-800/80">' + legend + '</div></div>';
  }

  /* ---------------- MODULE 1: OVERVIEW ---------------- */
  function renderOverview(s) {
    var cfg = s.siteConfig, pc = calcPendingCounts(s), secScore = calcSecurityScore(s), diag = getDiag();
    var bmnC = (getBmnSummary().meta && getBmnSummary().meta.counts) || {};
    var cities = s.cityStats || [];
    var underSt = cities.filter(function (c) { return c.underserved; }).reduce(function (a, c) { return a + (Number(c.students) || 0); }, 0);
    var totalSt = cities.reduce(function (a, c) { return a + (Number(c.students) || 0); }, 0) || 1;

    var qItems = [];
    (s.bookings || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).forEach(function (b) { qItems.push({ type: 'رزرو تجهیزات', title: b.resourceName, sub: b.teamName + ' · ' + b.city, action: 'booking', id: b.id }); });
    (s.challenges || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).forEach(function (c) { qItems.push({ type: 'چالش صنعتی', title: c.title, sub: c.companyName + ' · ' + c.city, action: 'challenge', id: c.id }); });
    (s.nominations || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).forEach(function (n) { qItems.push({ type: 'طرح شهاب', title: n.studentName + ' (' + n.grade + ')', sub: n.schoolName + ' · ' + n.city, action: 'nomination', id: n.id }); });
    (s.workshopRequests || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).forEach(function (w) { qItems.push({ type: 'کارگاه مدرسه', title: w.topic, sub: w.schoolName + ' · ' + w.city, action: 'workshop', id: w.id }); });
    (s.industryVisits || []).filter(function (x) { return x.status === 'در انتظار تأیید'; }).forEach(function (v) { qItems.push({ type: 'بازدید صنعتی', title: v.title, sub: v.companyName + ' · ' + v.city, action: 'visit', id: v.id }); });

    var topTeams = (s.teams || []).map(function (t) { return { t: t, sc: calcJudgeTotal(t.judgingScore) || 0 }; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 4);
    var secColor = secScore >= 80 ? 'text-emerald-600 dark:text-emerald-400' : (secScore >= 55 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400');

    return '<div class="space-y-6">' +
      (!(s.security && s.security.adminPasscodeEnabled) ? '<div class="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/70 p-4 flex flex-wrap items-center justify-between gap-3 text-xs"><div class="flex items-center gap-2.5 text-amber-900 dark:text-amber-200 font-bold">' + adminIcon('alert-triangle', 'w-4 h-4 shrink-0') + '<span>هشدار امنیتی: رمز عبور ادمین کل هنوز تنظیم نشده است (پیش از آپلود نهایی روی هاست، قفل امنیتی را فعال کنید).</span></div><button type="button" onclick="window.selectDashTab(\'security\')" class="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer shrink-0">تنظیم رمز ادمین</button></div>' : '') +
      '<div class="rounded-2xl bg-gradient-to-l from-[#0B152B] via-[#0F244A] to-[#0B1222] text-white p-5 sm:p-6 border border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">' +
      '<div class="space-y-1.5"><div class="inline-flex items-center gap-2 text-[11px] font-bold text-cyan-300">' + adminIcon('activity', 'w-3.5 h-3.5') + '<span>مرکز فرماندهی یکپارچه · ' + esc(diag.serverTime || 'آنلاین') + '</span></div>' +
      '<h2 class="text-xl sm:text-2xl font-extrabold">خوش آمدید، ' + esc((s.auth && s.auth.name) || 'ادمین کل') + '</h2>' +
      '<p class="text-xs text-slate-300">کنترل کامل تمام بخش‌های صفحه اصلی، تیم‌ها، داوری، رسانه و کاتالوگ رسمی بنیاد ملی نخبگان</p></div>' +
      '<div class="flex flex-wrap items-center gap-2 shrink-0">' +
      (pc.totalOps > 0 ? '<button type="button" onclick="window.NukhbeAdminPro.bulkApprove(\'all\')" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-extrabold cursor-pointer">' + adminIcon('check', 'w-4 h-4') + '<span>تأیید همه (' + faNum(pc.totalOps) + ')</span></button>' : '') +
      '<button type="button" onclick="window.NukhbeAdminPro.quickAction(\'news\')" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold cursor-pointer">' + adminIcon('plus', 'w-4 h-4') + '<span>خبر جدید</span></button>' +
      '<button type="button" onclick="window.NukhbeAdminPro.quickAction(\'media\')" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold cursor-pointer">' + adminIcon('upload', 'w-4 h-4') + '<span>آپلود رسانه</span></button>' +
      '<a href="api.php?action=export_backup_json" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold">' + adminIcon('download', 'w-4 h-4') + '<span>بکاپ JSON</span></a></div></div>' +

      '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">' +
      kpiTile('دانش‌آموزان تحت پوشش', fmtNum(cfg.stats.studentsCovered), '۱۰ شهرستان استان', 'users', 'bg-blue-500/12 text-blue-700 dark:text-blue-400', 'analytics') +
      kpiTile('نمونه‌های اولیه', fmtNum(cfg.stats.prototypesBuilt), faNum((s.teams || []).length) + ' تیم در سامانه', 'layers', 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-400', 'programs') +
      kpiTile('سهم مناطق محروم', faNum(Math.round((underSt / totalSt) * 100)) + '٪', fmtNum(underSt) + ' دانش‌آموز اولویت', 'bar-chart-3', 'bg-amber-500/15 text-amber-700 dark:text-amber-400', 'analytics') +
      kpiTile('کارتابل منتظر تأیید', faNum(pc.totalOps), 'همه بخش‌های عملیاتی', 'check-square', pc.totalOps > 0 ? 'bg-rose-500/12 text-rose-700 dark:text-rose-400' : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400', 'operations') +
      kpiTile('اسناد بانک بنیاد (BMN)', faNum(bmnC.total_docs || 270), faNum(bmnC.student_docs || 48) + ' سند دانش‌آموزی', 'database', 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-400', 'bmn_hub') +
      kpiTile('پیام‌های میز خدمت', faNum(pc.inquiries), faNum((s.certificates || []).filter(function (c) { return c.status !== 'لغو شده'; }).length) + ' گواهی معتبر', 'inbox', 'bg-teal-500/12 text-teal-700 dark:text-teal-400', 'security') +
      '</div>' +

      '<div class="grid grid-cols-1 xl:grid-cols-12 gap-6">' +
      '<div class="xl:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-4">' +
      '<div class="flex items-center justify-between"><div><h3 class="text-sm font-extrabold">کارتابل تصمیم‌گیری فوری</h3><p class="text-[11px] text-slate-500 mt-0.5">درخواست‌های منتظر بررسی</p></div><button type="button" onclick="window.selectDashTab(\'operations\')" class="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer">همه موارد</button></div>' +
      (qItems.length ? '<div class="space-y-2.5 max-h-80 overflow-y-auto admin-scroll pl-1">' + qItems.slice(0, 6).map(function (it) {
        return '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3 text-xs">' +
          '<div class="min-w-0"><span class="inline-block text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/12 px-2 py-0.5 rounded-md mb-1">' + esc(it.type) + '</span><div class="font-bold text-slate-900 dark:text-white truncate">' + esc(it.title) + '</div><div class="text-[11px] text-slate-500 truncate">' + esc(it.sub) + '</div></div>' +
          '<div class="flex items-center gap-1.5 shrink-0"><button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'' + it.action + '\',\'' + esc(it.id) + '\',\'تأیید شده\')" aria-label="تأیید" class="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer">' + adminIcon('check', 'w-3.5 h-3.5') + '</button>' +
          '<button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'' + it.action + '\',\'' + esc(it.id) + '\',\'رد شده\')" aria-label="رد" class="p-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white cursor-pointer">' + adminIcon('x', 'w-3.5 h-3.5') + '</button></div></div>';
      }).join('') + '</div>' : emptyBox('همه درخواست‌ها بررسی شده‌اند!')) + '</div>' +
      '<div class="xl:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2"><div><h3 class="text-sm font-extrabold">روند رشد ماهانه استعدادها و نمونه‌های اولیه</h3><p class="text-[11px] text-slate-500 mt-0.5">قابل ویرایش در تب تحلیل‌ها و رشد</p></div>' +
      '<div class="flex items-center gap-4 text-[11px]"><span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full" style="background:' + esc(cfg.primaryColor) + '"></span>دانش‌آموزان</span><span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full" style="background:' + esc(cfg.accentColor) + '"></span>نمونه (مقیاس)</span></div></div>' +
      '<div class="h-60">' + buildDualAreaChart(s.monthlyGrowth || [], cfg.primaryColor, cfg.accentColor) + '</div></div></div>' +

      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
      '<div class="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<div class="flex items-center justify-between"><h3 class="text-sm font-extrabold flex items-center gap-2">' + adminIcon('trophy', 'w-4 h-4 text-amber-500') + '<span>برترین تیم‌ها (داوری ۵ محوره)</span></h3><button type="button" onclick="window.NukhbeAdminPro.goProgSub(\'leaderboard\')" class="text-[11px] font-bold text-cyan-600 cursor-pointer">جدول کامل</button></div>' +
      '<div class="space-y-2 text-xs">' + topTeams.map(function (row, idx) {
        return '<div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-2"><div class="min-w-0"><div class="font-bold truncate">' + faNum(idx + 1) + '. ' + esc(row.t.teamName) + '</div><div class="text-[10px] text-slate-500 truncate">' + esc(row.t.city) + ' · TRL ' + faNum(row.t.trlLevel || 3) + '</div></div><span class="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 font-extrabold tabular-nums">' + faNum(row.sc) + '</span></div>';
      }).join('') + '</div></div>' +

      '<div class="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<div class="flex items-center justify-between"><h3 class="text-sm font-extrabold">سلامت و امنیت</h3>' + adminIcon('shield-check', 'w-5 h-5 ' + secColor) + '</div>' +
      '<div class="flex items-baseline justify-between"><span class="text-3xl font-extrabold tabular-nums ' + secColor + '">' + faNum(secScore) + '٪</span><span class="text-[11px] text-slate-500">PHP ' + esc(diag.phpVersion || '') + '</span></div>' +
      '<div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"><div class="h-full rounded-full ' + (secScore >= 80 ? 'bg-emerald-500' : 'bg-amber-500') + '" style="width:' + secScore + '%"></div></div>' +
      '<div class="space-y-1 text-[11px] text-slate-600 dark:text-slate-300"><div class="flex justify-between"><span>قفل رمز ادمین</span><strong>' + ((s.security && s.security.adminPasscodeEnabled) ? 'فعال' : 'خاموش') + '</strong></div><div class="flex justify-between"><span>فایل‌های آپلود</span><strong class="tabular-nums">' + faNum(diag.uploadsCount || 0) + ' فایل</strong></div></div>' +
      '<button type="button" onclick="window.selectDashTab(\'security\')" class="w-full py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">امنیت و بکاپ</button></div>' +

      '<div class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<div class="flex items-center justify-between"><h3 class="text-sm font-extrabold">آخرین وقایع سیستم</h3><button type="button" onclick="window.selectDashTab(\'audit\')" class="text-xs font-bold text-cyan-600 cursor-pointer">گزارش کامل</button></div>' +
      '<div class="divide-y divide-slate-100 dark:divide-slate-800 text-xs">' + (s.auditLogs || []).slice(0, 5).map(function (l) {
        return '<div class="py-2 flex items-center justify-between gap-2"><div class="min-w-0 truncate"><span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold ml-1">' + esc(l.category) + '</span><strong>' + esc(l.action) + '</strong></div><span class="text-[10px] text-slate-400 tabular-nums shrink-0">' + esc(l.timestamp) + '</span></div>';
      }).join('') + '</div></div></div>' +

      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"><div class="flex items-center justify-between"><h3 class="text-sm font-extrabold">ظرفیت ۶ زیرگروه تخصصی</h3><button type="button" onclick="window.selectDashTab(\'users\')" class="text-xs font-bold text-cyan-600 cursor-pointer">ویرایش</button></div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">' + (s.subgroups || []).map(function (sg) {
        var cap = Math.max(1, Number(sg.capacity) || 100), enr = Number(sg.enrolledCount) || 0, pct = Math.min(100, Math.round((enr / cap) * 100));
        return '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5 text-xs"><div class="flex justify-between gap-2"><strong class="truncate">' + esc(sg.index + '. ' + sg.shortTitle) + '</strong><span class="tabular-nums text-[11px] text-slate-500">' + faNum(enr) + '/' + faNum(cap) + '</span></div><div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div class="h-full rounded-full ' + (pct >= 90 ? 'bg-amber-500' : 'bg-cyan-500') + '" style="width:' + pct + '%"></div></div></div>';
      }).join('') + '</div></div></div>';
  }

  /* ---------------- MODULE 2: ANALYTICS & MONTHLY GROWTH ---------------- */
  function renderAnalytics(s) {
    var cfg = s.siteConfig, cities = (s.cityStats || []).slice();
    var filtered = ui.cityFilter === 'underserved' ? cities.filter(function (c) { return c.underserved; }) : cities;
    var sorted = filtered.slice().sort(function (a, b) {
      var k = ui.citySortKey, av = k === 'city' ? String(a.city || '') : (Number(a[k]) || 0), bv = k === 'city' ? String(b.city || '') : (Number(b[k]) || 0);
      return av < bv ? (ui.citySortDir === 'asc' ? -1 : 1) : (av > bv ? (ui.citySortDir === 'asc' ? 1 : -1) : 0);
    });
    var selCity = cities.find(function (c) { return c.city === ui.selectedCity; }) || cities[0];
    var mg = s.monthlyGrowth || [];

    return '<div id="printable-admin-report" class="space-y-6">' +
      '<div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-xl font-extrabold">تحلیل‌ها، عدالت آموزشی و آمار رشد ماهانه</h2><p class="text-xs text-slate-500 mt-1">مدیریت آمار ۱۰ شهرستان و سری زمانی رشد ماهانه</p></div>' +
      '<div class="flex flex-wrap gap-2 print:hidden"><a href="api.php?action=export_csv" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold">' + adminIcon('download', 'w-3.5 h-3.5') + '<span>CSV شهرستان‌ها</span></a><button type="button" onclick="window.print()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + adminIcon('printer', 'w-3.5 h-3.5') + '<span>چاپ A4</span></button></div></div>' +

      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
      '<div class="flex flex-wrap items-center justify-between gap-3"><h3 class="text-sm font-extrabold">پایش و ویرایش سریع آمار ۱۰ شهرستان</h3><div class="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">' +
      '<button type="button" onclick="window.NukhbeAdminPro.setCityFilter(\'all\')" class="px-3 py-1.5 rounded-lg font-bold cursor-pointer ' + (ui.cityFilter === 'all' ? 'bg-white dark:bg-slate-900 shadow-2xs' : 'text-slate-500') + '">همه</button>' +
      '<button type="button" onclick="window.NukhbeAdminPro.setCityFilter(\'underserved\')" class="px-3 py-1.5 rounded-lg font-bold cursor-pointer ' + (ui.cityFilter === 'underserved' ? 'bg-amber-500 text-slate-950' : 'text-slate-500') + '">کمتر برخوردار</button></div></div>' +
      '<div class="grid grid-cols-2 sm:grid-cols-5 gap-3">' + filtered.map(function (c) {
        var sel = selCity && selCity.city === c.city;
        return '<button type="button" onclick="window.NukhbeAdminPro.selectCity(\'' + esc(c.city) + '\')" class="text-right p-3 rounded-xl border transition-all cursor-pointer ' + (sel ? 'border-cyan-500 bg-cyan-50/70 dark:bg-cyan-950/30' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800') + '"><div class="flex items-center justify-between"><strong class="text-xs">' + esc(c.city) + '</strong>' + (c.underserved ? '<span class="w-2 h-2 rounded-full bg-amber-500"></span>' : '') + '</div><div class="text-[11px] text-slate-500 mt-1 tabular-nums">' + faNum(c.students) + ' نفر · ' + faNum(c.mobileKitsAssigned) + ' کیت</div></button>';
      }).join('') + '</div>' +
      (selCity ? '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4 text-xs"><div class="flex flex-wrap gap-4"><strong>' + esc(selCity.city) + '</strong><span>دانش‌آموز: <strong>' + faNum(selCity.students) + '</strong></span><span>نمونه: <strong>' + faNum(selCity.prototypes) + '</strong></span><span>کیت: <strong>' + faNum(selCity.mobileKitsAssigned) + '</strong></span></div><button type="button" onclick="window.NukhbeAdminPro.openCityDrawer(\'' + esc(selCity.city) + '\')" class="px-3.5 py-2 rounded-xl bg-brand-primary text-white font-bold cursor-pointer print:hidden">ویرایش آمار</button></div>' : '') + '</div>' +

      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
      '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2"><h3 class="text-sm font-extrabold">مقایسه دانش‌آموزان و نمونه‌ها (شهرستان‌ها)</h3><div class="h-64">' + buildDualBarChart(cities, cfg.primaryColor, cfg.accentColor) + '</div></div>' +
      '<div class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2"><h3 class="text-sm font-extrabold">سهم پروژه‌ها در ۶ زیرگروه</h3>' + buildDonutChart(s.subgroups || [], s.teams || []) + '</div></div>' +

      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
      '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800"><h3 class="text-sm font-extrabold">جدول مرتب‌شونده ۱۰ شهرستان</h3></div><div class="overflow-x-auto"><table class="w-full text-xs text-right min-w-[540px]"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr>' +
      [['city','شهرستان'],['students','دانش‌آموز'],['prototypes','نمونه'],['mobileKitsAssigned','کیت']].map(function (col) {
        return '<th class="px-4 py-3 font-extrabold"><button type="button" onclick="window.NukhbeAdminPro.sortCities(\'' + col[0] + '\')" class="cursor-pointer">' + col[1] + (ui.citySortKey === col[0] ? (ui.citySortDir === 'asc' ? ' ▲' : ' ▼') : '') + '</button></th>';
      }).join('') + '<th class="px-4 py-3 font-extrabold print:hidden">ویرایش</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' +
      sorted.map(function (c) {
        return '<tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"><td class="px-4 py-2.5 font-bold">' + esc(c.city) + (c.underserved ? ' <span class="text-[10px] text-amber-600">(اولویت)</span>' : '') + '</td><td class="px-4 py-2.5 tabular-nums">' + faNum(c.students) + '</td><td class="px-4 py-2.5 tabular-nums">' + faNum(c.prototypes) + '</td><td class="px-4 py-2.5 tabular-nums">' + faNum(c.mobileKitsAssigned) + '</td><td class="px-4 py-2.5 print:hidden"><button type="button" onclick="window.NukhbeAdminPro.openCityDrawer(\'' + esc(c.city) + '\')" class="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button></td></tr>';
      }).join('') + '</tbody></table></div></div>' +

      '<div class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 print:hidden">' +
      '<div class="flex items-center justify-between"><h3 class="text-sm font-extrabold">ویرایش آمار رشد ماهانه</h3><button type="button" onclick="window.NukhbeAdminPro.openGrowthDrawer()" class="px-3 py-1.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ویرایش / افزودن ماه</button></div>' +
      '<div class="overflow-x-auto"><table class="w-full text-xs text-right"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr><th class="px-3 py-2">ماه</th><th class="px-3 py-2">دانش‌آموز</th><th class="px-3 py-2">نمونه</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' +
      mg.map(function (r) { return '<tr><td class="px-3 py-2 font-bold">' + esc(r.month) + '</td><td class="px-3 py-2 tabular-nums">' + faNum(r.students) + '</td><td class="px-3 py-2 tabular-nums">' + faNum(r.prototypes) + '</td></tr>'; }).join('') +
      '</tbody></table></div></div></div></div>';
  }

  /* ---------------- MODULE 3: OPERATIONS ---------------- */
  function renderOperations(s) {
    var pc = calcPendingCounts(s);
    var subs = [
      { id: 'bookings', label: 'رزرو تجهیزات', badge: pc.bookings, csv: 'bookings' },
      { id: 'challenges', label: 'چالش‌های صنعتی', badge: pc.challenges, csv: 'challenges' },
      { id: 'nominations', label: 'معرفی‌های شهاب', badge: pc.nominations, csv: 'nominations' },
      { id: 'workshops', label: 'کارگاه مدارس', badge: pc.workshops, csv: 'workshops' },
      { id: 'visits', label: 'بازدیدهای صنعتی', badge: pc.visits, csv: 'visits' },
      { id: 'mentors', label: 'تخصیص منتور', badge: 0, csv: '' }
    ];
    var q = (ui.opsSearch || '').trim().toLowerCase();
    var okRow = function (r, txt) {
      if (ui.opsStatus !== 'همه' && r.status !== ui.opsStatus) return false;
      if (q && txt.toLowerCase().indexOf(q) === -1) return false;
      return true;
    };
    var actSub = subs.find(function (x) { return x.id === ui.opsSub; }) || subs[0];
    var html = '';

    if (ui.opsSub === 'bookings') {
      var lb = (s.bookings || []).filter(function (b) { return okRow(b, (b.resourceName||'') + ' ' + (b.teamName||'') + ' ' + (b.city||'') + ' ' + (b.studentName||'')); });
      html = lb.length ? lb.map(function (b) {
        return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">' +
          '<div class="space-y-1"><div class="font-extrabold">' + esc(b.resourceName) + '</div><div class="text-slate-500">' + esc((b.teamName||'') + ' · ' + (b.studentName||'') + ' · ' + (b.city||'') + ' · ' + (b.requestedDate||'')) + '</div>' + (b.purpose ? '<div class="text-[11px] text-slate-600 dark:text-slate-300">' + esc(b.purpose) + '</div>' : '') + '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' + statusBadge(b.status) +
          '<button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'booking\',\'' + esc(b.id) + '\',\'تأیید شده\')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">تأیید</button>' +
          '<button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'booking\',\'' + esc(b.id) + '\',\'رد شده\')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">رد</button>' +
          '<button type="button" onclick="window.NukhbeAdminPro.delOps(\'booking\',\'' + esc(b.id) + '\')" class="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-rose-600 cursor-pointer" aria-label="حذف">' + adminIcon('trash-2', 'w-3.5 h-3.5') + '</button></div></div>';
      }).join('') : emptyBox('رزروی یافت نشد.');
    } else if (ui.opsSub === 'challenges') {
      var lc = (s.challenges || []).filter(function (c) { return okRow(c, (c.title||'') + ' ' + (c.companyName||'') + ' ' + (c.city||'')); });
      html = '<div class="flex justify-end pb-2"><button type="button" onclick="window.NukhbeAdminPro.openChallengeDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + adminIcon('plus', 'w-4 h-4') + '<span>ثبت چالش صنعتی جدید</span></button></div>' +
        (lc.length ? lc.map(function (c) {
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">' +
            '<div class="space-y-1 max-w-2xl"><div class="font-extrabold">' + esc(c.title) + '</div><div class="text-slate-500">' + esc((c.companyName||'') + ' · ' + (c.domain||'') + ' · ' + (c.city||'')) + '</div><div class="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">حمایت: ' + esc(c.reward||'') + '</div></div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' + statusBadge(c.status) +
            '<button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'challenge\',\'' + esc(c.id) + '\',\'تأیید شده\')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">تأیید</button>' +
            '<button type="button" onclick="window.NukhbeAdminPro.openChallengeDrawer(\'' + esc(c.id) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button>' +
            '<button type="button" onclick="window.NukhbeAdminPro.delOps(\'challenge\',\'' + esc(c.id) + '\')" class="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-rose-600 cursor-pointer" aria-label="حذف">' + adminIcon('trash-2', 'w-3.5 h-3.5') + '</button></div></div>';
        }).join('') : emptyBox('چالشی یافت نشد.'));
    } else if (ui.opsSub === 'nominations') {
      var ln = (s.nominations || []).filter(function (n) { return okRow(n, (n.studentName||'') + ' ' + (n.schoolName||'') + ' ' + (n.city||'') + ' ' + (n.talentDomain||'')); });
      html = '<div class="flex justify-end pb-2"><button type="button" onclick="window.NukhbeAdminPro.openNominationDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + adminIcon('plus', 'w-4 h-4') + '<span>ثبت دانش‌آموز طرح شهاب</span></button></div>' +
        (ln.length ? ln.map(function (n) {
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">' +
            '<div class="space-y-1"><div class="font-extrabold">' + esc(n.studentName) + ' <span class="font-normal text-slate-500">(' + esc(n.grade) + ')</span></div><div class="text-slate-500">' + esc((n.schoolName||'') + ' · ' + (n.city||'') + ' · ' + (n.talentDomain||'')) + '</div></div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' + statusBadge(n.status) +
            '<button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'nomination\',\'' + esc(n.id) + '\',\'تأیید شده\')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">تأیید</button>' +
            '<button type="button" onclick="window.NukhbeAdminPro.openNominationDrawer(\'' + esc(n.id) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button>' +
            '<button type="button" onclick="window.NukhbeAdminPro.delOps(\'nomination\',\'' + esc(n.id) + '\')" class="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-rose-600 cursor-pointer" aria-label="حذف">' + adminIcon('trash-2', 'w-3.5 h-3.5') + '</button></div></div>';
        }).join('') : emptyBox('معرفی شهابی یافت نشد.'));
    } else if (ui.opsSub === 'workshops') {
      var lw = (s.workshopRequests || []).filter(function (w) { return okRow(w, (w.topic||'') + ' ' + (w.schoolName||'') + ' ' + (w.city||'')); });
      html = lw.length ? lw.map(function (w) {
        return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">' +
          '<div class="space-y-1"><div class="font-extrabold">' + esc(w.topic) + '</div><div class="text-slate-500">' + esc((w.schoolName||'') + ' · ' + (w.city||'') + ' · ' + faNum(w.studentCount||0) + ' نفر') + '</div></div>' +
          '<div class="flex items-center gap-1.5">' + statusBadge(w.status) +
          '<button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'workshop\',\'' + esc(w.id) + '\',\'تأیید شده\')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">تأیید</button>' +
          '<button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'workshop\',\'' + esc(w.id) + '\',\'رد شده\')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">رد</button>' +
          '<button type="button" onclick="window.NukhbeAdminPro.delOps(\'workshop\',\'' + esc(w.id) + '\')" class="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-rose-600 cursor-pointer" aria-label="حذف">' + adminIcon('trash-2', 'w-3.5 h-3.5') + '</button></div></div>';
      }).join('') : emptyBox('درخواستی یافت نشد.');
    } else if (ui.opsSub === 'visits') {
      var lv = (s.industryVisits || []).filter(function (v) { return okRow(v, (v.title||'') + ' ' + (v.companyName||'') + ' ' + (v.city||'')); });
      html = lv.length ? lv.map(function (v) {
        return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">' +
          '<div class="space-y-1"><div class="font-extrabold">' + esc(v.title) + '</div><div class="text-slate-500">' + esc((v.companyName||'') + ' · ' + (v.date||'') + ' · ظرفیت ' + faNum(v.capacity||0)) + '</div></div>' +
          '<div class="flex items-center gap-1.5">' + statusBadge(v.status) +
          '<button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'visit\',\'' + esc(v.id) + '\',\'تأیید شده\')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">تأیید</button>' +
          '<button type="button" onclick="window.NukhbeAdminPro.decideQueue(\'visit\',\'' + esc(v.id) + '\',\'رد شده\')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">رد</button>' +
          '<button type="button" onclick="window.NukhbeAdminPro.delOps(\'visit\',\'' + esc(v.id) + '\')" class="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-rose-600 cursor-pointer" aria-label="حذف">' + adminIcon('trash-2', 'w-3.5 h-3.5') + '</button></div></div>';
      }).join('') : emptyBox('بازدیدی یافت نشد.');
    } else {
      var mentors = (s.users || []).filter(function (u) { return u.role === 'mentor'; });
      html = (s.teams || []).map(function (t) {
        return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">' +
          '<div><div class="font-extrabold">' + esc(t.teamName) + '</div><div class="text-slate-500">' + esc(t.projectTitle + ' · ' + t.city) + '</div></div>' +
          '<select onchange="window.assignTeamMentor(\'' + esc(t.id) + '\', this)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold cursor-pointer">' +
          mentors.map(function (m) { return '<option value="' + esc(m.id) + '" ' + (m.id === t.assignedMentorId ? 'selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></div>';
      }).join('');
    }

    var scopePend = ui.opsSub === 'mentors' ? 0 : (pc[ui.opsSub] || 0);
    return '<div class="space-y-5"><div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">' +
      '<div class="flex flex-wrap items-center justify-between gap-3"><div class="flex flex-wrap gap-1.5">' +
      subs.map(function (st) {
        var act = ui.opsSub === st.id;
        return '<button type="button" onclick="window.NukhbeAdminPro.setOpsSub(\'' + st.id + '\')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ' + (act ? 'bg-brand-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300') + '"><span>' + st.label + '</span>' + (st.badge > 0 ? '<span class="px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ' + (act ? 'bg-white/20' : 'bg-amber-500/20 text-amber-800 dark:text-amber-300') + '">' + faNum(st.badge) + '</span>' : '') + '</button>';
      }).join('') + '</div><div class="flex flex-wrap gap-2">' +
      (actSub.csv ? '<a href="api.php?action=export_entity_csv&entity=' + actSub.csv + '" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">' + adminIcon('download', 'w-3.5 h-3.5') + '<span>CSV</span></a>' : '') +
      (scopePend > 0 ? '<button type="button" onclick="window.NukhbeAdminPro.bulkApprove(\'' + ui.opsSub + '\')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">' + adminIcon('check', 'w-3.5 h-3.5') + '<span>تأیید گروهی (' + faNum(scopePend) + ')</span></button>' : '') + '</div></div>' +
      (ui.opsSub !== 'mentors' ? '<div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">' +
        '<div class="relative flex-1 min-w-[220px] max-w-md"><span class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">' + adminIcon('search', 'w-4 h-4') + '</span><input id="ops-search-inp" type="search" value="' + esc(ui.opsSearch) + '" oninput="window.NukhbeAdminPro.setOpsSearch(this.value)" placeholder="جستجوی زنده..." class="w-full pr-9 pl-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs" /></div>' +
        '<div class="flex flex-wrap gap-1.5">' + ['همه', 'در انتظار تأیید', 'تأیید شده', 'رد شده'].map(function (st) {
          return '<button type="button" onclick="window.NukhbeAdminPro.setOpsStatus(\'' + st + '\')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ' + (ui.opsStatus === st ? 'bg-cyan-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300') + '">' + st + '</button>';
        }).join('') + '</div></div>' : '') + '</div>' +
      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' + html + '</div></div>';
  }

  /* ---------------- MODULE 4: PROGRAMS (TEAMS, LEADERBOARD, EVENTS, CERTS) ---------------- */
  function renderPrograms(s) {
    var subs = [
      { id: 'teams', label: 'تیم‌ها و پروژه‌ها', count: (s.teams || []).length },
      { id: 'leaderboard', label: 'جدول رتبه‌بندی داوری', count: (s.teams || []).length },
      { id: 'events', label: 'رویدادها و بوت‌کمپ‌ها', count: (s.events || []).length },
      { id: 'certificates', label: 'گواهی‌نامه‌های رسمی', count: (s.certificates || []).length }
    ];
    var sgMap = {};
    (s.subgroups || []).forEach(function (g) { sgMap[g.id] = g.shortTitle || g.title; });
    var body = '';

    if (ui.progSub === 'teams') {
      body = '<div class="flex flex-wrap justify-end gap-2"><a href="api.php?action=export_entity_csv&entity=teams" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">' + adminIcon('download', 'w-3.5 h-3.5') + '<span>CSV تیم‌ها</span></a>' +
        '<button type="button" onclick="window.NukhbeAdminPro.openTeamDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + adminIcon('plus', 'w-4 h-4') + '<span>افزودن تیم جدید</span></button></div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">' + (s.teams || []).map(function (t) {
          var jt = calcJudgeTotal(t.judgingScore), pct = Math.max(0, Math.min(100, Number(t.progressPercent) || 0));
          return '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between text-xs">' +
            (t.imageUrl ? '<div class="h-32 bg-slate-100 dark:bg-slate-800 overflow-hidden"><img src="' + esc(t.imageUrl) + '" alt="" class="w-full h-full object-cover" /></div>' : '') +
            '<div class="p-5 flex-1 flex flex-col justify-between gap-4">' +
            '<div class="space-y-2.5"><div class="flex flex-wrap items-center justify-between gap-2"><span class="px-2.5 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary dark:text-cyan-300 font-bold">' + esc(sgMap[t.subgroupId] || t.subgroupId) + ' · ' + esc(t.city) + '</span>' +
            '<div class="flex gap-1.5"><span class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono-tabular font-bold">TRL ' + faNum(t.trlLevel || 3) + '</span>' + (jt !== null ? '<span class="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold">داوری ' + faNum(jt) + '</span>' : '') + '</div></div>' +
            '<h3 class="text-sm font-extrabold">' + esc(t.teamName + ' — ' + t.projectTitle) + '</h3>' +
            '<div class="space-y-1"><div class="flex justify-between text-[11px]"><span>پیشرفت (گام ' + faNum(t.roadmapStep || 1) + ' از ۴)</span><strong class="tabular-nums">' + faNum(pct) + '٪</strong></div><div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"><div class="h-full bg-cyan-500 rounded-full" style="width:' + pct + '%"></div></div></div>' +
            '<div class="text-slate-500 space-y-0.5"><div>اعضا: <strong class="text-slate-700 dark:text-slate-200">' + esc((t.members || []).join('، ') || '—') + '</strong></div><div>منتور: <strong class="text-slate-700 dark:text-slate-200">' + esc(t.assignedMentorName || '—') + '</strong> · حامی: <strong class="text-slate-700 dark:text-slate-200">' + esc(t.sponsoredBy || '—') + '</strong></div></div></div>' +
            '<div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex gap-1.5"><button type="button" onclick="window.NukhbeAdminPro.openJudgeDrawer(\'' + esc(t.id) + '\')" class="px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold cursor-pointer">داوری ۵ محوره</button>' +
            '<button type="button" onclick="window.NukhbeAdminPro.openInspectTeamDrawer(\'' + esc(t.id) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">کانبان و لاگ</button></div>' +
            '<div class="flex gap-1.5"><button type="button" onclick="window.NukhbeAdminPro.openTeamDrawer(\'' + esc(t.id) + '\')" class="px-3 py-1.5 rounded-lg bg-brand-primary text-white font-bold cursor-pointer">ویرایش</button>' +
            '<button type="button" onclick="window.NukhbeAdminPro.deleteTeam(\'' + esc(t.id) + '\')" class="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-rose-600 cursor-pointer" aria-label="حذف">' + adminIcon('trash-2', 'w-3.5 h-3.5') + '</button></div></div></div></div>';
        }).join('') + '</div>';
    } else if (ui.progSub === 'leaderboard') {
      var ranked = (s.teams || []).map(function (t) { return { t: t, sc: t.judgingScore || null, total: calcJudgeTotal(t.judgingScore) || 0 }; }).sort(function (a, b) { return b.total - a.total; });
      body = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-xs text-right min-w-[780px]"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr><th class="px-4 py-3">رتبه</th><th class="px-4 py-3">تیم و پروژه</th><th class="px-4 py-3">نوآوری</th><th class="px-4 py-3">اثر بومی</th><th class="px-4 py-3">کیفیت فنی</th><th class="px-4 py-3">کار تیمی</th><th class="px-4 py-3">اخلاق</th><th class="px-4 py-3">امتیاز کل</th><th class="px-4 py-3">عملیات</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' +
        ranked.map(function (r, idx) {
          var s0 = r.sc || {};
          return '<tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"><td class="px-4 py-3 font-extrabold tabular-nums">' + faNum(idx + 1) + '</td><td class="px-4 py-3"><div class="font-bold">' + esc(r.t.teamName) + '</div><div class="text-[11px] text-slate-500">' + esc(r.t.projectTitle) + '</div></td>' +
            ['innovation','localImpact','technicalQuality','teamwork','techEthics'].map(function (k) { return '<td class="px-4 py-3 tabular-nums">' + faNum(s0[k] || 0) + '</td>'; }).join('') +
            '<td class="px-4 py-3"><span class="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 font-extrabold tabular-nums">' + faNum(r.total) + ' / ۱۰۰</span></td>' +
            '<td class="px-4 py-3"><button type="button" onclick="window.NukhbeAdminPro.openJudgeDrawer(\'' + esc(r.t.id) + '\')" class="px-3 py-1.5 rounded-lg bg-brand-primary text-white font-bold cursor-pointer">ثبت / ویرایش نمره</button></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    } else if (ui.progSub === 'events') {
      body = '<div class="flex flex-wrap justify-end gap-2"><a href="api.php?action=export_entity_csv&entity=events" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">' + adminIcon('download', 'w-3.5 h-3.5') + '<span>CSV رویدادها</span></a>' +
        '<button type="button" onclick="window.NukhbeAdminPro.openEventDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + adminIcon('plus', 'w-4 h-4') + '<span>ایجاد رویداد جدید</span></button></div>' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-xs text-right min-w-[760px]"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr><th class="px-4 py-3">عنوان</th><th class="px-4 py-3">محور / شهرستان</th><th class="px-4 py-3">تاریخ</th><th class="px-4 py-3">ظرفیت</th><th class="px-4 py-3">وضعیت</th><th class="px-4 py-3">عملیات</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' +
        (s.events || []).map(function (ev) {
          var cap = Math.max(1, Number(ev.capacity) || 50), reg = Number(ev.registeredCount) || 0, pct = Math.min(100, Math.round((reg / cap) * 100));
          return '<tr><td class="px-4 py-3"><div class="font-bold">' + esc(ev.title) + '</div><div class="text-[11px] text-slate-500">' + esc(ev.prize || '') + '</div></td><td class="px-4 py-3">' + esc((ev.track||'') + ' · ' + (ev.city||'')) + '</td><td class="px-4 py-3 tabular-nums">' + esc(ev.date||'') + '</td><td class="px-4 py-3 w-36"><div class="text-[11px] tabular-nums mb-1">' + faNum(reg) + ' / ' + faNum(cap) + '</div><div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div class="h-full bg-cyan-500 rounded-full" style="width:' + pct + '%"></div></div></td><td class="px-4 py-3">' + statusBadge(ev.status || 'در حال ثبت‌نام') + '</td><td class="px-4 py-3"><div class="flex gap-1.5"><button type="button" onclick="window.NukhbeAdminPro.openEventDrawer(\'' + esc(ev.id) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button><button type="button" onclick="window.NukhbeAdminPro.deleteEvent(\'' + esc(ev.id) + '\')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div></td></tr>';
        }).join('') + '</tbody></table></div></div>' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-sm font-extrabold">ثبت‌نام‌کنندگان رویدادها (' + faNum((s.eventRegistrations || []).length) + ')</h3>' +
        '<a href="api.php?action=export_entity_csv&entity=event_registrations" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold">' + adminIcon('download', 'w-3.5 h-3.5') + '<span>CSV شرکت‌کنندگان</span></a></div>' +
        ((s.eventRegistrations || []).length ? '<div class="overflow-x-auto"><table class="w-full text-xs text-right min-w-[740px]"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr><th class="px-3 py-2.5">کد رهگیری</th><th class="px-3 py-2.5">نام و نام خانوادگی</th><th class="px-3 py-2.5">موبایل</th><th class="px-3 py-2.5">شهرستان / پایه / مدرسه</th><th class="px-3 py-2.5">رویداد</th><th class="px-3 py-2.5">تاریخ</th><th class="px-3 py-2.5">عملیات</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' +
        (s.eventRegistrations || []).map(function (er) {
          return '<tr><td class="px-3 py-2.5 font-mono-tabular font-bold text-cyan-600 dark:text-cyan-400">' + esc(er.trackingCode || '') + '</td><td class="px-3 py-2.5 font-bold">' + esc(er.fullName || '') + '</td><td class="px-3 py-2.5 font-mono-tabular" dir="ltr">' + esc(er.phone || '') + '</td><td class="px-3 py-2.5">' + esc((er.city || '') + (er.grade ? ' · ' + er.grade : '') + (er.school ? ' · ' + er.school : '')) + '</td><td class="px-3 py-2.5 max-w-[180px] truncate" title="' + esc(er.eventTitle || '') + '">' + esc(er.eventTitle || '') + '</td><td class="px-3 py-2.5 tabular-nums">' + esc(er.registeredAt || '') + '</td><td class="px-3 py-2.5"><button type="button" onclick="window.NukhbeAdminPro.deleteEventReg(\'' + esc(er.id) + '\')" class="px-2 py-1 rounded bg-rose-600 text-white font-bold cursor-pointer">حذف</button></td></tr>';
        }).join('') + '</tbody></table></div>' : emptyBox('هنوز ثبت‌نام واقعی برای رویدادها ثبت نشده است.')) + '</div>';
    } else {
      body = '<div class="flex flex-wrap justify-end gap-2"><a href="api.php?action=export_entity_csv&entity=certificates" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">' + adminIcon('download', 'w-3.5 h-3.5') + '<span>CSV گواهی‌ها</span></a>' +
        '<button type="button" onclick="window.NukhbeAdminPro.openCertDrawer()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + adminIcon('plus', 'w-4 h-4') + '<span>صدور گواهی‌نامه جدید</span></button></div>' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-xs text-right min-w-[780px]"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr><th class="px-4 py-3">کد استعلام</th><th class="px-4 py-3">دانش‌آموز / مدرسه</th><th class="px-4 py-3">تیم و پروژه</th><th class="px-4 py-3">تاریخ</th><th class="px-4 py-3">وضعیت</th><th class="px-4 py-3">عملیات</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' +
        (s.certificates || []).map(function (c) {
          return '<tr><td class="px-4 py-3 font-mono-tabular font-bold text-brand-primary dark:text-cyan-400">' + esc(c.code) + '</td><td class="px-4 py-3"><div class="font-bold">' + esc(c.studentName) + '</div><div class="text-[11px] text-slate-500">' + esc((c.school||'') + ' · ' + (c.city||'')) + '</div></td><td class="px-4 py-3"><div class="font-semibold">' + esc(c.teamName||'') + '</div><div class="text-[11px] text-slate-500">' + esc(c.projectTitle||'') + '</div></td><td class="px-4 py-3 tabular-nums">' + esc(c.issuedDate||'') + '</td><td class="px-4 py-3">' + statusBadge(c.status || 'معتبر') + '</td><td class="px-4 py-3"><div class="flex gap-1.5"><button type="button" onclick="window.NukhbeAdminPro.openCertPreview(\'' + esc(c.code) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">پیش‌نمایش</button><a href="certificate.html?code=' + encodeURIComponent(c.code) + '" target="_blank" class="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">چاپ / QR ↗</a><button type="button" onclick="window.NukhbeAdminPro.toggleCert(\'' + esc(c.code) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">' + ((c.status || 'معتبر') === 'معتبر' ? 'تعلیق' : 'فعال') + '</button><button type="button" onclick="window.NukhbeAdminPro.deleteCert(\'' + esc(c.code) + '\')" class="p-1.5 rounded-lg bg-rose-600 text-white cursor-pointer" aria-label="حذف">' + adminIcon('trash-2', 'w-3.5 h-3.5') + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }

    return '<div class="space-y-5"><div class="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">' +
      subs.map(function (st) {
        return '<button type="button" onclick="window.NukhbeAdminPro.setProgSub(\'' + st.id + '\')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ' + (ui.progSub === st.id ? 'bg-brand-primary text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800') + '"><span>' + st.label + '</span><span class="px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ' + (ui.progSub === st.id ? 'bg-white/20' : 'bg-slate-200/80 dark:bg-slate-700') + '">' + faNum(st.count) + '</span></button>';
      }).join('') + '</div>' + body + '</div>';
  }

  /* ---------------- MODULE 5: RESOURCES, LAB SLOTS & MENTORING ---------------- */
  function renderResources(s) {
    var subs = [
      { id: 'resources', label: 'آزمایشگاه‌ها، کیت‌ها و GPU', count: (s.resources || []).length },
      { id: 'slots', label: 'نوبت‌های آزمایشگاه دانشگاهی', count: (s.labSlots || []).length },
      { id: 'sessions', label: 'جلسات منتورینگ و رضایت والدین', count: (s.mentorSessions || []).length }
    ];
    var body = '';
    if (ui.resSub === 'resources') {
      body = '<div class="flex flex-wrap justify-end gap-2"><a href="api.php?action=export_entity_csv&entity=resources" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">' + adminIcon('download', 'w-3.5 h-3.5') + '<span>CSV زیرساخت‌ها</span></a>' +
        '<button type="button" onclick="window.NukhbeAdminPro.openResourceDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + adminIcon('plus', 'w-4 h-4') + '<span>افزودن زیرساخت / کیت</span></button></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' + (s.resources || []).map(function (r) {
          return '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between text-xs">' +
            (r.imageUrl ? '<div class="h-32 bg-slate-100 dark:bg-slate-800 overflow-hidden"><img src="' + esc(r.imageUrl) + '" alt="" class="w-full h-full object-cover" /></div>' : '') +
            '<div class="p-5 flex-1 flex flex-col justify-between gap-3">' +
            '<div class="space-y-2"><div class="flex flex-wrap items-center justify-between gap-2"><span class="px-2.5 py-0.5 rounded-full bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 font-bold">' + esc(r.type) + '</span>' + (r.priorityForUnderserved ? '<span class="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold">اولویت مناطق محروم</span>' : '') + '</div>' +
            '<h3 class="text-sm font-extrabold">' + esc(r.name) + '</h3><div class="text-slate-500">' + esc((r.hostInstitution||'') + ' · ' + (r.city||'')) + '</div><div class="text-slate-600 dark:text-slate-300">' + esc(r.availabilityNote||'') + '</div></div>' +
            '<div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"><button type="button" onclick="window.NukhbeAdminPro.openResourceDrawer(\'' + esc(r.id) + '\')" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button><button type="button" onclick="window.NukhbeAdminPro.deleteResource(\'' + esc(r.id) + '\')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div></div></div>';
        }).join('') + '</div>';
    } else if (ui.resSub === 'slots') {
      body = '<div class="flex justify-end"><button type="button" onclick="window.NukhbeAdminPro.openSlotDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + adminIcon('plus', 'w-4 h-4') + '<span>افزودن نوبت جدید</span></button></div>' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">' + (s.labSlots || []).map(function (sl) {
          return '<div class="p-4 flex flex-wrap items-center justify-between gap-3 text-xs"><div><div class="font-extrabold">' + esc(sl.labName) + '</div><div class="text-slate-500 mt-0.5">' + esc((sl.university||'') + ' · ' + (sl.dayAndTime||'') + ' · منتور: ' + (sl.mentorName||'—')) + '</div></div><div class="flex items-center gap-2"><span class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold tabular-nums">ظرفیت ' + faNum(sl.capacity) + ' نفر</span><button type="button" onclick="window.NukhbeAdminPro.openSlotDrawer(\'' + esc(sl.id) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button><button type="button" onclick="window.NukhbeAdminPro.deleteSlot(\'' + esc(sl.id) + '\')" class="p-1.5 rounded-lg bg-rose-600 text-white cursor-pointer" aria-label="حذف">' + adminIcon('trash-2', 'w-3.5 h-3.5') + '</button></div></div>';
        }).join('') + '</div>';
    } else {
      var pc = s.parentConsent || {};
      body = '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">' +
        '<div class="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 h-fit"><h3 class="text-sm font-extrabold">وضعیت رضایت‌نامه والدین</h3>' +
        '<div class="space-y-1.5 text-slate-600 dark:text-slate-300"><div>دانش‌آموز: <strong>' + esc(pc.studentName || '—') + '</strong></div><div>مدرسه: <strong>' + esc(pc.school || '—') + '</strong></div><div>میزان حضور: <strong class="tabular-nums">' + faNum(pc.attendanceRate || 0) + '٪</strong></div><div>اردو: <strong>' + esc(pc.campTitle || '—') + '</strong></div></div>' +
        '<div>' + statusBadge(pc.campConsentApproved ? 'تأیید شده' : 'در انتظار تأیید') + '</div></div>' +
        '<div class="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"><h3 class="text-sm font-extrabold">گزارش جلسات منتورینگ (' + faNum((s.mentorSessions || []).length) + ')</h3>' +
        ((s.mentorSessions || []).length ? (s.mentorSessions || []).map(function (ms) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-3"><div class="space-y-1"><div class="font-bold">' + esc(ms.teamName + ' — ' + ms.topic) + '</div><p class="text-slate-600 dark:text-slate-300">' + esc(ms.feedback) + '</p><div class="text-[11px] text-slate-400">' + esc(ms.mentorName + ' · ' + ms.date) + '</div></div><button type="button" onclick="window.NukhbeAdminPro.deleteSession(\'' + esc(ms.id) + '\')" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer" aria-label="حذف">' + adminIcon('trash-2', 'w-3.5 h-3.5') + '</button></div>';
        }).join('') : emptyBox('جلسه‌ای ثبت نشده است.')) + '</div></div>';
    }
    return '<div class="space-y-5"><div class="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">' +
      subs.map(function (st) {
        return '<button type="button" onclick="window.NukhbeAdminPro.setResSub(\'' + st.id + '\')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ' + (ui.resSub === st.id ? 'bg-brand-primary text-white' : 'text-slate-600 dark:text-slate-300') + '"><span>' + st.label + '</span><span class="px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ' + (ui.resSub === st.id ? 'bg-white/20' : 'bg-slate-200/80 dark:bg-slate-700') + '">' + faNum(st.count) + '</span></button>';
      }).join('') + '</div>' + body + '</div>';
  }

  /* ---------------- MODULE 9: USERS & SUBGROUPS ---------------- */
  function renderUsers(s) {
    var rm = getRolesMeta(), q = (ui.userSearch || '').toLowerCase();
    var users = (s.users || []).filter(function (u) {
      if (ui.userRole !== 'all' && u.role !== ui.userRole) return false;
      if (ui.userStatus === 'active' && !u.active) return false;
      if (ui.userStatus === 'inactive' && u.active) return false;
      if (q && ((u.name||'') + ' ' + (u.organization||'') + ' ' + (u.city||'') + ' ' + (u.email||'')).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    return '<div class="space-y-6"><div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
      '<div class="flex flex-wrap items-center justify-between gap-3"><div class="flex flex-wrap items-center gap-2 flex-1">' +
      '<div class="relative min-w-[200px] flex-1 max-w-sm"><span class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">' + adminIcon('search', 'w-4 h-4') + '</span><input id="users-search-inp" type="search" value="' + esc(ui.userSearch) + '" oninput="window.NukhbeAdminPro.setUserSearch(this.value)" placeholder="جستجوی زنده کاربر..." class="w-full pr-9 pl-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs" /></div>' +
      '<select onchange="window.NukhbeAdminPro.setUserRole(this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"><option value="all" ' + (ui.userRole === 'all' ? 'selected' : '') + '>همه نقش‌ها</option>' + Object.keys(rm).map(function (rk) { return '<option value="' + rk + '" ' + (ui.userRole === rk ? 'selected' : '') + '>' + esc(rm[rk].shortLabel) + '</option>'; }).join('') + '</select>' +
      '<select onchange="window.NukhbeAdminPro.setUserStatus(this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"><option value="all" ' + (ui.userStatus === 'all' ? 'selected' : '') + '>همه وضعیت‌ها</option><option value="active" ' + (ui.userStatus === 'active' ? 'selected' : '') + '>فعال</option><option value="inactive" ' + (ui.userStatus === 'inactive' ? 'selected' : '') + '>غیرفعال</option></select></div>' +
      '<div class="flex gap-2 shrink-0"><a href="api.php?action=export_users_csv" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">' + adminIcon('download', 'w-3.5 h-3.5') + '<span>CSV</span></a><button type="button" onclick="window.NukhbeAdminPro.openUserDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + adminIcon('plus', 'w-4 h-4') + '<span>افزودن کاربر</span></button></div></div>' +
      '<div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"><table class="w-full text-xs text-right min-w-[780px]"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr><th class="px-4 py-3">کاربر</th><th class="px-4 py-3">نقش</th><th class="px-4 py-3">سازمان / شهرستان</th><th class="px-4 py-3">عضویت</th><th class="px-4 py-3">وضعیت</th><th class="px-4 py-3">عملیات</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' +
      (users.length ? users.map(function (u) {
        return '<tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"><td class="px-4 py-3"><div class="flex items-center gap-2.5">' + (u.avatarUrl ? '<img src="' + esc(u.avatarUrl) + '" alt="" class="w-8 h-8 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700" />' : '<span class="w-8 h-8 rounded-lg bg-brand-primary/12 text-brand-primary dark:text-cyan-300 font-extrabold flex items-center justify-center shrink-0">' + esc((u.name||'ک').trim().charAt(0)) + '</span>') + '<div><div class="font-bold">' + esc(u.name) + '</div><div class="text-[11px] font-mono-tabular text-slate-500">' + esc(u.email||'—') + '</div></div></div></td><td class="px-4 py-3">' + roleBadge(u.role) + '</td><td class="px-4 py-3"><div>' + esc(u.organization||'') + '</div><div class="text-[11px] text-slate-500">' + esc(u.city||'') + '</div></td><td class="px-4 py-3 tabular-nums text-slate-500">' + esc(u.joinedDate||'—') + '</td><td class="px-4 py-3"><button type="button" onclick="window.toggleUserActive(\'' + esc(u.id) + '\')" class="cursor-pointer">' + statusBadge(u.active ? 'فعال' : 'غیرفعال') + '</button></td><td class="px-4 py-3"><div class="flex gap-1.5"><button type="button" onclick="window.NukhbeAdminPro.openUserDrawer(\'' + esc(u.id) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button><button type="button" onclick="window.NukhbeAdminPro.deleteUser(\'' + esc(u.id) + '\')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div></td></tr>';
      }).join('') : '<tr><td colspan="6" class="px-4 py-8 text-center text-slate-400">کاربری یافت نشد.</td></tr>') + '</tbody></table></div></div>' +

      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"><h3 class="text-base font-extrabold">مدیریت ۶ زیرگروه تخصصی</h3><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">' +
      (s.subgroups || []).map(function (sg) {
        var cap = Math.max(1, Number(sg.capacity) || 100), enr = Number(sg.enrolledCount) || 0, pct = Math.min(100, Math.round((enr / cap) * 100));
        return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3 text-xs"><div class="flex items-start justify-between gap-2"><strong class="leading-6">' + esc(sg.index + '. ' + sg.title) + '</strong>' + statusBadge(sg.isActive ? 'فعال' : 'لغو شده') + '</div><div class="text-slate-500">راهبر: <strong class="text-slate-700 dark:text-slate-200">' + esc(sg.leadMentor) + '</strong></div><div class="space-y-1"><div class="flex justify-between tabular-nums"><span>ظرفیت</span><strong>' + faNum(enr) + ' / ' + faNum(cap) + '</strong></div><div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div class="h-full bg-brand-primary rounded-full" style="width:' + pct + '%"></div></div></div><div class="flex gap-2"><button type="button" onclick="window.NukhbeAdminPro.openSubgroupDrawer(\'' + esc(sg.id) + '\')" class="flex-1 py-2 rounded-lg bg-brand-primary text-white font-bold cursor-pointer">ویرایش</button><button type="button" onclick="window.toggleSubgroupActive(\'' + esc(sg.id) + '\')" class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 font-bold cursor-pointer">' + (sg.isActive ? 'توقف' : 'بازگشایی') + '</button></div></div>';
      }).join('') + '</div></div></div>';
  }

  /* ---------------- CORE DRAWERS ---------------- */
  function openUserDrawer(userId) {
    var s = getS(), rm = getRolesMeta(), cities = getCities();
    var u = userId ? (s.users || []).find(function (x) { return x.id === userId; }) : null;
    openDrawer(u ? 'ویرایش کاربر' : 'افزودن کاربر جدید', u ? u.name : 'ثبت حساب در سامانه',
      '<form onsubmit="window.NukhbeAdminPro.submitUser(event)" class="space-y-4"><input id="dr-usr-id" type="hidden" value="' + esc(u ? u.id : '') + '" />' +
      fieldHtml('dr-usr-name', 'نام و نام خانوادگی', u ? u.name : '', 'text', 'required') +
      '<div class="grid grid-cols-2 gap-3"><div><label class="block text-xs font-bold mb-1.5">نقش</label><select id="dr-usr-role" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + Object.keys(rm).map(function (rk) { return '<option value="' + rk + '" ' + (u && u.role === rk ? 'selected' : '') + '>' + esc(rm[rk].shortLabel) + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="block text-xs font-bold mb-1.5">شهرستان</label><select id="dr-usr-city" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + cities.map(function (c) { return '<option value="' + esc(c) + '" ' + (u && u.city === c ? 'selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></div></div>' +
      fieldHtml('dr-usr-org', 'سازمان / مدرسه', u ? u.organization : '') +
      fieldHtml('dr-usr-email', 'ایمیل (اختیاری)', u ? u.email : '', 'email', 'dir="ltr"') +
      imageUploaderHtml('dr-usr-avatar', 'تصویر پروفایل کاربر (اختیاری)', u ? (u.avatarUrl || '') : '') +
      '<label class="flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="dr-usr-active" type="checkbox" ' + (!u || u.active ? 'checked' : '') + ' /><span>حساب فعال باشد</span></label>' +
      '<div class="flex gap-2 pt-2"><button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره</button><button type="button" onclick="window.NukhbeAdminPro.closeDrawer()" class="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer">انصراف</button></div></form>');
  }

  function openTeamDrawer(teamId) {
    var s = getS(), cities = getCities(), mentors = (s.users || []).filter(function (u) { return u.role === 'mentor'; });
    var t = teamId ? (s.teams || []).find(function (x) { return x.id === teamId; }) : null;
    openDrawer(t ? 'ویرایش کامل تیم' : 'افزودن تیم جدید', t ? t.teamName : 'ثبت تیم و پروژه دانش‌آموزی',
      '<form onsubmit="window.NukhbeAdminPro.submitTeam(event)" class="space-y-3.5"><input id="dr-tm-id" type="hidden" value="' + esc(t ? t.id : '') + '" />' +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-tm-name', 'نام تیم', t ? t.teamName : '', 'text', 'required') +
      '<div><label class="block text-xs font-bold mb-1.5">شهرستان</label><select id="dr-tm-city" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + cities.map(function (c) { return '<option value="' + esc(c) + '" ' + (t && t.city === c ? 'selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></div></div>' +
      fieldHtml('dr-tm-proj', 'عنوان پروژه', t ? t.projectTitle : '', 'text', 'required') +
      '<div class="grid grid-cols-2 gap-3"><div><label class="block text-xs font-bold mb-1.5">زیرگروه</label><select id="dr-tm-sg" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + (s.subgroups || []).map(function (g) { return '<option value="' + esc(g.id) + '" ' + (t && t.subgroupId === g.id ? 'selected' : '') + '>' + esc(g.shortTitle) + '</option>'; }).join('') + '</select></div>' +
      fieldHtml('dr-tm-school', 'مدرسه / پژوهش‌سرا', t ? t.school : '') + '</div>' +
      '<div><label class="block text-xs font-bold mb-1.5">خلاصه پروژه</label><textarea id="dr-tm-sum" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(t ? t.summary : '') + '</textarea></div>' +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-tm-members', 'اعضا (با ویرگول جدا کنید)', t ? (t.members || []).join('، ') : '') + fieldHtml('dr-tm-tags', 'برچسب‌های فنی (با ویرگول)', t ? (t.techTags || []).join('، ') : '') + '</div>' +
      '<div class="grid grid-cols-3 gap-3">' + fieldHtml('dr-tm-step', 'گام (۱-۴)', t ? (t.roadmapStep || 1) : 1, 'number', 'min="1" max="4"') + fieldHtml('dr-tm-pct', 'پیشرفت (٪)', t ? (t.progressPercent || 0) : 20, 'number', 'min="0" max="100"') + fieldHtml('dr-tm-trl', 'TRL (۱-۹)', t ? (t.trlLevel || 3) : 3, 'number', 'min="1" max="9"') + '</div>' +
      '<div class="grid grid-cols-2 gap-3"><div><label class="block text-xs font-bold mb-1.5">منتور دانشگاهی</label><select id="dr-tm-mentor" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + mentors.map(function (m) { return '<option value="' + esc(m.id) + '" ' + (t && m.id === t.assignedMentorId ? 'selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></div>' +
      fieldHtml('dr-tm-sponsor', 'حامی صنعتی', t ? t.sponsoredBy : '') + '</div>' +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-tm-repo', 'لینک مخزن کد', t ? t.repoUrl : '', 'url', 'dir="ltr"') + fieldHtml('dr-tm-demo', 'لینک دمو', t ? t.demoUrl : '', 'url', 'dir="ltr"') + '</div>' +
      imageUploaderHtml('dr-tm-img', 'تصویر شاخص پروژه / نمونه اولیه', t ? (t.imageUrl || '') : '') +
      galleryUploaderHtml('dr-tm-gallery', 'گالری تصاویر پروژه', t ? (t.gallery || []) : []) +
      '<div class="flex gap-2 pt-2"><button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره تیم</button><button type="button" onclick="window.NukhbeAdminPro.closeDrawer()" class="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer">انصراف</button></div></form>');
  }

  function openJudgeDrawer(teamId) {
    var t = (getS().teams || []).find(function (x) { return x.id === teamId; });
    if (!t) return;
    var sc = t.judgingScore || { innovation: 80, localImpact: 85, technicalQuality: 80, teamwork: 82, techEthics: 85, comment: '' };
    var tot = calcJudgeTotal(sc);
    openDrawer('ماتریس داوری ۵ محوره', t.teamName + ' — ' + t.projectTitle,
      '<form onsubmit="window.NukhbeAdminPro.submitJudge(event)" class="space-y-4 text-xs"><input id="dr-jg-id" type="hidden" value="' + esc(t.id) + '" />' +
      [['dr-jg-inno','نوآوری و خلاقیت (۲۵٪)',sc.innovation],['dr-jg-loc','حل مسئله بومی (۲۵٪)',sc.localImpact],['dr-jg-tech','کیفیت فنی (۲۰٪)',sc.technicalQuality],['dr-jg-tw','کار تیمی و مستندسازی (۱۵٪)',sc.teamwork],['dr-jg-eth','اخلاق فناوری (۱۵٪)',sc.techEthics]].map(function (cr) {
        return '<div class="space-y-1"><div class="flex justify-between font-bold"><span>' + cr[1] + '</span><span id="' + cr[0] + '-v" class="tabular-nums text-cyan-600">' + faNum(cr[2]) + ' / ۱۰۰</span></div><input id="' + cr[0] + '" type="range" min="0" max="100" value="' + cr[2] + '" oninput="window.NukhbeAdminPro.previewJudge()" class="w-full accent-cyan-600" /></div>';
      }).join('') +
      '<div class="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 flex justify-between font-extrabold"><span>امتیاز کل وزن‌دار:</span><span id="dr-jg-total" class="text-brand-primary dark:text-cyan-400 tabular-nums">' + faNum(tot) + ' / ۱۰۰</span></div>' +
      '<div><label class="block font-bold mb-1.5">جمع‌بندی و نظر داور</label><textarea id="dr-jg-comment" rows="3" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">' + esc(sc.comment || '') + '</textarea></div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold cursor-pointer">ثبت امتیاز داوری</button></form>');
  }

  function openInspectTeamDrawer(teamId) {
    var t = (getS().teams || []).find(function (x) { return x.id === teamId; });
    if (!t) return;
    openDrawer('پرونده اجرایی تیم', t.teamName,
      '<div class="space-y-5 text-xs"><div><h3 class="font-extrabold mb-2">تسک‌های کانبان (' + faNum((t.kanbanTasks || []).length) + ')</h3>' +
      ((t.kanbanTasks || []).length ? '<div class="space-y-2">' + t.kanbanTasks.map(function (k) { return '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex justify-between gap-2"><strong>' + esc(k.title) + '</strong><span class="px-2 py-0.5 rounded bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 font-bold shrink-0">' + esc(k.stage) + '</span></div>'; }).join('') + '</div>' : emptyBox('تسکی ثبت نشده است.')) + '</div>' +
      '<div><h3 class="font-extrabold mb-2">گزارش‌های پیشرفت نمونه اولیه (' + faNum((t.prototypeLogs || []).length) + ')</h3>' +
      ((t.prototypeLogs || []).length ? '<div class="space-y-2">' + t.prototypeLogs.map(function (l) { return '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"><div class="flex justify-between font-bold"><span>' + esc(l.milestone) + '</span><span class="text-slate-400">' + esc(l.date) + '</span></div><p class="mt-1 text-slate-600 dark:text-slate-300">' + esc(l.note) + '</p></div>'; }).join('') + '</div>' : emptyBox('گزارشی ثبت نشده است.')) + '</div></div>');
  }

  function openEventDrawer(eventId) {
    var s = getS(), cities = getCities();
    var ev = eventId ? (s.events || []).find(function (x) { return x.id === eventId; }) : null;
    openDrawer(ev ? 'ویرایش رویداد' : 'ایجاد رویداد جدید', 'ثبت در تقویم رویدادهای استان',
      '<form onsubmit="window.NukhbeAdminPro.submitEvent(event)" class="space-y-3.5"><input id="dr-ev-id" type="hidden" value="' + esc(ev ? ev.id : '') + '" />' +
      fieldHtml('dr-ev-title', 'عنوان رویداد', ev ? ev.title : '', 'text', 'required') +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-ev-track', 'محور', ev ? ev.track : 'هوش مصنوعی') + '<div><label class="block text-xs font-bold mb-1.5">شهرستان</label><select id="dr-ev-city" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + cities.map(function (c) { return '<option value="' + esc(c) + '" ' + (ev && ev.city === c ? 'selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-ev-date', 'تاریخ برگزاری', ev ? ev.date : '۱۴۰۵/۰۳/۱۰') + fieldHtml('dr-ev-deadline', 'مهلت ثبت‌نام', ev ? ev.deadline : '۱۴۰۵/۰۳/۰۱') + '</div>' +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-ev-cap', 'ظرفیت', ev ? ev.capacity : 60, 'number') + fieldHtml('dr-ev-reg', 'ثبت‌نام‌شده', ev ? ev.registeredCount : 0, 'number') + '</div>' +
      fieldHtml('dr-ev-prize', 'جایزه / حمایت', ev ? ev.prize : 'گواهی رسمی + حمایت نمونه‌سازی') +
      imageUploaderHtml('dr-ev-img', 'پوستر / تصویر رویداد (اختیاری)', ev ? (ev.imageUrl || '') : '') +
      '<div><label class="block text-xs font-bold mb-1.5">وضعیت</label><select id="dr-ev-status" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + ['در حال ثبت‌نام', 'تکمیل ظرفیت', 'برگزار شده'].map(function (st) { return '<option value="' + st + '" ' + (ev && ev.status === st ? 'selected' : '') + '>' + st + '</option>'; }).join('') + '</select></div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره رویداد</button></form>');
  }

  function openCertDrawer() {
    var s = getS(), cities = getCities();
    openDrawer('صدور گواهی‌نامه رسمی', 'قابل استعلام زنده در صفحه اصلی',
      '<form onsubmit="window.NukhbeAdminPro.submitCert(event)" class="space-y-3.5">' +
      fieldHtml('dr-c-code', 'کد استعلام (اختیاری)', '', 'text', 'dir="ltr" placeholder="خودکار: EAZ-1405-..."') +
      fieldHtml('dr-c-name', 'نام دانش‌آموز', '', 'text', 'required') +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-c-school', 'مدرسه', 'دبیرستان نمونه استان') + '<div><label class="block text-xs font-bold mb-1.5">شهرستان</label><select id="dr-c-city" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + cities.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') + '</select></div></div>' +
      fieldHtml('dr-c-team', 'نام تیم', 'تیم نوآوری پیشران') + fieldHtml('dr-c-proj', 'عنوان پروژه', '', 'text', 'required') +
      '<div class="grid grid-cols-2 gap-3"><div><label class="block text-xs font-bold mb-1.5">زیرگروه</label><select id="dr-c-sg" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + (s.subgroups || []).map(function (g) { return '<option value="' + esc(g.shortTitle) + '">' + esc(g.shortTitle) + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="block text-xs font-bold mb-1.5">گام</label><select id="dr-c-step" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"><option value="1">۱</option><option value="2">۲</option><option value="3">۳</option><option value="4" selected>۴</option></select></div></div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">صدور گواهی‌نامه</button></form>');
  }

  function openCertPreview(code) {
    var s = getS(), cfg = s.siteConfig;
    var c = (s.certificates || []).find(function (x) { return x.code === code; });
    if (!c) return;
    openDrawer('پیش‌نمایش گواهی‌نامه رسمی', c.code,
      '<div class="rounded-2xl border-2 border-slate-300 dark:border-slate-600 p-6 space-y-4 text-xs bg-white dark:bg-slate-900">' +
      '<div class="border-b border-slate-200 dark:border-slate-700 pb-3"><div class="text-amber-600 font-bold">گواهی‌نامه معتبر مهارتی</div><h3 class="text-base font-extrabold mt-1">' + esc(cfg.siteTitle) + '</h3><div class="text-slate-500">' + esc(cfg.organizationSubtitle) + '</div></div>' +
      '<p class="leading-7 text-sm">گواهی می‌شود دانش‌آموز گرامی <strong>' + esc(c.studentName) + '</strong> از <strong>' + esc(c.school) + '</strong> (' + esc(c.city) + ') با عضویت در تیم <strong>' + esc(c.teamName) + '</strong> پروژه «' + esc(c.projectTitle) + '» را با موفقیت به پایان رسانده است.</p>' +
      '<div class="flex flex-wrap justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-700"><span>کد استعلام: <strong class="font-mono-tabular">' + esc(c.code) + '</strong></span><span>تاریخ صدور: <strong>' + esc(c.issuedDate) + '</strong></span></div>' +
      '<div>' + statusBadge(c.status || 'معتبر') + '</div></div>');
  }

  function openChallengeDrawer(id) {
    var s = getS(), cities = getCities();
    var c = id ? (s.challenges || []).find(function (x) { return x.id === id; }) : null;
    openDrawer(c ? 'ویرایش چالش صنعتی' : 'ثبت چالش صنعتی جدید', 'نمایش در بانک چالش‌های بومی استان',
      '<form onsubmit="window.NukhbeAdminPro.submitChallenge(event)" class="space-y-3.5"><input id="dr-ch-id" type="hidden" value="' + esc(c ? c.id : '') + '" />' +
      fieldHtml('dr-ch-title', 'عنوان چالش', c ? c.title : '', 'text', 'required') +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-ch-comp', 'شرکت / نهاد', c ? c.companyName : '') + fieldHtml('dr-ch-dom', 'حوزه', c ? c.domain : 'هوش مصنوعی و آب') + '</div>' +
      '<div class="grid grid-cols-2 gap-3"><div><label class="block text-xs font-bold mb-1.5">شهرستان</label><select id="dr-ch-city" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + cities.map(function (ct) { return '<option value="' + esc(ct) + '" ' + (c && c.city === ct ? 'selected' : '') + '>' + esc(ct) + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="block text-xs font-bold mb-1.5">وضعیت</label><select id="dr-ch-st" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + ['تأیید شده', 'در انتظار تأیید', 'رد شده'].map(function (st) { return '<option value="' + st + '" ' + (c && c.status === st ? 'selected' : '') + '>' + st + '</option>'; }).join('') + '</select></div></div>' +
      '<div><label class="block text-xs font-bold mb-1.5">شرح مسئله</label><textarea id="dr-ch-desc" rows="3" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(c ? c.description : '') + '</textarea></div>' +
      fieldHtml('dr-ch-out', 'خروجی مورد انتظار', c ? c.expectedOutcome : '') +
      fieldHtml('dr-ch-rew', 'جایزه و بسته حمایت', c ? c.reward : '') +
      imageUploaderHtml('dr-ch-img', 'تصویر کاور چالش (اختیاری)', c ? (c.imageUrl || '') : '') +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره چالش</button></form>');
  }

  function openNominationDrawer(id) {
    var s = getS(), cities = getCities();
    var n = id ? (s.nominations || []).find(function (x) { return x.id === id; }) : null;
    openDrawer(n ? 'ویرایش پرونده طرح شهاب' : 'ثبت دانش‌آموز طرح شهاب', 'استعدادیابی مدرسه‌محور استان',
      '<form onsubmit="window.NukhbeAdminPro.submitNomination(event)" class="space-y-3.5"><input id="dr-nom-id" type="hidden" value="' + esc(n ? n.id : '') + '" />' +
      fieldHtml('dr-nom-name', 'نام دانش‌آموز', n ? n.studentName : '', 'text', 'required') +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-nom-grade', 'پایه و رشته', n ? n.grade : 'دهم ریاضی') + '<div><label class="block text-xs font-bold mb-1.5">شهرستان</label><select id="dr-nom-city" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + cities.map(function (c) { return '<option value="' + esc(c) + '" ' + (n && n.city === c ? 'selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></div></div>' +
      fieldHtml('dr-nom-school', 'نام مدرسه / پژوهش‌سرا', n ? n.schoolName : '') +
      fieldHtml('dr-nom-domain', 'حوزه استعداد', n ? n.talentDomain : '') +
      '<div><label class="block text-xs font-bold mb-1.5">وضعیت</label><select id="dr-nom-st" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + ['تأیید شده', 'در انتظار تأیید', 'رد شده'].map(function (st) { return '<option value="' + st + '" ' + (n && n.status === st ? 'selected' : '') + '>' + st + '</option>'; }).join('') + '</select></div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره معرفی</button></form>');
  }

  function openResourceDrawer(id) {
    var r = id ? (getS().resources || []).find(function (x) { return x.id === id; }) : null;
    openDrawer(r ? 'ویرایش زیرساخت / کیت' : 'افزودن زیرساخت / کیت جدید', 'قابل رزرو توسط تیم‌ها در داشبورد دانش‌آموز',
      '<form onsubmit="window.NukhbeAdminPro.submitResource(event)" class="space-y-3.5"><input id="dr-res-id" type="hidden" value="' + esc(r ? r.id : '') + '" />' +
      fieldHtml('dr-res-name', 'نام زیرساخت / کیت / خوشه GPU', r ? r.name : '', 'text', 'required') +
      '<div><label class="block text-xs font-bold mb-1.5">نوع</label><select id="dr-res-type" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + ['آزمایشگاه مشترک دانشگاهی', 'کیت سیار رباتیک و IoT', 'ساعت پردازش ابری GPU', 'کارگاه ساخت دیجیتال'].map(function (tp) { return '<option value="' + tp + '" ' + (r && r.type === tp ? 'selected' : '') + '>' + tp + '</option>'; }).join('') + '</select></div>' +
      fieldHtml('dr-res-host', 'نهاد میزبان', r ? r.hostInstitution : '') +
      fieldHtml('dr-res-city', 'شهرستان / پوشش', r ? r.city : 'تبریز') +
      fieldHtml('dr-res-note', 'زمان‌بندی و شرایط استفاده', r ? r.availabilityNote : '') +
      imageUploaderHtml('dr-res-img', 'تصویر آزمایشگاه / کیت سیار (اختیاری)', r ? (r.imageUrl || '') : '') +
      '<label class="flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="dr-res-prio" type="checkbox" ' + (r && r.priorityForUnderserved ? 'checked' : '') + ' /><span>اولویت ویژه مناطق کمتر برخوردار</span></label>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره زیرساخت</button></form>');
  }

  function openSlotDrawer(id) {
    var sl = id ? (getS().labSlots || []).find(function (x) { return x.id === id; }) : null;
    openDrawer(sl ? 'ویرایش نوبت آزمایشگاه' : 'افزودن نوبت آزمایشگاه', 'برنامه‌ریزی هفتگی دانشگاه‌های همکار',
      '<form onsubmit="window.NukhbeAdminPro.submitSlot(event)" class="space-y-3.5"><input id="dr-sl-id" type="hidden" value="' + esc(sl ? sl.id : '') + '" />' +
      fieldHtml('dr-sl-name', 'نام آزمایشگاه', sl ? sl.labName : '', 'text', 'required') +
      fieldHtml('dr-sl-uni', 'دانشگاه', sl ? sl.university : 'دانشگاه تبریز') +
      fieldHtml('dr-sl-time', 'روز و ساعت', sl ? sl.dayAndTime : 'سه‌شنبه‌ها ۱۴ تا ۱۷') +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-sl-cap', 'ظرفیت (نفر)', sl ? sl.capacity : 12, 'number', 'min="1"') + fieldHtml('dr-sl-mentor', 'استاد / منتور', sl ? sl.mentorName : '') + '</div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره نوبت</button></form>');
  }

  function openCityDrawer(cityName) {
    var c = (getS().cityStats || []).find(function (x) { return x.city === cityName; });
    if (!c) return;
    openDrawer('ویرایش آمار شهرستان ' + c.city, 'داده‌های عدالت آموزشی استان',
      '<form onsubmit="window.NukhbeAdminPro.submitCity(event)" class="space-y-4"><input id="dr-ct-name" type="hidden" value="' + esc(c.city) + '" />' +
      fieldHtml('dr-ct-students', 'دانش‌آموز تحت پوشش', c.students, 'number', 'min="0"') +
      fieldHtml('dr-ct-proto', 'نمونه‌های اولیه', c.prototypes, 'number', 'min="0"') +
      fieldHtml('dr-ct-kits', 'کیت‌های سیار', c.mobileKitsAssigned, 'number', 'min="0"') +
      '<label class="flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="dr-ct-under" type="checkbox" ' + (c.underserved ? 'checked' : '') + ' /><span>منطقه کمتر برخوردار</span></label>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره آمار</button></form>');
  }

  function openGrowthDrawer() {
    var mg = getS().monthlyGrowth || [];
    openDrawer('ویرایش داده‌های رشد ماهانه', 'در هر خط: ماه | دانش‌آموز | نمونه اولیه',
      '<form onsubmit="window.NukhbeAdminPro.submitGrowth(event)" class="space-y-4 text-xs">' +
      '<textarea id="dr-mg-text" rows="10" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 leading-7">' +
      esc(mg.map(function (r) { return r.month + ' | ' + r.students + ' | ' + (r.prototypes || 0); }).join('\n')) + '</textarea>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold cursor-pointer">ذخیره سری زمانی</button></form>');
  }

  function openSubgroupDrawer(sgId) {
    var sg = (getS().subgroups || []).find(function (x) { return x.id === sgId; });
    if (!sg) return;
    openDrawer('ویرایش زیرگروه تخصصی', sg.shortTitle,
      '<form onsubmit="window.NukhbeAdminPro.submitSubgroup(event)" class="space-y-4"><input id="dr-sg-id" type="hidden" value="' + esc(sg.id) + '" />' +
      fieldHtml('dr-sg-title', 'عنوان', sg.title, 'text', 'required') +
      fieldHtml('dr-sg-mentor', 'راهبر علمی', sg.leadMentor) +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-sg-cap', 'ظرفیت', sg.capacity, 'number', 'min="1"') + fieldHtml('dr-sg-enr', 'ثبت‌نام‌شده', sg.enrolledCount, 'number', 'min="0"') + '</div>' +
      imageUploaderHtml('dr-sg-img', 'تصویر کاور زیرگروه (اختیاری)', sg.imageUrl || '') +
      '<label class="flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="dr-sg-active" type="checkbox" ' + (sg.isActive ? 'checked' : '') + ' /><span>پذیرش فعال است</span></label>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره</button></form>');
  }

  /* ---------------- EXTENSION HOST ---------------- */
  var extModules = {};
  var extAfter = {};

  function quickAction(type) {
    toggleQuickMenu(false);
    if (type === 'news') { ui.currentTab = 'cms'; ui.cmsSub = 'news'; rerender(); if (window.NukhbeAdminPro.openNewsDrawer) window.NukhbeAdminPro.openNewsDrawer(null); }
    else if (type === 'certificate') { ui.currentTab = 'programs'; ui.progSub = 'certificates'; rerender(); openCertDrawer(); }
    else if (type === 'event') { ui.currentTab = 'programs'; ui.progSub = 'events'; rerender(); openEventDrawer(null); }
    else if (type === 'user') { ui.currentTab = 'users'; rerender(); openUserDrawer(null); }
    else if (type === 'broadcast') { ui.currentTab = 'cms'; ui.cmsSub = 'notifications'; rerender(); setTimeout(function () { var el = document.getElementById('bc-title'); if (el) el.focus(); }, 60); }
    else if (type === 'team') { ui.currentTab = 'programs'; ui.progSub = 'teams'; rerender(); openTeamDrawer(null); }
    else if (type === 'challenge') { ui.currentTab = 'operations'; ui.opsSub = 'challenges'; rerender(); openChallengeDrawer(null); }
    else if (type === 'bmn_doc') { ui.currentTab = 'bmn_hub'; ui.bmnSub = 'docs'; rerender(); if (window.NukhbeAdminPro.openBmnDocDrawer) window.NukhbeAdminPro.openBmnDocDrawer(null); }
    else if (type === 'media') { ui.currentTab = 'media'; rerender(); }
    else if (type === 'exhibition') { ui.currentTab = 'exhibition'; ui.exhSub = 'booths'; rerender(); if (window.NukhbeAdminPro.openExhibitionDrawer) window.NukhbeAdminPro.openExhibitionDrawer(null); }
  }

  function render(tab) {
    var s = getS();
    ui.currentTab = tab || 'overview';
    if (ui.currentTab === 'overview') return renderOverview(s);
    if (ui.currentTab === 'analytics') return renderAnalytics(s);
    if (ui.currentTab === 'operations') return renderOperations(s);
    if (ui.currentTab === 'programs') return renderPrograms(s);
    if (ui.currentTab === 'resources') return renderResources(s);
    if (ui.currentTab === 'users') return renderUsers(s);
    if (extModules[ui.currentTab]) return extModules[ui.currentTab](s);
    return renderOverview(s);
  }

  function afterRender(tab) {
    if (extAfter[tab]) extAfter[tab]();
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDrawer(); toggleQuickMenu(false); } });
  document.addEventListener('click', function (e) {
    var qm = document.getElementById('admin-quick-menu');
    if (qm && !qm.classList.contains('hidden') && !e.target.closest('#admin-quick-menu') && !e.target.closest('[onclick*="toggleQuickMenu"]')) qm.classList.add('hidden');
  });

  window.NukhbeAdminPro = {
    ui: ui,
    getS: getS, getRolesMeta: getRolesMeta, getCities: getCities, getBmnSummary: getBmnSummary, getDiag: getDiag,
    esc: esc, faNum: faNum, fmtNum: fmtNum, adminIcon: adminIcon, statusBadge: statusBadge, roleBadge: roleBadge,
    emptyBox: emptyBox, fieldHtml: fieldHtml, kpiTile: kpiTile, calcSecurityScore: calcSecurityScore,
    imageUploaderHtml: imageUploaderHtml, galleryUploaderHtml: galleryUploaderHtml, parseGallery: parseGallery,
    syncImgPreview: syncImgPreview, clearImgField: clearImgField, removeGalleryItem: removeGalleryItem, clearGalleryField: clearGalleryField, moveGalleryItem: moveGalleryItem, handleDropIntoField: handleDropIntoField, handleDropIntoGallery: handleDropIntoGallery,
    toggleInlinePicker: toggleInlinePicker, pickMediaFor: pickMediaFor, deleteMediaFromPicker: deleteMediaFromPicker, uploadIntoField: uploadIntoField, uploadIntoGallery: uploadIntoGallery,
    rerender: rerender, openDrawer: openDrawer, closeDrawer: closeDrawer, runApi: runApi,
    showTip: showTooltip, hideTip: hideTooltip, toggleQuickMenu: toggleQuickMenu, quickAction: quickAction,
    renderSidebar: renderSidebar, render: render, afterRender: afterRender,
    registerModule: function (id, renderFn, afterFn) { extModules[id] = renderFn; if (afterFn) extAfter[id] = afterFn; },

    setCityFilter: function (f) { ui.cityFilter = f; rerender(); },
    selectCity: function (c) { ui.selectedCity = c; rerender(); },
    sortCities: function (k) { ui.citySortDir = (ui.citySortKey === k && ui.citySortDir === 'desc') ? 'asc' : 'desc'; ui.citySortKey = k; rerender(); },
    setOpsSub: function (id) { ui.opsSub = id; rerender(); },
    setOpsStatus: function (st) { ui.opsStatus = st; rerender(); },
    setOpsSearch: function (v) { ui.opsSearch = v; rerender(); },
    setProgSub: function (id) { ui.progSub = id; rerender(); },
    goProgSub: function (id) { ui.currentTab = 'programs'; ui.progSub = id; rerender(); },
    setResSub: function (id) { ui.resSub = id; rerender(); },
    setUserSearch: function (v) { ui.userSearch = v; rerender(); },
    setUserRole: function (r) { ui.userRole = r; rerender(); },
    setUserStatus: function (st) { ui.userStatus = st; rerender(); },

    openUserDrawer: openUserDrawer, openTeamDrawer: openTeamDrawer, openJudgeDrawer: openJudgeDrawer,
    openInspectTeamDrawer: openInspectTeamDrawer, openEventDrawer: openEventDrawer, openCertDrawer: openCertDrawer,
    openCertPreview: openCertPreview, openChallengeDrawer: openChallengeDrawer, openNominationDrawer: openNominationDrawer,
    openResourceDrawer: openResourceDrawer, openSlotDrawer: openSlotDrawer, openCityDrawer: openCityDrawer,
    openGrowthDrawer: openGrowthDrawer, openSubgroupDrawer: openSubgroupDrawer,

    decideQueue: function (type, id, status) {
      if (type === 'booking') return runApi('update_booking_status', { bookingId: id, status: status });
      if (type === 'challenge') return runApi('update_challenge_status', { challengeId: id, status: status });
      if (type === 'nomination') return runApi('update_nomination_status', { id: id, status: status });
      if (type === 'workshop') return runApi('admin_update_workshop_status', { id: id, status: status });
      if (type === 'visit') return runApi('admin_update_visit_status', { id: id, status: status });
    },
    delOps: function (type, id) {
      if (!window.confirm('آیا از حذف این مورد مطمئن هستید؟')) return;
      var map = { booking: 'admin_delete_booking', challenge: 'admin_delete_challenge', nomination: 'admin_delete_nomination', workshop: 'admin_delete_workshop', visit: 'admin_delete_visit' };
      return runApi(map[type], { id: id });
    },
    bulkApprove: function (scope) {
      if (!window.confirm('آیا همه درخواست‌های «در انتظار تأیید» در این بخش تأیید شوند؟')) return;
      return runApi('admin_bulk_approve_pending', { scope: scope });
    },
    previewJudge: function () {
      var g = function (id) { return Number(document.getElementById(id).value) || 0; };
      ['dr-jg-inno','dr-jg-loc','dr-jg-tech','dr-jg-tw','dr-jg-eth'].forEach(function (id) {
        document.getElementById(id + '-v').textContent = faNum(g(id)) + ' / ۱۰۰';
      });
      var tot = calcJudgeTotal({ innovation: g('dr-jg-inno'), localImpact: g('dr-jg-loc'), technicalQuality: g('dr-jg-tech'), teamwork: g('dr-jg-tw'), techEthics: g('dr-jg-eth') });
      document.getElementById('dr-jg-total').textContent = faNum(tot) + ' / ۱۰۰';
    },
    submitJudge: function (e) {
      e.preventDefault();
      return runApi('admin_save_team_judging', {
        teamId: document.getElementById('dr-jg-id').value,
        score: {
          innovation: Number(document.getElementById('dr-jg-inno').value),
          localImpact: Number(document.getElementById('dr-jg-loc').value),
          technicalQuality: Number(document.getElementById('dr-jg-tech').value),
          teamwork: Number(document.getElementById('dr-jg-tw').value),
          techEthics: Number(document.getElementById('dr-jg-eth').value),
          comment: document.getElementById('dr-jg-comment').value
        }
      }, true);
    },
    submitUser: function (e) { e.preventDefault(); return runApi('admin_save_user', { user: { id: document.getElementById('dr-usr-id').value, name: document.getElementById('dr-usr-name').value, role: document.getElementById('dr-usr-role').value, city: document.getElementById('dr-usr-city').value, organization: document.getElementById('dr-usr-org').value, email: document.getElementById('dr-usr-email').value, avatarUrl: document.getElementById('dr-usr-avatar').value, active: document.getElementById('dr-usr-active').checked } }, true); },
    deleteUser: function (id) { if (!window.confirm('این کاربر حذف شود؟')) return; return runApi('admin_delete_user', { userId: id }); },
    submitTeam: function (e) {
      e.preventDefault();
      var sel = document.getElementById('dr-tm-mentor'), opt = sel.options[sel.selectedIndex];
      return runApi('admin_save_team', { team: { id: document.getElementById('dr-tm-id').value, teamName: document.getElementById('dr-tm-name').value, projectTitle: document.getElementById('dr-tm-proj').value, subgroupId: document.getElementById('dr-tm-sg').value, city: document.getElementById('dr-tm-city').value, school: document.getElementById('dr-tm-school').value, summary: document.getElementById('dr-tm-sum').value, members: document.getElementById('dr-tm-members').value, techTags: document.getElementById('dr-tm-tags').value, roadmapStep: Number(document.getElementById('dr-tm-step').value), progressPercent: Number(document.getElementById('dr-tm-pct').value), trlLevel: Number(document.getElementById('dr-tm-trl').value), assignedMentorId: sel.value, assignedMentorName: opt ? opt.text : '', sponsoredBy: document.getElementById('dr-tm-sponsor').value, repoUrl: document.getElementById('dr-tm-repo').value, demoUrl: document.getElementById('dr-tm-demo').value, imageUrl: document.getElementById('dr-tm-img').value, gallery: parseGallery(document.getElementById('dr-tm-gallery').value) } }, true);
    },
    deleteTeam: function (id) { if (!window.confirm('این تیم حذف شود؟')) return; return runApi('admin_delete_team', { teamId: id }); },
    submitEvent: function (e) { e.preventDefault(); return runApi('admin_save_event', { event: { id: document.getElementById('dr-ev-id').value, title: document.getElementById('dr-ev-title').value, track: document.getElementById('dr-ev-track').value, city: document.getElementById('dr-ev-city').value, date: document.getElementById('dr-ev-date').value, deadline: document.getElementById('dr-ev-deadline').value, capacity: Number(document.getElementById('dr-ev-cap').value), registeredCount: Number(document.getElementById('dr-ev-reg').value), prize: document.getElementById('dr-ev-prize').value, imageUrl: document.getElementById('dr-ev-img').value, status: document.getElementById('dr-ev-status').value } }, true); },
    deleteEvent: function (id) { if (!window.confirm('این رویداد حذف شود؟')) return; return runApi('admin_delete_event', { eventId: id }); },
    deleteEventReg: function (id) { if (!window.confirm('این ثبت‌نام از لیست رویداد حذف شود؟')) return; return runApi('admin_delete_event_registration', { id: id }); },
    submitCert: function (e) { e.preventDefault(); return runApi('admin_issue_certificate', { certificate: { code: document.getElementById('dr-c-code').value, studentName: document.getElementById('dr-c-name').value, school: document.getElementById('dr-c-school').value, city: document.getElementById('dr-c-city').value, teamName: document.getElementById('dr-c-team').value, projectTitle: document.getElementById('dr-c-proj').value, subgroupTitle: document.getElementById('dr-c-sg').value, roadmapStep: Number(document.getElementById('dr-c-step').value) } }, true); },
    toggleCert: function (code) { return runApi('admin_toggle_certificate_status', { code: code }); },
    deleteCert: function (code) { if (!window.confirm('گواهی‌نامه ' + code + ' حذف شود؟')) return; return runApi('admin_delete_certificate', { code: code }); },
    submitChallenge: function (e) { e.preventDefault(); return runApi('admin_save_challenge', { challenge: { id: document.getElementById('dr-ch-id').value, title: document.getElementById('dr-ch-title').value, companyName: document.getElementById('dr-ch-comp').value, domain: document.getElementById('dr-ch-dom').value, city: document.getElementById('dr-ch-city').value, status: document.getElementById('dr-ch-st').value, description: document.getElementById('dr-ch-desc').value, expectedOutcome: document.getElementById('dr-ch-out').value, reward: document.getElementById('dr-ch-rew').value, imageUrl: document.getElementById('dr-ch-img').value } }, true); },
    submitNomination: function (e) { e.preventDefault(); return runApi('admin_save_nomination', { nomination: { id: document.getElementById('dr-nom-id').value, studentName: document.getElementById('dr-nom-name').value, grade: document.getElementById('dr-nom-grade').value, city: document.getElementById('dr-nom-city').value, schoolName: document.getElementById('dr-nom-school').value, talentDomain: document.getElementById('dr-nom-domain').value, status: document.getElementById('dr-nom-st').value } }, true); },
    submitResource: function (e) { e.preventDefault(); return runApi('admin_save_resource', { resource: { id: document.getElementById('dr-res-id').value, name: document.getElementById('dr-res-name').value, type: document.getElementById('dr-res-type').value, hostInstitution: document.getElementById('dr-res-host').value, city: document.getElementById('dr-res-city').value, availabilityNote: document.getElementById('dr-res-note').value, imageUrl: document.getElementById('dr-res-img').value, priorityForUnderserved: document.getElementById('dr-res-prio').checked } }, true); },
    deleteResource: function (id) { if (!window.confirm('این زیرساخت حذف شود؟')) return; return runApi('admin_delete_resource', { id: id }); },
    submitSlot: function (e) { e.preventDefault(); return runApi('admin_save_lab_slot', { slot: { id: document.getElementById('dr-sl-id').value, labName: document.getElementById('dr-sl-name').value, university: document.getElementById('dr-sl-uni').value, dayAndTime: document.getElementById('dr-sl-time').value, capacity: Number(document.getElementById('dr-sl-cap').value), mentorName: document.getElementById('dr-sl-mentor').value } }, true); },
    deleteSlot: function (id) { if (!window.confirm('این نوبت حذف شود؟')) return; return runApi('admin_delete_lab_slot', { id: id }); },
    deleteSession: function (id) { if (!window.confirm('این گزارش جلسه حذف شود؟')) return; return runApi('admin_delete_mentor_session', { id: id }); },
    submitCity: function (e) { e.preventDefault(); return runApi('admin_update_city_stats', { city: document.getElementById('dr-ct-name').value, students: Number(document.getElementById('dr-ct-students').value), prototypes: Number(document.getElementById('dr-ct-proto').value), mobileKitsAssigned: Number(document.getElementById('dr-ct-kits').value), underserved: document.getElementById('dr-ct-under').checked }, true); },
    submitGrowth: function (e) {
      e.preventDefault();
      var lines = (document.getElementById('dr-mg-text').value || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var rows = lines.map(function (l) { var p = l.split('|').map(function (x) { return x.trim(); }); return { month: p[0] || '', students: Number(p[1]) || 0, prototypes: Number(p[2]) || 0 }; });
      return runApi('admin_save_monthly_growth', { monthlyGrowth: rows }, true);
    },
    submitSubgroup: function (e) { e.preventDefault(); return runApi('admin_update_subgroup', { subgroupId: document.getElementById('dr-sg-id').value, title: document.getElementById('dr-sg-title').value, leadMentor: document.getElementById('dr-sg-mentor').value, capacity: Number(document.getElementById('dr-sg-cap').value), enrolledCount: Number(document.getElementById('dr-sg-enr').value), imageUrl: document.getElementById('dr-sg-img').value, isActive: document.getElementById('dr-sg-active').checked }, true); }
  };
})();
