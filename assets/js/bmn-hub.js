(function () {
  'use strict';

  var cfg = window.BMN_HUB_CONFIG || { csrfToken: '', studentInit: false };
  var state = {
    activeTab: 'schemes',
    studentMode: !!cfg.studentInit,
    schemeGroup: 'همه',
    docsPage: 1,
    docsLoaded: false,
    newsPage: 1,
    newsLoaded: false
  };

  function faDigits(val) {
    var map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(val).replace(/\d/g, function (d) { return map[Number(d)]; });
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeSearch(s) {
    return String(s || '')
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/ة/g, 'ه')
      .replace(/\u200c/g, ' ')
      .trim()
      .toLowerCase();
  }

  function debounce(fn, delay) {
    var t = null;
    return function () {
      var args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(null, args); }, delay);
    };
  }

  // Dark mode toggle synced with api.php
  var themeBtn = document.getElementById('bmn-theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var html = document.documentElement;
      var willBeDark = !html.classList.contains('dark');
      html.classList.toggle('dark', willBeDark);
      var sun = document.querySelector('[data-bmn-theme="sun"]');
      var moon = document.querySelector('[data-bmn-theme="moon"]');
      if (sun) sun.classList.toggle('hidden', !willBeDark);
      if (moon) moon.classList.toggle('hidden', willBeDark);
      if (cfg.csrfToken) {
        fetch('api.php', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': cfg.csrfToken
          },
          body: JSON.stringify({ action: 'toggle_dark_mode', darkMode: willBeDark })
        }).catch(function () {});
      }
    });
  }

  // Tab Switching
  var validTabs = ['schemes', 'documents', 'services', 'news', 'transparency'];
  function switchTab(tab, updateHash) {
    if (validTabs.indexOf(tab) === -1) tab = 'schemes';
    state.activeTab = tab;

    document.querySelectorAll('.bmn-tab-btn').forEach(function (btn) {
      var isAct = btn.getAttribute('data-bmn-tab') === tab;
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
      if (isAct) {
        btn.className = 'bmn-tab-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap bg-brand-primary text-white shadow-xs';
      } else {
        btn.className = 'bmn-tab-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800';
      }
    });

    document.querySelectorAll('[data-bmn-panel]').forEach(function (panel) {
      panel.classList.toggle('hidden', panel.getAttribute('data-bmn-panel') !== tab);
    });

    if (updateHash && history.replaceState) {
      history.replaceState(null, '', '#' + tab);
    }

    if (tab === 'documents' && !state.docsLoaded) {
      loadDocuments(1);
    }
    if (tab === 'news' && !state.newsLoaded) {
      loadNews(1);
    }
  }

  document.querySelectorAll('.bmn-tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchTab(btn.getAttribute('data-bmn-tab'), true);
    });
  });

  // Global Student Mode Toggle
  var stBtn = document.getElementById('bmn-student-mode-btn');
  var stStateLbl = document.getElementById('bmn-student-mode-state');
  function syncStudentModeUI() {
    if (stBtn) {
      stBtn.setAttribute('aria-pressed', state.studentMode ? 'true' : 'false');
      stBtn.className = state.studentMode
        ? 'inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl border text-xs sm:text-sm font-extrabold transition-all shadow-lg bg-amber-500 text-slate-950 border-amber-300'
        : 'inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl border text-xs sm:text-sm font-extrabold transition-all shadow-lg bg-white/10 text-white border-white/25 hover:bg-white/20';
    }
    if (stStateLbl) {
      stStateLbl.textContent = state.studentMode ? 'فعال' : 'خاموش';
      stStateLbl.className = state.studentMode
        ? 'px-2 py-0.5 rounded-full text-[10px] bg-slate-950/15 text-slate-950'
        : 'px-2 py-0.5 rounded-full text-[10px] bg-white/15 text-cyan-200';
    }
    var docsChk = document.getElementById('docs-student-only');
    if (docsChk) docsChk.checked = state.studentMode;
    var newsChk = document.getElementById('news-student-only');
    if (newsChk) newsChk.checked = state.studentMode;
    filterSchemes();
    if (state.docsLoaded) loadDocuments(1);
    if (state.newsLoaded) loadNews(1);
  }
  if (stBtn) {
    stBtn.addEventListener('click', function () {
      state.studentMode = !state.studentMode;
      syncStudentModeUI();
    });
  }

  // Client-side Schemes Filtering
  var schemesSearch = document.getElementById('schemes-search');
  function filterSchemes() {
    var q = normalizeSearch(schemesSearch ? schemesSearch.value : '');
    var cards = document.querySelectorAll('.scheme-card');
    var shown = 0;
    cards.forEach(function (card) {
      var grp = card.getAttribute('data-group') || '';
      var isSt = card.getAttribute('data-student') === '1';
      var hay = normalizeSearch(card.getAttribute('data-search') || '');
      var ok = true;
      if (state.studentMode && !isSt) ok = false;
      if (state.schemeGroup !== 'همه' && grp !== state.schemeGroup) ok = false;
      if (q && hay.indexOf(q) === -1) ok = false;
      card.classList.toggle('hidden', !ok);
      if (ok) shown++;
    });
    var cntEl = document.getElementById('schemes-visible-count');
    if (cntEl) cntEl.textContent = faDigits(shown);
    var emptyEl = document.getElementById('schemes-empty');
    if (emptyEl) emptyEl.classList.toggle('hidden', shown > 0);
  }

  if (schemesSearch) {
    schemesSearch.addEventListener('input', filterSchemes);
  }
  document.querySelectorAll('.scheme-group-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.schemeGroup = btn.getAttribute('data-scheme-group') || 'همه';
      document.querySelectorAll('.scheme-group-btn').forEach(function (b) {
        var act = b === btn;
        b.className = act
          ? 'scheme-group-btn px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors bg-brand-primary text-white border-brand-primary'
          : 'scheme-group-btn px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-cyan-400';
      });
      filterSchemes();
    });
  });

  // Provincial Portals Search
  var provSearch = document.getElementById('prov-search');
  if (provSearch) {
    provSearch.addEventListener('input', function () {
      var q = normalizeSearch(provSearch.value);
      document.querySelectorAll('.prov-card').forEach(function (el) {
        var hay = normalizeSearch(el.getAttribute('data-prov-search') || '');
        el.classList.toggle('hidden', !!(q && hay.indexOf(q) === -1));
      });
    });
  }

  // Pagination builder
  function renderPagination(container, page, totalPages, onPage) {
    if (!container) return;
    if (totalPages <= 1) {
      container.innerHTML = '';
      return;
    }
    var html = '';
    var prevDis = page <= 1 ? 'disabled' : '';
    var nextDis = page >= totalPages ? 'disabled' : '';
    html += '<button type="button" data-pg="' + (page - 1) + '" ' + prevDis + ' class="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40">قبلی</button>';

    var start = Math.max(1, page - 2);
    var end = Math.min(totalPages, page + 2);
    if (start > 1) {
      html += '<button type="button" data-pg="1" class="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">' + faDigits(1) + '</button>';
      if (start > 2) html += '<span class="px-1 text-slate-400">…</span>';
    }
    for (var i = start; i <= end; i++) {
      var cls = i === page
        ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-primary text-white border border-brand-primary'
        : 'px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-cyan-400';
      html += '<button type="button" data-pg="' + i + '" class="' + cls + '">' + faDigits(i) + '</button>';
    }
    if (end < totalPages) {
      if (end < totalPages - 1) html += '<span class="px-1 text-slate-400">…</span>';
      html += '<button type="button" data-pg="' + totalPages + '" class="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">' + faDigits(totalPages) + '</button>';
    }

    html += '<button type="button" data-pg="' + (page + 1) + '" ' + nextDis + ' class="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40">بعدی</button>';
    container.innerHTML = html;
    container.querySelectorAll('button[data-pg]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        var p = Number(b.getAttribute('data-pg'));
        if (p >= 1 && p <= totalPages) onPage(p);
      });
    });
  }

  // Server-backed Documents Repository
  function loadDocuments(page) {
    state.docsPage = page || 1;
    state.docsLoaded = true;
    var q = (document.getElementById('docs-q') || {}).value || '';
    var category = (document.getElementById('docs-category') || {}).value || '';
    var target = (document.getElementById('docs-target') || {}).value || '';
    var ft = (document.getElementById('docs-filetype') || {}).value || '';
    var stOnly = (document.getElementById('docs-student-only') || {}).checked ? '1' : '';
    var tier = (document.getElementById('docs-tier') || {}).value || '';

    var resEl = document.getElementById('docs-results');
    var metaEl = document.getElementById('docs-meta');
    var pagEl = document.getElementById('docs-pagination');
    if (resEl) {
      resEl.innerHTML = '<div class="col-span-full py-12 text-center text-sm text-slate-500">در حال جستجو در مخزن اسناد...</div>';
    }

    var params = new URLSearchParams({
      action: 'bmn_documents',
      q: q,
      category: category,
      target_group: target,
      file_type: ft,
      student_only: stOnly,
      tier: tier,
      page: String(state.docsPage),
      per_page: '18'
    });

    fetch('api.php?' + params.toString())
      .then(function (r) { return r.json(); })
      .then(function (json) {
        if (!json || !json.ok || !json.data) {
          throw new Error('خطا در دریافت اسناد');
        }
        var d = json.data;
        if (metaEl) {
          metaEl.textContent = 'یافت‌شده: ' + faDigits(d.total) + ' سند (صفحه ' + faDigits(d.page) + ' از ' + faDigits(d.total_pages) + ')';
        }
        if (!resEl) return;
        if (!d.items || d.items.length === 0) {
          resEl.innerHTML = '<div class="col-span-full rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">سندی با این مشخصات یافت نشد.</div>';
          if (pagEl) pagEl.innerHTML = '';
          return;
        }
        resEl.innerHTML = d.items.map(function (doc) {
          var tierBadge = doc.student_tier
            ? '<span class="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold">دانش‌آموزی · سطح ' + faDigits(doc.student_tier) + '</span>'
            : '';
          var scanBadge = doc.is_scanned
            ? '<span class="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10px] font-bold">اسکن تصویری</span>'
            : '';
          var pagesTxt = doc.page_count > 0 ? ' · ' + faDigits(doc.page_count) + ' صفحه' : '';
          var dateTxt = doc.upload_date ? ' · ' + esc(doc.upload_date) : '';
          var srcLink = doc.source_page
            ? '<a href="' + esc(doc.source_page) + '" target="_blank" rel="noopener noreferrer" class="text-[11px] font-semibold text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400">صفحه مبدأ</a>'
            : '';
          return ''
            + '<article class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 shadow-xs hover:shadow-md transition-shadow">'
            +   '<div class="space-y-2">'
            +     '<div class="flex flex-wrap items-center gap-1.5">'
            +       '<span class="px-2 py-0.5 rounded-md bg-brand-primary/10 dark:bg-cyan-500/10 text-brand-primary dark:text-cyan-400 text-[10px] font-bold">' + esc(doc.category) + '</span>'
            +       '<span class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold">' + esc(doc.target_group) + '</span>'
            +       tierBadge + scanBadge
            +     '</div>'
            +     '<h3 class="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white leading-6">' + esc(doc.title) + '</h3>'
            +     '<p class="text-[11px] text-slate-500 dark:text-slate-400 leading-5 line-clamp-3">' + esc(doc.preview || '') + '</p>'
            +   '</div>'
            +   '<div class="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">'
            +     '<div class="text-[10px] text-slate-400 font-mono-tabular">' + esc(String(doc.file_type || '').toUpperCase()) + ' · ' + faDigits(doc.file_size_kb) + ' KB' + pagesTxt + dateTxt + '</div>'
            +     '<div class="flex items-center justify-between gap-2">'
            +       '<a href="' + esc(doc.download_url) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-primary text-white text-[11px] font-bold hover:opacity-90">دانلود از bmn.ir</a>'
            +       srcLink
            +     '</div>'
            +   '</div>'
            + '</article>';
        }).join('');
        renderPagination(pagEl, d.page, d.total_pages, function (p) {
          loadDocuments(p);
          window.scrollTo({ top: 220, behavior: 'smooth' });
        });
      })
      .catch(function () {
        if (resEl) {
          resEl.innerHTML = '<div class="col-span-full py-10 text-center text-sm text-rose-500">خطا در بارگذاری فهرست اسناد.</div>';
        }
      });
  }

  var docsQ = document.getElementById('docs-q');
  if (docsQ) docsQ.addEventListener('input', debounce(function () { loadDocuments(1); }, 300));
  ['docs-category', 'docs-target', 'docs-filetype', 'docs-student-only', 'docs-tier'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('change', function () { loadDocuments(1); });
  });

  // Server-backed News & Calls Archive
  function loadNews(page) {
    state.newsPage = page || 1;
    state.newsLoaded = true;
    var q = (document.getElementById('news-q') || {}).value || '';
    var tag = (document.getElementById('news-tag') || {}).value || '';
    var year = (document.getElementById('news-year') || {}).value || '';
    var stOnly = (document.getElementById('news-student-only') || {}).checked ? '1' : '';
    var hasDocs = (document.getElementById('news-has-docs') || {}).checked ? '1' : '';
    var subtheme = (document.getElementById('news-subtheme') || {}).value || '';

    var resEl = document.getElementById('news-results');
    var metaEl = document.getElementById('news-meta');
    var pagEl = document.getElementById('news-pagination');
    if (resEl) {
      resEl.innerHTML = '<div class="py-12 text-center text-sm text-slate-500">در حال جستجو در آرشیو اخبار و فراخوان‌ها...</div>';
    }

    var params = new URLSearchParams({
      action: 'bmn_news',
      q: q,
      tag: tag,
      year: year,
      student_only: stOnly,
      has_docs: hasDocs,
      subtheme: subtheme,
      page: String(state.newsPage),
      per_page: '20'
    });

    fetch('api.php?' + params.toString())
      .then(function (r) { return r.json(); })
      .then(function (json) {
        if (!json || !json.ok || !json.data) {
          throw new Error('خطا در دریافت اخبار');
        }
        var d = json.data;
        if (metaEl) {
          metaEl.textContent = 'یافت‌شده: ' + faDigits(d.total) + ' خبر/فراخوان (صفحه ' + faDigits(d.page) + ' از ' + faDigits(d.total_pages) + ')';
        }
        if (!resEl) return;
        if (!d.items || d.items.length === 0) {
          resEl.innerHTML = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">خبری با این فیلترها یافت نشد.</div>';
          if (pagEl) pagEl.innerHTML = '';
          return;
        }
        resEl.innerHTML = d.items.map(function (it) {
          var tagsHtml = (it.g || []).map(function (tg) {
            var cls = tg === 'فراخوان'
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : (tg.indexOf('بخشنامه') !== -1 ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300');
            return '<span class="px-2 py-0.5 rounded-md text-[10px] font-bold ' + cls + '">' + esc(tg) + '</span>';
          }).join('');
          var stHtml = it.s
            ? '<span class="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold">دانش‌آموزی</span>'
            : '';
          var docsHtml = '';
          if (it.docs && it.docs.length) {
            docsHtml = '<div class="flex flex-wrap gap-1.5 pt-2">' + it.docs.map(function (dc) {
              return '<a href="' + esc(dc.u) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border border-cyan-200/70 dark:border-cyan-800/60 text-[11px] font-bold hover:underline">PDF: ' + esc(dc.t) + '</a>';
            }).join('') + '</div>';
          }
          return ''
            + '<article class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:border-cyan-400 transition-colors">'
            +   '<div class="space-y-1.5 min-w-0 flex-1">'
            +     '<div class="flex flex-wrap items-center gap-1.5">'
            +       '<span class="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">' + esc(faDigits(it.d || it.y || '')) + '</span>'
            +       tagsHtml + stHtml
            +     '</div>'
            +     '<h3 class="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white leading-6">'
            +       '<a href="' + esc(it.u) + '" target="_blank" rel="noopener noreferrer" class="hover:text-brand-primary dark:hover:text-cyan-400">' + esc(it.t) + '</a>'
            +     '</h3>'
            +     docsHtml
            +   '</div>'
            +   '<a href="' + esc(it.u) + '" target="_blank" rel="noopener noreferrer" class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">مشاهده خبر</a>'
            + '</article>';
        }).join('');
        renderPagination(pagEl, d.page, d.total_pages, function (p) {
          loadNews(p);
          window.scrollTo({ top: 220, behavior: 'smooth' });
        });
      })
      .catch(function () {
        if (resEl) {
          resEl.innerHTML = '<div class="py-10 text-center text-sm text-rose-500">خطا در بارگذاری اخبار.</div>';
        }
      });
  }

  var newsQ = document.getElementById('news-q');
  if (newsQ) newsQ.addEventListener('input', debounce(function () { loadNews(1); }, 300));
  ['news-tag', 'news-year', 'news-student-only', 'news-has-docs', 'news-subtheme'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('change', function () { loadNews(1); });
  });

  // Initial boot
  var hashTab = (window.location.hash || '').replace('#', '').trim();
  if (state.studentMode) {
    filterSchemes();
  }
  switchTab(validTabs.indexOf(hashTab) !== -1 ? hashTab : 'schemes', false);
})();
