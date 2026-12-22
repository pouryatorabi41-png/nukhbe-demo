/* Six Role Dashboards & Zero-Dependency SVG Charts */
(function () {
  'use strict';

  var KANBAN_STAGES = ['ایده‌پردازی', 'طراحی', 'ساخت نمونه اولیه', 'تست آزمایشگاهی', 'آماده مسابقه'];
  var PIE_COLORS = ['#1E3A8A', '#06B6D4', '#D97706', '#059669', '#6366F1', '#0EA5E9'];
  var NEWS_IMAGES = [
    { label: 'بوت‌کمپ هوش مصنوعی و رباتیک', url: 'assets/images/news_ai_robotics_camp_1797099370326.jpg' },
    { label: 'چالش‌های صنعت و دانش‌بنیان', url: 'assets/images/news_industry_challenge_1797099371294.jpg' },
    { label: 'آزمایشگاه مشترک و کیت سیار', url: 'assets/images/news_tabriz_lab_1797099375401.jpg' },
    { label: 'استعدادیابی و کارگاه شهاب', url: 'assets/images/news_shahab_talent_1797099374116.jpg' }
  ];

  var dashState = {
    role: 'student',
    tab: '',
    cityFilter: 'all',
    selectedCity: 'تبریز',
    editingQuoteId: 'q-1',
    editingNewsId: null,
    auditFilter: 'همه',
    schoolEntryMode: 'single',
    judgeTeamId: ''
  };

  function getS() {
    return (window.NUKHBE_DATA && window.NUKHBE_DATA.state) || {};
  }

  function calcJudgingSummary(score) {
    if (!score) return null;
    var clamp = function (v) { return Math.max(0, Math.min(100, Number(v) || 0)); };
    var total = Math.round(
      clamp(score.innovation) * 0.25 +
      clamp(score.localImpact) * 0.25 +
      clamp(score.technicalQuality) * 0.20 +
      clamp(score.teamwork) * 0.15 +
      clamp(score.techEthics) * 0.15
    );
    var grade = 'نیازمند تکمیل نمونه اولیه';
    if (total >= 88) grade = 'برگزیده ممتاز استانی';
    else if (total >= 76) grade = 'شایسته حمایت و معرفی به صنعت';
    else if (total >= 62) grade = 'قابل قبول در مرحله منتورینگ';
    return { total: total, gradeLabel: grade };
  }

  /* ---------------- ZERO-DEPENDENCY SVG CHARTS ---------------- */
  function buildRadarSvg(comp, strokeColor, fillColor) {
    var items = [
      { label: 'تفکر الگوریتمی', val: comp.algorithmicThinking || 0 },
      { label: 'هوش مصنوعی', val: comp.aiLiteracy || 0 },
      { label: 'رباتیک', val: comp.robotics || 0 },
      { label: 'کار تیمی', val: comp.teamwork || 0 },
      { label: 'حل مسئله بومی', val: comp.localProblemSolving || 0 },
      { label: 'اخلاق فناوری', val: comp.techEthics || 0 }
    ];
    var cx = 180, cy = 140, r = 90, n = items.length;
    var rings = [0.25, 0.5, 0.75, 1.0].map(function (f) {
      var pts = [];
      for (var i = 0; i < n; i++) {
        var ang = (-Math.PI / 2) + (i * 2 * Math.PI / n);
        pts.push((cx + r * f * Math.cos(ang)).toFixed(1) + ',' + (cy + r * f * Math.sin(ang)).toFixed(1));
      }
      return '<polygon points="' + pts.join(' ') + '" fill="none" stroke="rgba(148,163,184,0.3)" stroke-width="1" />';
    }).join('');

    var axes = '', labels = '', polyPts = [], dots = '';
    for (var i = 0; i < n; i++) {
      var ang = (-Math.PI / 2) + (i * 2 * Math.PI / n);
      var ax = cx + r * Math.cos(ang);
      var ay = cy + r * Math.sin(ang);
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" stroke="rgba(148,163,184,0.3)" stroke-width="1" />';

      var lx = cx + (r + 24) * Math.cos(ang);
      var ly = cy + (r + 18) * Math.sin(ang) + 4;
      labels += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" fill="currentColor" font-size="10" font-weight="600">' + window.escapeHtml(items[i].label) + '</text>';

      var frac = Math.max(0, Math.min(100, Number(items[i].val))) / 100;
      var px = cx + r * frac * Math.cos(ang);
      var py = cy + r * frac * Math.sin(ang);
      polyPts.push(px.toFixed(1) + ',' + py.toFixed(1));
      dots += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3.5" fill="' + strokeColor + '" />';
    }

    return '<svg viewBox="0 0 360 280" class="w-full h-full text-slate-600 dark:text-slate-300">' +
      rings + axes +
      '<polygon points="' + polyPts.join(' ') + '" fill="' + fillColor + '" fill-opacity="0.28" stroke="' + strokeColor + '" stroke-width="2" />' +
      dots + labels + '</svg>';
  }

  function buildBarChartSvg(cityStats, primary, accent) {
    var w = 520, h = 220, padL = 34, padR = 14, padT = 16, padB = 38;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var maxVal = Math.max.apply(null, cityStats.map(function (c) { return c.students || 1; })) || 100;
    var barGroupW = plotW / cityStats.length;
    var bars = cityStats.map(function (c, idx) {
      var x = padL + idx * barGroupW + barGroupW * 0.2;
      var bw = Math.max(10, barGroupW * 0.6);
      var bh = Math.max(4, ((c.students || 0) / maxVal) * plotH);
      var y = padT + plotH - bh;
      var fill = c.underserved ? accent : primary;
      return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="' + fill + '" />' +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 14) + '" text-anchor="middle" fill="currentColor" font-size="9">' + window.escapeHtml(c.city) + '</text>' +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" text-anchor="middle" fill="currentColor" font-size="9" font-weight="700">' + window.toPersianDigits(c.students) + '</text>';
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="w-full h-full text-slate-600 dark:text-slate-300">' +
      '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (w - padR) + '" y2="' + (padT + plotH) + '" stroke="rgba(148,163,184,0.4)" stroke-width="1" />' +
      bars + '</svg>';
  }

  function buildAreaChartSvg(points, primary, gold) {
    var w = 480, h = 210, padX = 28, padT = 18, padB = 34;
    var plotW = w - padX * 2, plotH = h - padT - padB;
    var maxVal = Math.max.apply(null, points.map(function (p) { return p.students || 1; })) || 100;
    var coords = points.map(function (p, i) {
      var x = padX + (i * plotW / Math.max(1, points.length - 1));
      var y = padT + plotH - ((p.students || 0) / maxVal) * plotH;
      return { x: x, y: y, label: p.month, val: p.students };
    });
    var linePts = coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
    var areaPts = padX + ',' + (padT + plotH) + ' ' + linePts + ' ' + (padX + plotW) + ',' + (padT + plotH);
    var labels = coords.map(function (c) {
      return '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="3.5" fill="' + primary + '" />' +
        '<text x="' + c.x.toFixed(1) + '" y="' + (h - 12) + '" text-anchor="middle" fill="currentColor" font-size="9">' + window.escapeHtml(c.label.split(' ')[0]) + '</text>';
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="w-full h-full text-slate-600 dark:text-slate-300">' +
      '<polygon points="' + areaPts + '" fill="' + primary + '" fill-opacity="0.16" />' +
      '<polyline points="' + linePts + '" fill="none" stroke="' + primary + '" stroke-width="2.5" />' +
      labels + '</svg>';
  }

  function buildPieDistribution(subgroups, teams) {
    var items = subgroups.map(function (sg, idx) {
      var teamCount = teams.filter(function (t) { return t.subgroupId === sg.id; }).length;
      var baseline = Math.max(4, Math.round((sg.enrolledCount || 0) / 4));
      return { name: sg.shortTitle, projects: baseline + teamCount, color: PIE_COLORS[idx % PIE_COLORS.length] };
    });
    var total = items.reduce(function (a, b) { return a + b.projects; }, 0) || 1;
    var cx = 90, cy = 90, r = 68, acc = 0;
    var paths = items.map(function (it) {
      var frac = it.projects / total;
      var start = acc * 2 * Math.PI - Math.PI / 2;
      acc += frac;
      var end = acc * 2 * Math.PI - Math.PI / 2;
      var x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
      var x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
      var large = frac > 0.5 ? 1 : 0;
      return '<path d="M' + cx + ',' + cy + ' L' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' A' + r + ',' + r + ' 0 ' + large + ',1 ' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' Z" fill="' + it.color + '" />';
    }).join('');
    var legend = items.map(function (it) {
      return '<div class="flex items-center justify-between gap-2 text-xs">' +
        '<span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:' + it.color + '"></span><span>' + window.escapeHtml(it.name) + '</span></span>' +
        '<span class="font-bold tabular-nums">' + window.toPersianDigits(it.projects) + ' پروژه</span></div>';
    }).join('');
    return '<div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">' +
      '<div class="sm:col-span-5 flex justify-center"><svg viewBox="0 0 180 180" class="w-40 h-40">' + paths + '<circle cx="90" cy="90" r="34" class="fill-white dark:fill-slate-900" /></svg></div>' +
      '<div class="sm:col-span-7 space-y-2">' + legend + '</div></div>';
  }

  /* ---------------- TABS & SHELL SYNC ---------------- */
  function getTabsForRole(role) {
    var s = getS();
    if (role === 'admin') {
      var pending = (s.bookings || []).filter(function (b) { return b.status === 'در انتظار تأیید'; }).length +
        (s.challenges || []).filter(function (c) { return c.status === 'در انتظار تأیید'; }).length +
        (s.nominations || []).filter(function (n) { return n.status === 'در انتظار تأیید'; }).length;
      var unreadInq = (s.inquiries || []).filter(function (i) { return i.status === 'جدید'; }).length;
      return [
        { id: 'analytics', label: 'تحلیل‌ها و عدالت آموزشی' },
        { id: 'variables', label: 'متغیرها و استودیو تم' },
        { id: 'cms', label: 'اخبار و اعلان هدفمند' },
        { id: 'operations', label: 'تأیید و تطبیق', badge: pending },
        { id: 'users', label: 'کاربران و زیرگروه‌ها' },
        { id: 'security', label: 'امنیت و پیام‌ها', badge: unreadInq },
        { id: 'audit', label: 'گزارش وقایع سیستم', badge: (s.auditLogs || []).length }
      ];
    }
    if (role === 'student') {
      var team = (s.teams || [])[0] || { kanbanTasks: [] };
      return [
        { id: 'passport', label: 'پاسپورت مهارتی و رادار' },
        { id: 'kanban', label: 'تابلوی کانبان و نمونه اولیه', badge: (team.kanbanTasks || []).length },
        { id: 'teamhub', label: 'هم‌تیمی‌یابی و رویدادها', badge: (s.events || []).length },
        { id: 'booking', label: 'رزرو آزمایشگاه و GPU' }
      ];
    }
    if (role === 'parent') {
      return [
        { id: 'progress', label: 'رصد رشد علمی و رادار مهارت' },
        { id: 'consent', label: 'رضایت‌نامه دیجیتال اردو' },
        { id: 'literacy', label: 'سواد فناوری خانواده' }
      ];
    }
    if (role === 'school') {
      return [
        { id: 'shahab', label: 'معرفی دانش‌آموزان طرح شهاب', badge: (s.nominations || []).length },
        { id: 'workshops', label: 'کارگاه و اشتراک آزمایشگاه' }
      ];
    }
    if (role === 'mentor') {
      return [
        { id: 'judging', label: 'ماتریس داوری ۵ محوره و جدول برترین‌ها' },
        { id: 'teams', label: 'تیم‌های تحت هدایت و جلسات', badge: (s.teams || []).length },
        { id: 'labs', label: 'ظرفیت آزمایشگاه دانشگاهی' }
      ];
    }
    return [
      { id: 'challenges', label: 'انتشار چالش بومی استان', badge: (s.challenges || []).length },
      { id: 'prototypes', label: 'حمایت از نمونه‌های اولیه', badge: (s.teams || []).length },
      { id: 'visits', label: 'بازدیدهای علمی-صنعتی' }
    ];
  }

  function renderSidebarTabs() {
    if (dashState.role === 'admin' && window.NukhbeAdminPro) {
      dashState.tab = window.NukhbeAdminPro.renderSidebar(dashState.tab);
      return;
    }
    var tabs = getTabsForRole(dashState.role);
    if (!tabs.some(function (t) { return t.id === dashState.tab; })) {
      dashState.tab = tabs[0].id;
    }
    var nav = document.getElementById('dash-sidebar-nav');
    if (nav) {
      nav.innerHTML = tabs.map(function (t) {
        var active = t.id === dashState.tab;
        var badge = (typeof t.badge === 'number' && t.badge > 0)
          ? '<span class="text-xs font-bold tabular-nums px-1.5 py-0.5 rounded-md ' + (active ? 'bg-white/20 text-white' : 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200') + '">' + window.toPersianDigits(t.badge) + '</span>'
          : '';
        return '<button type="button" onclick="selectDashTab(\'' + t.id + '\')" class="w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ' +
          (active ? 'bg-brand-primary text-white shadow-sm' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800') + '">' +
          '<span class="truncate">' + window.escapeHtml(t.label) + '</span>' + badge + '</button>';
      }).join('');
    }
    var activeObj = tabs.find(function (t) { return t.id === dashState.tab; }) || tabs[0];
    var titleEl = document.getElementById('dash-active-tab-title');
    if (titleEl && activeObj) titleEl.textContent = activeObj.label;
  }

  window.selectDashTab = function (tabId) {
    dashState.tab = tabId;
    var sb = document.getElementById('dash-sidebar');
    var bd = document.getElementById('dash-sidebar-backdrop');
    if (sb) sb.classList.add('translate-x-full');
    if (bd) bd.classList.add('hidden');
    renderDashboard();
  };

  window.toggleDashSidebar = function (open) {
    var sb = document.getElementById('dash-sidebar');
    var bd = document.getElementById('dash-sidebar-backdrop');
    if (!sb || !bd) return;
    sb.classList.toggle('translate-x-full', !open);
    bd.classList.toggle('hidden', !open);
  };

  window.toggleNotifDropdown = function () {
    var dd = document.getElementById('dash-notif-dropdown');
    if (dd) dd.classList.toggle('hidden');
  };

  window.markRoleNotifsRead = async function () {
    await window.apiCall('mark_notifications_read', { role: dashState.role });
    renderNotifDropdown();
  };

  function renderNotifDropdown() {
    var s = getS();
    var notifs = (s.notifications || []).filter(function (n) {
      return n.targetRole === 'all' || n.targetRole === dashState.role;
    });
    var unread = notifs.filter(function (n) {
      return (n.readByRoles || []).indexOf(dashState.role) === -1;
    }).length;
    var badge = document.getElementById('dash-notif-badge');
    if (badge) {
      badge.textContent = window.toPersianDigits(unread);
      badge.classList.toggle('hidden', unread === 0);
    }
    var body = document.getElementById('dash-notif-body');
    if (!body) return;
    if (!notifs.length) {
      body.innerHTML = '<div class="p-6 text-center text-xs text-slate-500">اعلان جدیدی برای این نقش ثبت نشده است.</div>';
      return;
    }
    body.innerHTML = notifs.map(function (n) {
      var isUnread = (n.readByRoles || []).indexOf(dashState.role) === -1;
      return '<div class="p-4 space-y-1 ' + (isUnread ? 'bg-cyan-50/50 dark:bg-cyan-950/20' : '') + '">' +
        '<div class="flex items-center justify-between gap-2"><span class="text-xs font-bold text-slate-900 dark:text-white">' + window.escapeHtml(n.title) + '</span>' +
        '<span class="text-[11px] text-slate-400 tabular-nums shrink-0">' + window.toPersianDigits(n.createdAt) + '</span></div>' +
        '<p class="text-xs text-slate-600 dark:text-slate-300 leading-5">' + window.escapeHtml(n.message) + '</p>' +
        '<div class="text-[11px] text-slate-400">فرستنده: ' + window.escapeHtml(n.sender) + '</div></div>';
    }).join('');
  }

  /* ---------------- MAIN ROLE RENDERERS ---------------- */
  function renderDashboard() {
    renderSidebarTabs();
    renderNotifDropdown();
    var ws = document.getElementById('dashboard-workspace');
    if (!ws) return;

    if (dashState.role === 'admin') {
      if (window.NukhbeAdminPro) {
        ws.innerHTML = window.NukhbeAdminPro.render(dashState.tab);
        window.NukhbeAdminPro.afterRender(dashState.tab);
      } else {
        ws.innerHTML = renderAdmin();
      }
    }
    else if (dashState.role === 'student') ws.innerHTML = renderStudent();
    else if (dashState.role === 'parent') ws.innerHTML = renderParent();
    else if (dashState.role === 'school') ws.innerHTML = renderSchool();
    else if (dashState.role === 'mentor') ws.innerHTML = renderMentor();
    else ws.innerHTML = renderIndustry();
  }

  /* ---------------- 1. ADMIN DASHBOARD (7 TABS) ---------------- */
  function renderAdmin() {
    var s = getS(), cfg = s.siteConfig, tab = dashState.tab;
    var pending = (s.bookings || []).filter(function (b) { return b.status === 'در انتظار تأیید'; }).length +
      (s.challenges || []).filter(function (c) { return c.status === 'در انتظار تأیید'; }).length +
      (s.nominations || []).filter(function (n) { return n.status === 'در انتظار تأیید'; }).length;

    if (tab === 'analytics') {
      var cities = s.cityStats || [];
      var visible = dashState.cityFilter === 'underserved' ? cities.filter(function (c) { return c.underserved; }) : cities;
      var selCity = cities.find(function (c) { return c.city === dashState.selectedCity; }) || cities[0];
      var underSt = cities.filter(function (c) { return c.underserved; }).reduce(function (a, c) { return a + c.students; }, 0);
      var totalSt = cities.reduce(function (a, c) { return a + c.students; }, 0) || 1;
      var underPct = Math.round((underSt / totalSt) * 100);

      return '<div id="printable-admin-report" class="space-y-6">' +
        '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">' +
        '<div><h2 class="text-xl font-extrabold text-slate-900 dark:text-white">گزارش راهبردی عملکرد و عدالت آموزشی استان آذربایجان شرقی</h2>' +
        '<p class="text-xs text-slate-500 dark:text-slate-400 mt-1">پایش زنده ۱۰ شهرستان، توزیع کیت‌های سیار و روند ماهانه · سال تحصیلی ' + window.escapeHtml(cfg.academicYear) + '</p></div>' +
        '<div class="flex items-center gap-2 shrink-0 print:hidden">' +
        '<a href="api.php?action=export_csv" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold">خروجی CSV</a>' +
        '<button type="button" onclick="window.print()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold">چاپ گزارش مدیریتی</button></div></div>' +

        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">' +
        kpiCard('دانش‌آموزان تحت پوشش استان', window.formatPersianNumber(cfg.stats.studentsCovered), 'پوشش ۱۰ شهرستان محوری') +
        kpiCard('نمونه‌های اولیه ساخته‌شده', window.formatPersianNumber(cfg.stats.prototypesBuilt), window.toPersianDigits((s.teams || []).length) + ' تیم برتر در ویترین') +
        kpiCard('سهم مناطق کمتر برخوردار', window.toPersianDigits(underPct) + '٪', window.formatPersianNumber(underSt) + ' دانش‌آموز با اولویت کیت سیار') +
        kpiCard('درخواست‌های منتظر تأیید', window.toPersianDigits(pending), 'آزمایشگاه، چالش صنعتی و شهاب') +
        '</div>' +

        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-5">' +
        '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">' +
        '<div><h3 class="text-base font-extrabold text-slate-900 dark:text-white">نقشه پوشش و عدالت آموزشی ۱۰ شهرستان استان آذربایجان شرقی</h3></div>' +
        '<div class="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">' +
        '<button type="button" onclick="setAdminCityFilter(\'all\')" class="px-3 py-1.5 rounded-lg font-bold ' + (dashState.cityFilter === 'all' ? 'bg-white dark:bg-slate-900 shadow-2xs' : 'text-slate-500') + '">همه شهرستان‌ها</button>' +
        '<button type="button" onclick="setAdminCityFilter(\'underserved\')" class="px-3 py-1.5 rounded-lg font-bold ' + (dashState.cityFilter === 'underserved' ? 'bg-brand-primary text-white' : 'text-slate-500') + '">مناطق کمتر برخوردار</button>' +
        '</div></div>' +
        '<div class="grid grid-cols-2 sm:grid-cols-5 gap-3">' +
        visible.map(function (c) {
          var sel = selCity && c.city === selCity.city;
          return '<button type="button" onclick="selectAdminCity(\'' + window.escapeHtml(c.city) + '\')" class="text-right p-3.5 rounded-xl border transition-colors ' + (sel ? 'border-brand-primary bg-brand-primary/10 dark:border-cyan-400' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800') + '">' +
            '<div class="flex items-center justify-between"><strong class="text-xs text-slate-900 dark:text-white">' + window.escapeHtml(c.city) + '</strong>' +
            (c.underserved ? '<span class="text-[10px] font-bold text-amber-600 dark:text-amber-400">اولویت</span>' : '') + '</div>' +
            '<div class="text-xs text-slate-500 mt-1 tabular-nums">' + window.toPersianDigits(c.students) + ' دانش‌آموز · ' + window.toPersianDigits(c.mobileKitsAssigned) + ' کیت</div></button>';
        }).join('') + '</div>' +
        (selCity ? '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4 text-xs">' +
          '<div><strong>شهرستان انتخاب‌شده: ' + window.escapeHtml(selCity.city) + '</strong></div>' +
          '<div class="flex gap-5 tabular-nums"><span>دانش‌آموز: <strong>' + window.toPersianDigits(selCity.students) + '</strong></span><span>نمونه اولیه: <strong>' + window.toPersianDigits(selCity.prototypes) + '</strong></span><span>کیت سیار: <strong>' + window.toPersianDigits(selCity.mobileKitsAssigned) + '</strong></span></div></div>' : '') +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"><h3 class="text-sm font-extrabold">پوشش دانش‌آموزان در شهرستان‌های استان</h3><div class="h-56">' + buildBarChartSvg(cities, cfg.primaryColor, cfg.accentColor) + '</div></div>' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"><h3 class="text-sm font-extrabold">روند رشد ماهانه جذب استعدادها</h3><div class="h-56">' + buildAreaChartSvg(s.monthlyGrowth || [], cfg.primaryColor, cfg.goldColor) + '</div></div>' +
        '</div>' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"><h3 class="text-sm font-extrabold">سهم پروژه‌ها به تفکیک ۶ زیرگروه تخصصی</h3>' + buildPieDistribution(s.subgroups || [], s.teams || []) + '</div>' +
        '</div>';
    }

    if (tab === 'variables') {
      var quotes = cfg.quotes || [];
      var qEdit = quotes.find(function (q) { return q.id === dashState.editingQuoteId; }) || quotes[0];
      return '<div class="space-y-6">' +
        '<div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-xl font-extrabold text-slate-900 dark:text-white">استودیو متغیرهای سراسری و هویت بصری</h2>' +
        '<button type="button" onclick="adminResetData()" class="px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/30">بازنشانی کل داده‌ها به پیش‌فرض</button></div>' +

        '<form onsubmit="saveAdminSiteConfig(event)" class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5 text-xs">' +
        '<h3 class="text-sm font-extrabold text-slate-900 dark:text-white">متغیرهای متنی و تیتر صفحه اول (ذخیره زنده در سرور)</h3>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
        fieldInput('cfg-siteTitle', 'عنوان سامانه', cfg.siteTitle) +
        fieldInput('cfg-orgSubtitle', 'زیرعنوان سازمانی', cfg.organizationSubtitle) +
        fieldInput('cfg-academicYear', 'سال تحصیلی', cfg.academicYear) +
        fieldInput('cfg-heroBadge', 'نشان بالای صفحه اول', cfg.heroBadge) +
        '</div>' +
        fieldInput('cfg-heroHeadline', 'تیتر اصلی Hero', cfg.heroHeadline) +
        '<div><label class="block font-semibold text-slate-600 dark:text-slate-300 mb-1">متن توضیحی Hero</label><textarea id="cfg-heroSubtitle" rows="2" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' + window.escapeHtml(cfg.heroSubtitle) + '</textarea></div>' +

        '<div class="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">' +
        fieldInput('cfg-stat-students', 'آمار دانش‌آموزان', cfg.stats.studentsCovered, 'number') +
        fieldInput('cfg-stat-prototypes', 'آمار نمونه‌های اولیه', cfg.stats.prototypesBuilt, 'number') +
        fieldInput('cfg-stat-mentors', 'آمار منتورها', cfg.stats.universityMentors, 'number') +
        fieldInput('cfg-stat-labs', 'آمار آزمایشگاه و کیت', cfg.stats.sharedLabsAndKits, 'number') +
        '</div>' +

        '<div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">' +
        '<div><label class="block font-semibold mb-1">رنگ اصلی برند</label><input id="cfg-primaryColor" type="color" value="' + window.escapeHtml(cfg.primaryColor) + '" class="w-full h-10 rounded-xl cursor-pointer" /></div>' +
        '<div><label class="block font-semibold mb-1">رنگ تاکیدی</label><input id="cfg-accentColor" type="color" value="' + window.escapeHtml(cfg.accentColor) + '" class="w-full h-10 rounded-xl cursor-pointer" /></div>' +
        '<div><label class="block font-semibold mb-1">رنگ طلایی</label><input id="cfg-goldColor" type="color" value="' + window.escapeHtml(cfg.goldColor) + '" class="w-full h-10 rounded-xl cursor-pointer" /></div>' +
        '</div>' +

        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">' +
        '<label class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><span>نوار اطلاعیه بالای صفحه فعال باشد</span><input id="cfg-topBarEnabled" type="checkbox" ' + (cfg.topBarEnabled ? 'checked' : '') + ' /></label>' +
        '<label class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><span>بنر حالت نگهداری (Maintenance) نمایش داده شود</span><input id="cfg-maintenanceEnabled" type="checkbox" ' + (cfg.maintenanceBannerEnabled ? 'checked' : '') + ' /></label>' +
        '</div>' +
        fieldInput('cfg-topBarText', 'متن نوار اطلاعیه بالای صفحه', cfg.topBarText) +

        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">' +
        [
          ['showTechShowcase', 'تیزر و پس‌زمینه فناوری'], ['showQuotes', 'سخنان راهبردی'],
          ['showRoadmap', 'نقشه راه ۴ گام'], ['showSubgroups', '۶ زیرگروه تخصصی'],
          ['showEvents', 'رویدادها و بوت‌کمپ‌ها'], ['showShowcase', 'ویترین دستاوردها'],
          ['showTeamHub', 'بانک هم‌تیمی‌یابی'], ['showChallenges', 'بانک چالش‌ها'],
          ['showBmnEcosystem', 'اکوسیستم بنیاد و قوانین'], ['showStakeholders', 'درگاه ذی‌نفعان'],
          ['showNews', 'اخبار و اطلاعیه‌ها']
        ].map(function (sec) {
          return '<label class="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50"><input id="cfg-sec-' + sec[0] + '" type="checkbox" ' + (cfg.sections[sec[0]] !== false ? 'checked' : '') + ' /><span>' + sec[1] + '</span></label>';
        }).join('') + '</div>' +

        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">' +
        [
          ['enableStudentRegistration', 'ثبت‌نام دانش‌آموز باز باشد'],
          ['enableLabBooking', 'رزرو آزمایشگاه و GPU باز باشد'],
          ['enableIndustryChallengeSubmission', 'ثبت چالش صنعتی باز باشد']
        ].map(function (tg) {
          return '<label class="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50"><input id="cfg-tog-' + tg[0] + '" type="checkbox" ' + (cfg.toggles[tg[0]] ? 'checked' : '') + ' /><span>' + tg[1] + '</span></label>';
        }).join('') + '</div>' +

        '<button type="submit" class="px-6 py-2.5 rounded-xl bg-brand-primary text-white font-bold hover:opacity-95">ذخیره تغییرات در سرور</button>' +
        '</form>' +

        (qEdit ? '<form onsubmit="saveAdminQuote(event)" class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">' +
          '<div class="flex items-center justify-between"><h3 class="text-sm font-extrabold">ویرایش نقل‌قول‌های راهبردی</h3>' +
          '<select onchange="dashStateSelectQuote(this.value)" class="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5">' +
          quotes.map(function (q) { return '<option value="' + window.escapeHtml(q.id) + '" ' + (q.id === qEdit.id ? 'selected' : '') + '>' + window.escapeHtml(q.speaker) + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
          fieldInput('q-speaker', 'گوینده', qEdit.speaker) +
          fieldInput('q-role', 'سمت', qEdit.role) +
          fieldInput('q-date', 'تاریخ', qEdit.date) +
          '</div>' +
          fieldInput('q-topic', 'محور موضوعی', qEdit.focusTopic) +
          '<textarea id="q-text" rows="2" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' + window.escapeHtml(qEdit.quote) + '</textarea>' +
          '<button type="submit" class="px-5 py-2 rounded-xl bg-brand-primary text-white font-bold">ذخیره نقل‌قول</button></form>' : '') +
        '</div>';
    }

    if (tab === 'cms') {
      var editItem = dashState.editingNewsId ? (s.news || []).find(function (n) { return n.id === dashState.editingNewsId; }) : null;
      return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
        '<div class="lg:col-span-5 space-y-6">' +
        '<form onsubmit="saveAdminNews(event)" class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs">' +
        '<div class="flex items-center justify-between"><h3 class="text-sm font-extrabold">' + (editItem ? 'ویرایش خبر' : 'انتشار خبر یا فراخوان جدید') + '</h3>' +
        '<button type="button" onclick="aiDraftAdminNews()" class="px-3 py-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-300 font-bold">پیش‌نویس هوشمند</button></div>' +
        fieldInput('cms-news-title', 'عنوان خبر', editItem ? editItem.title : '') +
        '<div class="grid grid-cols-2 gap-2.5">' +
        '<div><label class="block font-semibold mb-1">دسته‌بندی</label><select id="cms-news-cat" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
        ['اطلاعیه فوری', 'فراخوان مسابقه', 'کارگاه', 'اخبار'].map(function (c) {
          return '<option value="' + c + '" ' + (editItem && editItem.category === c ? 'selected' : '') + '>' + c + '</option>';
        }).join('') + '</select></div>' +
        '<div><label class="block font-semibold mb-1">تصویر خبر</label><select id="cms-news-img" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
        NEWS_IMAGES.map(function (im) {
          return '<option value="' + im.url + '" ' + (editItem && editItem.imageUrl === im.url ? 'selected' : '') + '>' + im.label + '</option>';
        }).join('') + '</select></div></div>' +
        '<textarea id="cms-news-summary" rows="2" placeholder="خلاصه خبر..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' + window.escapeHtml(editItem ? editItem.summary : '') + '</textarea>' +
        '<textarea id="cms-news-content" rows="4" placeholder="متن کامل خبر..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' + window.escapeHtml(editItem ? editItem.content : '') + '</textarea>' +
        '<label class="flex items-center gap-2"><input id="cms-news-pinned" type="checkbox" ' + (editItem && editItem.pinned ? 'checked' : '') + ' /><span>سنجاق شدن به‌عنوان اطلاعیه مهم</span></label>' +
        '<div class="flex gap-2"><button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-primary text-white font-bold">' + (editItem ? 'ذخیره ویرایش' : 'انتشار خبر') + '</button>' +
        (editItem ? '<button type="button" onclick="cancelEditNews()" class="px-4 py-2.5 rounded-xl border border-slate-300">انصراف</button>' : '') + '</div></form>' +

        '<form onsubmit="sendAdminBroadcast(event)" class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs">' +
        '<h3 class="text-sm font-extrabold">ارسال اعلان هدفمند به داشبوردها</h3>' +
        fieldInput('bc-title', 'عنوان اعلان', '') +
        '<select id="bc-role" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
        '<option value="all">همه ذی‌نفعان</option><option value="student">دانش‌آموزان</option><option value="parent">خانواده‌ها</option><option value="school">مدارس</option><option value="mentor">منتورها</option><option value="industry">صنعت</option></select>' +
        '<textarea id="bc-msg" rows="2" placeholder="متن اعلان..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"></textarea>' +
        '<button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold">ارسال اعلان</button></form></div>' +

        '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">فهرست اخبار منتشرشده (' + window.toPersianDigits((s.news || []).length) + ')</h3>' +
        '<div class="space-y-2.5 text-xs">' +
        (s.news || []).map(function (n) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">' +
            '<div class="min-w-0"><div class="font-bold text-slate-900 dark:text-white truncate">' + window.escapeHtml(n.title) + '</div>' +
            '<div class="text-slate-500 mt-0.5">' + window.escapeHtml(n.category) + ' · ' + window.escapeHtml(n.date) + '</div></div>' +
            '<div class="flex gap-1.5 shrink-0">' +
            '<button type="button" onclick="editAdminNews(\'' + window.escapeHtml(n.id) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold">ویرایش</button>' +
            '<button type="button" onclick="deleteAdminNews(\'' + window.escapeHtml(n.id) + '\')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-semibold">حذف</button>' +
            '</div></div>';
        }).join('') + '</div></div></div>';
    }

    if (tab === 'operations') {
      var mentors = (s.users || []).filter(function (u) { return u.role === 'mentor'; });
      return '<div class="space-y-6 text-xs">' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">درخواست‌های رزرو آزمایشگاه، کیت سیار و GPU</h3>' +
        (s.bookings || []).map(function (b) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">' +
            '<div><div class="font-bold">' + window.escapeHtml(b.resourceName) + '</div><div class="text-slate-500">' + window.escapeHtml(b.teamName + ' · ' + b.city + ' · ' + b.requestedDate) + '</div></div>' +
            '<div class="flex items-center gap-2"><span class="font-bold">' + window.escapeHtml(b.status) + '</span>' +
            '<button type="button" onclick="setBookingStatus(\'' + b.id + '\',\'تأیید شده\')" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">تأیید</button>' +
            '<button type="button" onclick="setBookingStatus(\'' + b.id + '\',\'رد شده\')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold">رد</button></div></div>';
        }).join('') + '</div>' +

        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">تأیید چالش‌های صنعتی</h3>' +
        (s.challenges || []).map(function (c) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">' +
            '<div><div class="font-bold">' + window.escapeHtml(c.title) + '</div><div class="text-slate-500">' + window.escapeHtml(c.companyName + ' · ' + c.city) + '</div></div>' +
            '<div class="flex items-center gap-2"><span class="font-bold">' + window.escapeHtml(c.status) + '</span>' +
            '<button type="button" onclick="setChallengeStatus(\'' + c.id + '\',\'تأیید شده\')" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">تأیید</button>' +
            '<button type="button" onclick="setChallengeStatus(\'' + c.id + '\',\'رد شده\')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold">رد</button></div></div>';
        }).join('') + '</div>' +

        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">معرفی‌های طرح شهاب مدارس</h3>' +
        (s.nominations || []).map(function (n) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">' +
            '<div><div class="font-bold">' + window.escapeHtml(n.studentName) + ' (' + window.escapeHtml(n.grade) + ')</div><div class="text-slate-500">' + window.escapeHtml(n.schoolName + ' · ' + n.city) + '</div></div>' +
            '<div class="flex items-center gap-2"><span class="font-bold">' + window.escapeHtml(n.status) + '</span>' +
            '<button type="button" onclick="setNominationStatus(\'' + n.id + '\',\'تأیید شده\')" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">تأیید</button>' +
            '<button type="button" onclick="setNominationStatus(\'' + n.id + '\',\'رد شده\')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold">رد</button></div></div>';
        }).join('') + '</div>' +

        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">تخصیص منتور دانشگاهی به تیم‌ها</h3>' +
        (s.teams || []).map(function (t) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">' +
            '<div><div class="font-bold">' + window.escapeHtml(t.teamName) + '</div><div class="text-slate-500">' + window.escapeHtml(t.projectTitle) + '</div></div>' +
            '<select onchange="assignTeamMentor(\'' + t.id + '\', this)" class="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">' +
            mentors.map(function (m) {
              return '<option value="' + window.escapeHtml(m.id) + '" ' + (m.id === t.assignedMentorId ? 'selected' : '') + '>' + window.escapeHtml(m.name) + '</option>';
            }).join('') + '</select></div>';
        }).join('') + '</div></div>';
    }

    if (tab === 'users') {
      return '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">مدیریت کاربران ذی‌نفع</h3>' +
        (s.users || []).map(function (u) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">' +
            '<div><div class="font-bold">' + window.escapeHtml(u.name) + '</div><div class="text-slate-500">' + window.escapeHtml(u.organization + ' · ' + u.city) + '</div></div>' +
            '<button type="button" onclick="toggleUserActive(\'' + u.id + '\')" class="px-3 py-1.5 rounded-lg font-bold ' + (u.active ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-800') + '">' + (u.active ? 'فعال' : 'غیرفعال') + '</button></div>';
        }).join('') + '</div>' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">مدیریت وضعیت ۶ زیرگروه تخصصی</h3>' +
        (s.subgroups || []).map(function (sg) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">' +
            '<div><div class="font-bold">' + window.escapeHtml(sg.index + '. ' + sg.title) + '</div><div class="text-slate-500">' + window.escapeHtml(sg.leadMentor) + '</div></div>' +
            '<button type="button" onclick="toggleSubgroupActive(\'' + sg.id + '\')" class="px-3 py-1.5 rounded-lg font-bold ' + (sg.isActive ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white') + '">' + (sg.isActive ? 'پذیرش باز' : 'تکمیل ظرفیت') + '</button></div>';
        }).join('') + '</div></div>';
    }

    if (tab === 'security') {
      var sec = s.security || {};
      var inqs = s.inquiries || [];
      return '<div class="space-y-6 text-xs">' +
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
        '<form onsubmit="saveAdminPasscode(event)" class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">' +
        '<div class="flex items-center justify-between"><h3 class="text-base font-extrabold">قفل رمز عبور محافظتی ادمین کل (سرور)</h3>' +
        '<span class="px-3 py-1 rounded-lg font-bold ' + (sec.adminPasscodeEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800') + '">' + (sec.adminPasscodeEnabled ? 'قفل فعال' : 'حالت دمو') + '</span></div>' +
        '<p class="text-slate-500 leading-6">رمز عبور با الگوریتم استاندارد PHP Bcrypt روی سرور ذخیره می‌شود و هرگز به مرورگر ارسال نمی‌گردد.</p>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
        fieldInput('sec-pass1', 'رمز عبور جدید (حداقل ۸ کاراکتر)', '', 'password') +
        fieldInput('sec-pass2', 'تکرار رمز عبور', '', 'password') + '</div>' +
        '<div class="flex flex-wrap gap-2.5">' +
        '<button type="submit" class="px-5 py-2.5 rounded-xl bg-brand-primary text-white font-bold">ثبت / تغییر رمز ادمین</button>' +
        (sec.adminPasscodeEnabled ? '<button type="button" onclick="disableAdminPass()" class="px-4 py-2.5 rounded-xl border border-rose-300 text-rose-700 font-bold">حذف قفل رمز</button>' : '') +
        '</div></form>' +

        '<div class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">' +
        '<h3 class="text-base font-extrabold">سیاست‌های نشست و ضداسپم</h3>' +
        '<div class="grid grid-cols-3 gap-2">' +
        [15, 30, 60].map(function (m) {
          return '<button type="button" onclick="setSessionTimeout(' + m + ')" class="py-2 rounded-xl border font-bold ' + (sec.sessionTimeoutMinutes === m ? 'bg-brand-primary text-white border-brand-primary' : 'border-slate-300 dark:border-slate-700') + '">' + window.toPersianDigits(m) + ' دقیقه</button>';
        }).join('') + '</div>' +
        '<label class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><span>محدودیت نرخ و ضداسپم</span><input type="checkbox" ' + (sec.rateLimitEnabled ? 'checked' : '') + ' onchange="toggleSecFlag(\'rateLimitEnabled\', this.checked)" /></label>' +
        '<label class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><span>اعتبارسنجی سخت‌گیرانه لینک‌ها</span><input type="checkbox" ' + (sec.strictUrlValidation ? 'checked' : '') + ' onchange="toggleSecFlag(\'strictUrlValidation\', this.checked)" /></label>' +
        '</div></div>' +

        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">' +
        '<h3 class="text-base font-extrabold">پیام‌های دریافتی میز خدمت دبیرخانه (' + window.toPersianDigits(inqs.length) + ')</h3>' +
        inqs.map(function (inq) {
          var tCode = inq.trackingCode ? '<span class="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 font-mono text-[11px] font-bold">' + window.escapeHtml(inq.trackingCode) + '</span> ' : '';
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">' +
            '<div class="flex flex-wrap justify-between gap-3"><div class="space-y-1"><div class="font-bold">' + tCode + window.escapeHtml(inq.senderName + ' · ' + inq.senderRole + ' · ' + inq.contactInfo) + '</div>' +
            '<div class="text-sm font-extrabold">' + window.escapeHtml(inq.subject) + '</div>' +
            '<p class="text-slate-600 dark:text-slate-300 leading-6">' + window.escapeHtml(inq.message) + '</p></div>' +
            '<div class="shrink-0">' + (inq.status === 'جدید'
              ? '<span class="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 font-bold">در صف بررسی</span>'
              : '<span class="font-bold text-emerald-600">پاسخ داده‌شده / بررسی‌شده ✓</span>') + '</div></div>' +
            (inq.adminReply ? '<div class="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"><strong>پاسخ دبیرخانه:</strong> ' + window.escapeHtml(inq.adminReply) + '</div>' : '') +
            (inq.status === 'جدید' ? '<div class="flex flex-col sm:flex-row gap-2"><input id="inq-reply-' + inq.id + '" type="text" placeholder="پاسخ رسمی دبیرخانه جهت نمایش در پیگیری کد رهگیری..." class="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" /><button type="button" onclick="markInquiryDone(\'' + inq.id + '\')" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold shrink-0">ثبت پاسخ و بستن پرونده</button></div>' : '') +
            '</div>';
        }).join('') + '</div></div>';
    }

    // Tab: audit
    var logs = s.auditLogs || [];
    var filteredLogs = dashState.auditFilter === 'همه' ? logs : logs.filter(function (l) { return l.category === dashState.auditFilter; });
    return '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-base font-extrabold">گزارش وقایع سیستم (Audit Log)</h2>' +
      '<div class="flex flex-wrap gap-1.5">' +
      ['همه', 'تنظیمات', 'اخبار و اعلان', 'تأیید و تطبیق', 'کاربران', 'امنیت و دسترسی'].map(function (cat) {
        return '<button type="button" onclick="setAuditFilter(\'' + cat + '\')" class="px-3 py-1.5 rounded-lg font-bold ' + (dashState.auditFilter === cat ? 'bg-brand-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600') + '">' + cat + '</button>';
      }).join('') + '</div></div>' +
      '<div class="space-y-2">' + filteredLogs.map(function (l) {
        return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap justify-between gap-2">' +
          '<div><span class="font-bold text-brand-primary dark:text-cyan-400">[' + window.escapeHtml(l.category) + ']</span> <strong>' + window.escapeHtml(l.action) + '</strong> — ' + window.escapeHtml(l.detail) + '</div>' +
          '<div class="text-slate-400 tabular-nums">' + window.escapeHtml(l.actor + ' · ' + l.timestamp) + '</div></div>';
      }).join('') + '</div></div>';
  }

  /* ---------------- 2. STUDENT DASHBOARD (3 TABS) ---------------- */
  function renderStudent() {
    var s = getS(), team = (s.teams || [])[0], cert = (s.certificates || [])[0], cfg = s.siteConfig;
    var sg = (s.subgroups || []).find(function (x) { return x.id === team.subgroupId; });
    var approvedCh = (s.challenges || []).filter(function (c) { return c.status === 'تأیید شده'; });
    var sum = calcJudgingSummary(team.judgingScore);

    if (dashState.tab === 'passport') {
      var pct = Math.max(1, Math.min(4, Math.round(team.roadmapStep || 1))) * 25;
      return '<div class="space-y-6">' +
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
        '<div class="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-5">' +
        '<div class="flex items-start justify-between gap-3"><div><div class="text-xs font-semibold text-brand-primary dark:text-cyan-400">پاسپورت مهارتی دیجیتال دانش‌آموز</div>' +
        '<h2 class="text-lg font-extrabold mt-0.5">' + window.escapeHtml(s.auth.name + ' · ' + team.teamName) + '</h2>' +
        '<p class="text-xs text-slate-500 mt-1">زیرگروه: ' + window.escapeHtml(sg ? sg.title : '') + ' · منتور: ' + window.escapeHtml(team.assignedMentorName || '') + '</p></div>' +
        '<span class="text-xl font-extrabold tabular-nums text-brand-primary dark:text-cyan-400">' + window.toPersianDigits(pct) + '٪</span></div>' +
        '<div class="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"><div class="h-full bg-brand-primary rounded-full" style="width:' + pct + '%"></div></div>' +
        '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">' +
        ((window.NUKHBE_DATA.roadmapSteps || []).map(function (st) {
          var done = st.step <= team.roadmapStep;
          return '<div class="p-3 rounded-xl border ' + (done ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-75') + '">' +
            '<div class="font-bold">گام ' + window.toPersianDigits(st.step) + (done ? ' ✓' : '') + '</div><div class="text-[11px] text-slate-600 dark:text-slate-300 mt-1">' + window.escapeHtml(st.shortTitle) + '</div></div>';
        }).join('')) + '</div></div>' +

        '<div class="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">' +
        '<div><h3 class="text-sm font-extrabold">نمودار رادار ۶ شایستگی کلیدی دانش‌آموز</h3><p class="text-xs text-slate-500 mt-0.5">ارزیابی مستمر بر پایه عملکرد در کارگاه‌ها و پروژه تیمی</p></div>' +
        '<div class="h-72">' + buildRadarSvg(team.competencies, cfg.accentColor, cfg.accentColor) + '</div>' +
        (sum ? '<div class="text-xs flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800"><span>ارزیابی داوران: ' + window.escapeHtml(sum.gradeLabel) + '</span><strong class="tabular-nums text-amber-600">امتیاز ' + window.toPersianDigits(sum.total) + ' از ۱۰۰</strong></div>' : '') +
        '</div></div>' +

        (cert ? '<div id="printable-certificate" class="rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 p-6 sm:p-8 space-y-5">' +
          '<div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4"><div>' +
          '<div class="text-xs font-bold text-brand-gold">گواهی‌نامه رسمی مهارتی قابل استعلام</div>' +
          '<h3 class="text-lg font-extrabold mt-0.5">' + window.escapeHtml(cfg.siteTitle + ' — ' + cfg.organizationSubtitle) + '</h3></div>' +
          '<button type="button" onclick="window.print()" class="px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold print:hidden">چاپ گواهی‌نامه رسمی</button></div>' +
          '<p class="text-sm leading-7 text-slate-700 dark:text-slate-300">بدین‌وسیله گواهی می‌شود دانش‌آموز گرامی <strong>' + window.escapeHtml(cert.studentName) + '</strong> از <strong>' + window.escapeHtml(cert.school) + '</strong> (' + window.escapeHtml(cert.city) + ') با عضویت در <strong>' + window.escapeHtml(cert.teamName) + '</strong> مراحل پروژه «' + window.escapeHtml(cert.projectTitle) + '» را با موفقیت طی نموده است. کد استعلام: <strong class="font-mono-tabular">' + window.escapeHtml(cert.code) + '</strong></p>' +
          '<div class="pt-2 print:hidden"><a href="certificate.html?code=' + encodeURIComponent(cert.code) + '" target="_blank" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold">نسخه چاپی رسمی / PDF با QR Code ↗</a></div>' +
          '</div>' : '') + '</div>';
    }

    if (dashState.tab === 'kanban') {
      return '<div class="space-y-6 text-xs">' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">' +
        '<div><div class="text-slate-500">پروژه فعال تیم · ' + window.escapeHtml(team.teamName) + '</div><h2 class="text-lg font-extrabold mt-0.5">' + window.escapeHtml(team.projectTitle) + '</h2></div>' +
        '<div class="flex flex-wrap items-center gap-2.5">' +
        '<select onchange="updateTeamChallenge(\'' + team.id + '\', this.value)" class="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 max-w-xs">' +
        approvedCh.map(function (c) { return '<option value="' + c.id + '" ' + (c.id === team.challengeId ? 'selected' : '') + '>چالش: ' + window.escapeHtml(c.title) + '</option>'; }).join('') +
        '</select>' +
        '<button type="button" onclick="studentSmartIdea(\'' + team.id + '\', \'' + team.subgroupId + '\')" class="px-4 py-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-300 text-cyan-800 dark:text-cyan-300 font-bold">ایده‌پرداز هوشمند</button>' +
        '</div></div>' +

        '<form onsubmit="saveStudentPortfolio(event,\'' + team.id + '\')" class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">' +
        '<div class="md:col-span-4"><label class="block font-semibold text-slate-600 dark:text-slate-300 mb-1">لینک مخزن کد / طراحی (GitHub / GitLab)</label><input id="pf-repo" type="url" value="' + window.escapeHtml(team.repoUrl || '') + '" placeholder="https://github.com/..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2" dir="ltr" /></div>' +
        '<div class="md:col-span-4"><label class="block font-semibold text-slate-600 dark:text-slate-300 mb-1">لینک دمو یا ویدیو ارائه فنی</label><input id="pf-demo" type="url" value="' + window.escapeHtml(team.demoUrl || '') + '" placeholder="https://..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2" dir="ltr" /></div>' +
        '<div class="md:col-span-2"><label class="block font-semibold text-slate-600 dark:text-slate-300 mb-1">سطح آمادگی (TRL)</label><select id="pf-trl" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
        [1,2,3,4,5,6,7,8,9].map(function (lvl) { return '<option value="' + lvl + '" ' + (Number(team.trlLevel || 3) === lvl ? 'selected' : '') + '>TRL ' + window.toPersianDigits(lvl) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="md:col-span-2"><button type="submit" class="w-full py-2.5 rounded-xl bg-cyan-600 text-white font-bold">ذخیره پورتفولیو</button></div></form>' +

        '<form onsubmit="addStudentKanbanTask(event,\'' + team.id + '\')" class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-2.5">' +
        '<input id="kb-title" type="text" placeholder="عنوان فعالیت جدید برای افزودن به تابلوی کانبان..." class="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5" />' +
        '<select id="kb-stage" class="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5">' +
        KANBAN_STAGES.map(function (st) { return '<option value="' + st + '">ستون: ' + st + '</option>'; }).join('') + '</select>' +
        '<input id="kb-tag" type="text" value="فنی" class="sm:w-28 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5" />' +
        '<button type="submit" class="px-4 py-2.5 rounded-xl bg-brand-primary text-white font-bold shrink-0">افزودن کارت</button></form>' +

        '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">' +
        KANBAN_STAGES.map(function (stage, sIdx) {
          var tasks = (team.kanbanTasks || []).filter(function (t) { return t.stage === stage; });
          return '<div class="rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-3 flex flex-col gap-2.5 min-h-[260px]">' +
            '<div class="flex items-center justify-between px-1 pb-2 border-b border-slate-200 dark:border-slate-800"><h3 class="font-extrabold">' + stage + '</h3><span class="tabular-nums text-slate-500">' + window.toPersianDigits(tasks.length) + '</span></div>' +
            '<div class="space-y-2.5 flex-1">' +
            (tasks.length ? tasks.map(function (tk) {
              return '<div class="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 space-y-2.5">' +
                '<div class="text-[11px] text-brand-primary dark:text-cyan-400 font-semibold">' + window.escapeHtml(tk.tag + ' · ' + tk.assignee) + '</div>' +
                '<p class="font-bold leading-5">' + window.escapeHtml(tk.title) + '</p>' +
                '<div class="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-700">' +
                '<button type="button" ' + (sIdx === 0 ? 'disabled' : '') + ' onclick="moveStudentKanban(\'' + team.id + '\',\'' + tk.id + '\',\'' + KANBAN_STAGES[Math.max(0, sIdx - 1)] + '\')" class="text-[11px] text-slate-500 disabled:opacity-30">→ قبل</button>' +
                '<button type="button" ' + (sIdx === KANBAN_STAGES.length - 1 ? 'disabled' : '') + ' onclick="moveStudentKanban(\'' + team.id + '\',\'' + tk.id + '\',\'' + KANBAN_STAGES[Math.min(KANBAN_STAGES.length - 1, sIdx + 1)] + '\')" class="text-[11px] font-bold text-brand-primary dark:text-cyan-400 disabled:opacity-30">مرحله بعد ←</button>' +
                '</div></div>';
            }).join('') : '<div class="text-[11px] text-slate-400 text-center py-6">کارتی در این مرحله نیست</div>') +
            '</div></div>';
        }).join('') + '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5">' +
        '<form onsubmit="addStudentLog(event,\'' + team.id + '\')" class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">ثبت گزارش پیشرفت نمونه اولیه</h3>' +
        '<input id="st-log-ms" type="text" required placeholder="عنوان دستاورد" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2" />' +
        '<textarea id="st-log-note" rows="3" required placeholder="شرح نتایج فنی..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"></textarea>' +
        '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">ثبت در پرونده تیم</button></form>' +
        '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">' +
        '<h3 class="text-sm font-extrabold">تاریخچه گزارش‌های نمونه اولیه</h3>' +
        (team.prototypeLogs || []).map(function (lg) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700"><div class="flex justify-between font-bold"><span>' + window.escapeHtml(lg.milestone) + '</span><span class="text-slate-400">' + window.escapeHtml(lg.date) + '</span></div><p class="text-slate-600 dark:text-slate-300 mt-1">' + window.escapeHtml(lg.note) + '</p></div>';
        }).join('') + '</div></div></div>';
    }

    if (dashState.tab === 'teamhub') {
      var evs = s.events || [];
      var posts = s.matchmakingPosts || [];
      return '<div class="space-y-6 text-xs">' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
        '<h2 class="text-sm font-extrabold">تقویم رویدادها، هکاتون‌ها و بوت‌کمپ‌های استان (' + window.toPersianDigits(evs.length) + ')</h2>' +
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' +
        evs.map(function (ev) {
          var full = Number(ev.registeredCount || 0) >= Number(ev.capacity || 100);
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">' +
            '<div class="space-y-1.5"><div class="flex items-center justify-between gap-2"><span class="px-2 py-0.5 rounded-md bg-brand-primary/10 text-brand-primary dark:text-cyan-300 font-bold">' + window.escapeHtml(ev.track || '') + '</span><span class="text-slate-500">' + window.escapeHtml(ev.date || '') + '</span></div>' +
            '<div class="text-sm font-extrabold text-slate-900 dark:text-white">' + window.escapeHtml(ev.title || '') + '</div>' +
            '<div class="text-slate-500">' + window.escapeHtml((ev.city || '') + ' · ' + (ev.prize || '')) + '</div></div>' +
            '<div class="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">' +
            '<span class="tabular-nums text-slate-600 dark:text-slate-300">' + window.toPersianDigits(ev.registeredCount || 0) + ' / ' + window.toPersianDigits(ev.capacity || 0) + ' نفر</span>' +
            '<button type="button" ' + (full ? 'disabled' : '') + ' onclick="dashRegisterEvent(\'' + ev.id + '\')" class="px-3 py-1.5 rounded-lg bg-brand-primary text-white font-bold disabled:opacity-40">' + (full ? 'تکمیل ظرفیت' : 'ثبت‌نام سریع') + '</button></div></div>';
        }).join('') + '</div></div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
        '<form onsubmit="dashAddMatchPost(event)" class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">ثبت آگهی هم‌تیمی‌یابی جدید</h3>' +
        fieldInput('dm-topic', 'موضوع پروژه یا چالش', '') +
        fieldInput('dm-need', 'تخصص موردنیاز (مثلاً طراح PCB یا برنامه‌نویس)', '') +
        fieldInput('dm-offer', 'مهارت شما در تیم', '') +
        '<select id="dm-sg" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
        (s.subgroups || []).map(function (sg) { return '<option value="' + sg.id + '">' + window.escapeHtml(sg.title) + '</option>'; }).join('') + '</select>' +
        '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">انتشار آگهی در هاب استان</button></form>' +

        '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">آگهی‌های فعال هم‌تیمی‌یابی (' + window.toPersianDigits(posts.length) + ')</h3>' +
        posts.map(function (p) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">' +
            '<div class="space-y-1"><div class="font-bold">' + window.escapeHtml(p.projectTopic) + '</div>' +
            '<div class="text-slate-500">' + window.escapeHtml(p.authorName + ' (' + p.city + ') · نیازمند: ' + p.neededRole) + '</div></div>' +
            '<button type="button" onclick="dashToggleInterest(\'' + p.id + '\')" class="px-3 py-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-300 font-bold">اعلام آمادگی (' + window.toPersianDigits(p.interestsCount || 0) + ')</button></div>';
        }).join('') + '</div></div></div>';
    }

    // Tab: booking
    return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">' +
      '<form onsubmit="createStudentBooking(event)" class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
      '<h2 class="text-sm font-extrabold">رزرو آزمایشگاه مشترک، کیت سیار یا ساعت GPU</h2>' +
      (!cfg.toggles.enableLabBooking ? '<p class="text-amber-600 font-bold">ثبت درخواست رزرو تجهیزات موقتاً متوقف شده است.</p>' :
        '<select id="bk-res" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
        (s.resources || []).map(function (r) { return '<option value="' + r.id + '">' + window.escapeHtml(r.name + ' (' + r.type + ')') + '</option>'; }).join('') + '</select>' +
        '<div class="grid grid-cols-2 gap-2.5">' +
        fieldInput('bk-date', 'تاریخ پیشنهادی', '۱۴۰۵/۰۲/۱۰') +
        fieldInput('bk-dur', 'مدت زمان', '۳ ساعت کارگاهی') + '</div>' +
        '<textarea id="bk-purpose" rows="3" required placeholder="شرح دقیق آزمایش یا آموزش مدل روی GPU..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"></textarea>' +
        '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">ارسال درخواست به دبیرخانه کمیته</button>') +
      '</form>' +
      '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<h3 class="text-sm font-extrabold">وضعیت درخواست‌های رزرو تیم‌ها</h3>' +
      (s.bookings || []).map(function (bk) {
        return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">' +
          '<div><div class="font-bold">' + window.escapeHtml(bk.resourceName) + '</div><div class="text-slate-500 mt-0.5">' + window.escapeHtml(bk.teamName + ' · تاریخ ' + bk.requestedDate + ' · ' + bk.durationLabel) + '</div></div>' +
          '<span class="font-bold ' + (bk.status === 'تأیید شده' ? 'text-emerald-600' : (bk.status === 'رد شده' ? 'text-rose-600' : 'text-amber-600')) + '">' + window.escapeHtml(bk.status) + '</span></div>';
      }).join('') + '</div></div>';
  }

  /* ---------------- 3. PARENT DASHBOARD (3 TABS) ---------------- */
  function renderParent() {
    var s = getS(), pc = s.parentConsent, team = (s.teams || [])[0], cfg = s.siteConfig;
    if (dashState.tab === 'progress') {
      return '<div class="space-y-6">' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
        kpiCard('نام فرزند و مقطع', pc.studentName, pc.grade + ' · ' + pc.city) +
        kpiCard('میزان حضور در کارگاه‌ها', window.toPersianDigits(pc.attendanceRate) + '٪', 'حضور منظم در آزمایشگاه مشترک') +
        kpiCard('مرحله فعلی نقشه راه', 'گام ' + window.toPersianDigits(team.roadmapStep) + ' از ۴', 'منتور: ' + (team.assignedMentorName || '')) +
        '</div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
        '<div class="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5"><h3 class="text-sm font-extrabold mb-2">نمای رادار مهارت‌های فرزند شما</h3><div class="h-64">' + buildRadarSvg(team.competencies, cfg.primaryColor, cfg.accentColor) + '</div></div>' +
        '<div class="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 text-xs"><h3 class="text-sm font-extrabold">وضعیت پروژه و بازخورد اخیر منتور</h3>' +
        '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700"><div class="font-bold">' + window.escapeHtml(team.projectTitle) + '</div><p class="text-slate-600 dark:text-slate-300 mt-1 leading-6">' + window.escapeHtml(team.summary) + '</p></div>' +
        (team.judgingScore ? '<div class="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60"><div class="font-bold text-emerald-800 dark:text-emerald-300">یادداشت ارزیاب (' + window.escapeHtml(team.judgingScore.judgedBy) + '):</div><p class="mt-1 leading-6">' + window.escapeHtml(team.judgingScore.comment) + '</p></div>' : '') +
        '</div></div></div>';
    }
    if (dashState.tab === 'consent') {
      return '<div class="max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">' +
        '<div class="flex items-start justify-between gap-4"><div><div class="text-xs font-semibold text-brand-primary dark:text-cyan-400">سامانه رضایت‌نامه الکترونیکی والدین</div>' +
        '<h2 class="text-lg font-extrabold mt-1">' + window.escapeHtml(pc.campTitle) + '</h2></div>' +
        '<span class="text-xs font-bold ' + (pc.campConsentApproved ? 'text-emerald-600' : 'text-amber-600') + '">' + (pc.campConsentApproved ? 'تأیید شده' : 'در انتظار تأیید ولی') + '</span></div>' +
        '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">' +
        '<div class="font-semibold">زمان برگزاری: ' + window.escapeHtml(pc.campDate) + '</div>' +
        '<p class="leading-6">اینجانب به عنوان ولی قانونی دانش‌آموز <strong>' + window.escapeHtml(pc.studentName) + '</strong> با حضور نامبرده در برنامه آزمایشگاهی تحت نظارت دبیرخانه موافقت می‌نمایم.</p>' +
        '<div class="text-[11px] text-slate-500">آخرین وضعیت ثبت: ' + window.escapeHtml(pc.consentUpdatedAt) + '</div></div>' +
        '<button type="button" onclick="toggleParentConsent()" class="px-6 py-3 rounded-xl text-xs font-bold ' + (pc.campConsentApproved ? 'border border-slate-300 dark:border-slate-700' : 'bg-emerald-600 text-white') + '">' +
        (pc.campConsentApproved ? 'لغو رضایت‌نامه ثبت‌شده' : 'تأیید و امضای دیجیتال رضایت‌نامه') + '</button></div>';
    }
    var cards = window.NUKHBE_DATA.familyLiteracyCards || [];
    return '<div class="grid grid-cols-1 md:grid-cols-3 gap-5">' + cards.map(function (c) {
      return '<article class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between space-y-4">' +
        '<div class="space-y-2.5"><span class="text-xs font-bold text-brand-primary dark:text-cyan-400">' + window.escapeHtml(c.category) + '</span>' +
        '<h3 class="text-base font-extrabold leading-snug">' + window.escapeHtml(c.title) + '</h3>' +
        '<p class="text-xs leading-6 text-slate-600 dark:text-slate-300">' + window.escapeHtml(c.summary) + '</p></div>' +
        '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs"><strong>توصیه کاربردی:</strong> ' + window.escapeHtml(c.tip) + '</div></article>';
    }).join('') + '</div>';
  }

  /* ---------------- 4. SCHOOL DASHBOARD (2 TABS) ---------------- */
  function renderSchool() {
    var s = getS();
    if (dashState.tab === 'shahab') {
      return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">' +
        '<div class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
        '<div class="flex items-center justify-between gap-2"><h2 class="text-sm font-extrabold">معرفی دانش‌آموزان مستعد (طرح شهاب)</h2>' +
        '<div class="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px]">' +
        '<button type="button" onclick="setSchoolMode(\'single\')" class="px-2.5 py-1 rounded-lg font-bold ' + (dashState.schoolEntryMode === 'single' ? 'bg-white dark:bg-slate-900 shadow-2xs' : 'text-slate-500') + '">ثبت فردی</button>' +
        '<button type="button" onclick="setSchoolMode(\'bulk\')" class="px-2.5 py-1 rounded-lg font-bold ' + (dashState.schoolEntryMode === 'bulk' ? 'bg-brand-primary text-white' : 'text-slate-500') + '">ثبت گروهی</button></div></div>' +
        (dashState.schoolEntryMode === 'single'
          ? '<form onsubmit="submitSchoolSingle(event)" class="space-y-3">' +
            fieldInput('sch-name', 'نام و نام خانوادگی دانش‌آموز', '') +
            '<div class="grid grid-cols-2 gap-2.5">' + fieldInput('sch-grade', 'پایه و رشته', 'دهم ریاضی') + fieldInput('sch-city', 'شهرستان', s.auth.city || 'تبریز') + '</div>' +
            fieldInput('sch-domain', 'حوزه استعداد مشاهده‌شده', '') +
            '<select id="sch-sg" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
            (s.subgroups || []).map(function (sg) { return '<option value="' + sg.id + '">' + window.escapeHtml(sg.title) + '</option>'; }).join('') + '</select>' +
            '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">ثبت معرفی در طرح شهاب</button></form>'
          : '<form onsubmit="submitSchoolBulk(event)" class="space-y-3">' +
            '<p class="text-slate-500">در هر خط با فرمت «نام | پایه | حوزه استعداد» وارد کنید:</p>' +
            '<textarea id="sch-bulk" rows="4" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">امیرمهدی جلالی | دهم ریاضی | الگوریتم و پایتون\nرها سلطانی | یازدهم تجربی | هوش مصنوعی در سلامت</textarea>' +
            '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">ثبت گروهی دانش‌آموزان</button></form>') +
        '</div>' +
        '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">دانش‌آموزان معرفی‌شده (' + window.toPersianDigits((s.nominations || []).length) + ')</h3>' +
        (s.nominations || []).map(function (n) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">' +
            '<div><div class="font-bold">' + window.escapeHtml(n.studentName + ' (' + n.grade + ')') + '</div><div class="text-slate-500">' + window.escapeHtml(n.talentDomain + ' · ' + n.city) + '</div></div>' +
            '<span class="font-bold ' + (n.status === 'تأیید شده' ? 'text-emerald-600' : (n.status === 'رد شده' ? 'text-rose-600' : 'text-amber-600')) + '">' + window.escapeHtml(n.status) + '</span></div>';
        }).join('') + '</div></div>';
    }
    return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">' +
      '<form onsubmit="submitSchoolWorkshop(event)" class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<h2 class="text-sm font-extrabold">درخواست کارگاه یا اشتراک ظرفیت آزمایشگاه</h2>' +
      '<select id="wr-type" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
      '<option value="درخواست کارگاه در مدرسه">درخواست کارگاه در مدرسه</option>' +
      '<option value="اشتراک‌گذاری ظرفیت آزمایشگاه پژوهش‌سرا">اشتراک‌گذاری ظرفیت آزمایشگاه پژوهش‌سرا</option></select>' +
      fieldInput('wr-topic', 'موضوع کارگاه / آزمایشگاه', '') +
      '<div class="grid grid-cols-2 gap-2.5">' + fieldInput('wr-date', 'تاریخ پیشنهادی', '۱۴۰۵/۰۲/۱۸') + fieldInput('wr-count', 'تعداد دانش‌آموز', 30, 'number') + '</div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">ثبت درخواست</button></form>' +
      '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<h3 class="text-sm font-extrabold">درخواست‌های ثبت‌شده مدرسه</h3>' +
      (s.workshopRequests || []).map(function (w) {
        return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">' +
          '<div><div class="font-bold">' + window.escapeHtml(w.topic) + '</div><div class="text-slate-500">' + window.escapeHtml(w.requestType + ' · ' + w.preferredDate) + '</div></div>' +
          '<span class="font-bold">' + window.escapeHtml(w.status) + '</span></div>';
      }).join('') + '</div></div>';
  }

  /* ---------------- 5. MENTOR DASHBOARD (3 TABS) ---------------- */
  function renderMentor() {
    var s = getS(), teams = s.teams || [];
    if (!dashState.judgeTeamId && teams[0]) dashState.judgeTeamId = teams[0].id;
    var jTeam = teams.find(function (t) { return t.id === dashState.judgeTeamId; }) || teams[0];

    if (dashState.tab === 'judging') {
      var sc = (jTeam && jTeam.judgingScore) || { innovation: 85, localImpact: 88, technicalQuality: 82, teamwork: 84, techEthics: 86, comment: '' };
      var sum = calcJudgingSummary(sc);
      var board = teams.map(function (t) {
        var sm = calcJudgingSummary(t.judgingScore);
        return { team: t, total: sm ? sm.total : 0, grade: sm ? sm.gradeLabel : 'در انتظار داوری' };
      }).sort(function (a, b) { return b.total - a.total; });

      return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">' +
        '<form onsubmit="submitMentorJudge(event)" class="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
        '<div><h2 class="text-base font-extrabold">ماتریس داوری ساختاریافته ۵ محوره</h2><p class="text-slate-500 mt-0.5">نوآوری ۲۵٪ · حل مسئله بومی ۲۵٪ · کیفیت فنی ۲۰٪ · کار تیمی ۱۵٪ · اخلاق فناوری ۱۵٪</p></div>' +
        '<select id="jg-team" onchange="selectJudgeTeam(this.value)" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 font-semibold">' +
        teams.map(function (t) { return '<option value="' + t.id + '" ' + (t.id === jTeam.id ? 'selected' : '') + '>' + window.escapeHtml(t.teamName + ' — ' + t.projectTitle) + '</option>'; }).join('') + '</select>' +
        [
          ['jg-inno', 'نوآوری و خلاقیت علمی (وزن ۲۵٪)', sc.innovation],
          ['jg-loc', 'حل مسئله بومی آذربایجان شرقی (وزن ۲۵٪)', sc.localImpact],
          ['jg-tech', 'کیفیت فنی و پایداری نمونه اولیه (وزن ۲۰٪)', sc.technicalQuality],
          ['jg-tw', 'کار تیمی و مستندسازی (وزن ۱۵٪)', sc.teamwork],
          ['jg-eth', 'اخلاق فناوری و مسئولیت اجتماعی (وزن ۱۵٪)', sc.techEthics]
        ].map(function (cr) {
          return '<div class="space-y-1"><div class="flex justify-between font-semibold"><span>' + cr[1] + '</span><span id="' + cr[0] + '-val" class="tabular-nums font-bold text-brand-primary dark:text-cyan-400">' + window.toPersianDigits(cr[2]) + ' / ۱۰۰</span></div>' +
            '<input id="' + cr[0] + '" type="range" min="0" max="100" value="' + cr[2] + '" oninput="updateLiveJudgePreview()" class="w-full accent-cyan-600" /></div>';
        }).join('') +
        '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between font-bold"><span>پیش‌نمایش امتیاز کل:</span><span id="jg-live-total" class="text-sm text-brand-primary dark:text-cyan-400">' + window.toPersianDigits(sum.total) + ' / ۱۰۰ (' + window.escapeHtml(sum.gradeLabel) + ')</span></div>' +
        '<textarea id="jg-comment" rows="2" placeholder="جمع‌بندی و نظر داوری..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' + window.escapeHtml(sc.comment || '') + '</textarea>' +
        '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">ثبت امتیاز داوری</button></form>' +

        '<div class="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-base font-extrabold">جدول رتبه‌بندی تیم‌های استان</h3>' +
        board.map(function (b, idx) {
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">' +
            '<div><div class="font-bold">رتبه ' + window.toPersianDigits(idx + 1) + ': ' + window.escapeHtml(b.team.teamName) + '</div><div class="text-slate-500 mt-0.5">' + window.escapeHtml(b.team.projectTitle) + '</div></div>' +
            '<div class="text-left shrink-0"><div class="text-base font-extrabold tabular-nums text-brand-primary dark:text-cyan-400">' + window.toPersianDigits(b.total) + '</div><div class="text-[10px] text-slate-500">' + window.escapeHtml(b.grade) + '</div></div></div>';
        }).join('') + '</div></div>';
    }

    if (dashState.tab === 'teams') {
      return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">' +
        '<form onsubmit="submitMentorSession(event)" class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">ثبت گزارش جلسه منتورینگ</h3>' +
        '<select id="ms-team" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
        teams.map(function (t) { return '<option value="' + t.id + '">' + window.escapeHtml(t.teamName) + '</option>'; }).join('') + '</select>' +
        fieldInput('ms-topic', 'موضوع جلسه', '') +
        '<textarea id="ms-feedback" rows="3" required placeholder="بازخورد فنی و تکلیف جلسه بعد..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"></textarea>' +
        '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">ثبت گزارش جلسه</button></form>' +
        '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">تاریخچه جلسات منتورینگ</h3>' +
        (s.mentorSessions || []).map(function (ms) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">' +
            '<div class="flex justify-between font-bold"><span>' + window.escapeHtml(ms.teamName + ' — ' + ms.topic) + '</span><span class="text-slate-400">' + window.escapeHtml(ms.date) + '</span></div>' +
            '<p class="text-slate-600 dark:text-slate-300">' + window.escapeHtml(ms.feedback) + '</p></div>';
        }).join('') + '</div></div>';
    }

    return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">' +
      '<form onsubmit="submitMentorLabSlot(event)" class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<h3 class="text-sm font-extrabold">انتشار ظرفیت آزمایشگاه دانشگاهی</h3>' +
      fieldInput('sl-name', 'نام آزمایشگاه', '') +
      fieldInput('sl-uni', 'دانشگاه', 'دانشگاه تبریز') +
      '<div class="grid grid-cols-2 gap-2.5">' + fieldInput('sl-time', 'روز و ساعت', 'سه‌شنبه‌ها ساعت ۱۵ تا ۱۷') + fieldInput('sl-cap', 'ظرفیت (نفر)', 12, 'number') + '</div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">انتشار نوبت آزمایشگاه</button></form>' +
      '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<h3 class="text-sm font-extrabold">نوبت‌های فعال آزمایشگاه‌های همکار</h3>' +
      (s.labSlots || []).map(function (sl) {
        return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex justify-between gap-3">' +
          '<div><div class="font-bold">' + window.escapeHtml(sl.labName) + '</div><div class="text-slate-500">' + window.escapeHtml(sl.university + ' · ' + sl.dayAndTime) + '</div></div>' +
          '<span class="font-bold tabular-nums">ظرفیت ' + window.toPersianDigits(sl.capacity) + ' نفر</span></div>';
      }).join('') + '</div></div>';
  }

  /* ---------------- 6. INDUSTRY DASHBOARD (3 TABS) ---------------- */
  function renderIndustry() {
    var s = getS(), cfg = s.siteConfig;
    if (dashState.tab === 'challenges') {
      return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">' +
        '<form onsubmit="submitIndustryChallenge(event)" class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5">' +
        '<h2 class="text-sm font-extrabold">انتشار چالش بومی جدید برای تیم‌های دانش‌آموزی</h2>' +
        (!cfg.toggles.enableIndustryChallengeSubmission ? '<p class="text-amber-600 font-bold">ثبت چالش صنعتی موقتاً متوقف شده است.</p>' :
          fieldInput('ind-title', 'عنوان چالش بومی', '') +
          '<div class="grid grid-cols-2 gap-2.5">' + fieldInput('ind-domain', 'حوزه صنعتی', 'کشاورزی هوشمند و آب') + fieldInput('ind-city', 'شهرستان هدف', 'تبریز') + '</div>' +
          '<select id="ind-sg" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">' +
          (s.subgroups || []).map(function (sg) { return '<option value="' + sg.id + '">' + window.escapeHtml(sg.title) + '</option>'; }).join('') + '</select>' +
          '<textarea id="ind-desc" rows="3" required placeholder="توضیح دقیق مسئله واقعی شرکت یا منطقه..." class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"></textarea>' +
          fieldInput('ind-outcome', 'خروجی مورد انتظار', 'نمونه اولیه کارآمد و گزارش فنی') +
          fieldInput('ind-reward', 'جایزه و بسته حمایت مالی', 'گرنت ۲۰ میلیون تومانی + حمایت ساخت نمونه اولیه') +
          '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">ارسال چالش جهت تأیید دبیرخانه</button>') +
        '</form>' +
        '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
        '<h3 class="text-sm font-extrabold">چالش‌های بومی ثبت‌شده (' + window.toPersianDigits((s.challenges || []).length) + ')</h3>' +
        (s.challenges || []).map(function (ch) {
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">' +
            '<div class="flex justify-between gap-2"><span class="font-bold">' + window.escapeHtml(ch.title) + '</span><span class="font-bold">' + window.escapeHtml(ch.status) + '</span></div>' +
            '<div class="text-slate-500">' + window.escapeHtml(ch.companyName + ' · ' + ch.domain + ' · ' + ch.city) + '</div>' +
            '<div class="font-semibold text-emerald-600">بسته حمایت: ' + window.escapeHtml(ch.reward) + '</div></div>';
        }).join('') + '</div></div>';
    }
    if (dashState.tab === 'prototypes') {
      return '<div class="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">' +
        (s.teams || []).map(function (tm) {
          var sm = calcJudgingSummary(tm.judgingScore);
          var mine = tm.sponsoredBy === s.auth.organization;
          return '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4">' +
            '<div class="space-y-2"><div class="flex justify-between"><span class="font-semibold text-brand-primary dark:text-cyan-400">' + window.escapeHtml(tm.teamName + ' · ' + tm.city) + '</span>' +
            (sm ? '<span class="font-bold text-amber-600">امتیاز: ' + window.toPersianDigits(sm.total) + ' / ۱۰۰</span>' : '') + '</div>' +
            '<h3 class="text-base font-extrabold">' + window.escapeHtml(tm.projectTitle) + '</h3>' +
            '<p class="text-slate-600 dark:text-slate-300 leading-6">' + window.escapeHtml(tm.summary) + '</p></div>' +
            '<div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">' +
            '<span>' + (tm.sponsoredBy ? ('حامی فعلی: ' + window.escapeHtml(tm.sponsoredBy)) : 'آماده جذب حامی') + '</span>' +
            '<button type="button" ' + (mine ? 'disabled' : '') + ' onclick="sponsorIndustryTeam(\'' + tm.id + '\')" class="px-4 py-2 rounded-xl bg-brand-primary text-white font-bold disabled:opacity-50">' +
            (mine ? 'تحت حمایت شرکت شما' : 'اعلام آمادگی برای حمایت') + '</button></div></div>';
        }).join('') + '</div>';
    }
    return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">' +
      '<form onsubmit="submitIndustryVisit(event)" class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<h3 class="text-sm font-extrabold">برنامه‌ریزی بازدید علمی-صنعتی</h3>' +
      fieldInput('vis-title', 'عنوان بازدید', '') +
      '<div class="grid grid-cols-2 gap-2.5">' + fieldInput('vis-date', 'تاریخ', '۱۴۰۵/۰۲/۲۵') + fieldInput('vis-cap', 'ظرفیت', 25, 'number') + '</div>' +
      fieldInput('vis-city', 'محل برگزاری', 'تبریز (پارک علم و فناوری)') +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white font-bold">ثبت برنامه بازدید</button></form>' +
      '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">' +
      '<h3 class="text-sm font-extrabold">بازدیدهای علمی ثبت‌شده</h3>' +
      (s.industryVisits || []).map(function (v) {
        return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex justify-between gap-3">' +
          '<div><div class="font-bold">' + window.escapeHtml(v.title) + '</div><div class="text-slate-500">' + window.escapeHtml(v.companyName + ' · ' + v.date + ' · ' + v.city) + '</div></div>' +
          '<span class="font-bold">' + window.escapeHtml(v.status) + '</span></div>';
      }).join('') + '</div></div>';
  }

  /* ---------------- HELPER HTML BUILDERS & ACTION HANDLERS ---------------- */
  function kpiCard(label, val, note) {
    return '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">' +
      '<span class="text-xs font-medium text-slate-500 dark:text-slate-400">' + window.escapeHtml(label) + '</span>' +
      '<div class="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-2">' + window.escapeHtml(val) + '</div>' +
      '<div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">' + window.escapeHtml(note) + '</div></div>';
  }

  function fieldInput(id, label, val, type) {
    return '<div><label for="' + id + '" class="block font-semibold text-slate-600 dark:text-slate-300 mb-1">' + window.escapeHtml(label) + '</label>' +
      '<input id="' + id + '" type="' + (type || 'text') + '" value="' + window.escapeHtml(val) + '" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white" /></div>';
  }

  // Global window handlers for inline dashboard events
  window.setAdminCityFilter = function (f) { dashState.cityFilter = f; renderDashboard(); };
  window.selectAdminCity = function (c) { dashState.selectedCity = c; renderDashboard(); };
  window.dashStateSelectQuote = function (id) { dashState.editingQuoteId = id; renderDashboard(); };
  window.setAuditFilter = function (cat) { dashState.auditFilter = cat; renderDashboard(); };
  window.setSchoolMode = function (m) { dashState.schoolEntryMode = m; renderDashboard(); };

  window.saveAdminSiteConfig = async function (e) {
    e.preventDefault();
    var sections = {};
    ['showTechShowcase','showQuotes','showRoadmap','showSubgroups','showEvents','showShowcase','showTeamHub','showChallenges','showBmnEcosystem','showStakeholders','showNews'].forEach(function (k) {
      var el = document.getElementById('cfg-sec-' + k);
      sections[k] = el ? el.checked : true;
    });
    var toggles = {};
    ['enableStudentRegistration','enableLabBooking','enableIndustryChallengeSubmission'].forEach(function (k) {
      toggles[k] = document.getElementById('cfg-tog-' + k).checked;
    });
    await window.apiCall('update_site_config', {
      auditLabel: 'به‌روزرسانی متغیرهای سراسری و استودیو تم',
      siteConfig: {
        siteTitle: document.getElementById('cfg-siteTitle').value,
        organizationSubtitle: document.getElementById('cfg-orgSubtitle').value,
        academicYear: document.getElementById('cfg-academicYear').value,
        heroBadge: document.getElementById('cfg-heroBadge').value,
        heroHeadline: document.getElementById('cfg-heroHeadline').value,
        heroSubtitle: document.getElementById('cfg-heroSubtitle').value,
        primaryColor: document.getElementById('cfg-primaryColor').value,
        accentColor: document.getElementById('cfg-accentColor').value,
        goldColor: document.getElementById('cfg-goldColor').value,
        topBarEnabled: document.getElementById('cfg-topBarEnabled').checked,
        topBarText: document.getElementById('cfg-topBarText').value,
        maintenanceBannerEnabled: document.getElementById('cfg-maintenanceEnabled').checked,
        stats: {
          studentsCovered: Number(document.getElementById('cfg-stat-students').value),
          prototypesBuilt: Number(document.getElementById('cfg-stat-prototypes').value),
          universityMentors: Number(document.getElementById('cfg-stat-mentors').value),
          sharedLabsAndKits: Number(document.getElementById('cfg-stat-labs').value)
        },
        sections: sections,
        toggles: toggles
      }
    });
    renderDashboard();
  };

  window.saveAdminQuote = async function (e) {
    e.preventDefault();
    await window.apiCall('update_quote', {
      quote: {
        id: dashState.editingQuoteId,
        speaker: document.getElementById('q-speaker').value,
        role: document.getElementById('q-role').value,
        date: document.getElementById('q-date').value,
        focusTopic: document.getElementById('q-topic').value,
        quote: document.getElementById('q-text').value
      }
    });
    renderDashboard();
  };

  window.adminResetData = async function () {
    if (!window.confirm('آیا از بازنشانی کل داده‌های سامانه به حالت پیش‌فرض مطمئن هستید؟')) return;
    await window.apiCall('reset_all_data', {});
    renderDashboard();
  };

  window.aiDraftAdminNews = function () {
    var topic = (document.getElementById('cms-news-title').value || '').trim() || 'دوره جدید فناوری‌های پیشران دانش‌آموزی';
    var cat = document.getElementById('cms-news-cat').value || 'اطلاعیه فوری';
    document.getElementById('cms-news-title').value = cat + ': ' + topic;
    document.getElementById('cms-news-summary').value = 'دبیرخانه کمیته نوآوری و فناوری‌های پیشران دانش‌آموزی بنیاد ملی نخبگان استان آذربایجان شرقی جزئیات «' + topic + '» را اعلام کرد.';
    document.getElementById('cms-news-content').value = 'به اطلاع کلیه دانش‌آموزان مستعد، خانواده‌ها و پژوهش‌سراهای دانش‌آموزی سراسر استان آذربایجان شرقی می‌رساند؛ برنامه «' + topic + '» با همکاری منتورهای دانشگاه تبریز و دانشگاه صنعتی سهند اجرا می‌شود.';
    window.showToast('پیش‌نویس رسمی تکمیل شد.', 'info');
  };

  window.saveAdminNews = async function (e) {
    e.preventDefault();
    await window.apiCall('save_news', {
      news: {
        id: dashState.editingNewsId || '',
        title: document.getElementById('cms-news-title').value,
        category: document.getElementById('cms-news-cat').value,
        imageUrl: document.getElementById('cms-news-img').value,
        summary: document.getElementById('cms-news-summary').value,
        content: document.getElementById('cms-news-content').value,
        pinned: document.getElementById('cms-news-pinned').checked
      }
    });
    dashState.editingNewsId = null;
    renderDashboard();
  };

  window.editAdminNews = function (id) { dashState.editingNewsId = id; renderDashboard(); };
  window.cancelEditNews = function () { dashState.editingNewsId = null; renderDashboard(); };
  window.deleteAdminNews = async function (id) { await window.apiCall('delete_news', { id: id }); renderDashboard(); };

  window.sendAdminBroadcast = async function (e) {
    e.preventDefault();
    await window.apiCall('broadcast_notification', {
      title: document.getElementById('bc-title').value,
      targetRole: document.getElementById('bc-role').value,
      message: document.getElementById('bc-msg').value
    });
    renderDashboard();
  };

  window.setBookingStatus = async function (id, st) { await window.apiCall('update_booking_status', { bookingId: id, status: st }); renderDashboard(); };
  window.setChallengeStatus = async function (id, st) { await window.apiCall('update_challenge_status', { challengeId: id, status: st }); renderDashboard(); };
  window.setNominationStatus = async function (id, st) { await window.apiCall('update_nomination_status', { id: id, status: st }); renderDashboard(); };
  window.assignTeamMentor = async function (teamId, sel) {
    var opt = sel.options[sel.selectedIndex];
    await window.apiCall('assign_mentor', { teamId: teamId, mentorId: sel.value, mentorName: opt ? opt.text : '' });
    renderDashboard();
  };
  window.toggleUserActive = async function (id) { await window.apiCall('toggle_user_active', { userId: id }); renderDashboard(); };
  window.toggleSubgroupActive = async function (id) { await window.apiCall('toggle_subgroup_active', { subgroupId: id }); renderDashboard(); };

  window.saveAdminPasscode = async function (e) {
    e.preventDefault();
    var p1 = document.getElementById('sec-pass1').value;
    var p2 = document.getElementById('sec-pass2').value;
    if (p1 !== p2) { window.showToast('رمز عبور و تکرار آن مطابقت ندارند.', 'warning'); return; }
    try {
      await window.apiCall('set_admin_passcode', { passcode: p1 });
      renderDashboard();
    } catch (err) { window.showToast(err.message, 'warning'); }
  };
  window.disableAdminPass = async function () { await window.apiCall('disable_admin_passcode', {}); renderDashboard(); };
  window.setSessionTimeout = async function (m) { await window.apiCall('update_security_settings', { security: { sessionTimeoutMinutes: m } }); renderDashboard(); };
  window.toggleSecFlag = async function (k, v) { var o = {}; o[k] = v; await window.apiCall('update_security_settings', { security: o }); renderDashboard(); };
  window.markInquiryDone = async function (id) {
    var inp = document.getElementById('inq-reply-' + id);
    await window.apiCall('mark_inquiry_reviewed', { inquiryId: id, adminReply: inp ? inp.value : '' });
    renderDashboard();
  };

  // Student handlers
  window.saveStudentPortfolio = async function (e, tid) {
    e.preventDefault();
    await window.apiCall('update_team_portfolio', {
      teamId: tid,
      repoUrl: document.getElementById('pf-repo').value,
      demoUrl: document.getElementById('pf-demo').value,
      trlLevel: Number(document.getElementById('pf-trl').value)
    });
    renderDashboard();
  };
  window.dashRegisterEvent = async function (eventId) {
    await window.apiCall('register_event', { eventId: eventId });
    renderDashboard();
  };
  window.dashAddMatchPost = async function (e) {
    e.preventDefault();
    var s = getS();
    await window.apiCall('add_matchmaking_post', {
      authorName: (s.auth && s.auth.name) || 'دانش‌آموز داوطلب',
      city: (s.auth && s.auth.city) || 'تبریز',
      projectTopic: document.getElementById('dm-topic').value,
      neededRole: document.getElementById('dm-need').value,
      offeredSkill: document.getElementById('dm-offer').value,
      subgroupId: document.getElementById('dm-sg').value
    });
    renderDashboard();
  };
  window.dashToggleInterest = async function (postId) {
    await window.apiCall('toggle_matchmaking_interest', { postId: postId });
    renderDashboard();
  };
  window.updateTeamChallenge = async function (tid, cid) { await window.apiCall('update_team_challenge', { teamId: tid, challengeId: cid }); renderDashboard(); };
  window.studentSmartIdea = async function (tid, sgId) {
    var title = sgId === 'sg-robotics' ? 'طراحی مدار تغذیه خورشیدی کم‌مصرف' : 'ارزیابی دقت مدل روی خوشه GPU مشترک';
    await window.apiCall('add_kanban_task', { teamId: tid, title: title, stage: 'طراحی', tag: 'ایده‌پرداز' });
    renderDashboard();
  };
  window.addStudentKanbanTask = async function (e, tid) {
    e.preventDefault();
    await window.apiCall('add_kanban_task', {
      teamId: tid,
      title: document.getElementById('kb-title').value,
      stage: document.getElementById('kb-stage').value,
      tag: document.getElementById('kb-tag').value
    });
    renderDashboard();
  };
  window.moveStudentKanban = async function (tid, taskId, stage) { await window.apiCall('move_kanban_task', { teamId: tid, taskId: taskId, stage: stage }); renderDashboard(); };
  window.addStudentLog = async function (e, tid) {
    e.preventDefault();
    await window.apiCall('add_prototype_log', { teamId: tid, milestone: document.getElementById('st-log-ms').value, note: document.getElementById('st-log-note').value });
    renderDashboard();
  };
  window.createStudentBooking = async function (e) {
    e.preventDefault();
    await window.apiCall('create_booking', {
      resourceId: document.getElementById('bk-res').value,
      requestedDate: document.getElementById('bk-date').value,
      durationLabel: document.getElementById('bk-dur').value,
      purpose: document.getElementById('bk-purpose').value
    });
    renderDashboard();
  };

  // Parent & School & Mentor & Industry handlers
  window.toggleParentConsent = async function () { await window.apiCall('toggle_parent_consent', {}); renderDashboard(); };
  window.submitSchoolSingle = async function (e) {
    e.preventDefault();
    await window.apiCall('add_nomination', {
      studentName: document.getElementById('sch-name').value,
      grade: document.getElementById('sch-grade').value,
      city: document.getElementById('sch-city').value,
      talentDomain: document.getElementById('sch-domain').value,
      recommendedSubgroupId: document.getElementById('sch-sg').value
    });
    renderDashboard();
  };
  window.submitSchoolBulk = async function (e) {
    e.preventDefault();
    var lines = (document.getElementById('sch-bulk').value || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    var noms = lines.map(function (l) {
      var p = l.split('|').map(function (x) { return x.trim(); });
      return { studentName: p[0], grade: p[1] || 'دهم', talentDomain: p[2] || 'فناوری‌های پیشران' };
    });
    await window.apiCall('add_bulk_nominations', { nominations: noms });
    renderDashboard();
  };
  window.submitSchoolWorkshop = async function (e) {
    e.preventDefault();
    await window.apiCall('add_workshop_request', {
      requestType: document.getElementById('wr-type').value,
      topic: document.getElementById('wr-topic').value,
      preferredDate: document.getElementById('wr-date').value,
      studentCount: Number(document.getElementById('wr-count').value)
    });
    renderDashboard();
  };

  window.selectJudgeTeam = function (id) { dashState.judgeTeamId = id; renderDashboard(); };
  window.updateLiveJudgePreview = function () {
    var sc = {
      innovation: document.getElementById('jg-inno').value,
      localImpact: document.getElementById('jg-loc').value,
      technicalQuality: document.getElementById('jg-tech').value,
      teamwork: document.getElementById('jg-tw').value,
      techEthics: document.getElementById('jg-eth').value
    };
    ['jg-inno','jg-loc','jg-tech','jg-tw','jg-eth'].forEach(function (id) {
      var v = document.getElementById(id).value;
      document.getElementById(id + '-val').textContent = window.toPersianDigits(v) + ' / ۱۰۰';
    });
    var sm = calcJudgingSummary(sc);
    document.getElementById('jg-live-total').textContent = window.toPersianDigits(sm.total) + ' / ۱۰۰ (' + sm.gradeLabel + ')';
  };
  window.submitMentorJudge = async function (e) {
    e.preventDefault();
    await window.apiCall('submit_judging_score', {
      teamId: document.getElementById('jg-team').value,
      score: {
        innovation: Number(document.getElementById('jg-inno').value),
        localImpact: Number(document.getElementById('jg-loc').value),
        technicalQuality: Number(document.getElementById('jg-tech').value),
        teamwork: Number(document.getElementById('jg-tw').value),
        techEthics: Number(document.getElementById('jg-eth').value),
        comment: document.getElementById('jg-comment').value
      }
    });
    renderDashboard();
  };
  window.submitMentorSession = async function (e) {
    e.preventDefault();
    await window.apiCall('add_mentor_session', {
      teamId: document.getElementById('ms-team').value,
      topic: document.getElementById('ms-topic').value,
      feedback: document.getElementById('ms-feedback').value
    });
    renderDashboard();
  };
  window.submitMentorLabSlot = async function (e) {
    e.preventDefault();
    await window.apiCall('add_lab_slot', {
      labName: document.getElementById('sl-name').value,
      university: document.getElementById('sl-uni').value,
      dayAndTime: document.getElementById('sl-time').value,
      capacity: Number(document.getElementById('sl-cap').value)
    });
    renderDashboard();
  };

  window.submitIndustryChallenge = async function (e) {
    e.preventDefault();
    await window.apiCall('create_challenge', {
      title: document.getElementById('ind-title').value,
      domain: document.getElementById('ind-domain').value,
      city: document.getElementById('ind-city').value,
      subgroupId: document.getElementById('ind-sg').value,
      description: document.getElementById('ind-desc').value,
      expectedOutcome: document.getElementById('ind-outcome').value,
      reward: document.getElementById('ind-reward').value
    });
    renderDashboard();
  };
  window.sponsorIndustryTeam = async function (tid) { await window.apiCall('sponsor_team', { teamId: tid }); renderDashboard(); };
  window.submitIndustryVisit = async function (e) {
    e.preventDefault();
    await window.apiCall('create_visit', {
      title: document.getElementById('vis-title').value,
      date: document.getElementById('vis-date').value,
      capacity: Number(document.getElementById('vis-cap').value),
      city: document.getElementById('vis-city').value
    });
    renderDashboard();
  };

  window.addEventListener('DOMContentLoaded', function () {
    var d = window.NUKHBE_DATA || {};
    dashState.role = d.activeRole || 'student';
    dashState.tab = d.initialTab || '';
    renderDashboard();
  });
})();
