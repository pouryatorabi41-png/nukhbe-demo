/* Executive Admin Command Center — Extended Modules: 6 (BMN), 7 (CMS), 8 (Media), 10 (Settings), 11 (Security), 12 (Audit) */
(function () {
  'use strict';

  var A = window.NukhbeAdminPro;
  if (!A) return;

  var ui = A.ui, esc = A.esc, faNum = A.faNum, fmtNum = A.fmtNum, ic = A.adminIcon;
  var fieldHtml = A.fieldHtml, statusBadge = A.statusBadge, kpiTile = A.kpiTile, emptyBox = A.emptyBox;

  var NEWS_IMAGES = [
    { label: 'بوت‌کمپ هوش مصنوعی و رباتیک', url: 'assets/images/news_ai_robotics_camp_1797099370326.jpg' },
    { label: 'چالش‌های صنعت و دانش‌بنیان', url: 'assets/images/news_industry_challenge_1797099371294.jpg' },
    { label: 'آزمایشگاه مشترک و کیت سیار', url: 'assets/images/news_tabriz_lab_1797099375401.jpg' },
    { label: 'استعدادیابی و کارگاه شهاب', url: 'assets/images/news_shahab_talent_1797099374116.jpg' }
  ];

  var THEME_PRESETS = [
    { id: 'royal', name: 'آبی درباری بنیاد', primary: '#1E3A8A', accent: '#06B6D4', gold: '#D97706' },
    { id: 'emerald', name: 'سبز زمردی نوآوری', primary: '#065F46', accent: '#10B981', gold: '#D97706' },
    { id: 'indigo', name: 'نیلی فناوری پیشران', primary: '#312E81', accent: '#38BDF8', gold: '#F59E0B' },
    { id: 'slate', name: 'سرمه‌ای اجرایی', primary: '#0F172A', accent: '#0EA5E9', gold: '#B45309' }
  ];

  var QUICK_REPLIES = [
    'درخواست شما دریافت و جهت بررسی تخصصی به کارشناس مربوطه ارجاع شد.',
    'سپاس از تماس شما؛ موضوع بررسی و هماهنگی لازم با پژوهش‌سرا انجام گردید.',
    'لطفاً برای تکمیل مدارک از طریق سامانه سینا (sina.bmn.ir) اقدام فرمایید.'
  ];

  /* ---------------- MODULE: VIRTUAL EXHIBITION & TECH CHAPTERS ---------------- */
  function renderExhibition(s) {
    var booths = s.virtualExhibition || [];
    var chapters = s.techChapters || [];
    var subs = [
      { id: 'booths', label: 'غرفه‌ها و آثار نمایشگاه مجازی', count: booths.length },
      { id: 'chapters', label: 'اسلایدهای تیزر فناوری صفحه اول', count: chapters.length }
    ];
    var body = '';

    if (ui.exhSub === 'booths') {
      var cats = ['همه'];
      booths.forEach(function (b) { if (b.category && cats.indexOf(b.category) === -1) cats.push(b.category); });
      var q = (ui.exhSearch || '').toLowerCase();
      var list = booths.filter(function (b) {
        if (ui.exhCat !== 'همه' && b.category !== ui.exhCat) return false;
        if (q && ((b.title || '') + ' ' + (b.creator || '') + ' ' + (b.city || '') + ' ' + (b.boothCode || '')).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      body = '<div class="space-y-4">' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">' +
        '<div class="flex flex-wrap items-center gap-2 flex-1">' +
        '<input id="exh-search-inp" type="search" value="' + esc(ui.exhSearch) + '" oninput="window.NukhbeAdminPro.setExhSearch(this.value)" placeholder="جستجو در غرفه‌ها، سازنده یا کد غرفه..." class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs w-60" />' +
        cats.map(function (c) {
          return '<button type="button" onclick="window.NukhbeAdminPro.setExhCat(\'' + esc(c) + '\')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ' + (ui.exhCat === c ? 'bg-cyan-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300') + '">' + esc(c) + '</button>';
        }).join('') + '</div>' +
        '<button type="button" onclick="window.NukhbeAdminPro.openExhibitionDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + ic('plus', 'w-4 h-4') + '<span>افزودن غرفه / اثر جدید</span></button></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">' +
        (list.length ? list.map(function (b) {
          var galCnt = Array.isArray(b.gallery) ? b.gallery.length : 0;
          return '<article class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between text-xs shadow-xs">' +
            '<div class="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden">' +
            (b.imageUrl ? '<img src="' + esc(b.imageUrl) + '" alt="' + esc(b.title) + '" class="w-full h-full object-cover" />' : '<div class="w-full h-full flex items-center justify-center text-slate-400 text-[11px] font-bold">بدون تصویر</div>') +
            '<span class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-slate-950/75 text-cyan-300 font-mono-tabular font-bold text-[10px]">' + esc(b.boothCode || 'G') + '</span>' +
            (b.featured ? '<span class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-extrabold text-[10px]">ویژه</span>' : '') +
            (galCnt > 1 ? '<span class="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[10px] font-bold tabular-nums">' + faNum(galCnt) + ' تصویر</span>' : '') +
            '</div>' +
            '<div class="p-4 flex-1 flex flex-col justify-between gap-3">' +
            '<div class="space-y-1.5"><div class="text-[11px] font-bold text-cyan-600 dark:text-cyan-400">' + esc(b.category || '') + ' · ' + esc(b.city || '') + '</div>' +
            '<h3 class="text-sm font-extrabold text-slate-900 dark:text-white leading-6">' + esc(b.title) + '</h3>' +
            '<div class="text-[11px] text-slate-500">' + esc((b.creator || '') + (b.date ? ' · ' + b.date : '')) + '</div>' +
            '<p class="text-slate-600 dark:text-slate-300 line-clamp-2 leading-5">' + esc(b.description || '') + '</p></div>' +
            '<div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">' +
            '<a href="index.html#exhibition" target="_blank" class="text-[11px] font-bold text-slate-500 hover:text-cyan-600">مشاهده در سایت ↗</a>' +
            '<div class="flex flex-wrap gap-1.5"><button type="button" onclick="window.NukhbeAdminPro.reorderExhibition(\'' + esc(b.id) + '\',-1)" title="جابه‌جایی به قبل" class="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">›</button><button type="button" onclick="window.NukhbeAdminPro.reorderExhibition(\'' + esc(b.id) + '\',1)" title="جابه‌جایی به بعد" class="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">‹</button><button type="button" onclick="window.NukhbeAdminPro.openExhibitionDrawer(\'' + esc(b.id) + '\')" class="px-3 py-1.5 rounded-lg bg-brand-primary text-white font-bold cursor-pointer">ویرایش و تصاویر</button>' +
            '<button type="button" onclick="window.NukhbeAdminPro.deleteExhibition(\'' + esc(b.id) + '\')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div></div></div></article>';
        }).join('') : '<div class="col-span-full">' + emptyBox('غرفه‌ای با این فیلتر یافت نشد.') + '</div>') +
        '</div></div>';
    } else {
      var teaserCoverUrl = (s.siteConfig && s.siteConfig.teaserImageUrl) || '';
      body = '<div class="space-y-5">' +
        '<div class="rounded-2xl bg-gradient-to-l from-slate-900 to-[#0B234A] text-white border border-cyan-500/30 p-5 space-y-3.5 shadow-sm">' +
        '<div class="flex flex-wrap items-start justify-between gap-3"><div><h3 class="text-sm font-extrabold text-cyan-300">تصویر اختصاصی پنجره تیزر صفحه اول (تمام‌صفحه)</h3><p class="text-[11px] text-slate-300 mt-1">وقتی کاربر روی «تماشای تمام‌صفحه تیزر» در صفحه لندینگ کلیک می‌کند، ابتدا این عکس نمایش داده می‌شود. اگر این کادر خالی باشد، اسلایدهای زیر به‌ترتیب نمایش داده می‌شوند.</p></div>' +
        '<a href="index.html" target="_blank" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white shrink-0">تست تیزر در سایت ↗</a></div>' +
        '<div class="text-slate-900 dark:text-slate-100">' + A.imageUploaderHtml('teaser-cover-img', 'تصویر کاور اختصاصی پنجره تیزر (لندینگ)', teaserCoverUrl) + '</div>' +
        '<div class="rounded-xl bg-white/10 border border-white/15 p-3 space-y-2"><label for="teaser-video-url" class="block text-xs font-bold text-cyan-200">ویدیوی تیزر صفحه اول (اختیاری — MP4 / WebM حداکثر ۲۵ مگابایت)</label>' +
        '<div class="flex flex-wrap gap-2"><input id="teaser-video-url" type="text" dir="ltr" value="' + esc((s.siteConfig && s.siteConfig.showcaseVideoUrl) || '') + '" placeholder="uploads/vid_... یا لینک مستقیم ویدیو" class="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-slate-950/60 border border-white/20 text-xs text-white font-mono-tabular" />' +
        '<label class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer">' + ic('upload', 'w-3.5 h-3.5') + '<span>آپلود ویدیو</span><input type="file" accept="video/mp4,video/webm,.mp4,.webm" class="hidden" onchange="window.NukhbeAdminPro.uploadTeaserVideo(this)" /></label>' +
        '<button type="button" onclick="var el=document.getElementById(\'teaser-video-url\');if(el)el.value=\'\';" class="px-3 py-2 rounded-lg bg-rose-500/80 hover:bg-rose-600 text-white text-xs font-bold cursor-pointer">پاک کردن</button></div></div>' +
        '<div class="flex flex-wrap items-center justify-end gap-2"><button type="button" onclick="window.NukhbeAdminPro.saveTeaserCover()" class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold cursor-pointer">' + ic('check', 'w-4 h-4') + '<span>ذخیره تصویر و ویدیوی تیزر</span></button></div></div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-sm font-extrabold">اسلایدهای تیزر فناوری صفحه اول (' + faNum(chapters.length) + ')</h3><button type="button" onclick="window.NukhbeAdminPro.openTechChapterDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + ic('plus', 'w-4 h-4') + '<span>افزودن اسلاید تیزر</span></button></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-5">' +
        chapters.map(function (ch) {
          return '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between text-xs">' +
            '<div class="relative aspect-[16/9] bg-slate-900 overflow-hidden">' + (ch.imageUrl ? '<img src="' + esc(ch.imageUrl) + '" alt="" class="w-full h-full object-cover opacity-85" />' : '<div class="w-full h-full flex items-center justify-center text-slate-400 text-xs font-bold">بدون تصویر</div>') +
            '<span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/75 text-cyan-300 font-bold text-[10px]">فصل ' + esc(ch.index) + ' · ' + esc(ch.domain) + '</span>' +
            '<span class="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-amber-500/90 text-slate-950 font-extrabold text-[10px]">' + esc(ch.metricValue || '') + '</span></div>' +
            '<div class="p-4 space-y-2"><h3 class="text-sm font-extrabold">' + esc(ch.title) + '</h3><p class="text-slate-500 leading-5 line-clamp-2">' + esc(ch.subtitle || '') + '</p>' +
            '<div class="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap justify-end gap-2">' +
            '<button type="button" onclick="window.NukhbeAdminPro.reorderTechChapter(\'' + esc(ch.id) + '\',-1)" title="جابه‌جایی به قبل" class="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">›</button><button type="button" onclick="window.NukhbeAdminPro.reorderTechChapter(\'' + esc(ch.id) + '\',1)" title="جابه‌جایی به بعد" class="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">‹</button>' +
            '<label class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-bold cursor-pointer">' + ic('upload', 'w-3.5 h-3.5') + '<span>آپلود سریع عکس</span><input type="file" accept="image/*" class="hidden" onchange="window.NukhbeAdminPro.quickUploadTechChapterImg(this,\'' + esc(ch.id) + '\')" /></label>' +
            '<button type="button" onclick="window.NukhbeAdminPro.openTechChapterDrawer(\'' + esc(ch.id) + '\')" class="px-3 py-1.5 rounded-lg bg-brand-primary text-white font-bold cursor-pointer">ویرایش و تعویض عکس</button>' +
            (chapters.length > 1 ? '<button type="button" onclick="window.NukhbeAdminPro.deleteTechChapter(\'' + esc(ch.id) + '\')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button>' : '') +
            '</div></div></div>';
        }).join('') + '</div></div>';
    }

    return '<div class="space-y-5">' +
      '<div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-xl font-extrabold">نمایشگاه مجازی دستاوردها و تیزر فناوری صفحه اول</h2><p class="text-xs text-slate-500 mt-1">آپلود مستقیم کاور، گالری چندتصویری برای هر غرفه و مدیریت پس‌زمینه اسلایدی Hero</p></div>' +
      '<a href="index.html#exhibition" target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">مشاهده نمایشگاه در سایت ↗</a></div>' +
      '<div class="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">' + subs.map(function (st) {
        return '<button type="button" onclick="window.NukhbeAdminPro.setExhSub(\'' + st.id + '\')" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ' + (ui.exhSub === st.id ? 'bg-brand-primary text-white' : 'text-slate-600 dark:text-slate-300') + '"><span>' + st.label + '</span><span class="px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ' + (ui.exhSub === st.id ? 'bg-white/20' : 'bg-slate-200/80 dark:bg-slate-700') + '">' + faNum(st.count) + '</span></button>';
      }).join('') + '</div>' + body + '</div>';
  }

  function openExhibitionDrawer(id) {
    var b = id ? (A.getS().virtualExhibition || []).find(function (x) { return x.id === id; }) : null;
    A.openDrawer(b ? 'ویرایش غرفه نمایشگاه مجازی' : 'افزودن غرفه / اثر جدید', 'مدیریت تصویر اصلی و گالری چندتصویری غرفه',
      '<form onsubmit="window.NukhbeAdminPro.submitExhibition(event)" class="space-y-3.5"><input id="dr-ex-id" type="hidden" value="' + esc(b ? b.id : '') + '" />' +
      '<div class="grid grid-cols-3 gap-3">' + fieldHtml('dr-ex-code', 'کد غرفه', b ? b.boothCode : 'G-05') + '<div class="col-span-2">' + fieldHtml('dr-ex-cat', 'دسته‌بندی', b ? b.category : 'هوش مصنوعی و داده') + '</div></div>' +
      fieldHtml('dr-ex-title', 'عنوان غرفه یا اثر', b ? b.title : '', 'text', 'required') +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-ex-creator', 'تیم / سازنده / پژوهش‌سرا', b ? b.creator : '') + fieldHtml('dr-ex-city', 'شهرستان', b ? b.city : 'تبریز') + '</div>' +
      fieldHtml('dr-ex-date', 'تاریخ / دوره', b ? b.date : 'فروردین ۱۴۰۵') +
      '<div><label class="block text-xs font-bold mb-1.5">توضیحات غرفه و دستاورد</label><textarea id="dr-ex-desc" rows="3" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(b ? b.description : '') + '</textarea></div>' +
      A.imageUploaderHtml('dr-ex-img', 'تصویر اصلی غرفه', b ? (b.imageUrl || '') : '') +
      A.galleryUploaderHtml('dr-ex-gallery', 'گالری تصاویر تکمیلی غرفه', b ? (b.gallery || []) : []) +
      '<label class="flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="dr-ex-feat" type="checkbox" ' + (b && b.featured ? 'checked' : '') + ' /><span>نمایش به عنوان غرفه ویژه</span></label>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + (b ? 'ذخیره تغییرات غرفه' : 'انتشار غرفه در نمایشگاه') + '</button></form>');
  }

  function openTechChapterDrawer(id) {
    var s = A.getS();
    var ch = id ? (s.techChapters || []).find(function (x) { return x.id === id; }) : null;
    A.openDrawer(ch ? 'ویرایش اسلاید تیزر فناوری' : 'افزودن اسلاید جدید به تیزر', 'نمایش در پس‌زمینه Hero و پنجره تئاتر فناوری',
      '<form onsubmit="window.NukhbeAdminPro.submitTechChapter(event)" class="space-y-3.5"><input id="dr-tc-id" type="hidden" value="' + esc(ch ? ch.id : '') + '" />' +
      '<div class="grid grid-cols-3 gap-3">' + fieldHtml('dr-tc-idx', 'شماره فصل', ch ? ch.index : '۰۵') + '<div class="col-span-2">' + fieldHtml('dr-tc-domain', 'حوزه فناوری', ch ? ch.domain : 'فناوری‌های پیشران') + '</div></div>' +
      fieldHtml('dr-tc-title', 'عنوان اسلاید', ch ? ch.title : '', 'text', 'required') +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-tc-short', 'برچسب کوتاه تب', ch ? ch.shortLabel : 'فناوری جدید') +
      '<div><label class="block text-xs font-bold mb-1.5">زیرگروه مرتبط</label><select id="dr-tc-sg" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + (s.subgroups || []).map(function (g) { return '<option value="' + esc(g.id) + '" ' + (ch && ch.subgroupId === g.id ? 'selected' : '') + '>' + esc(g.shortTitle) + '</option>'; }).join('') + '</select></div></div>' +
      '<div><label class="block text-xs font-bold mb-1.5">توضیح اسلاید</label><textarea id="dr-tc-sub" rows="3" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(ch ? ch.subtitle : '') + '</textarea></div>' +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-tc-mlbl', 'عنوان شاخص', ch ? ch.metricLabel : 'شاخص کلیدی') + fieldHtml('dr-tc-mval', 'مقدار شاخص', ch ? ch.metricValue : '۴۵ پروژه فعال') + '</div>' +
      A.imageUploaderHtml('dr-tc-img', 'تصویر اسلاید تیزر (پیشنهادی ۱۶:۹)', ch ? ch.imageUrl : '') +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره اسلاید تیزر</button></form>');
  }

  /* ---------------- MODULE 6: BMN HUB (4 SUB-TABS + FULL CATALOG EDITOR) ---------------- */
  function renderBmnHub() {
    var bmn = A.getBmnSummary(), c = (bmn.meta && bmn.meta.counts) || {};
    var subs = [
      { id: 'docs', label: 'اسناد و بخشنامه‌ها', count: c.total_docs || 270 },
      { id: 'schemes', label: 'طرح‌های حمایتی', count: (bmn.schemes || []).length },
      { id: 'services', label: 'میز خدمت و پرتال‌ها', count: (bmn.services || []).length },
      { id: 'news', label: 'آرشیو اخبار بنیاد', count: c.total_news || 3199 }
    ];
    var body = '';

    if (ui.bmnSub === 'docs') {
      var b = ui.bmn, cats = (bmn.doc_facets && bmn.doc_facets.categories) || [];
      var rows = '';
      if (b.loading) rows = '<tr><td colspan="5" class="px-4 py-10 text-center text-xs text-slate-400">در حال بارگذاری اسناد...</td></tr>';
      else if (b.error) rows = '<tr><td colspan="5" class="px-4 py-10 text-center text-xs text-rose-500">' + esc(b.error) + '</td></tr>';
      else if (b.data && Array.isArray(b.data.items) && b.data.items.length) {
        rows = b.data.items.map(function (d) {
          var sz = d.file_size_kb ? faNum(d.file_size_kb) + ' KB' : (d.size_kb ? faNum(d.size_kb) + ' KB' : (d.size_bytes ? faNum(Math.round(d.size_bytes / 1024)) + ' KB' : '—'));
          return '<tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">' +
            '<td class="px-4 py-3 font-bold max-w-sm"><div class="line-clamp-1">' + esc(d.title) + '</div>' + (d.is_student_domain ? '<span class="inline-block mt-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold">دانش‌آموزی</span>' : '') + '</td>' +
            '<td class="px-4 py-3 text-slate-500">' + esc(d.category || 'عمومی') + '</td>' +
            '<td class="px-4 py-3 text-slate-500">' + esc(d.target_group || 'همه') + '</td>' +
            '<td class="px-4 py-3 font-mono-tabular text-[11px]">' + esc(String(d.file_type || d.ext || '').toUpperCase()) + ' · ' + sz + '</td>' +
            '<td class="px-4 py-3"><div class="flex flex-wrap gap-1.5"><a href="' + esc(d.url) + '" target="_blank" rel="noopener noreferrer" class="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 font-bold hover:text-cyan-600">باز</a>' +
            '<button type="button" onclick="window.NukhbeAdminPro.openBmnDocDrawer(\'' + esc(d.id) + '\')" class="px-2 py-1 rounded-lg bg-brand-primary text-white font-bold cursor-pointer">ویرایش</button>' +
            '<button type="button" onclick="window.NukhbeAdminPro.deleteBmnDoc(\'' + esc(d.id) + '\')" class="px-2 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div></td></tr>';
        }).join('');
      } else if (b.loadedOnce) rows = '<tr><td colspan="5" class="px-4 py-10 text-center text-xs text-slate-400">سندی یافت نشد.</td></tr>';

      var total = (b.data && typeof b.data.total === 'number') ? b.data.total : 0;
      var tp = (b.data && b.data.total_pages) ? b.data.total_pages : 1;
      body = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
        '<div class="flex flex-wrap items-center gap-3"><div class="relative flex-1 min-w-[220px]"><span class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">' + ic('search', 'w-4 h-4') + '</span>' +
        '<input id="admin-bmn-q" type="search" value="' + esc(b.q) + '" placeholder="جستجو در بخشنامه‌ها و اسناد (Enter)..." class="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs" /></div>' +
        '<select id="admin-bmn-cat" class="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"><option value="">همه دسته‌ها</option>' + cats.map(function (ct) { return '<option value="' + esc(ct) + '" ' + (b.category === ct ? 'selected' : '') + '>' + esc(ct) + '</option>'; }).join('') + '</select>' +
        '<label class="inline-flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="admin-bmn-st" type="checkbox" ' + (b.studentOnly ? 'checked' : '') + ' /><span>فقط دانش‌آموزی</span></label>' +
        '<button type="button" onclick="window.NukhbeAdminPro.searchBmnDocs(1)" class="px-4 py-2.5 rounded-xl bg-cyan-600 text-white text-xs font-bold cursor-pointer">فیلتر</button>' +
        '<button type="button" onclick="window.NukhbeAdminPro.openBmnDocDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + ic('plus', 'w-4 h-4') + '<span>افزودن سند</span></button></div>' +
        '<div class="flex items-center justify-between text-[11px] text-slate-500"><span>یافت‌شده: <strong class="tabular-nums text-slate-800 dark:text-white">' + faNum(total) + '</strong> سند</span><span>صفحه ' + faNum(b.page) + ' از ' + faNum(tp) + '</span></div>' +
        '<div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"><table class="w-full text-xs text-right min-w-[760px]"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr><th class="px-4 py-3">عنوان سند</th><th class="px-4 py-3">دسته‌بندی</th><th class="px-4 py-3">مخاطب</th><th class="px-4 py-3">فرمت/حجم</th><th class="px-4 py-3">عملیات</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' + rows + '</tbody></table></div>' +
        (tp > 1 ? '<div class="flex items-center justify-center gap-2"><button type="button" ' + (b.page <= 1 ? 'disabled' : '') + ' onclick="window.NukhbeAdminPro.searchBmnDocs(' + (b.page - 1) + ')" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer">قبلی</button><span class="text-xs tabular-nums">' + faNum(b.page) + ' / ' + faNum(tp) + '</span><button type="button" ' + (b.page >= tp ? 'disabled' : '') + ' onclick="window.NukhbeAdminPro.searchBmnDocs(' + (b.page + 1) + ')" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer">بعدی</button></div>' : '') + '</div>';
    } else if (ui.bmnSub === 'schemes') {
      var sq = (ui.bmnSchemeSearch || '').toLowerCase();
      var scList = (bmn.schemes || []).filter(function (sc) {
        if (ui.bmnSchemeStudent && !sc.is_student_domain) return false;
        if (sq && ((sc.title || '') + ' ' + (sc.summary || '') + ' ' + (sc.target_group || '')).toLowerCase().indexOf(sq) === -1) return false;
        return true;
      });
      body = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
        '<div class="flex flex-wrap items-center gap-3"><input id="bmn-sch-q" type="search" value="' + esc(ui.bmnSchemeSearch) + '" oninput="window.NukhbeAdminPro.setBmnSchemeSearch(this.value)" placeholder="جستجو در ۳۳ طرح حمایتی..." class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs flex-1 max-w-sm" />' +
        '<label class="inline-flex items-center gap-2 text-xs font-bold cursor-pointer"><input type="checkbox" ' + (ui.bmnSchemeStudent ? 'checked' : '') + ' onchange="window.NukhbeAdminPro.setBmnSchemeStudent(this.checked)" /><span>فقط دانش‌آموزی</span></label><span class="text-xs text-slate-500">نمایش ' + faNum(scList.length) + ' طرح</span></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">' + scList.map(function (sc) {
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-2 text-xs"><div class="space-y-1.5"><div class="flex justify-between gap-2"><span class="px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary dark:text-cyan-300 font-bold text-[10px]">' + esc(sc.target_group || '') + '</span>' + (sc.is_student_domain ? '<span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold text-[10px]">دانش‌آموزی</span>' : '') + '</div><div class="font-extrabold">' + esc(sc.title) + '</div><p class="text-slate-500 line-clamp-2 leading-5">' + esc(sc.summary || '') + '</p></div>' + (sc.page_url ? '<a href="' + esc(sc.page_url) + '" target="_blank" rel="noopener noreferrer" class="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">مشاهده در bmn.ir ↗</a>' : '') + '</div>';
        }).join('') + '</div></div>';
    } else if (ui.bmnSub === 'services') {
      var core = (bmn.portals && bmn.portals.core) || [], prov = (bmn.portals && bmn.portals.provincial) || [];
      body = '<div class="space-y-6"><div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800"><h3 class="text-sm font-extrabold">۱۶ خدمت رسمی میز خدمت الکترونیکی</h3></div><div class="overflow-x-auto"><table class="w-full text-xs text-right min-w-[640px]"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr><th class="px-4 py-3">ردیف</th><th class="px-4 py-3">عنوان خدمت</th><th class="px-4 py-3">کد خدمت</th><th class="px-4 py-3">نوع</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' +
        (bmn.services || []).map(function (sv) { return '<tr><td class="px-4 py-2.5 tabular-nums">' + faNum(sv.row_num || '') + '</td><td class="px-4 py-2.5 font-bold">' + esc(sv.title || '') + '</td><td class="px-4 py-2.5 font-mono-tabular">' + esc(sv.code || '—') + '</td><td class="px-4 py-2.5 text-slate-500">' + esc(sv.delivery_mode || sv.delivery || 'الکترونیکی') + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"><h3 class="text-sm font-extrabold">سامانه‌های مرکزی (' + faNum(core.length) + ') و پرتال‌های استانی (' + faNum(prov.length) + ')</h3><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">' +
        core.concat(prov).map(function (pt) { return '<a href="' + esc(pt.url || '#') + '" target="_blank" rel="noopener noreferrer" class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-cyan-500 transition-colors"><div class="font-bold truncate">' + esc(pt.name || pt.title || pt.url) + '</div><div class="text-[10px] font-mono-tabular text-cyan-600 truncate mt-0.5">' + esc(pt.url || '') + '</div></a>'; }).join('') + '</div></div></div>';
    } else {
      var bn = ui.bmnNews;
      var nRows = '';
      if (bn.loading) nRows = '<div class="py-10 text-center text-xs text-slate-400">در حال بارگذاری آرشیو اخبار...</div>';
      else if (bn.error) nRows = '<div class="py-10 text-center text-xs text-rose-500">' + esc(bn.error) + '</div>';
      else if (bn.data && Array.isArray(bn.data.items) && bn.data.items.length) {
        nRows = '<div class="divide-y divide-slate-100 dark:divide-slate-800">' + bn.data.items.map(function (it) {
          var nTitle = it.title || it.t || '';
          var nDate = it.date || it.d || '';
          var nUrl = it.url || it.u || '';
          var nTags = Array.isArray(it.tags) ? it.tags : (Array.isArray(it.g) ? it.g : []);
          var nCat = it.category || nTags.join('، ');
          var nStudent = !!(it.is_student_domain || it.s);
          var nDocs = Array.isArray(it.docs) ? it.docs : [];
          return '<div class="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"><div class="min-w-0 flex-1"><div class="font-bold text-slate-900 dark:text-white leading-6">' + esc(nTitle) + '</div><div class="text-[11px] text-slate-500 mt-0.5">' + esc(nDate + (nCat ? ' · ' + nCat : '')) + (nStudent ? ' · <span class="text-amber-600 font-bold">دانش‌آموزی</span>' : '') + (nDocs.length ? ' · <span class="text-cyan-600 font-bold">' + faNum(nDocs.length) + ' پیوست</span>' : '') + '</div></div>' + (nUrl ? '<a href="' + esc(nUrl) + '" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 font-bold hover:text-cyan-600 shrink-0">مشاهده ↗</a>' : '') + '</div>';
        }).join('') + '</div>';
      } else if (bn.loadedOnce) nRows = emptyBox('خبری با این فیلتر یافت نشد.');
      var nTotal = (bn.data && typeof bn.data.total === 'number') ? bn.data.total : 0;
      var nTp = (bn.data && bn.data.total_pages) ? bn.data.total_pages : 1;
      body = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
        '<div class="flex flex-wrap items-center gap-3"><input id="admin-bmn-news-q" type="search" value="' + esc(bn.q) + '" placeholder="جستجو در ۳٬۱۹۹ خبر و فراخوان (Enter)..." class="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs flex-1 min-w-[220px]" />' +
        '<label class="inline-flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="admin-bmn-news-st" type="checkbox" ' + (bn.studentOnly ? 'checked' : '') + ' /><span>فقط دانش‌آموزی</span></label>' +
        '<button type="button" onclick="window.NukhbeAdminPro.searchBmnNews(1)" class="px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">جستجو</button></div>' +
        '<div class="flex justify-between text-[11px] text-slate-500"><span>یافت‌شده: <strong class="tabular-nums">' + fmtNum(nTotal) + '</strong> خبر</span><span>صفحه ' + faNum(bn.page) + ' از ' + faNum(nTp) + '</span></div>' + nRows +
        (nTp > 1 ? '<div class="flex items-center justify-center gap-2 pt-2"><button type="button" ' + (bn.page <= 1 ? 'disabled' : '') + ' onclick="window.NukhbeAdminPro.searchBmnNews(' + (bn.page - 1) + ')" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer">قبلی</button><span class="text-xs tabular-nums">' + faNum(bn.page) + ' / ' + faNum(nTp) + '</span><button type="button" ' + (bn.page >= nTp ? 'disabled' : '') + ' onclick="window.NukhbeAdminPro.searchBmnNews(' + (bn.page + 1) + ')" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer">بعدی</button></div>' : '') + '</div>';
    }

    return '<div class="space-y-5"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-xl font-extrabold">پایگاه جامع بنیاد ملی نخبگان (ویرایش مستقیم کاتالوگ)</h2><p class="text-xs text-slate-500 mt-1">مدیریت اسناد رسمی، طرح‌ها، میز خدمت و آرشیو اخبار bmn.ir</p></div>' +
      '<div class="flex flex-wrap gap-2"><a href="bmn.html" target="_blank" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">صفحه عمومی BMN ↗</a><a href="api.php?action=export_bmn_docs_csv" class="px-3 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold">CSV همه اسناد</a><a href="api.php?action=export_bmn_docs_csv&student=1" class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">CSV دانش‌آموزی</a></div></div>' +
      '<div class="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">' + subs.map(function (st) {
        return '<button type="button" onclick="window.NukhbeAdminPro.setBmnSub(\'' + st.id + '\')" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ' + (ui.bmnSub === st.id ? 'bg-brand-primary text-white' : 'text-slate-600 dark:text-slate-300') + '"><span>' + st.label + '</span><span class="px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ' + (ui.bmnSub === st.id ? 'bg-white/20' : 'bg-slate-200/80 dark:bg-slate-700') + '">' + fmtNum(st.count) + '</span></button>';
      }).join('') + '</div>' + body + '</div>';
  }

  async function fetchBmnDocs(page) {
    var qEl = document.getElementById('admin-bmn-q'), cEl = document.getElementById('admin-bmn-cat'), sEl = document.getElementById('admin-bmn-st');
    if (qEl) ui.bmn.q = qEl.value.trim();
    if (cEl) ui.bmn.category = cEl.value;
    if (sEl) ui.bmn.studentOnly = !!sEl.checked;
    ui.bmn.page = Math.max(1, Number(page) || 1);
    ui.bmn.loading = true; ui.bmn.error = '';
    var seq = ++ui.bmn.reqSeq;
    refreshBmnDom();
    try {
      var res = await fetch('api.php?action=bmn_documents&per_page=' + ui.bmn.perPage + '&page=' + ui.bmn.page + '&q=' + encodeURIComponent(ui.bmn.q) + '&category=' + encodeURIComponent(ui.bmn.category) + (ui.bmn.studentOnly ? '&student=1' : ''));
      var json = await res.json();
      if (seq !== ui.bmn.reqSeq) return;
      if (!res.ok || !json.ok) throw new Error(json.error || 'خطا در دریافت اسناد');
      ui.bmn.data = json.data; ui.bmn.loadedOnce = true;
    } catch (ex) { if (seq === ui.bmn.reqSeq) ui.bmn.error = ex.message || 'خطا'; }
    finally { if (seq === ui.bmn.reqSeq) { ui.bmn.loading = false; refreshBmnDom(); } }
  }

  async function fetchBmnNews(page) {
    var qEl = document.getElementById('admin-bmn-news-q'), sEl = document.getElementById('admin-bmn-news-st');
    if (qEl) ui.bmnNews.q = qEl.value.trim();
    if (sEl) ui.bmnNews.studentOnly = !!sEl.checked;
    ui.bmnNews.page = Math.max(1, Number(page) || 1);
    ui.bmnNews.loading = true; ui.bmnNews.error = '';
    var seq = ++ui.bmnNews.reqSeq;
    refreshBmnDom();
    try {
      var res = await fetch('api.php?action=bmn_news&per_page=' + ui.bmnNews.perPage + '&page=' + ui.bmnNews.page + '&q=' + encodeURIComponent(ui.bmnNews.q) + (ui.bmnNews.studentOnly ? '&student=1' : ''));
      var json = await res.json();
      if (seq !== ui.bmnNews.reqSeq) return;
      if (!res.ok || !json.ok) throw new Error(json.error || 'خطا در دریافت اخبار');
      ui.bmnNews.data = json.data; ui.bmnNews.loadedOnce = true;
    } catch (ex) { if (seq === ui.bmnNews.reqSeq) ui.bmnNews.error = ex.message || 'خطا'; }
    finally { if (seq === ui.bmnNews.reqSeq) { ui.bmnNews.loading = false; refreshBmnDom(); } }
  }

  function refreshBmnDom() {
    var ws = document.getElementById('dashboard-workspace');
    if (ws && ui.currentTab === 'bmn_hub') { ws.innerHTML = renderBmnHub(); bindBmnKeys(); }
  }
  function bindBmnKeys() {
    var q1 = document.getElementById('admin-bmn-q');
    if (q1) q1.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fetchBmnDocs(1); } });
    var q2 = document.getElementById('admin-bmn-news-q');
    if (q2) q2.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fetchBmnNews(1); } });
  }

  function openBmnDocDrawer(docId) {
    var d = (docId && ui.bmn.data && Array.isArray(ui.bmn.data.items)) ? ui.bmn.data.items.find(function (x) { return String(x.id) === String(docId); }) : null;
    A.openDrawer(d ? 'ویرایش سند کاتالوگ بنیاد' : 'افزودن سند/بخشنامه جدید', 'ذخیره مستقیم در storage/bmn_catalog.json',
      '<form onsubmit="window.NukhbeAdminPro.submitBmnDoc(event)" class="space-y-3.5"><input id="dr-bd-id" type="hidden" value="' + esc(d ? d.id : '') + '" />' +
      fieldHtml('dr-bd-title', 'عنوان سند / بخشنامه', d ? d.title : '', 'text', 'required') +
      fieldHtml('dr-bd-url', 'لینک مستقیم فایل (PDF / XLSX)', d ? d.url : '', 'url', 'required dir="ltr" placeholder="https://bmn.ir/..."') +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-bd-cat', 'دسته‌بندی', d ? (d.category || '') : 'آیین‌نامه و شیوه‌نامه') + fieldHtml('dr-bd-tgt', 'مخاطب', d ? (d.target_group || '') : 'همه مخاطبان') + '</div>' +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-bd-ext', 'فرمت فایل', d ? (d.file_type || d.ext || 'pdf') : 'pdf') + fieldHtml('dr-bd-tier', 'سطح دانش‌آموزی (۰ تا ۴)', d ? (d.student_tier || 0) : 0, 'number', 'min="0" max="4"') + '</div>' +
      '<div><label class="block text-xs font-bold mb-1.5">خلاصه سند</label><textarea id="dr-bd-sum" rows="3" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(d ? (d.preview || d.summary || '') : '') + '</textarea></div>' +
      '<label class="flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="dr-bd-st" type="checkbox" ' + (d && d.is_student_domain ? 'checked' : '') + ' /><span>مرتبط با حوزه دانش‌آموزی</span></label>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره در کاتالوگ بنیاد</button></form>');
  }

  /* ---------------- MODULE 7: FULL-SITE CMS (6 SUB-TABS) ---------------- */
  function renderCms(s) {
    var subs = [
      { id: 'news', label: 'اخبار و فراخوان‌ها', count: (s.news || []).length },
      { id: 'faqs', label: 'سوالات متداول (FAQ)', count: (s.faqs || []).length },
      { id: 'regulations', label: 'آیین‌نامه‌های سایت', count: (s.regulations || []).length },
      { id: 'programs_bmn', label: 'برنامه‌های شاخص بنیاد', count: (s.bmnPrograms || []).length },
      { id: 'roadmap', label: 'نقشه راه ۴ گام', count: (s.roadmapSteps || []).length },
      { id: 'notifications', label: 'اعلان‌ها و هم‌تیمی‌یابی', count: (s.notifications || []).length }
    ];
    var body = '';

    if (ui.cmsSub === 'news') {
      var q = (ui.cmsSearch || '').toLowerCase();
      var list = (s.news || []).filter(function (n) {
        if (ui.cmsCat !== 'همه' && n.category !== ui.cmsCat) return false;
        if (q && ((n.title || '') + ' ' + (n.summary || '')).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      body = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">' +
        '<div class="flex flex-wrap items-center justify-between gap-3"><div class="flex flex-wrap items-center gap-2 flex-1">' +
        '<input id="cms-search-inp" type="search" value="' + esc(ui.cmsSearch) + '" oninput="window.NukhbeAdminPro.setCmsSearch(this.value)" placeholder="جستجو در اخبار..." class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs w-56" />' +
        ['همه', 'اطلاعیه فوری', 'فراخوان مسابقه', 'کارگاه', 'اخبار'].map(function (c) { return '<button type="button" onclick="window.NukhbeAdminPro.setCmsCat(\'' + c + '\')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ' + (ui.cmsCat === c ? 'bg-cyan-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300') + '">' + c + '</button>'; }).join('') + '</div>' +
        '<button type="button" onclick="window.NukhbeAdminPro.openNewsDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + ic('plus', 'w-4 h-4') + '<span>انتشار خبر</span></button></div>' +
        '<div class="space-y-3">' + (list.length ? list.map(function (n) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-xs">' +
            '<div class="flex items-center gap-3 min-w-0">' + (n.imageUrl ? '<img src="' + esc(n.imageUrl) + '" alt="" class="w-16 h-12 rounded-lg object-cover shrink-0 bg-slate-200" />' : '<div class="w-16 h-12 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">' + ic('image', 'w-5 h-5') + '</div>') + '<div class="min-w-0"><div class="flex items-center gap-2">' + (n.pinned ? '<span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold shrink-0">سنجاق</span>' : '') + '<strong class="truncate">' + esc(n.title) + '</strong></div><div class="text-[11px] text-slate-500 mt-0.5 truncate">' + esc(n.category + ' · ' + n.date) + '</div></div></div>' +
            '<div class="flex gap-1.5 shrink-0"><button type="button" onclick="window.NukhbeAdminPro.togglePin(\'' + esc(n.id) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">' + (n.pinned ? 'برداشتن سنجاق' : 'سنجاق') + '</button><button type="button" onclick="window.NukhbeAdminPro.openNewsDrawer(\'' + esc(n.id) + '\')" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button><button type="button" onclick="window.NukhbeAdminPro.deleteNews(\'' + esc(n.id) + '\')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div></div>';
        }).join('') : emptyBox('خبری یافت نشد.')) + '</div></div>';
    } else if (ui.cmsSub === 'faqs') {
      var faqs = s.faqs || [];
      body = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"><div class="flex justify-between items-center"><h3 class="text-sm font-extrabold">سوالات متداول صفحه اصلی (FAQ)</h3><button type="button" onclick="window.NukhbeAdminPro.openFaqDrawer(-1)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + ic('plus', 'w-4 h-4') + '<span>افزودن سوال</span></button></div>' +
        '<div class="space-y-2.5 text-xs">' + faqs.map(function (f, idx) {
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-3"><div class="space-y-1"><strong>' + esc(f.q) + '</strong><p class="text-slate-600 dark:text-slate-300 leading-6">' + esc(f.a) + '</p></div><div class="flex gap-1.5 shrink-0"><button type="button" onclick="window.NukhbeAdminPro.openFaqDrawer(' + idx + ')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button><button type="button" onclick="window.NukhbeAdminPro.deleteFaq(\'' + esc(f.id || '') + '\',' + idx + ')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div></div>';
        }).join('') + '</div></div>';
    } else if (ui.cmsSub === 'regulations') {
      var regs = s.regulations || [];
      body = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"><div class="flex justify-between items-center"><h3 class="text-sm font-extrabold">آیین‌نامه‌ها و شیوه‌نامه‌های نمایش‌داده‌شده در صفحه اصلی</h3><button type="button" onclick="window.NukhbeAdminPro.openRegDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + ic('plus', 'w-4 h-4') + '<span>افزودن آیین‌نامه</span></button></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">' + regs.map(function (rg) {
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3"><div class="space-y-1.5"><div class="flex justify-between"><span class="font-mono-tabular font-bold text-cyan-600">' + esc(rg.code || '') + '</span><span class="text-slate-400">' + esc(rg.updatedAt || '') + '</span></div><strong>' + esc(rg.title) + '</strong><p class="text-slate-500 leading-5">' + esc(rg.summary || '') + '</p></div><div class="flex justify-end gap-1.5"><button type="button" onclick="window.NukhbeAdminPro.openRegDrawer(\'' + esc(rg.id) + '\')" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button><button type="button" onclick="window.NukhbeAdminPro.deleteReg(\'' + esc(rg.id) + '\')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div></div>';
        }).join('') + '</div></div>';
    } else if (ui.cmsSub === 'programs_bmn') {
      var progs = s.bmnPrograms || [];
      body = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"><div class="flex justify-between items-center"><h3 class="text-sm font-extrabold">کارت‌های برنامه شاخص بنیاد در صفحه اصلی</h3><button type="button" onclick="window.NukhbeAdminPro.openBmnProgDrawer(null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + ic('plus', 'w-4 h-4') + '<span>افزودن کارت</span></button></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">' + progs.map(function (bp) {
          return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3"><div class="space-y-1.5"><span class="px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary dark:text-cyan-300 text-[10px] font-bold">' + esc(bp.badge || '') + '</span><div class="font-extrabold">' + esc(bp.title) + '</div><p class="text-slate-500 leading-5">' + esc(bp.summary || '') + '</p></div><div class="flex justify-end gap-1.5"><button type="button" onclick="window.NukhbeAdminPro.openBmnProgDrawer(\'' + esc(bp.id) + '\')" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">ویرایش</button><button type="button" onclick="window.NukhbeAdminPro.deleteBmnProg(\'' + esc(bp.id) + '\')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div></div>';
        }).join('') + '</div></div>';
    } else if (ui.cmsSub === 'roadmap') {
      var steps = s.roadmapSteps || [];
      var cur = steps.find(function (x) { return Number(x.step) === Number(ui.roadmapStep); }) || steps[0];
      body = '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5 text-xs">' +
        '<div class="flex flex-wrap gap-2">' + steps.map(function (st) {
          return '<button type="button" onclick="window.NukhbeAdminPro.setRoadmapStep(' + st.step + ')" class="px-4 py-2 rounded-xl font-bold cursor-pointer ' + (Number(st.step) === Number(cur.step) ? 'bg-brand-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300') + '">گام ' + faNum(st.step) + ': ' + esc(st.shortTitle) + '</button>';
        }).join('') + '</div>' +
        (cur ? '<form onsubmit="window.NukhbeAdminPro.submitRoadmapStep(event)" class="space-y-4"><input id="rm-step" type="hidden" value="' + cur.step + '" />' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' + fieldHtml('rm-title', 'عنوان کامل', cur.title, 'text', 'required') + fieldHtml('rm-short', 'عنوان کوتاه', cur.shortTitle) + fieldHtml('rm-dur', 'مدت زمان', cur.duration) + '</div>' +
          fieldHtml('rm-sub', 'زیرعنوان', cur.subtitle) +
          '<div><label class="block font-bold mb-1.5">شرح کامل</label><textarea id="rm-desc" rows="3" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">' + esc(cur.description) + '</textarea></div>' +
          '<div><label class="block font-bold mb-1.5">خروجی‌ها (هر مورد در یک خط)</label><textarea id="rm-deliv" rows="3" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">' + esc((cur.deliverables || []).join('\n')) + '</textarea></div>' +
          '<button type="submit" class="px-6 py-2.5 rounded-xl bg-brand-primary text-white font-bold cursor-pointer">ذخیره گام ' + faNum(cur.step) + '</button></form>' : '') + '</div>';
    } else {
      var rm = A.getRolesMeta();
      body = '<div class="space-y-6 text-xs"><div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
        '<form onsubmit="window.NukhbeAdminPro.submitBroadcast(event)" class="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5 h-fit"><h3 class="text-sm font-extrabold">ارسال اعلان هدفمند</h3>' +
        fieldHtml('bc-title', 'عنوان اعلان', '', 'text', 'required') +
        '<select id="bc-role" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"><option value="all">همه ذی‌نفعان</option><option value="student">دانش‌آموزان</option><option value="parent">خانواده‌ها</option><option value="school">مدارس</option><option value="mentor">منتورها</option><option value="industry">صنعت</option></select>' +
        '<textarea id="bc-msg" rows="3" required placeholder="متن اعلان..." class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"></textarea>' +
        '<button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">ارسال اعلان</button></form>' +
        '<div class="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"><h3 class="text-sm font-extrabold">اعلان‌های ارسال‌شده (' + faNum((s.notifications || []).length) + ')</h3>' +
        (s.notifications || []).map(function (n) {
          var tLbl = n.targetRole === 'all' ? 'همه' : ((rm[n.targetRole] && rm[n.targetRole].shortLabel) || n.targetRole);
          return '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex justify-between gap-3"><div><strong>' + esc(n.title) + '</strong> <span class="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/12 text-cyan-700">' + esc(tLbl) + '</span><p class="text-slate-500 mt-0.5">' + esc(n.message) + '</p></div><button type="button" onclick="window.NukhbeAdminPro.deleteNotif(\'' + esc(n.id) + '\')" class="text-rose-600 font-bold cursor-pointer shrink-0">حذف</button></div>';
        }).join('') + '</div></div>' +
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"><h3 class="text-sm font-extrabold">نظارت بر آگهی‌های هم‌تیمی‌یابی (' + faNum((s.matchmakingPosts || []).length) + ')</h3>' +
        (s.matchmakingPosts || []).map(function (mp) {
          return '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap justify-between gap-2"><div><strong>' + esc(mp.projectTopic) + '</strong><div class="text-slate-500">' + esc(mp.authorName + ' · نیازمند: ' + mp.neededRole) + '</div></div><button type="button" onclick="window.NukhbeAdminPro.deleteMatchPost(\'' + esc(mp.id) + '\')" class="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">حذف</button></div>';
        }).join('') + '</div></div>';
    }

    return '<div class="space-y-5"><div class="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">' + subs.map(function (st) {
      return '<button type="button" onclick="window.NukhbeAdminPro.setCmsSub(\'' + st.id + '\')" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ' + (ui.cmsSub === st.id ? 'bg-brand-primary text-white' : 'text-slate-600 dark:text-slate-300') + '"><span>' + st.label + '</span><span class="px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ' + (ui.cmsSub === st.id ? 'bg-white/20' : 'bg-slate-200/80 dark:bg-slate-700') + '">' + faNum(st.count) + '</span></button>';
    }).join('') + '</div>' + body + '</div>';
  }

  /* ---------------- MODULE 8: MEDIA LIBRARY & MULTI-UPLOAD ---------------- */
  function getMediaSource(f) {
    if (f && f.source) return f.source;
    return (f && f.url && f.url.indexOf('uploads/') === 0) ? 'uploads' : 'assets';
  }

  function renderMedia() {
    var m = ui.media, mf = ui.mediaFilter || 'all', mq = (ui.mediaSearch || '').toLowerCase();
    var selMap = ui.mediaSelected || {};
    var filtered = (m.files || []).filter(function (f) {
      var src = getMediaSource(f);
      if (mf === 'images' && !f.isImage) return false;
      if (mf === 'pdfs' && f.isImage) return false;
      if (mf === 'uploads' && src !== 'uploads') return false;
      if (mf === 'assets' && src !== 'assets') return false;
      if (mq && (f.name || '').toLowerCase().indexOf(mq) === -1) return false;
      return true;
    });
    var selectedUrls = Object.keys(selMap).filter(function (k) { return selMap[k]; });
    var cards = m.loading ? '<div class="col-span-full py-10 text-center text-xs text-slate-400">در حال بارگذاری فایل‌ها...</div>' :
      (filtered.length ? filtered.map(function (f) {
        var isSel = !!selMap[f.url];
        return '<div class="rounded-2xl bg-white dark:bg-slate-900 border overflow-hidden flex flex-col justify-between text-xs transition-all ' + (isSel ? 'border-rose-500 ring-2 ring-rose-500/30' : 'border-slate-200 dark:border-slate-800') + '">' +
          '<div class="relative h-36 bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden cursor-pointer" onclick="window.NukhbeAdminPro.previewMediaFile(\'' + esc(f.url) + '\',\'' + esc(f.name) + '\',' + (f.isImage ? 'true' : 'false') + ')">' +
          '<label onclick="event.stopPropagation()" class="absolute top-2 right-2 z-10 inline-flex items-center justify-center w-6 h-6 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-600 shadow cursor-pointer" title="انتخاب برای حذف دسته‌جمعی"><input type="checkbox" ' + (isSel ? 'checked' : '') + ' onchange="window.NukhbeAdminPro.toggleMediaSelect(\'' + esc(f.url) + '\',this.checked)" class="w-3.5 h-3.5 accent-rose-600 cursor-pointer" /></label>' +
          (f.isImage ? '<img src="' + esc(f.url) + '" alt="' + esc(f.name) + '" class="w-full h-full object-cover hover:scale-105 transition-transform" />' : (f.isVideo ? '<div class="text-center p-4"><div class="font-mono-tabular font-extrabold text-cyan-500 text-lg">VIDEO</div><div class="text-[10px] text-slate-400 mt-1 truncate max-w-[140px]">' + esc(f.name) + '</div></div>' : '<div class="text-center p-4"><div class="font-mono-tabular font-extrabold text-rose-500 text-lg">PDF</div><div class="text-[10px] text-slate-400 mt-1 truncate max-w-[140px]">' + esc(f.name) + '</div></div>')) + '</div>' +
          '<div class="p-3 space-y-2"><div class="font-bold truncate" title="' + esc(f.name) + '">' + esc(f.name) + '</div><div class="flex justify-between text-[10px] text-slate-500"><span>' + esc(f.group) + '</span><span class="tabular-nums">' + faNum(f.sizeKb) + ' KB</span></div>' +
          '<div class="flex gap-1.5"><button type="button" onclick="window.NukhbeAdminPro.copyUrl(\'' + esc(f.url) + '\')" class="flex-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold hover:bg-cyan-50 dark:hover:bg-cyan-950/40 cursor-pointer">کپی لینک</button>' +
          '<a href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold">باز</a>' +
          '<button type="button" onclick="window.NukhbeAdminPro.deleteMedia(\'' + esc(f.url) + '\',\'' + esc(f.name) + '\')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer">حذف</button></div></div></div>';
      }).join('') : '<div class="col-span-full">' + emptyBox('فایلی با این فیلتر یافت نشد.') + '</div>');

    return '<div class="space-y-5">' +
      '<div class="rounded-2xl bg-gradient-to-l from-slate-900 to-slate-800 text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-2 border-dashed border-cyan-500/40 transition-colors" ondragover="event.preventDefault();this.classList.add(\'border-cyan-300\')" ondragleave="this.classList.remove(\'border-cyan-300\')" ondrop="window.NukhbeAdminPro.handleMediaDrop(event,this)">' +
      '<div><h2 class="text-lg font-extrabold">کتابخانه رسانه، کشیدن و رها کردن (Drag &amp; Drop)</h2><p class="text-xs text-slate-300 mt-1">فایل‌ها را اینجا بکشید و رها کنید یا دکمه انتخاب را بزنید (JPG, PNG, WebP, GIF, PDF تا ۸MB و MP4/WebM) — فشرده‌سازی خودکار تصاویر فعال است</p></div>' +
      '<label class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0 transition-colors">' + ic('upload', 'w-4 h-4') + '<span>' + (m.uploading ? 'در حال آپلود...' : 'انتخاب و آپلود یک یا چند فایل') + '</span><input type="file" accept=".jpg,.jpeg,.png,.webp,.gif,.pdf" multiple class="hidden" onchange="window.NukhbeAdminPro.uploadMedia(this)" /></label></div>' +
      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">' +
      '<div class="flex flex-wrap gap-1.5">' + [['all','همه'],['images','تصاویر'],['pdfs','PDF'],['uploads','آپلودهای مدیریت'],['assets','پیش‌فرض سایت']].map(function (fp) {
        return '<button type="button" onclick="window.NukhbeAdminPro.setMediaFilter(\'' + fp[0] + '\')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ' + (mf === fp[0] ? 'bg-brand-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300') + '">' + fp[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="flex flex-wrap items-center gap-2">' +
      (filtered.length ? '<button type="button" onclick="window.NukhbeAdminPro.selectAllFilteredMedia()" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">انتخاب همه (' + faNum(filtered.length) + ')</button>' : '') +
      (selectedUrls.length ? '<button type="button" onclick="window.NukhbeAdminPro.clearMediaSelection()" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer">لغو انتخاب</button><button type="button" onclick="window.NukhbeAdminPro.deleteSelectedMedia()" class="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">حذف انتخاب‌شده‌ها (' + faNum(selectedUrls.length) + ')</button>' : '') +
      '<input id="media-search-inp" type="search" value="' + esc(ui.mediaSearch || '') + '" oninput="window.NukhbeAdminPro.setMediaSearch(this.value)" placeholder="جستجو در نام فایل..." class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs w-56" /></div></div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">' + cards + '</div></div>';
  }

  function previewMediaFile(url, name, isImg) {
    var isVid = /\.(mp4|webm)$/i.test(url || name || '');
    A.openDrawer('پیش‌نمایش فایل رسانه', name,
      '<div class="space-y-4 text-xs">' + (isImg ? '<div class="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"><img src="' + esc(url) + '" alt="' + esc(name) + '" class="w-full h-auto" /></div>' : (isVid ? '<div class="rounded-2xl overflow-hidden border border-slate-700 bg-black"><video src="' + esc(url) + '" controls class="w-full max-h-80"></video></div>' : '<div class="p-8 text-center rounded-2xl bg-slate-100 dark:bg-slate-800 font-bold">فایل PDF آماده دانلود و مشاهده است.</div>')) +
      '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 font-mono-tabular text-[11px] break-all" dir="ltr">' + esc(url) + '</div>' +
      '<div class="flex flex-wrap gap-2"><button type="button" onclick="window.NukhbeAdminPro.copyUrl(\'' + esc(url) + '\')" class="flex-1 py-2.5 rounded-xl bg-brand-primary text-white font-bold cursor-pointer">کپی لینک</button><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold">باز کردن</a><button type="button" onclick="window.NukhbeAdminPro.deleteMedia(\'' + esc(url) + '\',\'' + esc(name) + '\',true)" class="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer">حذف دائمی فایل</button></div></div>');
  }

  async function loadMedia() {
    ui.media.loading = true;
    var ws = document.getElementById('dashboard-workspace');
    if (ws && ui.currentTab === 'media') ws.innerHTML = renderMedia();
    try {
      var res = await fetch('api.php?action=list_media');
      var json = await res.json();
      if (json.ok && Array.isArray(json.files)) ui.media.files = json.files;
      ui.media.loadedOnce = true;
    } catch (ex) { window.showToast('خطا در بارگذاری فایل‌ها', 'warning'); }
    finally {
      ui.media.loading = false;
      var ws2 = document.getElementById('dashboard-workspace');
      if (ws2 && ui.currentTab === 'media') ws2.innerHTML = renderMedia();
    }
  }

  async function uploadMedia(input) {
    var files = input && input.files;
    if (!files || !files.length) return;
    ui.media.uploading = true;
    var ws = document.getElementById('dashboard-workspace');
    if (ws && ui.currentTab === 'media') ws.innerHTML = renderMedia();
    try {
      var fd = new FormData();
      fd.append('action', 'admin_upload_media');
      fd.append('csrfToken', (A.getS().csrfToken) || '');
      for (var i = 0; i < files.length; i++) fd.append('files[]', files[i]);
      var res = await fetch('api.php', { method: 'POST', headers: { 'X-CSRF-Token': (A.getS().csrfToken) || '' }, body: fd });
      var json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'خطا در آپلود فایل');
      if (Array.isArray(json.files)) { ui.media.files = json.files; ui.media.loadedOnce = true; }
      if (json.state) window.NUKHBE_DATA.state = json.state;
      window.showToast(json.toast || 'فایل‌ها آپلود شدند.', 'success');
    } catch (ex) { window.showToast(ex.message || 'خطا در آپلود', 'warning'); }
    finally {
      ui.media.uploading = false;
      input.value = '';
      var ws2 = document.getElementById('dashboard-workspace');
      if (ws2 && ui.currentTab === 'media') ws2.innerHTML = renderMedia();
    }
  }

  /* ---------------- MODULE 10: VARIABLES, THEME STUDIO & QUOTES CRUD ---------------- */
  function renderVariables(s) {
    var cfg = s.siteConfig, ct = cfg.contact || {}, quotes = cfg.quotes || [];
    var qEdit = quotes.find(function (q) { return q.id === ui.editingQuoteId; }) || quotes[0];
    return '<div class="space-y-6 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-xl font-extrabold">تنظیمات سایت و استودیو تم</h2><p class="text-slate-500 mt-1">تمامی تغییرات به‌صورت زنده روی صفحه اصلی اعمال می‌شوند</p></div><a href="index.html" target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold">پیش‌نمایش سایت ↗</a></div>' +
      '<form onsubmit="window.NukhbeAdminPro.saveSiteConfig(event)" class="space-y-6">' +
      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"><h3 class="text-sm font-extrabold">پالت‌های آماده برند</h3><div class="grid grid-cols-2 lg:grid-cols-4 gap-3">' + THEME_PRESETS.map(function (pr) {
        return '<button type="button" onclick="window.NukhbeAdminPro.applyThemePreset(\'' + pr.id + '\')" class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500 text-right space-y-2 cursor-pointer"><div class="flex gap-1.5"><span class="w-5 h-5 rounded-md" style="background:' + pr.primary + '"></span><span class="w-5 h-5 rounded-md" style="background:' + pr.accent + '"></span><span class="w-5 h-5 rounded-md" style="background:' + pr.gold + '"></span></div><div class="font-bold">' + esc(pr.name) + '</div></button>';
      }).join('') + '</div><div class="grid grid-cols-3 gap-4"><div><label class="block font-bold mb-1">رنگ اصلی</label><input id="cfg-primaryColor" type="color" value="' + esc(cfg.primaryColor) + '" class="w-full h-11 rounded-xl cursor-pointer" /></div><div><label class="block font-bold mb-1">رنگ تاکیدی</label><input id="cfg-accentColor" type="color" value="' + esc(cfg.accentColor) + '" class="w-full h-11 rounded-xl cursor-pointer" /></div><div><label class="block font-bold mb-1">رنگ طلایی</label><input id="cfg-goldColor" type="color" value="' + esc(cfg.goldColor) + '" class="w-full h-11 rounded-xl cursor-pointer" /></div></div></div>' +
      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"><h3 class="text-sm font-extrabold">هویت سامانه، لوگو، تصویر کاور و آمار صفحه اول</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-4">' + fieldHtml('cfg-siteTitle', 'عنوان سامانه', cfg.siteTitle) + fieldHtml('cfg-orgSubtitle', 'زیرعنوان سازمانی', cfg.organizationSubtitle) + fieldHtml('cfg-academicYear', 'سال تحصیلی', cfg.academicYear) + fieldHtml('cfg-heroBadge', 'نشان بالای Hero', cfg.heroBadge) + '</div>' + fieldHtml('cfg-heroHeadline', 'تیتر اصلی Hero', cfg.heroHeadline) + '<textarea id="cfg-heroSubtitle" rows="2" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">' + esc(cfg.heroSubtitle) + '</textarea>' +
      '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' + A.imageUploaderHtml('cfg-logoUrl', 'لوگوی اختصاصی سایت (هدر و برند)', cfg.logoUrl || '') + A.imageUploaderHtml('cfg-heroImageUrl', 'تصویر کاور سفارشی پس‌زمینه Hero (اختیاری)', cfg.heroImageUrl || '') + A.imageUploaderHtml('cfg-teaserImageUrl', 'تصویر اختصاصی پنجره تیزر (لندینگ)', cfg.teaserImageUrl || '') + '</div>' +
      fieldHtml('cfg-videoUrl', 'لینک ویدیوی تیزر (اختیاری)', cfg.showcaseVideoUrl || '', 'url', 'dir="ltr"') + '<div class="grid grid-cols-2 md:grid-cols-4 gap-3">' + fieldHtml('cfg-stat-students', 'دانش‌آموزان', cfg.stats.studentsCovered, 'number') + fieldHtml('cfg-stat-prototypes', 'نمونه‌ها', cfg.stats.prototypesBuilt, 'number') + fieldHtml('cfg-stat-mentors', 'منتورها', cfg.stats.universityMentors, 'number') + fieldHtml('cfg-stat-labs', 'آزمایشگاه و کیت', cfg.stats.sharedLabsAndKits, 'number') + '</div></div>' +
      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6"><div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"><h3 class="text-sm font-extrabold">نوار اطلاعیه و حالت نگهداری</h3><label class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer"><span>نوار اطلاعیه فعال</span><input id="cfg-topBarEnabled" type="checkbox" ' + (cfg.topBarEnabled ? 'checked' : '') + ' /></label><div class="grid grid-cols-2 gap-2.5">' + fieldHtml('cfg-topBarBadge', 'برچسب', cfg.topBarBadge || '') + fieldHtml('cfg-topBarCtaLabel', 'دکمه', cfg.topBarCtaLabel || '') + '</div>' + fieldHtml('cfg-topBarText', 'متن نوار', cfg.topBarText || '') + fieldHtml('cfg-topBarCtaHref', 'لینک دکمه', cfg.topBarCtaHref || '#subgroups', 'text', 'dir="ltr"') + '<label class="flex items-center justify-between p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 cursor-pointer"><span>بنر حالت نگهداری</span><input id="cfg-maintenanceEnabled" type="checkbox" ' + (cfg.maintenanceBannerEnabled ? 'checked' : '') + ' /></label>' + fieldHtml('cfg-maintenanceText', 'متن بنر نگهداری', cfg.maintenanceBannerText || '') + '</div>' +
      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"><h3 class="text-sm font-extrabold">اطلاعات تماس دبیرخانه</h3>' + fieldHtml('cfg-contact-address', 'نشانی', ct.address || '') + fieldHtml('cfg-contact-phone', 'تلفن', ct.phone || '') + fieldHtml('cfg-contact-email', 'ایمیل', ct.email || '', 'email', 'dir="ltr"') + fieldHtml('cfg-contact-hours', 'ساعات پاسخ‌گویی', ct.officeHours || '') + '</div></div>' +
      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6"><div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"><h3 class="text-sm font-extrabold">شبکه‌های اجتماعی رسمی و نقشه دبیرخانه</h3>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
      fieldHtml('cfg-soc-shad', 'کانال شاد', (cfg.socialLinks && cfg.socialLinks.shad) || '', 'url', 'dir="ltr"') +
      fieldHtml('cfg-soc-eitaa', 'کانال ایتا', (cfg.socialLinks && cfg.socialLinks.eitaa) || '', 'url', 'dir="ltr"') +
      fieldHtml('cfg-soc-rubika', 'کانال روبیکا', (cfg.socialLinks && cfg.socialLinks.rubika) || '', 'url', 'dir="ltr"') +
      fieldHtml('cfg-soc-bale', 'کانال بله', (cfg.socialLinks && cfg.socialLinks.bale) || '', 'url', 'dir="ltr"') +
      fieldHtml('cfg-soc-aparat', 'کانال آپارات', (cfg.socialLinks && cfg.socialLinks.aparat) || '', 'url', 'dir="ltr"') +
      fieldHtml('cfg-soc-telegram', 'کانال تلگرام', (cfg.socialLinks && cfg.socialLinks.telegram) || '', 'url', 'dir="ltr"') +
      '</div>' + fieldHtml('cfg-soc-mapUrl', 'لینک موقعیت مکانی روی نقشه (نشان / بلد / گوگل‌مپ)', (cfg.socialLinks && cfg.socialLinks.mapUrl) || '', 'url', 'dir="ltr"') + '</div>' +
      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"><h3 class="text-sm font-extrabold">اطلاع‌رسانی ایمیلی دبیرخانه</h3><p class="text-[11px] text-slate-500">ارسال خودکار ایمیل هنگام ثبت درخواست جدید در میز خدمت و پاسخ ادمین (نیازمند فعال بودن mail() روی هاست cPanel)</p>' +
      '<label class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer"><span>فعال‌سازی ارسال ایمیل اطلاع‌رسانی</span><input id="cfg-mail-enabled" type="checkbox" ' + (cfg.emailNotifications && cfg.emailNotifications.enabled ? 'checked' : '') + ' /></label>' +
      fieldHtml('cfg-mail-admin', 'ایمیل دریافت اعلان‌های دبیرخانه', (cfg.emailNotifications && cfg.emailNotifications.adminEmail) || '', 'email', 'dir="ltr"') +
      fieldHtml('cfg-mail-from', 'ایمیل فرستنده (From)', (cfg.emailNotifications && cfg.emailNotifications.fromEmail) || '', 'email', 'dir="ltr"') + '</div></div>' +
      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"><h3 class="text-sm font-extrabold">نمایش ۱۲ بخش و کلیدهای عملیاتی</h3><div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' + [['showTechShowcase','تیزر فناوری'],['showQuotes','سخنان راهبردی'],['showRoadmap','نقشه راه'],['showSubgroups','زیرگروه‌ها'],['showEvents','رویدادها'],['showShowcase','ویترین تیم‌ها'],['showExhibition','نمایشگاه مجازی'],['showTeamHub','هم‌تیمی‌یابی'],['showChallenges','چالش‌ها'],['showBmnEcosystem','اکوسیستم بنیاد'],['showStakeholders','ذی‌نفعان'],['showNews','اخبار']].map(function (sec) { return '<label class="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer"><input id="cfg-sec-' + sec[0] + '" type="checkbox" ' + (cfg.sections[sec[0]] !== false ? 'checked' : '') + ' /><span>' + sec[1] + '</span></label>'; }).join('') + '</div><div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' + [['enableStudentRegistration','ثبت‌نام دانش‌آموز'],['enableLabBooking','رزرو آزمایشگاه/GPU'],['enableIndustryChallengeSubmission','ثبت چالش صنعتی']].map(function (tg) { return '<label class="flex items-center gap-2 p-2.5 rounded-xl bg-cyan-50/70 dark:bg-cyan-950/25 font-bold cursor-pointer"><input id="cfg-tog-' + tg[0] + '" type="checkbox" ' + (cfg.toggles[tg[0]] ? 'checked' : '') + ' /><span>' + tg[1] + '</span></label>'; }).join('') + '</div><div class="flex justify-end"><button type="submit" class="px-8 py-3 rounded-xl bg-brand-primary text-white text-sm font-extrabold cursor-pointer">ذخیره زنده تنظیمات</button></div></div></form>' +
      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"><div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-sm font-extrabold">مدیریت نقل‌قول‌های راهبردی (' + faNum(quotes.length) + ')</h3><div class="flex gap-2"><select onchange="window.NukhbeAdminPro.selectQuote(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">' + quotes.map(function (q) { return '<option value="' + esc(q.id) + '" ' + (qEdit && q.id === qEdit.id ? 'selected' : '') + '>' + esc(q.speaker) + '</option>'; }).join('') + '</select><button type="button" onclick="window.NukhbeAdminPro.openAddQuoteDrawer()" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">+ نقل‌قول جدید</button>' + (qEdit && quotes.length > 1 ? '<button type="button" onclick="window.NukhbeAdminPro.deleteQuote(\'' + esc(qEdit.id) + '\')" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold cursor-pointer">حذف</button>' : '') + '</div></div>' +
      (qEdit ? '<form onsubmit="window.NukhbeAdminPro.saveQuote(event)" class="space-y-3"><div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' + fieldHtml('q-speaker', 'گوینده', qEdit.speaker) + fieldHtml('q-role', 'سمت', qEdit.role) + fieldHtml('q-date', 'تاریخ', qEdit.date) + '</div>' + fieldHtml('q-topic', 'محور', qEdit.focusTopic) + '<textarea id="q-text" rows="2" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">' + esc(qEdit.quote) + '</textarea>' + A.imageUploaderHtml('q-avatar', 'تصویر گوینده (اختیاری)', qEdit.avatarUrl || '') + '<button type="submit" class="px-6 py-2.5 rounded-xl bg-brand-primary text-white font-bold cursor-pointer">ذخیره نقل‌قول</button></form>' : '') + '</div></div>';
  }

  /* ---------------- MODULE 11: SECURITY, DIAGNOSTICS & INQUIRIES ---------------- */
  function renderSecurity(s) {
    var sec = s.security || {}, diag = A.getDiag(), secScore = A.calcSecurityScore(s), exts = diag.extensions || {};
    var inqs = (s.inquiries || []).filter(function (inq) {
      if (ui.inqFilter !== 'همه' && inq.status !== ui.inqFilter) return false;
      var q = (ui.inqSearch || '').toLowerCase();
      if (q && ((inq.senderName || '') + ' ' + (inq.subject || '') + ' ' + (inq.trackingCode || '')).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    return '<div class="space-y-6 text-xs"><div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
      '<form onsubmit="window.saveAdminPasscode(event)" class="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"><div class="flex justify-between"><h3 class="text-sm font-extrabold">قفل رمز ادمین (Bcrypt)</h3>' + statusBadge(sec.adminPasscodeEnabled ? 'فعال' : 'حالت دمو') + '</div>' + fieldHtml('sec-pass1', 'رمز جدید (حداقل ۸ کاراکتر)', '', 'password', 'dir="ltr"') + fieldHtml('sec-pass2', 'تکرار رمز', '', 'password', 'dir="ltr"') + '<div class="flex gap-2"><button type="submit" class="flex-1 py-2.5 rounded-xl bg-brand-primary text-white font-bold cursor-pointer">ثبت رمز</button>' + (sec.adminPasscodeEnabled ? '<button type="button" onclick="window.disableAdminPass()" class="px-3 py-2.5 rounded-xl border border-rose-300 text-rose-600 font-bold cursor-pointer">حذف</button>' : '') + '</div></form>' +
      '<div class="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"><div class="flex justify-between"><h3 class="text-sm font-extrabold">سیاست‌های نشست</h3><strong class="tabular-nums ' + (secScore >= 80 ? 'text-emerald-600' : 'text-amber-600') + '">' + faNum(secScore) + '٪</strong></div><div class="grid grid-cols-3 gap-2">' + [15,30,60].map(function (m) { return '<button type="button" onclick="window.setSessionTimeout(' + m + ')" class="py-2 rounded-xl border font-bold cursor-pointer ' + (sec.sessionTimeoutMinutes === m ? 'bg-brand-primary text-white border-brand-primary' : 'border-slate-300 dark:border-slate-700') + '">' + faNum(m) + ' دقیقه</button>'; }).join('') + '</div><label class="flex justify-between p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 cursor-pointer"><span>حالت دمو (ورود بدون رمز برای نقش‌های غیرادمین)</span><input type="checkbox" ' + (sec.demoModeEnabled !== false ? 'checked' : '') + ' onchange="window.NukhbeAdminPro.toggleDemoMode(this.checked)" /></label><label class="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer"><span>محدودیت نرخ (Rate Limit)</span><input type="checkbox" ' + (sec.rateLimitEnabled ? 'checked' : '') + ' onchange="window.toggleSecFlag(\'rateLimitEnabled\', this.checked)" /></label><label class="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer"><span>اعتبارسنجی سخت لینک‌ها</span><input type="checkbox" ' + (sec.strictUrlValidation ? 'checked' : '') + ' onchange="window.toggleSecFlag(\'strictUrlValidation\', this.checked)" /></label></div>' +
      '<div class="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"><h3 class="text-sm font-extrabold flex items-center gap-2">' + ic('server', 'w-4 h-4 text-cyan-500') + '<span>تشخیص سرور و پشتیبان‌گیری</span></h3><div class="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300"><div>PHP: <strong class="font-mono-tabular">' + esc(diag.phpVersion || '—') + '</strong></div><div>RAM: <strong class="font-mono-tabular">' + faNum(diag.memoryUsageMb || 0) + ' MB</strong></div><div>data.json: <strong class="font-mono-tabular">' + faNum(diag.dataFileKb || 0) + ' KB</strong></div><div>bmn: <strong class="font-mono-tabular">' + faNum(diag.bmnCatalogKb || 0) + ' KB</strong></div><div>uploads: <strong class="font-mono-tabular">' + faNum(diag.uploadsCount || 0) + ' (' + faNum(diag.uploadsSizeKb || 0) + 'KB)</strong></div><div>IP: <strong class="font-mono-tabular">' + esc(diag.clientIp || '—') + '</strong></div></div>' +
      '<div class="flex flex-wrap gap-1.5 pt-1">' + ['mbstring','pdo_mysql','json','fileinfo'].map(function (k) { return '<span class="px-2 py-0.5 rounded-md text-[10px] font-mono-tabular font-bold ' + (exts[k] ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-slate-200 text-slate-500') + '">' + k + (exts[k] ? ' ✓' : '') + '</span>'; }).join('') + '</div>' +
      '<div class="grid grid-cols-2 gap-2 pt-1"><a href="api.php?action=export_backup_json" class="text-center py-2 rounded-xl bg-cyan-600 text-white font-bold">دانلود بکاپ</a><label class="text-center py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold cursor-pointer">بازیابی JSON<input type="file" accept=".json,application/json" class="hidden" onchange="window.NukhbeAdminPro.restoreBackupFile(this)" /></label></div><button type="button" onclick="window.adminResetData()" class="w-full py-2 rounded-xl border border-rose-300 text-rose-600 font-bold cursor-pointer">بازنشانی کارخانه</button></div></div>' +

      '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"><div class="flex flex-wrap items-center justify-between gap-3"><h3 class="text-base font-extrabold">میز خدمت دبیرخانه (' + faNum(inqs.length) + ')</h3><div class="flex flex-wrap gap-2"><a href="api.php?action=export_entity_csv&entity=inquiries" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold">CSV</a><input id="inq-search-inp" type="search" value="' + esc(ui.inqSearch) + '" oninput="window.NukhbeAdminPro.setInqSearch(this.value)" placeholder="جستجو..." class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 w-44" />' + ['همه','جدید','بررسی شده'].map(function (st) { return '<button type="button" onclick="window.NukhbeAdminPro.setInqFilter(\'' + st + '\')" class="px-3 py-1.5 rounded-lg font-bold cursor-pointer ' + (ui.inqFilter === st ? 'bg-brand-primary text-white' : 'bg-slate-100 dark:bg-slate-800') + '">' + st + '</button>'; }).join('') + '</div></div>' +
      (inqs.length ? inqs.map(function (inq) {
        return '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3"><div class="flex flex-wrap justify-between gap-2"><div class="space-y-1"><div class="flex gap-2 items-center">' + (inq.trackingCode ? '<span class="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 font-mono-tabular font-bold">' + esc(inq.trackingCode) + '</span>' : '') + '<strong>' + esc(inq.senderName) + '</strong><span class="text-slate-500">' + esc(inq.senderRole + ' · ' + inq.contactInfo) + '</span></div><div class="text-sm font-extrabold">' + esc(inq.subject) + '</div><p class="text-slate-600 dark:text-slate-300 leading-6">' + esc(inq.message) + '</p>' + (inq.attachmentUrl ? '<a href="' + esc(inq.attachmentUrl) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 mt-1 px-2.5 py-1 rounded-lg bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 text-[11px] font-bold hover:underline">📎 مشاهده پیوست: ' + esc(inq.attachmentName || 'فایل') + ' ↗</a>' : '') + '</div><div class="flex items-center gap-2">' + statusBadge(inq.status) + '<button type="button" onclick="window.NukhbeAdminPro.deleteInquiry(\'' + esc(inq.id) + '\')" class="p-1.5 rounded-lg text-rose-600 cursor-pointer" aria-label="حذف">' + ic('trash-2', 'w-4 h-4') + '</button></div></div>' +
          (inq.adminReply ? '<div class="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-wrap justify-between gap-2"><span><strong>پاسخ:</strong> ' + esc(inq.adminReply) + '</span>' + (inq.status === 'بررسی شده' ? '<button type="button" onclick="window.NukhbeAdminPro.reopenInquiry(\'' + esc(inq.id) + '\')" class="text-cyan-600 font-bold cursor-pointer">بازگشایی</button>' : '') + '</div>' : '') +
          (inq.status === 'جدید' ? '<div class="space-y-2"><div class="flex flex-wrap gap-1.5">' + QUICK_REPLIES.map(function (qr, i) { return '<button type="button" onclick="window.NukhbeAdminPro.fillQuickReply(\'' + esc(inq.id) + '\',' + i + ')" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer">قالب ' + faNum(i + 1) + '</button>'; }).join('') + '</div><div class="flex gap-2"><input id="inq-reply-' + esc(inq.id) + '" type="text" placeholder="پاسخ رسمی..." class="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" /><button type="button" onclick="window.markInquiryDone(\'' + esc(inq.id) + '\')" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">ثبت پاسخ</button></div></div>' : '') + '</div>';
      }).join('') : emptyBox('پیامی یافت نشد.')) + '</div></div>';
  }

  /* ---------------- MODULE 12: AUDIT LOGS ---------------- */
  function renderAudit(s) {
    var logs = s.auditLogs || [], cats = ['همه', 'تنظیمات', 'اخبار و اعلان', 'تأیید و تطبیق', 'کاربران', 'امنیت و دسترسی'], counts = {};
    logs.forEach(function (l) { counts[l.category] = (counts[l.category] || 0) + 1; });
    var q = (ui.auditSearch || '').toLowerCase();
    var filtered = logs.filter(function (l) {
      if (ui.auditFilter !== 'همه' && l.category !== ui.auditFilter) return false;
      if (q && ((l.action || '') + ' ' + (l.detail || '') + ' ' + (l.actor || '')).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    return '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-base font-extrabold">گزارش وقایع سیستم (Audit Log)</h2><p class="text-slate-500 mt-0.5">' + faNum(logs.length) + ' رویداد ثبت‌شده</p></div><div class="flex gap-2"><a href="api.php?action=export_audit_csv" class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold">CSV</a><button type="button" onclick="window.NukhbeAdminPro.clearAudit()" class="px-3.5 py-2 rounded-xl border border-rose-300 text-rose-600 font-bold cursor-pointer">پاک‌سازی تاریخچه</button></div></div>' +
      '<div class="flex flex-wrap items-center gap-2"><input id="audit-search-inp" type="search" value="' + esc(ui.auditSearch) + '" oninput="window.NukhbeAdminPro.setAuditSearch(this.value)" placeholder="جستجو در رویدادها..." class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 w-60" />' +
      cats.map(function (c) { return '<button type="button" onclick="window.NukhbeAdminPro.setAuditFilter(\'' + c + '\')" class="px-3 py-1.5 rounded-lg font-bold cursor-pointer ' + (ui.auditFilter === c ? 'bg-brand-primary text-white' : 'bg-slate-100 dark:bg-slate-800') + '">' + c + ' (' + faNum(c === 'همه' ? logs.length : (counts[c] || 0)) + ')</button>'; }).join('') + '</div>' +
      '<div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"><table class="w-full text-xs text-right min-w-[740px]"><thead class="bg-slate-100 dark:bg-slate-800/80"><tr><th class="px-4 py-3">زمان</th><th class="px-4 py-3">دسته</th><th class="px-4 py-3">عملیات</th><th class="px-4 py-3">جزئیات</th><th class="px-4 py-3">عامل</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-800">' +
      (filtered.length ? filtered.map(function (l) { return '<tr><td class="px-4 py-2.5 tabular-nums text-slate-500 whitespace-nowrap">' + esc(l.timestamp) + '</td><td class="px-4 py-2.5"><span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-bold text-[10px]">' + esc(l.category) + '</span></td><td class="px-4 py-2.5 font-bold">' + esc(l.action) + '</td><td class="px-4 py-2.5 text-slate-600 dark:text-slate-300">' + esc(l.detail) + '</td><td class="px-4 py-2.5 text-slate-500 whitespace-nowrap">' + esc(l.actor) + '</td></tr>'; }).join('') : '<tr><td colspan="5" class="px-4 py-8 text-center text-slate-400">رویدادی یافت نشد.</td></tr>') + '</tbody></table></div></div>';
  }

  /* ---------------- EXTENDED DRAWERS ---------------- */
  function openNewsDrawer(newsId) {
    var n = newsId ? (A.getS().news || []).find(function (x) { return x.id === newsId; }) : null;
    A.openDrawer(n ? 'ویرایش خبر' : 'انتشار خبر جدید', 'نمایش زنده در صفحه اصلی',
      '<form onsubmit="window.NukhbeAdminPro.submitNews(event)" class="space-y-3.5"><input id="dr-nw-id" type="hidden" value="' + esc(n ? n.id : '') + '" />' +
      '<div class="flex justify-end"><button type="button" onclick="window.NukhbeAdminPro.aiDraftNews()" class="px-3 py-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 text-xs font-bold cursor-pointer">پیش‌نویس هوشمند</button></div>' +
      fieldHtml('dr-nw-title', 'عنوان خبر', n ? n.title : '', 'text', 'required') +
      '<div><label class="block text-xs font-bold mb-1.5">دسته</label><select id="dr-nw-cat" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + ['اطلاعیه فوری','فراخوان مسابقه','کارگاه','اخبار'].map(function (c) { return '<option value="' + c + '" ' + (n && n.category === c ? 'selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      A.imageUploaderHtml('dr-nw-img', 'تصویر شاخص خبر', n ? (n.imageUrl || '') : '') +
      A.galleryUploaderHtml('dr-nw-gallery', 'گالری تصاویر پیوست خبر', n ? (n.gallery || []) : []) +
      '<div><label class="block text-xs font-bold mb-1.5">خلاصه</label><textarea id="dr-nw-summary" rows="2" required class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(n ? n.summary : '') + '</textarea></div>' +
      '<div><label class="block text-xs font-bold mb-1.5">متن کامل</label><textarea id="dr-nw-content" rows="4" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(n ? n.content : '') + '</textarea></div>' +
      '<label class="flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="dr-nw-pinned" type="checkbox" ' + (n && n.pinned ? 'checked' : '') + ' /><span>سنجاق شدن</span></label>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">' + (n ? 'ذخیره ویرایش' : 'انتشار') + '</button></form>');
  }

  function openFaqDrawer(idx) {
    var f = idx >= 0 ? ((A.getS().faqs || [])[idx] || null) : null;
    A.openDrawer(f ? 'ویرایش سوال متداول' : 'افزودن سوال متداول', 'همگام با بخش FAQ صفحه اصلی',
      '<form onsubmit="window.NukhbeAdminPro.submitFaq(event)" class="space-y-4"><input id="dr-fq-id" type="hidden" value="' + esc(f && f.id ? f.id : '') + '" />' +
      fieldHtml('dr-fq-q', 'متن سوال', f ? f.q : '', 'text', 'required') +
      '<div><label class="block text-xs font-bold mb-1.5">پاسخ کامل</label><textarea id="dr-fq-a" rows="4" required class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(f ? f.a : '') + '</textarea></div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره</button></form>');
  }

  function openRegDrawer(id) {
    var rg = id ? (A.getS().regulations || []).find(function (x) { return x.id === id; }) : null;
    A.openDrawer(rg ? 'ویرایش آیین‌نامه' : 'افزودن آیین‌نامه جدید', 'نمایش در بخش اکوسیستم بنیاد صفحه اصلی',
      '<form onsubmit="window.NukhbeAdminPro.submitReg(event)" class="space-y-3.5"><input id="dr-rg-id" type="hidden" value="' + esc(rg ? rg.id : '') + '" />' +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-rg-code', 'کد سند', rg ? rg.code : 'SH-1405-05') + fieldHtml('dr-rg-date', 'تاریخ به‌روزرسانی', rg ? rg.updatedAt : 'بهار ۱۴۰۵') + '</div>' +
      fieldHtml('dr-rg-title', 'عنوان آیین‌نامه / شیوه‌نامه', rg ? rg.title : '', 'text', 'required') +
      fieldHtml('dr-rg-cat', 'دسته‌بندی', rg ? rg.category : 'استعدادیابی و مدارس') +
      '<div><label class="block text-xs font-bold mb-1.5">خلاصه</label><textarea id="dr-rg-sum" rows="3" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(rg ? rg.summary : '') + '</textarea></div>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره</button></form>');
  }

  function openBmnProgDrawer(id) {
    var bp = id ? (A.getS().bmnPrograms || []).find(function (x) { return x.id === id; }) : null;
    A.openDrawer(bp ? 'ویرایش برنامه شاخص بنیاد' : 'افزودن کارت برنامه شاخص', 'نمایش در صفحه اصلی',
      '<form onsubmit="window.NukhbeAdminPro.submitBmnProg(event)" class="space-y-3.5"><input id="dr-bp-id" type="hidden" value="' + esc(bp ? bp.id : '') + '" />' +
      fieldHtml('dr-bp-badge', 'برچسب', bp ? bp.badge : 'برنامه ملی') +
      fieldHtml('dr-bp-title', 'عنوان برنامه', bp ? bp.title : '', 'text', 'required') +
      '<div><label class="block text-xs font-bold mb-1.5">توضیح کوتاه</label><textarea id="dr-bp-sum" rows="3" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">' + esc(bp ? bp.summary : '') + '</textarea></div>' +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-bp-lbl', 'متن دکمه', bp ? bp.portalLabel : 'مشاهده') + fieldHtml('dr-bp-url', 'لینک', bp ? bp.portalUrl : 'https://www.bmn.ir', 'text', 'dir="ltr"') + '</div>' +
      A.imageUploaderHtml('dr-bp-img', 'تصویر کارت برنامه (اختیاری)', bp ? (bp.imageUrl || '') : '') +
      '<label class="flex items-center gap-2 text-xs font-bold cursor-pointer"><input id="dr-bp-ext" type="checkbox" ' + (bp && bp.external ? 'checked' : '') + ' /><span>باز شدن در تب جدید (لینک خارجی)</span></label>' +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">ذخیره</button></form>');
  }

  function openAddQuoteDrawer() {
    A.openDrawer('افزودن نقل‌قول راهبردی جدید', 'نمایش در اسلایدر سخنان صفحه اصلی',
      '<form onsubmit="window.NukhbeAdminPro.submitAddQuote(event)" class="space-y-3.5">' +
      fieldHtml('dr-nq-speaker', 'نام گوینده', '', 'text', 'required') +
      fieldHtml('dr-nq-role', 'سمت / مقام', '') +
      '<div class="grid grid-cols-2 gap-3">' + fieldHtml('dr-nq-date', 'تاریخ', '۱۴۰۵/۰۱/۲۵') + fieldHtml('dr-nq-topic', 'محور موضوعی', '') + '</div>' +
      '<div><label class="block text-xs font-bold mb-1.5">متن نقل‌قول</label><textarea id="dr-nq-text" rows="3" required class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"></textarea></div>' +
      A.imageUploaderHtml('dr-nq-avatar', 'تصویر گوینده (اختیاری)', '') +
      '<button type="submit" class="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold cursor-pointer">افزودن نقل‌قول</button></form>');
  }

  /* ---------------- REGISTER MODULES & METHODS ---------------- */
  A.registerModule('exhibition', renderExhibition);
  A.registerModule('bmn_hub', renderBmnHub, function () { bindBmnKeys(); if (ui.bmnSub === 'docs' && !ui.bmn.loadedOnce && !ui.bmn.loading) fetchBmnDocs(1); if (ui.bmnSub === 'news' && !ui.bmnNews.loadedOnce && !ui.bmnNews.loading) fetchBmnNews(1); });
  A.registerModule('cms', renderCms);
  A.registerModule('media', renderMedia, function () { if (!ui.media.loadedOnce && !ui.media.loading) loadMedia(); });
  A.registerModule('variables', renderVariables);
  A.registerModule('security', renderSecurity);
  A.registerModule('audit', renderAudit);

  Object.assign(A, {
    setExhSub: function (id) { ui.exhSub = id; A.rerender(); },
    setExhCat: function (c) { ui.exhCat = c; A.rerender(); },
    setExhSearch: function (v) { ui.exhSearch = v; A.rerender(); },
    openExhibitionDrawer: openExhibitionDrawer,
    openTechChapterDrawer: openTechChapterDrawer,
    setMediaFilter: function (f) { ui.mediaFilter = f; A.rerender(); },
    setMediaSearch: function (v) { ui.mediaSearch = v; A.rerender(); },
    previewMediaFile: previewMediaFile,
    submitExhibition: function (e) { e.preventDefault(); return A.runApi('admin_save_exhibition_item', { item: { id: document.getElementById('dr-ex-id').value, boothCode: document.getElementById('dr-ex-code').value, category: document.getElementById('dr-ex-cat').value, title: document.getElementById('dr-ex-title').value, creator: document.getElementById('dr-ex-creator').value, city: document.getElementById('dr-ex-city').value, date: document.getElementById('dr-ex-date').value, description: document.getElementById('dr-ex-desc').value, imageUrl: document.getElementById('dr-ex-img').value, gallery: A.parseGallery(document.getElementById('dr-ex-gallery').value), featured: document.getElementById('dr-ex-feat').checked } }, true); },
    deleteExhibition: function (id) { if (!window.confirm('این غرفه از نمایشگاه مجازی حذف شود؟')) return; return A.runApi('admin_delete_exhibition_item', { id: id }); },
    submitTechChapter: function (e) { e.preventDefault(); return A.runApi('admin_save_tech_chapter', { chapter: { id: document.getElementById('dr-tc-id').value, index: document.getElementById('dr-tc-idx').value, domain: document.getElementById('dr-tc-domain').value, title: document.getElementById('dr-tc-title').value, shortLabel: document.getElementById('dr-tc-short').value, subgroupId: document.getElementById('dr-tc-sg').value, subtitle: document.getElementById('dr-tc-sub').value, metricLabel: document.getElementById('dr-tc-mlbl').value, metricValue: document.getElementById('dr-tc-mval').value, imageUrl: document.getElementById('dr-tc-img').value } }, true); },
    saveTeaserCover: function () {
      var inp = document.getElementById('teaser-cover-img');
      var vid = document.getElementById('teaser-video-url');
      return A.runApi('admin_save_teaser_cover', { teaserImageUrl: inp ? inp.value.trim() : '', showcaseVideoUrl: vid ? vid.value.trim() : '' });
    },
    uploadTeaserVideo: async function (fileInput) {
      var file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) return;
      try {
        var fd = new FormData();
        fd.append('action', 'admin_upload_video');
        fd.append('csrfToken', (A.getS().csrfToken) || '');
        fd.append('file', file);
        var res = await fetch('api.php', { method: 'POST', headers: { 'X-CSRF-Token': (A.getS().csrfToken) || '' }, body: fd });
        var json = await res.json();
        if (!res.ok || !json.ok || !json.file || !json.file.url) throw new Error((json && json.error) || 'خطا در آپلود ویدیو');
        var vEl = document.getElementById('teaser-video-url');
        if (vEl) vEl.value = json.file.url;
        if (Array.isArray(json.files)) { ui.media.files = json.files; ui.media.loadedOnce = true; }
        await A.runApi('admin_save_teaser_cover', { teaserImageUrl: (document.getElementById('teaser-cover-img') || {}).value || '', showcaseVideoUrl: json.file.url });
      } catch (ex) {
        window.showToast(ex.message || 'خطا در آپلود ویدیو', 'warning');
      } finally {
        if (fileInput) fileInput.value = '';
      }
    },
    reorderExhibition: function (id, dir) { return A.runApi('admin_reorder_exhibition', { id: id, direction: dir }); },
    reorderTechChapter: function (id, dir) { return A.runApi('admin_reorder_tech_chapter', { id: id, direction: dir }); },
    handleMediaDrop: function (e, wrap) {
      e.preventDefault();
      if (wrap) wrap.classList.remove('border-cyan-300');
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) uploadMedia({ files: files, value: '' });
    },
    toggleDemoMode: function (enabled) { return A.runApi('admin_toggle_demo_mode', { enabled: !!enabled }); },
    quickUploadTechChapterImg: async function (fileInput, chId) {
      var file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) return;
      try {
        var fd = new FormData();
        fd.append('action', 'admin_upload_media');
        fd.append('csrfToken', (A.getS().csrfToken) || '');
        fd.append('file', file);
        var res = await fetch('api.php', { method: 'POST', headers: { 'X-CSRF-Token': (A.getS().csrfToken) || '' }, body: fd });
        var json = await res.json();
        if (!res.ok || !json.ok || !json.file || !json.file.url) {
          throw new Error((json && json.error) || 'خطا در آپلود تصویر');
        }
        if (Array.isArray(json.files)) {
          ui.media.files = json.files;
          ui.media.loadedOnce = true;
        }
        var ch = (A.getS().techChapters || []).find(function (x) { return String(x.id) === String(chId); });
        if (!ch) throw new Error('اسلاید یافت نشد.');
        await A.runApi('admin_save_tech_chapter', { chapter: Object.assign({}, ch, { imageUrl: json.file.url }) });
      } catch (ex) {
        window.showToast(ex.message || 'خطا در آپلود تصویر اسلاید', 'warning');
      } finally {
        if (fileInput) fileInput.value = '';
      }
    },
    deleteTechChapter: function (id) { if (!window.confirm('این اسلاید تیزر حذف شود؟')) return; return A.runApi('admin_delete_tech_chapter', { id: id }); },
    setBmnSub: function (id) { ui.bmnSub = id; A.rerender(); },
    setBmnSchemeSearch: function (v) { ui.bmnSchemeSearch = v; A.rerender(); },
    setBmnSchemeStudent: function (v) { ui.bmnSchemeStudent = v; A.rerender(); },
    searchBmnDocs: fetchBmnDocs,
    searchBmnNews: fetchBmnNews,
    openBmnDocDrawer: openBmnDocDrawer,
    submitBmnDoc: async function (e) {
      e.preventDefault();
      var ok = await A.runApi('admin_save_bmn_doc', { doc: { id: document.getElementById('dr-bd-id').value, title: document.getElementById('dr-bd-title').value, url: document.getElementById('dr-bd-url').value, category: document.getElementById('dr-bd-cat').value, target_group: document.getElementById('dr-bd-tgt').value, ext: document.getElementById('dr-bd-ext').value, student_tier: Number(document.getElementById('dr-bd-tier').value), summary: document.getElementById('dr-bd-sum').value, is_student_domain: document.getElementById('dr-bd-st').checked } }, true);
      if (ok) fetchBmnDocs(ui.bmn.page);
    },
    deleteBmnDoc: async function (id) {
      if (!window.confirm('این سند از کاتالوگ بنیاد حذف شود؟')) return;
      var ok = await A.runApi('admin_delete_bmn_doc', { id: id });
      if (ok) fetchBmnDocs(ui.bmn.page);
    },
    setCmsSub: function (id) { ui.cmsSub = id; A.rerender(); },
    setCmsCat: function (c) { ui.cmsCat = c; A.rerender(); },
    setCmsSearch: function (v) { ui.cmsSearch = v; A.rerender(); },
    setRoadmapStep: function (n) { ui.roadmapStep = n; A.rerender(); },
    openNewsDrawer: openNewsDrawer, openFaqDrawer: openFaqDrawer, openRegDrawer: openRegDrawer, openBmnProgDrawer: openBmnProgDrawer, openAddQuoteDrawer: openAddQuoteDrawer,
    aiDraftNews: function () {
      var t = (document.getElementById('dr-nw-title').value || '').trim() || 'رویداد جدید فناوری‌های پیشران دانش‌آموزی';
      document.getElementById('dr-nw-title').value = (document.getElementById('dr-nw-cat').value || 'اطلاعیه فوری') + ': ' + t;
      document.getElementById('dr-nw-summary').value = 'دبیرخانه کمیته نوآوری و فناوری‌های پیشران دانش‌آموزی جزئیات «' + t + '» را اعلام کرد.';
      document.getElementById('dr-nw-content').value = 'به اطلاع دانش‌آموزان مستعد، مدارس و پژوهش‌سراهای استان آذربایجان شرقی می‌رساند؛ برنامه «' + t + '» با همکاری دانشگاه تبریز و صنعتی سهند برگزار می‌شود.';
    },
    submitNews: function (e) { e.preventDefault(); return A.runApi('save_news', { news: { id: document.getElementById('dr-nw-id').value, title: document.getElementById('dr-nw-title').value, category: document.getElementById('dr-nw-cat').value, imageUrl: document.getElementById('dr-nw-img').value, gallery: A.parseGallery(document.getElementById('dr-nw-gallery').value), summary: document.getElementById('dr-nw-summary').value, content: document.getElementById('dr-nw-content').value, pinned: document.getElementById('dr-nw-pinned').checked } }, true); },
    togglePin: function (id) { return A.runApi('admin_toggle_news_pin', { id: id }); },
    deleteNews: function (id) { if (!window.confirm('این خبر حذف شود؟')) return; return A.runApi('delete_news', { id: id }); },
    submitFaq: function (e) { e.preventDefault(); return A.runApi('admin_save_faq', { faq: { id: document.getElementById('dr-fq-id').value, q: document.getElementById('dr-fq-q').value, a: document.getElementById('dr-fq-a').value } }, true); },
    deleteFaq: function (id, idx) { if (!window.confirm('این سوال حذف شود؟')) return; return A.runApi('admin_delete_faq', { id: id, index: idx }); },
    submitReg: function (e) { e.preventDefault(); return A.runApi('admin_save_regulation', { regulation: { id: document.getElementById('dr-rg-id').value, code: document.getElementById('dr-rg-code').value, updatedAt: document.getElementById('dr-rg-date').value, title: document.getElementById('dr-rg-title').value, category: document.getElementById('dr-rg-cat').value, summary: document.getElementById('dr-rg-sum').value } }, true); },
    deleteReg: function (id) { if (!window.confirm('این آیین‌نامه حذف شود؟')) return; return A.runApi('admin_delete_regulation', { id: id }); },
    submitBmnProg: function (e) { e.preventDefault(); return A.runApi('admin_save_bmn_program', { program: { id: document.getElementById('dr-bp-id').value, badge: document.getElementById('dr-bp-badge').value, title: document.getElementById('dr-bp-title').value, summary: document.getElementById('dr-bp-sum').value, portalLabel: document.getElementById('dr-bp-lbl').value, portalUrl: document.getElementById('dr-bp-url').value, imageUrl: document.getElementById('dr-bp-img').value, external: document.getElementById('dr-bp-ext').checked } }, true); },
    deleteBmnProg: function (id) { if (!window.confirm('این کارت برنامه حذف شود؟')) return; return A.runApi('admin_delete_bmn_program', { id: id }); },
    submitRoadmapStep: function (e) { e.preventDefault(); return A.runApi('admin_save_roadmap_step', { step: Number(document.getElementById('rm-step').value), title: document.getElementById('rm-title').value, shortTitle: document.getElementById('rm-short').value, duration: document.getElementById('rm-dur').value, subtitle: document.getElementById('rm-sub').value, description: document.getElementById('rm-desc').value, deliverables: document.getElementById('rm-deliv').value }); },
    submitBroadcast: function (e) { e.preventDefault(); return A.runApi('broadcast_notification', { title: document.getElementById('bc-title').value, targetRole: document.getElementById('bc-role').value, message: document.getElementById('bc-msg').value }); },
    deleteNotif: function (id) { if (!window.confirm('این اعلان حذف شود؟')) return; return A.runApi('admin_delete_notification', { id: id }); },
    deleteMatchPost: function (id) { if (!window.confirm('این آگهی حذف شود؟')) return; return A.runApi('admin_delete_matchmaking_post', { id: id }); },
    uploadMedia: uploadMedia,
    deleteMedia: async function (urlOrName, displayName, closeDrawerAfter) {
      var label = displayName || urlOrName;
      if (!window.confirm('فایل «' + label + '» به‌طور دائم از سرور و ارجاع‌های سایت حذف شود؟')) return;
      var res = await A.runApi('admin_delete_media', { url: urlOrName, name: label }, !!closeDrawerAfter);
      if (res && Array.isArray(res.files)) {
        ui.media.files = res.files;
        ui.media.loadedOnce = true;
      }
      if (ui.mediaSelected && ui.mediaSelected[urlOrName]) delete ui.mediaSelected[urlOrName];
      A.rerender();
    },
    toggleMediaSelect: function (url, checked) {
      if (!ui.mediaSelected) ui.mediaSelected = {};
      if (checked) ui.mediaSelected[url] = true;
      else delete ui.mediaSelected[url];
      A.rerender();
    },
    selectAllFilteredMedia: function () {
      var mf = ui.mediaFilter || 'all', mq = (ui.mediaSearch || '').toLowerCase();
      if (!ui.mediaSelected) ui.mediaSelected = {};
      (ui.media.files || []).forEach(function (f) {
        var src = getMediaSource(f);
        if (mf === 'images' && !f.isImage) return;
        if (mf === 'pdfs' && f.isImage) return;
        if (mf === 'uploads' && src !== 'uploads') return;
        if (mf === 'assets' && src !== 'assets') return;
        if (mq && (f.name || '').toLowerCase().indexOf(mq) === -1) return;
        ui.mediaSelected[f.url] = true;
      });
      A.rerender();
    },
    clearMediaSelection: function () {
      ui.mediaSelected = {};
      A.rerender();
    },
    deleteSelectedMedia: async function () {
      var sel = ui.mediaSelected || {};
      var urls = Object.keys(sel).filter(function (k) { return sel[k]; });
      if (!urls.length) return;
      if (!window.confirm(faNum(urls.length) + ' فایل انتخاب‌شده به‌طور دائم از سرور و ارجاع‌های سایت حذف شوند؟')) return;
      var res = await A.runApi('admin_delete_media_bulk', { urls: urls });
      if (res && res.ok) {
        ui.mediaSelected = {};
        if (Array.isArray(res.files)) {
          ui.media.files = res.files;
          ui.media.loadedOnce = true;
        }
      }
      A.rerender();
    },
    copyUrl: function (url) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { window.showToast('لینک کپی شد: ' + url, 'success'); }).catch(function () { window.prompt('لینک را کپی کنید:', url); });
      } else { window.prompt('لینک را کپی کنید:', url); }
    },
    applyThemePreset: function (pid) {
      var pr = THEME_PRESETS.find(function (x) { return x.id === pid; });
      if (!pr) return;
      document.getElementById('cfg-primaryColor').value = pr.primary;
      document.getElementById('cfg-accentColor').value = pr.accent;
      document.getElementById('cfg-goldColor').value = pr.gold;
      window.showToast('پالت «' + pr.name + '» انتخاب شد؛ برای ثبت نهایی ذخیره کنید.', 'info');
    },
    saveSiteConfig: function (e) {
      e.preventDefault();
      var sections = {}, toggles = {};
      ['showTechShowcase','showQuotes','showRoadmap','showSubgroups','showEvents','showShowcase','showExhibition','showTeamHub','showChallenges','showBmnEcosystem','showStakeholders','showNews'].forEach(function (k) { var el = document.getElementById('cfg-sec-' + k); sections[k] = el ? el.checked : true; });
      ['enableStudentRegistration','enableLabBooking','enableIndustryChallengeSubmission'].forEach(function (k) { toggles[k] = document.getElementById('cfg-tog-' + k).checked; });
      return A.runApi('update_site_config', { auditLabel: 'به‌روزرسانی تنظیمات و استودیو تم', siteConfig: { siteTitle: document.getElementById('cfg-siteTitle').value, organizationSubtitle: document.getElementById('cfg-orgSubtitle').value, academicYear: document.getElementById('cfg-academicYear').value, heroBadge: document.getElementById('cfg-heroBadge').value, heroHeadline: document.getElementById('cfg-heroHeadline').value, heroSubtitle: document.getElementById('cfg-heroSubtitle').value, logoUrl: document.getElementById('cfg-logoUrl').value, heroImageUrl: document.getElementById('cfg-heroImageUrl').value, teaserImageUrl: ((document.getElementById('cfg-teaserImageUrl') || {}).value || ''), showcaseVideoUrl: document.getElementById('cfg-videoUrl').value, primaryColor: document.getElementById('cfg-primaryColor').value, accentColor: document.getElementById('cfg-accentColor').value, goldColor: document.getElementById('cfg-goldColor').value, topBarEnabled: document.getElementById('cfg-topBarEnabled').checked, topBarBadge: document.getElementById('cfg-topBarBadge').value, topBarCtaLabel: document.getElementById('cfg-topBarCtaLabel').value, topBarCtaHref: document.getElementById('cfg-topBarCtaHref').value, topBarText: document.getElementById('cfg-topBarText').value, maintenanceBannerEnabled: document.getElementById('cfg-maintenanceEnabled').checked, maintenanceBannerText: document.getElementById('cfg-maintenanceText').value, stats: { studentsCovered: Number(document.getElementById('cfg-stat-students').value), prototypesBuilt: Number(document.getElementById('cfg-stat-prototypes').value), universityMentors: Number(document.getElementById('cfg-stat-mentors').value), sharedLabsAndKits: Number(document.getElementById('cfg-stat-labs').value) }, contact: { address: document.getElementById('cfg-contact-address').value, phone: document.getElementById('cfg-contact-phone').value, email: document.getElementById('cfg-contact-email').value, officeHours: document.getElementById('cfg-contact-hours').value }, socialLinks: { shad: (document.getElementById('cfg-soc-shad')||{}).value||'', eitaa: (document.getElementById('cfg-soc-eitaa')||{}).value||'', rubika: (document.getElementById('cfg-soc-rubika')||{}).value||'', bale: (document.getElementById('cfg-soc-bale')||{}).value||'', aparat: (document.getElementById('cfg-soc-aparat')||{}).value||'', telegram: (document.getElementById('cfg-soc-telegram')||{}).value||'', mapUrl: (document.getElementById('cfg-soc-mapUrl')||{}).value||'' }, emailNotifications: { enabled: !!((document.getElementById('cfg-mail-enabled')||{}).checked), adminEmail: (document.getElementById('cfg-mail-admin')||{}).value||'', fromEmail: (document.getElementById('cfg-mail-from')||{}).value||'' }, sections: sections, toggles: toggles } });
    },
    selectQuote: function (id) { ui.editingQuoteId = id; A.rerender(); },
    saveQuote: function (e) { e.preventDefault(); return A.runApi('update_quote', { quote: { id: ui.editingQuoteId, speaker: document.getElementById('q-speaker').value, role: document.getElementById('q-role').value, date: document.getElementById('q-date').value, focusTopic: document.getElementById('q-topic').value, quote: document.getElementById('q-text').value, avatarUrl: document.getElementById('q-avatar').value } }); },
    submitAddQuote: function (e) { e.preventDefault(); return A.runApi('admin_add_quote', { quote: { speaker: document.getElementById('dr-nq-speaker').value, role: document.getElementById('dr-nq-role').value, date: document.getElementById('dr-nq-date').value, focusTopic: document.getElementById('dr-nq-topic').value, quote: document.getElementById('dr-nq-text').value, avatarUrl: document.getElementById('dr-nq-avatar').value } }, true); },
    deleteQuote: function (id) { if (!window.confirm('این نقل‌قول حذف شود؟')) return; ui.editingQuoteId = ''; return A.runApi('admin_delete_quote', { id: id }); },
    setInqFilter: function (f) { ui.inqFilter = f; A.rerender(); },
    setInqSearch: function (v) { ui.inqSearch = v; A.rerender(); },
    fillQuickReply: function (id, i) { var inp = document.getElementById('inq-reply-' + id); if (inp && QUICK_REPLIES[i]) inp.value = QUICK_REPLIES[i]; },
    deleteInquiry: function (id) { if (!window.confirm('این پیام حذف شود؟')) return; return A.runApi('admin_delete_inquiry', { id: id }); },
    reopenInquiry: function (id) { return A.runApi('admin_reopen_inquiry', { id: id }); },
    restoreBackupFile: function (input) {
      var f = input && input.files && input.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var p = JSON.parse(String(rd.result || ''));
          if (window.confirm('داده‌های فعلی با نسخه پشتیبان جایگزین می‌شوند. ادامه می‌دهید؟')) A.runApi('admin_restore_backup_json', { backup: p });
        } catch (ex) { window.showToast('فایل JSON معتبر نیست.', 'warning'); }
        input.value = '';
      };
      rd.readAsText(f, 'utf-8');
    },
    setAuditFilter: function (c) { ui.auditFilter = c; A.rerender(); },
    setAuditSearch: function (v) { ui.auditSearch = v; A.rerender(); },
    clearAudit: function () { if (!window.confirm('تمام تاریخچه وقایع پاک‌سازی شود؟')) return; return A.runApi('admin_clear_audit_logs', {}); }
  });
})();
