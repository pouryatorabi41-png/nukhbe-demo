/* Shared client-side helpers, API client, Modals, Command Palette, PWA & Theme */
(function () {
  'use strict';

  var PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

  window.toPersianDigits = function (val) {
    return String(val === null || val === undefined ? '' : val).replace(/\d/g, function (d) {
      return PERSIAN_DIGITS[Number(d)] || d;
    });
  };

  window.formatPersianNumber = function (val) {
    var n = Math.round(Number(val) || 0);
    return window.toPersianDigits(new Intl.NumberFormat('en-US').format(n));
  };

  window.escapeHtml = function (str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  window.updateCardSpotlight = function (e, el) {
    var rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', (e.clientX - rect.left) + 'px');
    el.style.setProperty('--spot-y', (e.clientY - rect.top) + 'px');
  };

  window.showToast = function (title, type) {
    type = type || 'success';
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    var colorClass =
      type === 'warning'
        ? 'bg-amber-600 text-white border-amber-500'
        : type === 'info'
          ? 'bg-slate-900 text-white border-slate-700'
          : 'bg-emerald-600 text-white border-emerald-500';
    el.className = 'pointer-events-auto rounded-xl border px-4 py-3 text-xs font-bold shadow-xl transition-all duration-200 ' + colorClass;
    el.textContent = title;
    container.appendChild(el);
    window.setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 220);
    }, 3400);
  };

  window.apiCall = async function (action, payload) {
    var data = window.NUKHBE_DATA || {};
    var state = data.state || {};
    var body = Object.assign({ action: action, csrfToken: state.csrfToken || '' }, payload || {});

    var res = await fetch('api.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': state.csrfToken || ''
      },
      body: JSON.stringify(body)
    });

    var json = await res.json().catch(function () {
      return { ok: false, error: 'پاسخ نامعتبر از سرور دریافت شد.' };
    });

    if (!res.ok || !json.ok) {
      if (json.requiresAdminAuth) {
        window.openAuthModal('admin', 'login');
      }
      throw new Error(json.error || 'خطا در ارتباط با سرور');
    }

    if (json.state) {
      window.NUKHBE_DATA.state = json.state;
      applyDynamicBrandVars(json.state.siteConfig);
    }
    if (json.toast) {
      window.showToast(json.toast, 'success');
    }
    return json;
  };

  function applyDynamicBrandVars(siteConfig) {
    if (!siteConfig) return;
    var root = document.documentElement;
    if (siteConfig.primaryColor) root.style.setProperty('--color-brand-primary', siteConfig.primaryColor);
    if (siteConfig.accentColor) root.style.setProperty('--color-brand-accent', siteConfig.accentColor);
    if (siteConfig.goldColor) root.style.setProperty('--color-brand-gold', siteConfig.goldColor);
  }

  window.toggleDarkMode = async function () {
    var root = document.documentElement;
    var nextDark = !root.classList.contains('dark');
    root.classList.toggle('dark', nextDark);
    document.querySelectorAll('[data-theme-icon="sun"]').forEach(function (el) {
      el.classList.toggle('hidden', !nextDark);
    });
    document.querySelectorAll('[data-theme-icon="moon"]').forEach(function (el) {
      el.classList.toggle('hidden', nextDark);
    });
    try {
      await window.apiCall('toggle_dark_mode', {});
      if (typeof window.onThemeToggled === 'function') {
        window.onThemeToggled(nextDark);
      }
    } catch (e) {
      // Ignore network errors for theme toggle
    }
  };

  /* ---------------- AUTH MODAL ---------------- */
  var authState = { role: 'student', mode: 'login' };

  window.openAuthModal = function (defaultRole, defaultMode) {
    authState.role = defaultRole || 'student';
    authState.mode = defaultMode || 'login';
    var modal = document.getElementById('auth-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    syncAuthUi();
  };

  window.closeAuthModal = function () {
    var modal = document.getElementById('auth-modal');
    if (modal) modal.classList.add('hidden');
  };

  window.setAuthMode = function (mode) {
    authState.mode = mode;
    syncAuthUi();
  };

  window.selectAuthRole = function (role) {
    authState.role = role;
    syncAuthUi();
  };

  function syncAuthUi() {
    var data = window.NUKHBE_DATA || {};
    var state = data.state || {};
    var rolesMeta = data.rolesMeta || {};
    var meta = rolesMeta[authState.role] || { shortLabel: 'کاربر', description: '', label: '', defaultUser: { name: '', org: '', city: 'تبریز' } };
    var sec = state.security || {};
    var toggles = (state.siteConfig && state.siteConfig.toggles) || {};

    var tabLogin = document.getElementById('auth-tab-login');
    var tabReg = document.getElementById('auth-tab-register');
    if (tabLogin && tabReg) {
      tabLogin.className = authState.mode === 'login'
        ? 'flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
        : 'flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap text-slate-600 dark:text-slate-400';
      tabReg.className = authState.mode === 'register'
        ? 'flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
        : 'flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap text-slate-600 dark:text-slate-400';
    }

    document.querySelectorAll('.auth-role-btn').forEach(function (btn) {
      var r = btn.getAttribute('data-auth-role');
      if (r === authState.role) {
        btn.className = 'auth-role-btn px-3 py-2.5 rounded-xl border text-right text-xs font-semibold transition-colors flex items-center justify-between gap-1 border-brand-primary bg-brand-primary/10 text-brand-primary dark:border-cyan-400 dark:bg-cyan-400/10 dark:text-cyan-300';
      } else {
        btn.className = 'auth-role-btn px-3 py-2.5 rounded-xl border text-right text-xs font-semibold transition-colors flex items-center justify-between gap-1 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800';
      }
    });

    var descEl = document.getElementById('auth-role-desc');
    if (descEl) descEl.textContent = meta.description || '';

    var requiresPass = authState.role === 'admin' && !!sec.adminPasscodeEnabled;
    var passBox = document.getElementById('auth-admin-passcode-box');
    if (passBox) passBox.classList.toggle('hidden', !requiresPass);

    var regDisabled = authState.mode === 'register' && authState.role === 'student' && toggles.enableStudentRegistration === false;
    var regDisabledEl = document.getElementById('auth-student-reg-disabled');
    if (regDisabledEl) regDisabledEl.classList.toggle('hidden', !regDisabled);

    var regFields = document.getElementById('auth-register-fields');
    var demoCard = document.getElementById('auth-demo-preview-card');
    if (regFields) regFields.classList.toggle('hidden', authState.mode !== 'register');
    if (demoCard) demoCard.classList.toggle('hidden', authState.mode === 'register');

    var sgWrap = document.getElementById('auth-subgroup-wrap');
    if (sgWrap) sgWrap.classList.toggle('hidden', !(authState.role === 'student' || authState.role === 'mentor'));

    var orgInput = document.getElementById('auth-org');
    if (orgInput && meta.defaultUser) orgInput.placeholder = meta.defaultUser.org || '';

    var demoRoleLbl = document.getElementById('auth-demo-role-label');
    var demoUserName = document.getElementById('auth-demo-user-name');
    var demoUserOrg = document.getElementById('auth-demo-user-org');
    if (demoRoleLbl) demoRoleLbl.textContent = 'ورود با حساب نمونه ارزیابی (' + (meta.label || '') + ')';
    if (demoUserName && meta.defaultUser) demoUserName.textContent = meta.defaultUser.name || '';
    if (demoUserOrg && meta.defaultUser) demoUserOrg.textContent = (meta.defaultUser.org || '') + ' · ' + (meta.defaultUser.city || '');

    var submitBtn = document.getElementById('auth-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = regDisabled;
      submitBtn.textContent = authState.mode === 'register'
        ? 'تکمیل ثبت‌نام و ورود به داشبورد'
        : ('ورود به داشبورد ' + (meta.shortLabel || ''));
    }

    var demoMode = !(window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.security && window.NUKHBE_DATA.state.security.demoModeEnabled === false);
    var userCredsBox = document.getElementById('auth-user-creds');
    if (userCredsBox) userCredsBox.classList.toggle('hidden', !(authState.mode === 'login' && authState.role !== 'admin'));
    var demoBtn = document.getElementById('auth-demo-btn');
    if (demoBtn) demoBtn.classList.toggle('hidden', requiresPass || !demoMode);
    var demoCard = document.getElementById('auth-demo-preview-card');
    if (demoCard) demoCard.classList.toggle('hidden', !demoMode && authState.role !== 'admin');

    var errEl = document.getElementById('auth-error');
    if (errEl) { errEl.classList.add('hidden'); errEl.textContent = ''; }
  }

  window.updateRegPasswordStrength = function (pw) {
    var box = document.getElementById('auth-reg-strength');
    var lbl = document.getElementById('auth-reg-strength-label');
    if (!box || !lbl) return;
    if (!pw) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    var valid = pw.length >= 8 && /[A-Za-z\u0600-\u06FF]/.test(pw) && /[0-9۰-۹]/.test(pw);
    lbl.textContent = valid ? 'مناسب و استاندارد' : 'ضعیف (حداقل ۸ کاراکتر + حروف و عدد)';
    lbl.className = valid ? 'font-bold text-emerald-600 dark:text-emerald-400' : 'font-bold text-amber-600 dark:text-amber-400';
  };

  window.handleAuthSubmit = async function (e) {
    e.preventDefault();
    var errEl = document.getElementById('auth-error');
    var submitBtn = document.getElementById('auth-submit-btn');
    if (errEl) { errEl.classList.add('hidden'); errEl.textContent = ''; }
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'در حال راستی‌آزمایی...'; }

    try {
      await window.apiCall('login_or_register', {
        mode: authState.mode,
        role: authState.role,
        passcode: (document.getElementById('auth-admin-passcode') || {}).value || '',
        identifier: (document.getElementById('auth-login-identifier') || {}).value || '',
        password: (document.getElementById('auth-login-password') || {}).value || '',
        contact: (document.getElementById('auth-contact') || {}).value || '',
        name: (document.getElementById('auth-fullname') || {}).value || '',
        city: (document.getElementById('auth-city') || {}).value || 'تبریز',
        organization: (document.getElementById('auth-org') || {}).value || '',
        registerPassword: (document.getElementById('auth-reg-password') || {}).value || ''
      });
      window.location.href = 'dashboard.html?role=' + encodeURIComponent(authState.role);
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message || 'خطا در ورود به سامانه';
        errEl.classList.remove('hidden');
      }
      syncAuthUi();
    }
  };

  window.quickDemoFromAuth = async function () {
    await window.switchRoleAndGo(authState.role);
  };

  /* ---------------- ROLE SWITCHER ---------------- */
  window.toggleRoleSwitcher = function () {
    var menu = document.getElementById('role-switcher-menu');
    if (!menu) return;
    menu.classList.toggle('hidden');
  };

  window.switchRoleAndGo = async function (role, tabId) {
    try {
      await window.apiCall('switch_demo_role', { role: role });
      var url = 'dashboard.html?role=' + encodeURIComponent(role);
      if (tabId) url += '&tab=' + encodeURIComponent(tabId);
      window.location.href = url;
    } catch (err) {
      window.showToast(err.message, 'warning');
    }
  };

  /* ---------------- CERTIFICATE VERIFICATION ---------------- */
  window.openCertVerifyModal = function () {
    var m = document.getElementById('cert-verify-modal');
    if (m) m.classList.remove('hidden');
  };

  window.closeCertVerifyModal = function () {
    var m = document.getElementById('cert-verify-modal');
    if (m) m.classList.add('hidden');
  };

  window.handleCertVerifySubmit = function (e) {
    e.preventDefault();
    var inp = document.getElementById('cert-code-input');
    window.lookupCertificate(inp ? inp.value : '');
  };

  window.lookupCertificate = async function (code) {
    var inp = document.getElementById('cert-code-input');
    if (inp) inp.value = code;
    var container = document.getElementById('cert-verify-result');
    if (!container) return;

    try {
      var res = await fetch('api.php?action=verify_certificate&code=' + encodeURIComponent(code));
      var json = await res.json();
      var cert = json.certificate;
      if (cert) {
        container.innerHTML =
          '<div class="rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 p-5 space-y-4">' +
          '<div class="flex items-center justify-between gap-2 pb-3 border-b border-emerald-200/80 dark:border-emerald-800/60">' +
          '<div class="text-emerald-800 dark:text-emerald-300 font-bold text-sm">✓ گواهی‌نامه معتبر و مورد تأیید بنیاد نخبگان استان است</div>' +
          '<span class="font-mono-tabular text-xs font-bold text-emerald-700 dark:text-emerald-300">' + window.escapeHtml(cert.code) + '</span>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">' +
          '<div><span class="text-xs text-slate-500 dark:text-slate-400 block">نام دانش‌آموز</span><strong class="text-slate-900 dark:text-white">' + window.escapeHtml(cert.studentName) + '</strong></div>' +
          '<div><span class="text-xs text-slate-500 dark:text-slate-400 block">مدرسه و شهرستان</span><strong class="text-slate-900 dark:text-white">' + window.escapeHtml(cert.school) + ' · ' + window.escapeHtml(cert.city) + '</strong></div>' +
          '<div><span class="text-xs text-slate-500 dark:text-slate-400 block">زیرگروه تخصصی</span><strong class="text-slate-900 dark:text-white">' + window.escapeHtml(cert.subgroupTitle) + '</strong></div>' +
          '<div><span class="text-xs text-slate-500 dark:text-slate-400 block">تیم و مرحله نقشه راه</span><strong class="text-slate-900 dark:text-white">' + window.escapeHtml(cert.teamName) + ' · گام ' + window.toPersianDigits(cert.roadmapStep) + ' از ۴</strong></div>' +
          '<div class="sm:col-span-2"><span class="text-xs text-slate-500 dark:text-slate-400 block">عنوان نمونه اولیه</span><strong class="text-slate-900 dark:text-white">' + window.escapeHtml(cert.projectTitle) + '</strong></div>' +
          '</div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-emerald-200/70 dark:border-emerald-800/50">' +
          '<span>سال تحصیلی ' + window.escapeHtml(cert.academicYear) + ' · صدور: ' + window.escapeHtml(cert.issuedDate) + '</span>' +
          '<a href="certificate.html?code=' + encodeURIComponent(cert.code) + '" target="_blank" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">چاپ رسمی / PDF با QR ↗</a>' +
          '</div></div>';
      } else {
        container.innerHTML =
          '<div class="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/30 p-4 text-rose-800 dark:text-rose-300 text-sm">' +
          '<p class="font-bold">گواهی‌نامه‌ای با شناسه «' + window.escapeHtml(code) + '» یافت نشد.</p>' +
          '<p class="text-xs mt-1 opacity-90">لطفاً شناسه را دقیق وارد کنید یا از کدهای نمونه (مانند EAZ-1405-101) استفاده نمایید.</p>' +
          '</div>';
      }
    } catch (e) {
      window.showToast('خطا در استعلام گواهی‌نامه', 'warning');
    }
  };

  /* ---------------- COMMAND PALETTE (CTRL+K) ---------------- */
  window.openCommandPalette = function () {
    var m = document.getElementById('command-palette-modal');
    var inp = document.getElementById('command-palette-input');
    if (!m) return;
    m.classList.remove('hidden');
    if (inp) {
      inp.value = '';
      window.renderCommandPaletteItems('');
      window.setTimeout(function () { inp.focus(); }, 40);
    }
  };

  window.closeCommandPalette = function () {
    var m = document.getElementById('command-palette-modal');
    if (m) m.classList.add('hidden');
  };

  window.renderCommandPaletteItems = function (query) {
    var listEl = document.getElementById('command-palette-list');
    if (!listEl) return;
    var data = window.NUKHBE_DATA || {};
    var state = data.state || {};
    var rolesMeta = data.rolesMeta || {};
    var q = (query || '').trim().toLowerCase();

    var items = [
      {
        group: 'ابزارهای سریع',
        title: 'استعلام اصالت گواهی‌نامه و پاسپورت مهارتی',
        subtitle: 'بررسی کدهایی مانند EAZ-1405-101 تا EAZ-1405-104',
        run: function () { window.closeCommandPalette(); window.openCertVerifyModal(); }
      },
      {
        group: 'ابزارهای سریع',
        title: 'صفحه اصلی سامانه کمیته نوآوری',
        subtitle: 'بازگشت به پرتال عمومی و آمار زنده استان',
        run: function () { window.location.href = 'index.html'; }
      },
      {
        group: 'ابزارهای سریع',
        title: 'رویدادها، هکاتون‌ها و بوت‌کمپ‌های استان',
        subtitle: 'مشاهده تقویم رویدادها و ثبت‌نام مستقیم',
        run: function () { window.closeCommandPalette(); window.location.href = 'index.html#events'; }
      },
      {
        group: 'ابزارهای سریع',
        title: 'هاب هم‌تیمی‌یابی و تشکیل هسته فناور',
        subtitle: 'یافتن هم‌تیمی در زیرگروه‌های شش‌گانه و ثبت فراخوان',
        run: function () { window.closeCommandPalette(); window.location.href = 'index.html#team-hub'; }
      },
      {
        group: 'ابزارهای سریع',
        title: 'اکوسیستم طرح‌های بنیاد ملی نخبگان (شهاب، بابایی، احمدی‌روشن) و آیین‌نامه‌ها',
        subtitle: 'شیوه‌نامه‌های رسمی، سامانه سینا و میز خدمت الکترونیک',
        run: function () { window.closeCommandPalette(); window.location.href = 'index.html#bmn-ecosystem'; }
      }
    ];

    Object.keys(rolesMeta).forEach(function (r) {
      items.push({
        group: 'داشبوردهای ذی‌نفعان',
        title: 'ورود به داشبورد ' + rolesMeta[r].shortLabel,
        subtitle: rolesMeta[r].description,
        run: function () { window.switchRoleAndGo(r); }
      });
    });

    [
      { tab: 'analytics', title: 'ادمین: تحلیل‌ها و عدالت آموزشی ۱۰ شهرستان', subtitle: 'نقشه پوشش استان، نمودارها و چاپ گزارش مدیریتی' },
      { tab: 'variables', title: 'ادمین: استودیو تم و متغیرهای سراسری سایت', subtitle: 'ویرایش تیتر، رنگ‌ها، نقل‌قول‌ها و نمایش بخش‌ها' },
      { tab: 'cms', title: 'ادمین: مدیریت هوشمند اخبار و ارسال اعلان', subtitle: 'ایجاد خبر، دستیار تولید متن رسمی و اعلان هدفمند' },
      { tab: 'audit', title: 'ادمین: گزارش وقایع سیستم (Audit Log)', subtitle: 'مشاهده تاریخچه تغییرات و تأییدیه‌های دبیرخانه' }
    ].forEach(function (sc) {
      items.push({
        group: 'میان‌برهای مدیریتی',
        title: sc.title,
        subtitle: sc.subtitle,
        run: function () { window.switchRoleAndGo('admin', sc.tab); }
      });
    });

    (state.subgroups || []).forEach(function (sg) {
      items.push({
        group: 'زیرگروه‌های تخصصی',
        title: sg.index + ' — ' + sg.title,
        subtitle: sg.leadMentor + ' · ظرفیت ' + window.toPersianDigits(sg.enrolledCount) + ' از ' + window.toPersianDigits(sg.capacity),
        run: function () { window.closeCommandPalette(); window.location.href = 'index.html#subgroups'; }
      });
    });

    (state.teams || []).forEach(function (team) {
      items.push({
        group: 'ویترین نمونه‌های اولیه',
        title: team.teamName + ': ' + team.projectTitle,
        subtitle: team.city + ' · ' + team.school,
        run: function () { window.closeCommandPalette(); window.location.href = 'index.html#showcase'; }
      });
    });

    (state.challenges || []).forEach(function (ch) {
      items.push({
        group: 'بانک چالش‌های بومی استان',
        title: ch.title,
        subtitle: ch.companyName + ' · ' + ch.city + ' · ' + ch.reward,
        run: function () { window.closeCommandPalette(); window.location.href = 'index.html#challenges'; }
      });
    });

    var filtered = q
      ? items.filter(function (it) {
          return (it.title + ' ' + it.subtitle + ' ' + it.group).toLowerCase().indexOf(q) !== -1;
        })
      : items.slice(0, 14);

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="p-6 text-center text-xs text-slate-500">نتیجه‌ای با این عبارت یافت نشد.</div>';
      return;
    }

    listEl.innerHTML = '';
    filtered.forEach(function (it) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full text-right px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-3';
      btn.innerHTML =
        '<div class="min-w-0">' +
        '<div class="text-[11px] font-semibold text-brand-primary dark:text-cyan-400">' + window.escapeHtml(it.group) + '</div>' +
        '<div class="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">' + window.escapeHtml(it.title) + '</div>' +
        '<div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">' + window.escapeHtml(it.subtitle) + '</div>' +
        '</div>' +
        '<span class="text-xs text-slate-400 shrink-0">↵</span>';
      btn.addEventListener('click', it.run);
      listEl.appendChild(btn);
    });
  };

  /* ---------------- PWA INSTALL & ONLINE STATUS ---------------- */
  var deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  window.triggerPwaInstall = async function () {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      return;
    }
    var m = document.getElementById('pwa-install-modal');
    if (m) m.classList.remove('hidden');
  };

  window.closePwaModal = function () {
    var m = document.getElementById('pwa-install-modal');
    if (m) m.classList.add('hidden');
  };

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  function syncOnlineIndicator() {
    var el = document.getElementById('offline-indicator');
    if (el) el.classList.toggle('hidden', navigator.onLine);
  }
  window.addEventListener('online', syncOnlineIndicator);
  window.addEventListener('offline', syncOnlineIndicator);

  /* Global Keyboard Shortcuts */
  window.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      var modal = document.getElementById('command-palette-modal');
      if (modal && !modal.classList.contains('hidden')) {
        window.closeCommandPalette();
      } else {
        window.openCommandPalette();
      }
    } else if (e.key === 'Escape') {
      window.closeCommandPalette();
      window.closeAuthModal();
      window.closeCertVerifyModal();
      window.closePwaModal();
    }
  });
})();
