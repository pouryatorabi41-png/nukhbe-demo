/* Landing Page Interactions: Tech Showcase, Ambient Canvas, Hero Network, Filters, Modals, Subgroup Finder */
(function () {
  'use strict';

  /* ---------------- 1. AMBIENT NEURAL CONSTELLATION CANVAS ---------------- */
  function initAmbientCanvas() {
    var canvas = document.getElementById('ambient-tech-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var width = 0, height = 0, rafId = 0, lastTime = 0;
    var nodes = [];
    var NODE_COUNT = 26;

    function initNodes() {
      nodes.length = 0;
      for (var i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          radius: i % 5 === 0 ? 2.6 : 1.7,
          gold: i % 6 === 0
        });
      }
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, rect.width);
      height = Math.max(240, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nodes.length === 0) initNodes();
    }

    function drawFrame(ts) {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(drawFrame);
        return;
      }
      if (ts - lastTime < 32 && lastTime !== 0) {
        rafId = window.requestAnimationFrame(drawFrame);
        return;
      }
      lastTime = ts;
      ctx.clearRect(0, 0, width, height);
      var isDark = document.documentElement.classList.contains('dark');

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (!prefersReduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }
      }

      var maxDist = 155;
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            var alpha = (1 - dist / maxDist) * (isDark ? 0.22 : 0.14);
            ctx.strokeStyle = isDark
              ? 'rgba(34, 211, 238, ' + alpha.toFixed(3) + ')'
              : 'rgba(30, 58, 138, ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (var k = 0; k < nodes.length; k++) {
        var nd = nodes[k];
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, nd.radius, 0, Math.PI * 2);
        ctx.fillStyle = nd.gold
          ? (isDark ? 'rgba(251, 191, 36, 0.55)' : 'rgba(217, 119, 6, 0.45)')
          : (isDark ? 'rgba(34, 211, 238, 0.5)' : 'rgba(6, 182, 212, 0.42)');
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    resize();
    rafId = window.requestAnimationFrame(drawFrame);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }
  }

  /* ---------------- 2. TECH SHOWCASE BACKDROP & THEATER MODAL ---------------- */
  var techState = {
    index: 0,
    isPlaying: true,
    progress: 0,
    soundEnabled: false,
    theaterOpen: false,
    showingCustomCover: false,
    showingCustomVideo: false,
    audioCtx: null
  };

  function getCustomVideoUrl() {
    return (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.siteConfig && window.NUKHBE_DATA.state.siteConfig.showcaseVideoUrl) || '';
  }

  function getCustomHeroImg() {
    return (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.siteConfig && window.NUKHBE_DATA.state.siteConfig.heroImageUrl) || '';
  }

  function getCustomTeaserImg() {
    return (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.siteConfig && window.NUKHBE_DATA.state.siteConfig.teaserImageUrl) || '';
  }

  function playTransitionTone() {
    if (!techState.soundEnabled) return;
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!techState.audioCtx) techState.audioCtx = new AudioCtx();
      var ctx = techState.audioCtx;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch (e) {}
  }

  function renderTechShowcase() {
    var chapters = (window.NUKHBE_DATA && window.NUKHBE_DATA.techChapters) || [];
    if (!chapters.length) return;
    var ch = chapters[techState.index] || chapters[0];

    var customHero = getCustomHeroImg();
    var bgImg = document.getElementById('hero-tech-bg-img');
    if (bgImg) {
      if (customHero) {
        if (bgImg.getAttribute('data-ch-id') !== '__custom_hero__') {
          bgImg.setAttribute('data-ch-id', '__custom_hero__');
          bgImg.src = customHero;
          bgImg.className = 'w-full h-full object-cover opacity-60 transition-opacity duration-700';
        }
      } else if (bgImg.getAttribute('data-ch-id') !== ch.id) {
        bgImg.setAttribute('data-ch-id', ch.id);
        if (ch.imageUrl) {
          bgImg.src = ch.imageUrl;
          bgImg.className = 'w-full h-full object-cover transition-opacity duration-700 ' + (techState.isPlaying ? (ch.cameraClass || '') : '');
        } else {
          bgImg.src = '';
          bgImg.classList.add('hidden');
        }
      }
    }

    var idxEl = document.getElementById('tech-bar-index');
    var metricEl = document.getElementById('tech-bar-metric');
    var titleEl = document.getElementById('tech-bar-title');
    if (idxEl) idxEl.textContent = 'نمایش پس‌زمینه · فصل ' + ch.index + ' از ' + window.toPersianDigits(chapters.length);
    if (metricEl) metricEl.textContent = ch.metricValue;
    if (titleEl) titleEl.textContent = ch.domain + ' — ' + ch.title;

    var playText = document.getElementById('tech-play-label');
    if (playText) playText.textContent = techState.isPlaying ? 'توقف' : 'پخش';

    var soundOnIcon = document.getElementById('tech-sound-on');
    var soundOffIcon = document.getElementById('tech-sound-off');
    if (soundOnIcon && soundOffIcon) {
      soundOnIcon.classList.toggle('hidden', !techState.soundEnabled);
      soundOffIcon.classList.toggle('hidden', techState.soundEnabled);
    }

    chapters.forEach(function (item, i) {
      var tab = document.getElementById('tech-chapter-tab-' + i);
      var bar = document.getElementById('tech-chapter-prog-' + i);
      if (tab) {
        tab.className = i === techState.index
          ? 'text-right p-2.5 rounded-xl border transition-colors border-cyan-400/60 bg-cyan-500/15 text-white'
          : 'text-right p-2.5 rounded-xl border transition-colors border-white/10 bg-white/5 text-slate-300 hover:bg-white/10';
      }
      if (bar) {
        var w = i < techState.index ? 100 : (i === techState.index ? techState.progress : 0);
        bar.style.width = w + '%';
      }
    });

    if (techState.theaterOpen) {
      var cfg = (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.siteConfig) || {};
      var customTeaser = getCustomTeaserImg();
      var customVideo = getCustomVideoUrl();
      var useVideo = !!(techState.showingCustomVideo && customVideo);
      var useCustom = !!(!useVideo && techState.showingCustomCover && customTeaser);
      var tImg = document.getElementById('theater-img');
      var tVid = document.getElementById('theater-video');
      var tDomain = document.getElementById('theater-domain');
      var tTitle = document.getElementById('theater-title');
      var tSub = document.getElementById('theater-subtitle');
      var tMetric = document.getElementById('theater-metric');
      var tThumbs = document.getElementById('theater-thumbs');
      var activeImg = useCustom ? customTeaser : (ch.imageUrl || '');
      if (tVid) {
        if (useVideo) {
          if (tVid.getAttribute('data-cur-src') !== customVideo) {
            tVid.src = customVideo;
            tVid.setAttribute('data-cur-src', customVideo);
          }
          tVid.classList.remove('hidden');
          if (tImg) tImg.classList.add('hidden');
        } else {
          if (!tVid.paused) { try { tVid.pause(); } catch (e) {} }
          tVid.classList.add('hidden');
        }
      }
      if (!useVideo && tImg) {
        if (activeImg) {
          if (tImg.getAttribute('data-cur-src') !== activeImg) {
            tImg.src = activeImg;
            tImg.setAttribute('data-cur-src', activeImg);
          }
          tImg.classList.remove('hidden');
        } else {
          tImg.src = '';
          tImg.setAttribute('data-cur-src', '');
          tImg.classList.add('hidden');
        }
      }
      if (useVideo) {
        if (tDomain) tDomain.textContent = 'ویدیوی تیزر سامانه';
        if (tTitle) tTitle.textContent = cfg.siteTitle || ch.title;
        if (tSub) tSub.textContent = cfg.heroHeadline || ch.subtitle;
        if (tMetric) tMetric.textContent = 'پخش ویدیو';
      } else if (useCustom) {
        if (tDomain) tDomain.textContent = 'تیزر اختصاصی سامانه';
        if (tTitle) tTitle.textContent = cfg.siteTitle || ch.title;
        if (tSub) tSub.textContent = cfg.heroHeadline || ch.subtitle;
        if (tMetric) tMetric.textContent = 'نمای اصلی تیزر';
      } else {
        if (tDomain) tDomain.textContent = ch.index + ' · ' + ch.domain;
        if (tTitle) tTitle.textContent = ch.title;
        if (tSub) tSub.textContent = ch.subtitle;
        if (tMetric) tMetric.textContent = ch.metricLabel + ': ' + ch.metricValue;
      }
      if (tThumbs) {
        var thumbHtml = '';
        if (customVideo) {
          thumbHtml += '<button type="button" onclick="window.selectTheaterCustomVideo()" class="relative w-24 h-14 rounded-lg overflow-hidden border shrink-0 cursor-pointer bg-slate-950 flex items-center justify-center ' + (useVideo ? 'border-cyan-400 ring-2 ring-cyan-400/50' : 'border-slate-700 opacity-75 hover:opacity-100') + '">' +
            '<span class="text-xs font-extrabold text-cyan-300">▶ ویدیو</span></button>';
        }
        if (customTeaser) {
          thumbHtml += '<button type="button" onclick="window.selectTheaterCustomCover()" class="relative w-24 h-14 rounded-lg overflow-hidden border shrink-0 cursor-pointer ' + (useCustom ? 'border-cyan-400 ring-2 ring-cyan-400/50' : 'border-slate-700 opacity-75 hover:opacity-100') + '">' +
            '<img src="' + window.escapeHtml(customTeaser) + '" alt="" class="w-full h-full object-cover" />' +
            '<span class="absolute bottom-0 inset-x-0 bg-slate-950/80 text-[9px] font-bold text-cyan-300 py-0.5 text-center">کاور تیزر</span></button>';
        }
        chapters.forEach(function (item, i) {
          var isAct = !useVideo && !useCustom && i === techState.index;
          thumbHtml += '<button type="button" onclick="window.selectTheaterChapter(' + i + ')" class="relative w-24 h-14 rounded-lg overflow-hidden border shrink-0 cursor-pointer bg-slate-800 ' + (isAct ? 'border-cyan-400 ring-2 ring-cyan-400/50' : 'border-slate-700 opacity-75 hover:opacity-100') + '">' +
            (item.imageUrl ? '<img src="' + window.escapeHtml(item.imageUrl) + '" alt="" class="w-full h-full object-cover" />' : '<span class="text-[9px] text-slate-400">بدون عکس</span>') +
            '<span class="absolute bottom-0 inset-x-0 bg-slate-950/75 text-[9px] font-bold text-white py-0.5 text-center truncate px-1">' + window.escapeHtml(item.shortLabel || item.index) + '</span></button>';
        });
        var thumbKey = (customVideo || '') + '|' + (customTeaser || '') + '|' + (useVideo ? 'V' : (useCustom ? 'C' : String(techState.index))) + '|' + chapters.length;
        if (tThumbs.getAttribute('data-thumb-key') !== thumbKey) {
          tThumbs.setAttribute('data-thumb-key', thumbKey);
          tThumbs.innerHTML = thumbHtml;
        }
      }
    }
  }

  window.selectTechChapter = function (idx) {
    techState.index = idx;
    techState.progress = 0;
    playTransitionTone();
    renderTechShowcase();
  };

  window.stepTechChapter = function (delta) {
    var chapters = (window.NUKHBE_DATA && window.NUKHBE_DATA.techChapters) || [];
    if (!chapters.length) return;
    if (techState.theaterOpen && techState.showingCustomCover) {
      techState.showingCustomCover = false;
    } else {
      techState.index = (techState.index + delta + chapters.length) % chapters.length;
    }
    techState.progress = 0;
    playTransitionTone();
    renderTechShowcase();
  };

  window.toggleTechPlay = function () {
    techState.isPlaying = !techState.isPlaying;
    renderTechShowcase();
  };

  window.toggleTechSound = function () {
    techState.soundEnabled = !techState.soundEnabled;
    renderTechShowcase();
  };

  window.inspectActiveTechSubgroup = function () {
    var chapters = (window.NUKHBE_DATA && window.NUKHBE_DATA.techChapters) || [];
    var ch = chapters[techState.index];
    if (ch) window.openSubgroupDrawer(ch.subgroupId);
  };

  window.selectTheaterCustomVideo = function () {
    techState.showingCustomVideo = true;
    techState.showingCustomCover = false;
    renderTechShowcase();
  };

  window.selectTheaterCustomCover = function () {
    techState.showingCustomVideo = false;
    techState.showingCustomCover = true;
    renderTechShowcase();
  };

  window.selectTheaterChapter = function (idx) {
    techState.showingCustomVideo = false;
    techState.showingCustomCover = false;
    window.selectTechChapter(idx);
  };

  window.openTechTheater = function () {
    techState.theaterOpen = true;
    var hasVid = !!getCustomVideoUrl();
    techState.showingCustomVideo = hasVid;
    techState.showingCustomCover = !hasVid && !!getCustomTeaserImg();
    var m = document.getElementById('tech-theater-modal');
    if (m) m.classList.remove('hidden');
    renderTechShowcase();
  };

  window.closeTechTheater = function () {
    techState.theaterOpen = false;
    var tv = document.getElementById('theater-video');
    if (tv && !tv.paused) { try { tv.pause(); } catch (e) {} }
    var m = document.getElementById('tech-theater-modal');
    if (m) m.classList.add('hidden');
  };

  function startTechShowcaseTimer() {
    var chapters = (window.NUKHBE_DATA && window.NUKHBE_DATA.techChapters) || [];
    if (!chapters.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    window.setInterval(function () {
      if (!techState.isPlaying) return;
      var ch = chapters[techState.index] || chapters[0];
      var step = (75 / ((ch.durationSec || 7.5) * 1000)) * 100;
      techState.progress += step;
      if (techState.progress >= 100) {
        techState.progress = 0;
        techState.index = (techState.index + 1) % chapters.length;
      }
      renderTechShowcase();
    }, 75);
  }

  /* ---------------- 3. INTERACTIVE HERO 6-SUBGROUP SVG NETWORK ---------------- */
  var selectedHeroNode = 0;
  window.selectHeroSubgroup = function (idx) {
    selectedHeroNode = idx;
    var subgroups = (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.subgroups) || [];
    var sg = subgroups[idx];
    if (!sg) return;

    for (var i = 0; i < 6; i++) {
      var spoke = document.getElementById('hero-spoke-' + i);
      var circle = document.getElementById('hero-node-circle-' + i);
      var lbl = document.getElementById('hero-node-label-' + i);
      var active = (i === idx);
      if (spoke) {
        spoke.setAttribute('stroke', active ? 'var(--color-brand-accent)' : 'rgba(148,163,184,0.35)');
        spoke.setAttribute('stroke-width', active ? '2.4' : '1.2');
        spoke.classList.toggle('animate-signal-flow', active);
      }
      if (circle) {
        circle.setAttribute('r', active ? '26' : '21');
        circle.setAttribute('fill', active ? 'var(--color-brand-primary)' : '#1E293B');
        circle.setAttribute('stroke', active ? 'var(--color-brand-accent)' : 'rgba(148,163,184,0.45)');
        circle.setAttribute('stroke-width', active ? '2.5' : '1.4');
      }
      if (lbl) {
        lbl.setAttribute('fill', active ? '#67E8F9' : '#CBD5E1');
        lbl.setAttribute('font-weight', active ? '700' : '500');
      }
    }

    var titleEl = document.getElementById('hero-selected-sg-title');
    var metaEl = document.getElementById('hero-selected-sg-meta');
    var btnEl = document.getElementById('hero-selected-sg-btn');
    if (titleEl) titleEl.textContent = sg.index + '. ' + sg.title;
    if (metaEl) metaEl.textContent = 'سرپرست: ' + sg.leadMentor + ' · ' + window.toPersianDigits(sg.enrolledCount) + ' دانش‌آموز فعال';
    if (btnEl) btnEl.setAttribute('data-sg-id', sg.id);
  };

  window.inspectSelectedHeroSubgroup = function () {
    var btn = document.getElementById('hero-selected-sg-btn');
    var sgId = btn ? btn.getAttribute('data-sg-id') : 'sg-ai';
    if (sgId) window.openSubgroupDrawer(sgId);
  };

  /* ---------------- 4. QUOTES CAROUSEL & ROADMAP ---------------- */
  var quoteIndex = 0;
  window.stepQuote = function (delta) {
    var quotes = (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.siteConfig && window.NUKHBE_DATA.state.siteConfig.quotes) || [];
    if (!quotes.length) return;
    quoteIndex = (quoteIndex + delta + quotes.length) % quotes.length;
    window.setQuote(quoteIndex);
  };

  window.setQuote = function (idx) {
    var quotes = (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.siteConfig && window.NUKHBE_DATA.state.siteConfig.quotes) || [];
    if (!quotes.length) return;
    quoteIndex = idx % quotes.length;
    var q = quotes[quoteIndex];
    var topic = document.getElementById('quote-topic');
    var date = document.getElementById('quote-date');
    var text = document.getElementById('quote-text');
    var speaker = document.getElementById('quote-speaker');
    var role = document.getElementById('quote-role');
    var av = document.getElementById('quote-avatar-img');
    if (topic) topic.textContent = q.focusTopic;
    if (date) date.textContent = 'تاریخ: ' + q.date;
    if (text) text.textContent = '«' + q.quote + '»';
    if (speaker) speaker.textContent = q.speaker;
    if (role) role.textContent = q.role;
    if (av) {
      if (q.avatarUrl) {
        av.src = q.avatarUrl;
        av.classList.remove('hidden');
      } else {
        av.src = '';
        av.classList.add('hidden');
      }
    }

    quotes.forEach(function (_, i) {
      var dot = document.getElementById('quote-dot-' + i);
      if (dot) {
        dot.className = i === quoteIndex
          ? 'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors bg-brand-primary text-white'
          : 'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700';
      }
    });
  };

  window.selectRoadmapStep = function (stepNum) {
    var steps = (window.NUKHBE_DATA && window.NUKHBE_DATA.roadmapSteps) || [];
    var step = steps.find(function (s) { return s.step === stepNum; }) || steps[0];
    if (!step) return;

    steps.forEach(function (item) {
      var card = document.getElementById('roadmap-btn-' + item.step);
      var dur = document.getElementById('roadmap-dur-' + item.step);
      var sub = document.getElementById('roadmap-sub-' + item.step);
      var sel = item.step === stepNum;
      if (card) {
        card.className = sel
          ? 'text-right p-5 rounded-2xl border transition-all duration-200 hover:-translate-y-1 bg-brand-primary text-white border-brand-primary shadow-md'
          : 'text-right p-5 rounded-2xl border transition-all duration-200 hover:-translate-y-1 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 hover:border-brand-primary/50 dark:hover:border-cyan-500/50';
      }
      if (dur) dur.className = 'text-xs font-semibold tabular-nums ' + (sel ? 'text-cyan-200' : 'text-slate-500 dark:text-slate-400');
      if (sub) sub.className = 'text-xs mt-2 leading-5 ' + (sel ? 'text-white/85' : 'text-slate-500 dark:text-slate-400');
    });

    var badge = document.getElementById('roadmap-detail-badge');
    var title = document.getElementById('roadmap-detail-title');
    var desc = document.getElementById('roadmap-detail-desc');
    var list = document.getElementById('roadmap-detail-deliverables');
    if (badge) badge.textContent = 'گام ' + window.toPersianDigits(step.step) + ' از ۴ · ' + step.duration;
    if (title) title.textContent = step.title;
    if (desc) desc.textContent = step.description;
    if (list) {
      list.innerHTML = step.deliverables.map(function (d) {
        return '<li class="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">' +
          '<span class="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">✓</span>' +
          '<span>' + window.escapeHtml(d) + '</span></li>';
      }).join('');
    }
  };

  /* ---------------- 5. SUBGROUP SLIDE-OVER DRAWER ---------------- */
  window.openSubgroupDrawer = function (sgId) {
    var subgroups = (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.subgroups) || [];
    var sg = subgroups.find(function (s) { return s.id === sgId; });
    if (!sg) return;

    document.getElementById('sg-drawer-tag').textContent = 'زیرگروه ' + sg.index + ' · ' + sg.englishTag;
    document.getElementById('subgroup-drawer-title').textContent = sg.title;
    document.getElementById('sg-drawer-desc').textContent = sg.description;
    document.getElementById('sg-drawer-mentor').textContent = 'سرپرست علمی: ' + sg.leadMentor;
    document.getElementById('sg-drawer-cap').textContent =
      'پذیرش فعلی: ' + window.toPersianDigits(sg.enrolledCount) + ' از ' + window.toPersianDigits(sg.capacity) + ' نفر';

    document.getElementById('sg-drawer-syllabus').innerHTML = (sg.syllabus || []).map(function (item, idx) {
      return '<li class="flex items-start gap-2"><span class="font-bold text-brand-primary dark:text-cyan-400 tabular-nums">' +
        window.toPersianDigits(idx + 1) + '.</span><span>' + window.escapeHtml(item) + '</span></li>';
    }).join('');

    document.getElementById('sg-drawer-projects').innerHTML = (sg.featuredProjects || []).map(function (proj) {
      return '<li class="flex items-start gap-2"><span class="text-emerald-600 dark:text-emerald-400 font-bold">✓</span><span>' +
        window.escapeHtml(proj) + '</span></li>';
    }).join('');

    document.getElementById('sg-drawer-skills').textContent = (sg.skills || []).join(' · ');
    document.getElementById('subgroup-drawer').classList.remove('hidden');
  };

  window.closeSubgroupDrawer = function () {
    document.getElementById('subgroup-drawer').classList.add('hidden');
  };

  /* ---------------- 6. PROTOTYPE SHOWCASE FILTERS & UPVOTE ---------------- */
  var showcaseFilters = { subgroupId: 'همه', city: 'همه', techTag: 'همه', search: '' };

  window.setShowcaseSubgroup = function (sgId) {
    showcaseFilters.subgroupId = sgId;
    document.querySelectorAll('.showcase-sg-tab').forEach(function (btn) {
      var val = btn.getAttribute('data-sg');
      btn.className = val === sgId
        ? 'showcase-sg-tab px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
        : 'showcase-sg-tab px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
    });
    applyShowcaseFilters();
  };

  window.toggleShowcaseCity = function (city) {
    showcaseFilters.city = showcaseFilters.city === city ? 'همه' : city;
    var sel = document.getElementById('showcase-city-filter');
    if (sel) sel.value = showcaseFilters.city;
    applyShowcaseFilters();
  };

  window.toggleShowcaseTag = function (tag) {
    showcaseFilters.techTag = showcaseFilters.techTag === tag ? 'همه' : tag;
    var sel = document.getElementById('showcase-tech-filter');
    if (sel) sel.value = showcaseFilters.techTag;
    applyShowcaseFilters();
  };

  window.onShowcaseFilterChange = function () {
    var citySel = document.getElementById('showcase-city-filter');
    var tagSel = document.getElementById('showcase-tech-filter');
    var searchInp = document.getElementById('showcase-search-input');
    showcaseFilters.city = citySel ? citySel.value : 'همه';
    showcaseFilters.techTag = tagSel ? tagSel.value : 'همه';
    showcaseFilters.search = searchInp ? searchInp.value : '';
    applyShowcaseFilters();
  };

  window.resetShowcaseFilters = function () {
    showcaseFilters = { subgroupId: 'همه', city: 'همه', techTag: 'همه', search: '' };
    var citySel = document.getElementById('showcase-city-filter');
    var tagSel = document.getElementById('showcase-tech-filter');
    var searchInp = document.getElementById('showcase-search-input');
    if (citySel) citySel.value = 'همه';
    if (tagSel) tagSel.value = 'همه';
    if (searchInp) searchInp.value = '';
    window.setShowcaseSubgroup('همه');
  };

  function applyShowcaseFilters() {
    var cards = document.querySelectorAll('.showcase-card');
    var q = showcaseFilters.search.trim().toLowerCase();
    var visibleCount = 0;

    cards.forEach(function (card) {
      var sg = card.getAttribute('data-sg') || '';
      var city = card.getAttribute('data-city') || '';
      var tags = (card.getAttribute('data-tags') || '').split('|');
      var text = (card.getAttribute('data-search') || '').toLowerCase();

      var ok = true;
      if (showcaseFilters.subgroupId !== 'همه' && sg !== showcaseFilters.subgroupId) ok = false;
      if (ok && showcaseFilters.city !== 'همه' && city !== showcaseFilters.city) ok = false;
      if (ok && showcaseFilters.techTag !== 'همه' && tags.indexOf(showcaseFilters.techTag) === -1) ok = false;
      if (ok && q && text.indexOf(q) === -1) ok = false;

      card.classList.toggle('hidden', !ok);
      if (ok) visibleCount++;
    });

    var countEl = document.getElementById('showcase-count');
    if (countEl) {
      countEl.textContent = 'نمایش ' + window.toPersianDigits(visibleCount) + ' از ' + window.toPersianDigits(cards.length) + ' طرح';
    }
    var emptyEl = document.getElementById('showcase-empty');
    if (emptyEl) emptyEl.classList.toggle('hidden', visibleCount > 0);

    var resetBtn = document.getElementById('showcase-reset-btn');
    var hasActive = showcaseFilters.subgroupId !== 'همه' || showcaseFilters.city !== 'همه' || showcaseFilters.techTag !== 'همه' || q.length > 0;
    if (resetBtn) resetBtn.classList.toggle('hidden', !hasActive);
  }

  window.upvoteTeam = async function (teamId) {
    try {
      var json = await window.apiCall('toggle_team_upvote', { teamId: teamId });
      var teams = (json.state && json.state.teams) || [];
      var updated = teams.find(function (t) { return t.id === teamId; });
      if (!updated) return;
      var btn = document.getElementById('upvote-btn-' + teamId);
      var lbl = document.getElementById('upvote-label-' + teamId);
      if (lbl) lbl.textContent = 'پسندیدن (' + window.toPersianDigits(updated.upvotes) + ')';
      if (btn) {
        btn.className = updated.upvotedByMe
          ? 'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all duration-200 tabular-nums cursor-pointer bg-cyan-50 dark:bg-cyan-950/50 border-cyan-500 text-cyan-800 dark:text-cyan-200 shadow-2xs'
          : 'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all duration-200 tabular-nums cursor-pointer border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-400/70 hover:bg-cyan-50/50 dark:hover:bg-slate-800';
      }
    } catch (err) {
      window.showToast(err.message, 'warning');
    }
  };

  window.openPrototypeModal = function (teamId) {
    var teams = (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.teams) || [];
    var team = teams.find(function (t) { return t.id === teamId; });
    if (!team) return;

    document.getElementById('proto-modal-sub').textContent = team.teamName + ' · ' + team.city;
    document.getElementById('prototype-modal-title').textContent = team.projectTitle;
    document.getElementById('proto-modal-summary').textContent = team.summary;
    document.getElementById('proto-modal-members').textContent = (team.members || []).join('، ');
    document.getElementById('proto-modal-school').textContent = team.school + ' · ' + (team.assignedMentorName || 'در حال تخصیص');
    document.getElementById('proto-modal-tags').textContent = (team.techTags || []).join(' · ');
    document.getElementById('proto-modal-sponsor').textContent = team.sponsoredBy || 'آماده جذب حامی دانش‌بنیان';
    var mediaBox = document.getElementById('proto-modal-media');
    if (mediaBox) {
      var photos = [];
      if (team.imageUrl) photos.push(team.imageUrl);
      (team.gallery || []).forEach(function (u) { if (u && photos.indexOf(u) === -1) photos.push(u); });
      if (photos.length) {
        mediaBox.classList.remove('hidden');
        mediaBox.innerHTML = '<div class="h-52 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800"><img id="proto-modal-main-img" src="' + window.escapeHtml(photos[0]) + '" alt="" class="w-full h-full object-cover" /></div>' +
          (photos.length > 1 ? '<div class="grid grid-cols-5 gap-2">' + photos.map(function (u) { return '<button type="button" onclick="document.getElementById(\'proto-modal-main-img\').src=\'' + window.escapeHtml(u) + '\'" class="h-14 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 cursor-pointer"><img src="' + window.escapeHtml(u) + '" alt="" class="w-full h-full object-cover" /></button>'; }).join('') + '</div>' : '');
      } else {
        mediaBox.classList.add('hidden');
        mediaBox.innerHTML = '';
      }
    }
    var trlEl = document.getElementById('proto-modal-trl');
    if (trlEl) {
      trlEl.textContent = 'TRL ' + window.toPersianDigits(team.trlLevel || 4) + ' از ۹';
    }
    var linksEl = document.getElementById('proto-modal-links');
    if (linksEl) {
      var btns = '';
      if (team.repoUrl) {
        btns += '<a href="' + window.escapeHtml(team.repoUrl) + '" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 text-white font-bold hover:opacity-90">مخزن کد (Git) ↗</a>';
      }
      if (team.demoUrl) {
        btns += '<a href="' + window.escapeHtml(team.demoUrl) + '" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-brand-primary text-white font-bold hover:opacity-90">دموی آنلاین ↗</a>';
      }
      linksEl.innerHTML = btns || '<span class="text-slate-400">در حال تکمیل مستندات آنلاین</span>';
    }
    document.getElementById('proto-modal-logs').innerHTML = (team.prototypeLogs || []).map(function (log) {
      return '<div class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">' +
        '<div class="flex items-center justify-between font-bold text-slate-900 dark:text-white"><span>' + window.escapeHtml(log.milestone) + '</span>' +
        '<span class="text-slate-400 tabular-nums">' + window.escapeHtml(log.date) + '</span></div>' +
        '<p class="text-slate-600 dark:text-slate-300 leading-6">' + window.escapeHtml(log.note) + '</p></div>';
    }).join('');
    document.getElementById('prototype-modal').classList.remove('hidden');
  };

  window.closePrototypeModal = function () {
    document.getElementById('prototype-modal').classList.add('hidden');
  };

  /* ---------------- 7. NEWS FILTERS & ARTICLE MODAL ---------------- */
  var newsFilter = { category: 'همه', search: '' };

  window.setNewsCategory = function (cat) {
    newsFilter.category = cat;
    document.querySelectorAll('.news-cat-btn').forEach(function (btn) {
      var val = btn.getAttribute('data-cat');
      btn.className = val === cat
        ? 'news-cat-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
        : 'news-cat-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
    });
    applyNewsFilter();
  };

  window.onNewsSearchChange = function (val) {
    newsFilter.search = val || '';
    applyNewsFilter();
  };

  window.resetNewsFilter = function () {
    newsFilter = { category: 'همه', search: '' };
    var inp = document.getElementById('news-search-input');
    if (inp) inp.value = '';
    window.setNewsCategory('همه');
  };

  function applyNewsFilter() {
    var cards = document.querySelectorAll('.news-card');
    var q = newsFilter.search.trim().toLowerCase();
    var count = 0;
    cards.forEach(function (card) {
      var cat = card.getAttribute('data-cat') || '';
      var text = (card.getAttribute('data-search') || '').toLowerCase();
      var ok = (newsFilter.category === 'همه' || cat === newsFilter.category) && (!q || text.indexOf(q) !== -1);
      card.classList.toggle('hidden', !ok);
      if (ok) count++;
    });
    var emptyEl = document.getElementById('news-empty');
    if (emptyEl) emptyEl.classList.toggle('hidden', count > 0);
  }

  window.openArticleModal = function (newsId) {
    var list = (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.news) || [];
    var item = list.find(function (n) { return n.id === newsId; });
    if (!item) return;
    var aImg = document.getElementById('article-modal-img');
    var aWrap = document.getElementById('article-modal-img-wrap');
    var photos = [];
    if (item.imageUrl) photos.push(item.imageUrl);
    (item.gallery || []).forEach(function (u) { if (u && photos.indexOf(u) === -1) photos.push(u); });
    if (aImg) {
      if (photos.length) {
        aImg.src = photos[0];
        aImg.classList.remove('hidden');
        if (aWrap) aWrap.className = 'relative h-56 sm:h-64 bg-slate-900';
      } else {
        aImg.src = '';
        aImg.classList.add('hidden');
        if (aWrap) aWrap.className = 'relative h-14 bg-slate-900';
      }
    }
    document.getElementById('article-modal-cat').textContent = item.category;
    document.getElementById('article-modal-date').textContent = window.toPersianDigits(item.date);
    document.getElementById('article-modal-author').textContent = item.author;
    document.getElementById('article-modal-title').textContent = item.title;
    document.getElementById('article-modal-summary').textContent = item.summary;
    document.getElementById('article-modal-content').textContent = item.content;
    var galEl = document.getElementById('article-modal-gallery');
    if (galEl) {
      if (photos.length > 1) {
        galEl.classList.remove('hidden');
        galEl.innerHTML = photos.map(function (u) {
          return '<button type="button" onclick="document.getElementById(\'article-modal-img\').src=\'' + window.escapeHtml(u) + '\'" class="h-16 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 hover:border-cyan-500 cursor-pointer"><img src="' + window.escapeHtml(u) + '" alt="" class="w-full h-full object-cover" /></button>';
        }).join('');
      } else {
        galEl.classList.add('hidden');
        galEl.innerHTML = '';
      }
    }
    var aShare = document.getElementById('article-modal-share-link');
    if (aShare) aShare.href = 'article.html?type=news&id=' + encodeURIComponent(item.id || '');
    document.getElementById('article-modal').classList.remove('hidden');
  };

  /* ---------------- 7.5 VIRTUAL EXHIBITION FILTER & LIGHTBOX ---------------- */
  window.setExhibitionCategory = function (cat) {
    document.querySelectorAll('.exh-cat-btn').forEach(function (btn) {
      var v = btn.getAttribute('data-exh-cat');
      btn.className = (v === cat)
        ? 'exh-cat-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap bg-cyan-500 text-slate-950'
        : 'exh-cat-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap text-slate-200 hover:bg-white/10';
    });
    document.querySelectorAll('.exh-card').forEach(function (card) {
      var c = card.getAttribute('data-exh-cat') || '';
      card.classList.toggle('hidden', !(cat === 'همه' || c === cat));
    });
  };

  window.openExhibitionLightbox = function (id) {
    var list = (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.virtualExhibition) || [];
    var item = list.find(function (x) { return x.id === id; });
    if (!item) return;
    var photos = [];
    if (item.imageUrl) photos.push(item.imageUrl);
    (item.gallery || []).forEach(function (u) { if (u && photos.indexOf(u) === -1) photos.push(u); });
    var lbImg = document.getElementById('exh-lb-img');
    if (lbImg) {
      if (photos.length) {
        lbImg.src = photos[0];
        lbImg.classList.remove('hidden');
      } else {
        lbImg.src = '';
        lbImg.classList.add('hidden');
      }
    }
    document.getElementById('exh-lb-code').textContent = item.boothCode || 'G';
    document.getElementById('exh-lb-meta').textContent = (item.category || '') + ' · ' + (item.city || '') + (item.creator ? ' · ' + item.creator : '') + (item.date ? ' · ' + item.date : '');
    document.getElementById('exh-lb-title').textContent = item.title || '';
    document.getElementById('exh-lb-desc').textContent = item.description || '';
    var tb = document.getElementById('exh-lb-thumbs');
    if (tb) {
      if (photos.length > 1) {
        tb.classList.remove('hidden');
        tb.innerHTML = photos.map(function (u) {
          return '<button type="button" onclick="window.selectExhibitionPhoto(\'' + window.escapeHtml(u) + '\')" class="w-20 h-14 rounded-lg overflow-hidden border border-slate-700 hover:border-cyan-400 shrink-0 cursor-pointer"><img src="' + window.escapeHtml(u) + '" alt="" class="w-full h-full object-cover" /></button>';
        }).join('');
      } else {
        tb.classList.add('hidden');
        tb.innerHTML = '';
      }
    }
    var lbShare = document.getElementById('exh-lb-share-link');
    if (lbShare) lbShare.href = 'article.html?type=exhibition&id=' + encodeURIComponent(item.id || '');
    document.getElementById('exhibition-lightbox').classList.remove('hidden');
  };

  window.selectExhibitionPhoto = function (url) {
    var img = document.getElementById('exh-lb-img');
    if (img) img.src = url;
  };

  window.closeExhibitionLightbox = function () {
    var m = document.getElementById('exhibition-lightbox');
    if (m) m.classList.add('hidden');
  };

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      window.closeExhibitionLightbox();
      if (typeof window.closeArticleModal === 'function') window.closeArticleModal();
      if (typeof window.closeTechTheater === 'function') window.closeTechTheater();
      if (typeof window.closeEventRegisterModal === 'function') window.closeEventRegisterModal();
    }
  });

  window.closeArticleModal = function () {
    document.getElementById('article-modal').classList.add('hidden');
  };

  /* ---------------- 8. FAQ & CONTACT FORM ---------------- */
  window.toggleFaq = function (faqId) {
    document.querySelectorAll('.faq-item').forEach(function (wrap) {
      var id = wrap.getAttribute('data-faq-id');
      var body = wrap.querySelector('.faq-body');
      var chev = wrap.querySelector('.faq-chevron');
      var isTarget = id === faqId;
      var currentlyOpen = body && !body.classList.contains('hidden');
      if (isTarget && !currentlyOpen) {
        body.classList.remove('hidden');
        if (chev) chev.classList.add('rotate-180');
      } else {
        if (body) body.classList.add('hidden');
        if (chev) chev.classList.remove('rotate-180');
      }
    });
  };

  window.submitContactInquiry = async function (e) {
    e.preventDefault();
    var errEl = document.getElementById('inq-error');
    var okEl = document.getElementById('inq-success');
    if (errEl) { errEl.classList.add('hidden'); errEl.textContent = ''; }
    if (okEl) okEl.classList.add('hidden');

    var payload = {
      senderName: (document.getElementById('inq-name') || {}).value || '',
      contactInfo: (document.getElementById('inq-contact') || {}).value || '',
      senderRole: (document.getElementById('inq-role') || {}).value || '',
      subject: (document.getElementById('inq-subject') || {}).value || '',
      message: (document.getElementById('inq-message') || {}).value || '',
      website_hp: (document.getElementById('inq-hp') || {}).value || ''
    };

    var fileInp = document.getElementById('inq-file');
    var attFile = (fileInp && fileInp.files && fileInp.files[0]) ? fileInp.files[0] : null;
    try {
      var json;
      if (attFile) {
        var fd = new FormData();
        fd.append('action', 'submit_inquiry');
        fd.append('csrfToken', (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.csrfToken) || '');
        Object.keys(payload).forEach(function (k) { fd.append(k, payload[k]); });
        fd.append('attachment', attFile);
        var res = await fetch('api.php', {
          method: 'POST',
          headers: { 'X-CSRF-Token': (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.csrfToken) || '' },
          body: fd
        });
        json = await res.json();
        if (!res.ok || !json.ok) throw new Error((json && json.error) || 'خطا در ارسال پیام');
        if (json.state && window.NUKHBE_DATA) window.NUKHBE_DATA.state = json.state;
        if (json.toast) window.showToast(json.toast, 'success');
      } else {
        json = await window.apiCall('submit_inquiry', payload);
      }
      document.getElementById('inq-name').value = '';
      document.getElementById('inq-contact').value = '';
      document.getElementById('inq-subject').value = '';
      document.getElementById('inq-message').value = '';
      if (fileInp) fileInp.value = '';
      if (okEl) {
        okEl.textContent = json.trackingCode
          ? ('پیام شما با موفقیت ثبت شد. کد رهگیری پیگیری پرونده: ' + json.trackingCode)
          : 'پیام شما با موفقیت ثبت و به کارتابل دبیرخانه ارسال شد.';
        okEl.classList.remove('hidden');
      }
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message || 'خطا در ارسال پیام';
        errEl.classList.remove('hidden');
      }
    }
  };

  /* ---------------- 8.5 EVENTS, TEAM HUB, BMN TABS & SERVICE DESK TRACKING ---------------- */
  window.openEventRegisterModal = function (eventId, title) {
    var m = document.getElementById('event-register-modal');
    if (!m) return;
    document.getElementById('evt-reg-id').value = eventId || '';
    document.getElementById('evt-reg-modal-title').textContent = title || '';
    var err = document.getElementById('evt-reg-error');
    if (err) { err.classList.add('hidden'); err.textContent = ''; }
    m.classList.remove('hidden');
  };

  window.closeEventRegisterModal = function () {
    var m = document.getElementById('event-register-modal');
    if (m) m.classList.add('hidden');
  };

  window.submitEventRegistration = async function (e) {
    e.preventDefault();
    var errEl = document.getElementById('evt-reg-error');
    var btnSub = document.getElementById('evt-reg-submit');
    if (errEl) { errEl.classList.add('hidden'); errEl.textContent = ''; }
    if (btnSub) { btnSub.disabled = true; btnSub.textContent = 'در حال ثبت‌نام...'; }
    var eventId = (document.getElementById('evt-reg-id') || {}).value || '';
    try {
      var json = await window.apiCall('register_event', {
        eventId: eventId,
        fullName: (document.getElementById('evt-reg-name') || {}).value || '',
        phone: (document.getElementById('evt-reg-phone') || {}).value || '',
        city: (document.getElementById('evt-reg-city') || {}).value || 'تبریز',
        grade: (document.getElementById('evt-reg-grade') || {}).value || 'دهم',
        school: (document.getElementById('evt-reg-school') || {}).value || ''
      });
      var events = (json.state && json.state.events) || [];
      var ev = events.find(function (x) { return x.id === eventId; });
      if (ev) {
        var pct = ev.capacity > 0 ? Math.min(100, Math.round((ev.registeredCount / ev.capacity) * 100)) : 0;
        var cEl = document.getElementById('evt-count-' + eventId);
        var pEl = document.getElementById('evt-pct-' + eventId);
        var bEl = document.getElementById('evt-bar-' + eventId);
        var btn = document.getElementById('evt-btn-' + eventId);
        if (cEl) cEl.textContent = window.toPersianDigits(ev.registeredCount);
        if (pEl) pEl.textContent = window.toPersianDigits(pct) + '٪';
        if (bEl) bEl.style.width = pct + '%';
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'ثبت‌نام انجام شد ✓' + (json.trackingCode ? (' (' + json.trackingCode + ')') : '');
          btn.className = 'w-full py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white opacity-90 cursor-default';
        }
      }
      window.closeEventRegisterModal();
      document.getElementById('evt-reg-name').value = '';
      document.getElementById('evt-reg-phone').value = '';
      document.getElementById('evt-reg-school').value = '';
    } catch (err) {
      if (errEl) { errEl.textContent = err.message || 'خطا در ثبت‌نام'; errEl.classList.remove('hidden'); }
    } finally {
      if (btnSub) { btnSub.disabled = false; btnSub.textContent = 'تأیید و ثبت‌نام'; }
    }
  };

  window.submitMatchmakingPost = async function (e) {
    e.preventDefault();
    try {
      var json = await window.apiCall('add_matchmaking_post', {
        authorName: document.getElementById('mm-author').value,
        city: document.getElementById('mm-city').value,
        projectTopic: document.getElementById('mm-topic').value,
        neededRole: document.getElementById('mm-needed').value
      });
      document.getElementById('new-matchmaking-form').classList.add('hidden');
      document.getElementById('mm-author').value = '';
      document.getElementById('mm-topic').value = '';
      document.getElementById('mm-needed').value = '';
      var posts = (json.state && json.state.matchmakingPosts) || [];
      var grid = document.getElementById('matchmaking-grid');
      if (grid && posts.length) {
        grid.innerHTML = posts.map(function (mm) {
          return '<div class="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4 text-xs">' +
            '<div class="space-y-2.5"><div class="flex items-center justify-between text-[11px] text-slate-500">' +
            '<span class="font-bold text-brand-primary dark:text-cyan-400">' + window.escapeHtml(mm.authorName + ' · ' + mm.city) + '</span>' +
            '<span class="tabular-nums">' + window.escapeHtml(mm.createdAt) + '</span></div>' +
            '<h3 class="text-sm font-extrabold text-slate-900 dark:text-white leading-6">' + window.escapeHtml(mm.projectTopic) + '</h3>' +
            '<div class="p-3 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700"><span class="text-[11px] text-slate-500 block">نیازمند هم‌تیمی در حوزه:</span><strong>' + window.escapeHtml(mm.neededRole) + '</strong></div>' +
            '<div class="text-slate-500">مهارت‌های فعلی: <span class="font-semibold text-slate-700 dark:text-slate-200">' + window.escapeHtml(mm.offeredSkill) + '</span></div></div>' +
            '<div class="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between">' +
            '<span class="text-slate-500 tabular-nums"><strong id="mm-cnt-' + window.escapeHtml(mm.id) + '">' + window.toPersianDigits(mm.interestsCount) + '</strong> نفر اعلام آمادگی کرده‌اند</span>' +
            '<button type="button" onclick="expressTeamInterest(\'' + window.escapeHtml(mm.id) + '\')" class="px-3.5 py-2 rounded-xl bg-brand-primary text-white font-bold">اعلام آمادگی همکاری</button></div></div>';
        }).join('');
      }
    } catch (err) {
      window.showToast(err.message, 'warning');
    }
  };

  window.expressTeamInterest = async function (postId) {
    try {
      var json = await window.apiCall('toggle_matchmaking_interest', { postId: postId });
      var posts = (json.state && json.state.matchmakingPosts) || [];
      var item = posts.find(function (p) { return p.id === postId; });
      var el = document.getElementById('mm-cnt-' + postId);
      if (item && el) el.textContent = window.toPersianDigits(item.interestsCount);
    } catch (err) {
      window.showToast(err.message, 'warning');
    }
  };

  window.switchBmnTab = function (tab) {
    var progPanel = document.getElementById('bmn-panel-programs');
    var regsPanel = document.getElementById('bmn-panel-regs');
    var progBtn = document.getElementById('bmn-tab-programs');
    var regsBtn = document.getElementById('bmn-tab-regs');
    var isProg = (tab === 'programs');
    if (progPanel) progPanel.classList.toggle('hidden', !isProg);
    if (regsPanel) regsPanel.classList.toggle('hidden', isProg);
    if (progBtn) progBtn.className = isProg ? 'px-4 py-2 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'px-4 py-2 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300';
    if (regsBtn) regsBtn.className = !isProg ? 'px-4 py-2 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'px-4 py-2 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300';
  };

  window.switchServiceDeskTab = function (tab) {
    var subPanel = document.getElementById('sd-panel-submit');
    var trkPanel = document.getElementById('sd-panel-track');
    var subBtn = document.getElementById('sd-tab-submit');
    var trkBtn = document.getElementById('sd-tab-track');
    var isSub = (tab === 'submit');
    if (subPanel) subPanel.classList.toggle('hidden', !isSub);
    if (trkPanel) trkPanel.classList.toggle('hidden', isSub);
    if (subBtn) subBtn.className = isSub ? 'px-3 py-1.5 rounded-lg font-bold bg-white dark:bg-slate-900 shadow-2xs' : 'px-3 py-1.5 rounded-lg font-bold text-slate-500';
    if (trkBtn) trkBtn.className = !isSub ? 'px-3 py-1.5 rounded-lg font-bold bg-white dark:bg-slate-900 shadow-2xs' : 'px-3 py-1.5 rounded-lg font-bold text-slate-500';
  };

  window.trackInquiryByCode = async function (e) {
    e.preventDefault();
    var code = (document.getElementById('track-inq-code') || {}).value || '';
    var box = document.getElementById('track-inq-result');
    if (!box) return;
    try {
      var res = await fetch('api.php?action=track_inquiry&code=' + encodeURIComponent(code));
      var json = await res.json();
      var inq = json.inquiry;
      if (!inq) {
        box.innerHTML = '<div class="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 text-rose-700 dark:text-rose-300 font-bold">درخواستی با این کد رهگیری یافت نشد.</div>';
        return;
      }
      box.innerHTML =
        '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">' +
        '<div class="flex justify-between font-bold"><span>کد: <span class="font-mono-tabular">' + window.escapeHtml(inq.trackingCode) + '</span></span>' +
        '<span class="' + (inq.status === 'بررسی شده' ? 'text-emerald-600' : 'text-amber-600') + '">' + window.escapeHtml(inq.status) + '</span></div>' +
        '<div class="font-extrabold text-sm">' + window.escapeHtml(inq.subject) + '</div>' +
        '<div class="text-slate-500">نقش: ' + window.escapeHtml(inq.senderRole) + ' · تاریخ ثبت: ' + window.escapeHtml(inq.createdAt) + '</div>' +
        (inq.adminReply
          ? '<div class="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 text-emerald-800 dark:text-emerald-200"><strong>پاسخ کارشناس دبیرخانه:</strong> ' + window.escapeHtml(inq.adminReply) + '</div>'
          : '<div class="text-slate-400">در انتظار بررسی و ثبت پاسخ کارشناس دبیرخانه کمیته.</div>') +
        '</div>';
    } catch (err) {
      window.showToast('خطا در استعلام کد رهگیری', 'warning');
    }
  };

  /* ---------------- 9. FLOATING AI SUBGROUP FINDER WIDGET ---------------- */
  var finderState = { open: false, step: 1, answers: {} };
  var RATIONALE = {
    'sg-ai': {
      rationale: 'علاقه شما به تحلیل داده، الگوریتم‌ها و مدل‌های هوشمند دقیقاً با مسیر زیرگروه هوش مصنوعی، داده و یادگیری ماشین هم‌راستا است.',
      starterIdea: 'ساخت مدل تشخیص زودهنگام آفات باغات سیب مراغه با بینایی ماشین روی تلفن همراه'
    },
    'sg-robotics': {
      rationale: 'تمایل شما به ساخت سخت‌افزار، حسگرها و کنترل سیستم‌های فیزیکی، شما را گزینه‌ای عالی برای زیرگروه رباتیک، مکاترونیک و سیستم‌های هوشمند می‌کند.',
      starterIdea: 'طراحی سامانه آبیاری قطره‌ای هوشمند با ESP32 و حسگر رطوبت عمقی برای حوضه دریاچه ارومیه'
    },
    'sg-labs': {
      rationale: 'روحیه کارگاهی و علاقه شما به نمونه‌سازی عملی و کار با تجهیزات آزمایشگاهی با ماموریت زیرگروه آزمایشگاه‌های مشترک و نمونه‌سازی کاملاً منطبق است.',
      starterIdea: 'طراحی و چاپ سه‌بعدی محفظه مقاوم به سرمای زیر صفر برای ایستگاه‌های هواشناسی روستایی'
    },
    'sg-talent': {
      rationale: 'نگاه پژوهش‌محور و انگیزه شما برای شناخت دقیق استعدادها و ترسیم مسیر علمی بلندمدت با زیرگروه استعدادیابی عمیق و استمرار مسیر رشد همسو است.',
      starterIdea: 'تدوین کارنامه مهارتی میان‌رشته‌ای و شرکت در بوت‌کمپ هدایت پژوهشی شهاب'
    },
    'sg-mentoring': {
      rationale: 'انرژی بالای شما در کار تیمی، ارائه دستاوردها و رقابت‌های علمی و فناورانه شما را برای زیرگروه منتورینگ، شبکه‌سازی و مسابقات ایده‌آل می‌سازد.',
      starterIdea: 'تشکیل تیم دانش‌آموزی برای حضور در لیگ ملی هوش مصنوعی و جشنواره جوان خوارزمی'
    },
    'sg-innovation': {
      rationale: 'دغدغه شما برای حل چالش‌های واقعی استان و فناوری مسئولانه، هسته اصلی زیرگروه نوآوری، حل مسائل بومی و فناوری مسئولانه است.',
      starterIdea: 'طراحی سامانه هوشمند کاهش تلفات انرژی گرمایشی در مدارس مناطق سردسیر اهر و سراب'
    }
  };

  window.toggleSubgroupFinder = function (forceOpen) {
    finderState.open = typeof forceOpen === 'boolean' ? forceOpen : !finderState.open;
    var box = document.getElementById('subgroup-finder-box');
    if (box) box.classList.toggle('hidden', !finderState.open);
    if (finderState.open) renderFinderStep();
  };

  window.setFinderAnswer = function (key, val, nextStep) {
    finderState.answers[key] = val;
    finderState.step = nextStep;
    renderFinderStep();
  };

  window.resetSubgroupFinder = function () {
    finderState.step = 1;
    finderState.answers = {};
    renderFinderStep();
  };

  function computeRecommendation() {
    var a = finderState.answers;
    var scores = { 'sg-ai': 10, 'sg-robotics': 10, 'sg-labs': 10, 'sg-talent': 10, 'sg-mentoring': 10, 'sg-innovation': 10 };
    if (a.interestArea === 'algorithms') { scores['sg-ai'] += 45; scores['sg-innovation'] += 10; }
    if (a.interestArea === 'hardware') { scores['sg-robotics'] += 45; scores['sg-labs'] += 15; }
    if (a.interestArea === 'prototyping') { scores['sg-labs'] += 45; scores['sg-robotics'] += 15; }
    if (a.interestArea === 'discovery') { scores['sg-talent'] += 45; scores['sg-mentoring'] += 10; }
    if (a.interestArea === 'teamwork') { scores['sg-mentoring'] += 45; scores['sg-innovation'] += 10; }
    if (a.interestArea === 'localImpact') { scores['sg-innovation'] += 45; scores['sg-ai'] += 10; }

    if (a.workStyle === 'coding') { scores['sg-ai'] += 25; scores['sg-innovation'] += 8; }
    if (a.workStyle === 'building') { scores['sg-robotics'] += 20; scores['sg-labs'] += 25; }
    if (a.workStyle === 'research') { scores['sg-talent'] += 25; scores['sg-innovation'] += 12; }
    if (a.workStyle === 'competing') { scores['sg-mentoring'] += 25; scores['sg-robotics'] += 10; }

    if (a.goal === 'aiModel') scores['sg-ai'] += 20;
    if (a.goal === 'smartDevice') { scores['sg-robotics'] += 20; scores['sg-labs'] += 12; }
    if (a.goal === 'socialSolution') { scores['sg-innovation'] += 20; scores['sg-mentoring'] += 8; }
    if (a.goal === 'careerPath') { scores['sg-talent'] += 20; scores['sg-mentoring'] += 12; }

    var bestId = 'sg-ai', bestScore = -1;
    Object.keys(scores).forEach(function (k) {
      if (scores[k] > bestScore) { bestScore = scores[k]; bestId = k; }
    });
    return {
      subgroupId: bestId,
      matchScore: Math.min(98, Math.max(76, Math.round(bestScore))),
      info: RATIONALE[bestId]
    };
  }

  function renderFinderStep() {
    var sub = document.getElementById('finder-subtitle');
    var body = document.getElementById('finder-body');
    if (!body) return;
    if (sub) {
      sub.textContent = finderState.step <= 3
        ? ('تطبیق زیرگروه و پروژه بومی · پرسش ' + window.toPersianDigits(finderState.step) + ' از ۳')
        : 'پیشنهاد اختصاصی زیرگروه و پروژه';
    }

    if (finderState.step === 1) {
      var q1 = [
        { v: 'algorithms', l: 'کدنویسی، داده و هوش مصنوعی', d: 'الگوریتم‌ها، تحلیل تصویر و یادگیری ماشین' },
        { v: 'hardware', l: 'رباتیک، مدار و حسگرهای هوشمند', d: 'ساخت ربات، میکروکنترلر و اینترنت اشیا' },
        { v: 'prototyping', l: 'کارگاه، چاپ سه‌بعدی و آزمایشگاه', d: 'تبدیل طرح به نمونه فیزیکی و کار با دستگاه‌ها' },
        { v: 'discovery', l: 'پژوهش، کشف استعداد و مسیر علمی', d: 'شناخت دقیق توانایی‌ها و برنامه‌ریزی بلندمدت' },
        { v: 'teamwork', l: 'کار تیمی، ارائه و مسابقات علمی', d: 'شرکت در لیگ‌ها، هکاتون‌ها و تعامل با منتورها' },
        { v: 'localImpact', l: 'حل مسائل واقعی استان آذربایجان شرقی', d: 'آب، انرژی، کشاورزی هوشمند و فناوری مسئولانه' }
      ];
      body.innerHTML = '<div class="space-y-3"><p class="text-sm font-semibold text-slate-900 dark:text-white">۱. کدام حوزه علمی و فناورانه بیشتر شما را هیجان‌زده می‌کند؟</p><div class="space-y-2">' +
        q1.map(function (o) {
          return '<button type="button" onclick="setFinderAnswer(\'interestArea\',\'' + o.v + '\',2)" class="w-full text-right p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20 transition-colors"><div class="text-xs font-bold text-slate-900 dark:text-white">' + o.l + '</div><div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">' + o.d + '</div></button>';
        }).join('') + '</div></div>';
    } else if (finderState.step === 2) {
      var q2 = [
        { v: 'coding', l: 'کار با رایانه، پایتون و تحلیل داده' },
        { v: 'building', l: 'ساخت عملی با دست، مدار، قطعات و آزمایشگاه' },
        { v: 'research', l: 'مطالعه عمیق، طراحی ایده و پژوهش ساختاریافته' },
        { v: 'competing', l: 'ارائه پروژه، کار گروهی و چالش‌های مسابقه‌ای' }
      ];
      body.innerHTML = '<div class="space-y-3"><p class="text-sm font-semibold text-slate-900 dark:text-white">۲. در زمان یادگیری و انجام پروژه کدام سبک کار را ترجیح می‌دهید؟</p><div class="space-y-2">' +
        q2.map(function (o) {
          return '<button type="button" onclick="setFinderAnswer(\'workStyle\',\'' + o.v + '\',3)" class="w-full text-right p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20 transition-colors text-xs font-semibold text-slate-800 dark:text-slate-100">' + o.l + '</button>';
        }).join('') + '</div><button type="button" onclick="finderGoStep(1)" class="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white">بازگشت به پرسش قبل</button></div>';
    } else if (finderState.step === 3) {
      var q3 = [
        { v: 'aiModel', l: 'ساخت یک مدل هوش مصنوعی واقعی و کاربردی' },
        { v: 'smartDevice', l: 'ساخت یک دستگاه هوشمند یا ربات عملیاتی' },
        { v: 'socialSolution', l: 'ارائه راه‌حل فناورانه برای شهر یا مدرسه خودم' },
        { v: 'careerPath', l: 'کشف مسیر نخبگی و همراهی با اساتید دانشگاهی' }
      ];
      body.innerHTML = '<div class="space-y-3"><p class="text-sm font-semibold text-slate-900 dark:text-white">۳. دوست دارید در پایان دوره چه دستاوردی بسازید؟</p><div class="space-y-2">' +
        q3.map(function (o) {
          return '<button type="button" onclick="setFinderAnswer(\'goal\',\'' + o.v + '\',4)" class="w-full text-right p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20 transition-colors text-xs font-semibold text-slate-800 dark:text-slate-100">' + o.l + '</button>';
        }).join('') + '</div><button type="button" onclick="finderGoStep(2)" class="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white">بازگشت به پرسش قبل</button></div>';
    } else {
      var rec = computeRecommendation();
      var subgroups = (window.NUKHBE_DATA && window.NUKHBE_DATA.state && window.NUKHBE_DATA.state.subgroups) || [];
      var sg = subgroups.find(function (s) { return s.id === rec.subgroupId; }) || subgroups[0];
      body.innerHTML =
        '<div class="space-y-4 text-xs">' +
        '<div class="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-2">' +
        '<div class="flex items-center justify-between font-bold text-emerald-800 dark:text-emerald-300">' +
        '<span>زیرگروه پیشنهادی برای شما</span><span class="tabular-nums">' + window.toPersianDigits(rec.matchScore) + '٪ انطباق</span></div>' +
        '<h4 class="text-sm font-extrabold text-slate-900 dark:text-white">' + window.escapeHtml(sg.index + '. ' + sg.title) + '</h4>' +
        '<p class="text-slate-600 dark:text-slate-300 leading-6">' + window.escapeHtml(rec.info.rationale) + '</p>' +
        '</div>' +
        '<div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">' +
        '<div class="font-bold text-brand-primary dark:text-cyan-400">پیشنهاد پروژه بومی آغازین:</div>' +
        '<p class="text-slate-700 dark:text-slate-200 leading-6">' + window.escapeHtml(rec.info.starterIdea) + '</p>' +
        '</div>' +
        '<div class="flex items-center gap-2">' +
        '<button type="button" onclick="toggleSubgroupFinder(false); openSubgroupDrawer(\'' + window.escapeHtml(sg.id) + '\')" class="flex-1 py-2.5 rounded-xl bg-brand-primary text-white font-bold">مشاهده سرفصل</button>' +
        '<button type="button" onclick="toggleSubgroupFinder(false); openAuthModal(\'student\',\'register\')" class="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200">ثبت‌نام</button>' +
        '</div>' +
        '<button type="button" onclick="resetSubgroupFinder()" class="w-full py-2 text-slate-500 hover:text-slate-900 dark:hover:text-white">آزمون مجدد</button>' +
        '</div>';
    }
  }

  window.finderGoStep = function (step) {
    finderState.step = step;
    renderFinderStep();
  };

  window.addEventListener('DOMContentLoaded', function () {
    initAmbientCanvas();
    startTechShowcaseTimer();
    renderTechShowcase();
  });
})();
