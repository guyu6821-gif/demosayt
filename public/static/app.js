/* ==========================================================================
   PalmaPlay — app.js  (TAM STATİK)
   Heç bir backend/API yoxdur. Bütün məlumat /videos.json statik faylından
   oxunur, izlənmə sayğacları isə yalnız brauzerdə (localStorage) saxlanılır.
   Xarici asılılıq yoxdur.
   ========================================================================== */
(function () {
  'use strict';

  var d = document;
  var reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- utils */
  function $(sel, root) {
    return (root || d).querySelector(sel);
  }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || d).querySelectorAll(sel));
  }
  function on(el, ev, fn, opts) {
    if (el) el.addEventListener(ev, fn, opts);
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function fmtViews(n) {
    var v = isFinite(n) && n > 0 ? Math.floor(n) : 0;
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  var AZ_MONTHS = [
    'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
    'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'
  ];
  function fmtDate(iso) {
    var dt = new Date(iso);
    if (isNaN(dt.getTime())) return '';
    return dt.getUTCDate() + ' ' + AZ_MONTHS[dt.getUTCMonth()] + ' ' + dt.getUTCFullYear();
  }
  function fmtDuration(sec) {
    var s = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' + r : r);
  }

  /* ---------------------------------------------------------------- toast */
  var toastEl = null;
  var toastTimer = 0;
  function toast(msg, ok) {
    if (!toastEl) {
      toastEl = d.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      d.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.toggle('is-ok', !!ok);
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  /* ==================================================================
     SAYĞACLAR — yalnız brauzer yaddaşı (localStorage)
     ================================================================== */
  var VIEW_KEY = 'pp:views';
  function readViews() {
    try {
      var raw = localStorage.getItem(VIEW_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === 'object' ? obj : {};
    } catch (e) {
      return {};
    }
  }
  function saveViews(obj) {
    try {
      localStorage.setItem(VIEW_KEY, JSON.stringify(obj));
    } catch (e) {}
  }
  var localViews = readViews();

  /** HTML-də yazılmış baza rəqəmə brauzerdəki əlavəni tətbiq edir */
  function applyLocalViews() {
    $$('[data-views-for]').forEach(function (el) {
      var slug = el.getAttribute('data-views-for');
      if (!slug) return;
      if (!el.getAttribute('data-base')) {
        el.setAttribute('data-base', String(el.textContent || '').replace(/\s/g, ''));
      }
      var base = parseInt(el.getAttribute('data-base'), 10);
      if (!isFinite(base)) base = 0;
      var extra = localViews[slug] || 0;
      if (extra > 0) el.textContent = fmtViews(base + extra);
    });
  }
  applyLocalViews();

  /* --------------------------------------------------------- mobile menu */
  (function menu() {
    var btn = $('#menuBtn');
    var close = $('#menuClose');
    var menu = $('#mobileMenu');
    if (!btn || !menu) return;

    var isOpen = false;
    function open() {
      isOpen = true;
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      d.body.classList.add('menu-open');
      var first = $('.mobile-nav-link', menu);
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
    }
    function hide() {
      isOpen = false;
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      d.body.classList.remove('menu-open');
    }
    on(btn, 'click', open);
    on(close, 'click', hide);
    on(menu, 'click', function (e) {
      if (e.target === menu) hide();
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) hide();
    });
  })();

  /* --------------------------------------------------- header appearance */
  (function headerScroll() {
    var header = $('#site-header');
    if (!header) return;
    var ticking = false;
    function update() {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      var top = $('#toTop');
      if (top) top.classList.toggle('is-visible', window.scrollY > 420);
      ticking = false;
    }
    on(window, 'scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  })();

  /* -------------------------------------------------------------- to top */
  (function toTop() {
    var btn = $('#toTop');
    if (!btn) return;
    on(btn, 'click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  })();

  /* ==================================================================
     INTRO PREVIEW  (hover → oyna, çıxanda → dayandır)
     + toxunma ekranında soldan sağa sürüşdürmə
     ================================================================== */
  var activePreviews = [];
  var MAX_PREVIEWS = 3;

  function loadPreview(video, url) {
    if (!video.getAttribute('src')) {
      video.setAttribute('src', url);
      video.load();
    }
  }
  function startPreview(host, video, url) {
    if (!video) return;
    loadPreview(video, url);
    if (video.readyState >= 2) {
      try { video.currentTime = 0; } catch (e) {}
    }
    var p = video.play();
    if (p && typeof p.then === 'function') {
      p.then(function () {
        host.classList.add('is-previewing', 'is-playing');
      }).catch(function () {});
    } else {
      host.classList.add('is-previewing', 'is-playing');
    }
    if (activePreviews.indexOf(video) === -1) activePreviews.push(video);
    while (activePreviews.length > MAX_PREVIEWS) {
      var old = activePreviews.shift();
      try {
        old.pause();
        old.removeAttribute('src');
        old.load();
      } catch (e) {}
    }
  }
  function stopPreview(host, video) {
    if (!video) return;
    try {
      video.pause();
      video.currentTime = 0;
    } catch (e) {}
    host.classList.remove('is-previewing', 'is-playing');
    var i = activePreviews.indexOf(video);
    if (i > -1) activePreviews.splice(i, 1);
  }

  function bindPreview(host, video, url) {
    if (!host || !video || !url) return;
    var hideTimer = 0;
    var showTimer = 0;
    var lastPointer = '';

    function beginHover(e) {
      if (e && e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      lastPointer = 'mouse';
      clearTimeout(hideTimer);
      clearTimeout(showTimer);
      showTimer = setTimeout(function () {
        startPreview(host, video, url);
      }, 120);
    }
    function endHover() {
      clearTimeout(showTimer);
      hideTimer = setTimeout(function () {
        stopPreview(host, video);
      }, 80);
    }

    host.addEventListener('pointerenter', beginHover);
    host.addEventListener('pointerleave', function (e) {
      if (e && e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      endHover();
    });
    host.addEventListener('mouseenter', beginHover);
    host.addEventListener('mouseleave', endHover);

    host.addEventListener('focus', function () {
      if (lastPointer !== 'touch') startPreview(host, video, url);
    });
    host.addEventListener('blur', function () {
      stopPreview(host, video);
    });

    /* ---- toxunma: soldan sağa sürüşdürmə ---- */
    var tx = 0,
      ty = 0,
      tracking = false,
      swiping = false;

    host.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
      tracking = true;
      swiping = false;
      lastPointer = 'touch';
    }, { passive: true });

    host.addEventListener('touchmove', function (e) {
      if (!tracking) return;
      var t = e.touches[0];
      var dx = t.clientX - tx;
      var dy = t.clientY - ty;
      if (!swiping && Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        swiping = true;
        if (dx > 0) {
          startPreview(host, video, url);
          host.classList.add('is-swipezone');
        }
      }
    }, { passive: true });

    function endTouch() {
      tracking = false;
      if (swiping) {
        setTimeout(function () {
          stopPreview(host, video);
          host.classList.remove('is-swipezone');
        }, 3200);
      }
      swiping = false;
    }
    host.addEventListener('touchend', endTouch, { passive: true });
    host.addEventListener('touchcancel', endTouch, { passive: true });
  }

  function initPreviews(root) {
    $$('[data-preview]', root || d).forEach(function (host) {
      if (host.getAttribute('data-preview-bound')) return;
      host.setAttribute('data-preview-bound', '1');
      bindPreview(host, $('video', host), host.getAttribute('data-preview'));
    });
  }
  initPreviews();

  /* ==================================================================
     WATCH SƏHİFƏSİ
     ================================================================== */
  (function watch() {
    var video = $('#mainVideo');
    if (!video) return;

    var endPanel = $('#playerEnd');
    var replay = $('#replayBtn');
    var nextLink = $('#nextBtn');
    var slug = video.getAttribute('data-slug');
    var bumpEl = slug ? $('[data-views-for="' + slug + '"]') : null;

    function showEnd() {
      if (!endPanel) return;
      if (d.fullscreenElement) {
        try { d.exitFullscreen(); } catch (e) {}
      }
      endPanel.hidden = false;
      var b = $('#replayBtn');
      if (b) b.focus({ preventScroll: true });
    }
    function hideEnd() {
      if (endPanel) endPanel.hidden = true;
      video.classList.remove('is-ended');
    }

    on(video, 'ended', function () {
      video.classList.add('is-ended');
      showEnd();
    });
    on(video, 'play', hideEnd);
    on(video, 'seeked', function () {
      if (video.currentTime < video.duration - 0.4) hideEnd();
    });

    function replayNow() {
      hideEnd();
      try { video.currentTime = 0; } catch (e) {}
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
    on(replay, 'click', replayNow);

    /* Klaviatura: R → yenidən, N → növbəti */
    d.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName : '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        replayNow();
      } else if (e.key === 'n' || e.key === 'N') {
        if (nextLink && nextLink.getAttribute('href')) {
          e.preventDefault();
          window.location.href = nextLink.getAttribute('href');
        }
      }
    });

    /* ---------------- izlənmə sayğacı (yalnız brauzerdə) ---------------- */
    (function countView() {
      if (!slug) return;
      var key = 'pp_viewed_' + slug;
      var already = false;
      try { already = !!sessionStorage.getItem(key); } catch (e) {}
      if (already) return;
      localViews[slug] = (localViews[slug] || 0) + 1;
      saveViews(localViews);
      applyLocalViews();
      try { sessionStorage.setItem(key, '1'); } catch (e) {}
      if (bumpEl) {
        bumpEl.classList.add('is-bumped');
        setTimeout(function () { bumpEl.classList.remove('is-bumped'); }, 600);
      }
    })();

    /* ---------------- linki kopyala ---------------- */
    function currentUrl() {
      return window.location.origin + '/v/' + slug + '/';
    }
    function copy(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(
          function () { toast('Link kopyalandı ✓', true); },
          function () { fallbackCopy(text); }
        );
      }
      fallbackCopy(text);
    }
    function fallbackCopy(text) {
      try {
        var ta = d.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        d.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = d.execCommand('copy');
        d.body.removeChild(ta);
        toast(ok ? 'Link kopyalandı ✓' : 'Linki əl ilə kopyalayın: ' + text, ok);
      } catch (e) {
        toast('Link: ' + text, true);
      }
    }
    on($('#copyBtn'), 'click', function () { copy(currentUrl()); });

    /* ---------------- paylaşma menyusu ---------------- */
    var shareBtn = $('#shareBtn');
    var shareMenu = $('#shareMenu');
    var pageTitle = shareBtn ? shareBtn.getAttribute('data-title') : d.title;

    function shareLinks() {
      var u = encodeURIComponent(currentUrl());
      var t = encodeURIComponent(pageTitle);
      return {
        whatsapp: 'https://wa.me/?text=' + t + '%20' + u,
        telegram: 'https://t.me/share/url?url=' + u + '&text=' + t,
        facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + u,
        x: 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t,
        email: 'mailto:?subject=' + t + '&body=' + u
      };
    }

    function toggleShare(force) {
      if (!shareMenu) return;
      var willShow = typeof force === 'boolean' ? force : shareMenu.hidden;
      shareMenu.hidden = !willShow;
      if (shareBtn) shareBtn.setAttribute('aria-expanded', willShow ? 'true' : 'false');
    }

    on(shareBtn, 'click', function (e) {
      e.stopPropagation();
      if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
        navigator.share({ title: pageTitle, url: currentUrl() })
          .catch(function () { toggleShare(); });
        return;
      }
      toggleShare();
    });

    on(shareMenu, 'click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-share]') : null;
      if (a) {
        var kind = a.getAttribute('data-share');
        var links = shareLinks();
        if (links[kind]) a.setAttribute('href', links[kind]);
      }
    });

    d.addEventListener('click', function (e) {
      if (shareMenu && !shareMenu.hidden && !shareMenu.contains(e.target) && e.target !== shareBtn) {
        toggleShare(false);
      }
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') toggleShare(false);
    });
  })();

  /* ==================================================================
     VİDEO MƏLUMATI  (/videos.json — statik fayl)
     ================================================================== */
  var videosPromise = null;
  function loadVideos() {
    if (!videosPromise) {
      videosPromise = fetch('/videos.json', { cache: 'force-cache' })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .catch(function () {
          videosPromise = null;
          return { videos: [], tags: {}, categories: {} };
        });
    }
    return videosPromise;
  }

  function rankList(list, q, tags, cats) {
    tags = tags || {};
    cats = cats || {};
    var ql = String(q || '').toLowerCase().trim();
    if (!ql) return list.slice();
    function score(v) {
      var s = 0;
      var title = String(v.title || '').toLowerCase();
      var desc = String(v.description || '').toLowerCase();
      if (title === ql) s += 100;
      if (title.indexOf(ql) === 0) s += 60;
      if (title.indexOf(ql) > -1) s += 40;
      if (desc.indexOf(ql) > -1) s += 15;
      (v.tags || []).forEach(function (t) {
        var label = String(tags[t] || t).toLowerCase();
        if (label.indexOf(ql) > -1 || String(t).indexOf(ql) > -1) s += 25;
      });
      if (String(cats[v.category] || v.category || '').toLowerCase().indexOf(ql) > -1) s += 20;
      return s;
    }
    return list
      .map(function (v) { return { v: v, s: score(v) }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s || (b.v.views || 0) - (a.v.views || 0); })
      .map(function (x) { return x.v; });
  }

  /* Kart HTML-ı (axtarış səhifəsi üçün, JS ilə qurulur) */
  function cardHtml(v) {
    var extra = localViews[v.slug] || 0;
    var views = (v.views || 0) + extra;
    var tagsHtml = (v.tags || [])
      .slice(0, 3)
      .map(function (t) {
        return '<li><a href="/teq/' + esc(t) + '/">#' + esc(t) + '</a></li>';
      })
      .join('');
    return (
      '<article class="vcard" data-slug="' + esc(v.slug) + '">' +
        '<a class="vcard-media" href="/v/' + esc(v.slug) + '/" data-preview="' + esc(v.preview) + '" aria-label="' + esc(v.title) + '">' +
          '<img class="vcard-poster" src="' + esc(v.poster) + '" alt="' + esc(v.title) + '" width="768" height="432" loading="lazy" decoding="async">' +
          '<video class="vcard-video" muted playsinline loop preload="none" webkit-playsinline disablepictureinpicture aria-hidden="true" tabindex="-1"></video>' +
          '<span class="vcard-shade" aria-hidden="true"></span>' +
          '<span class="vcard-play" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg></span>' +
          '<span class="vcard-duration">' + fmtDuration(v.duration) + '</span>' +
          (v.vip ? '<span class="vcard-badge-vip">VIP</span>' : '') +
        '</a>' +
        '<div class="vcard-body">' +
          '<h3 class="vcard-title"><a href="/v/' + esc(v.slug) + '/">' + esc(v.title) + '</a></h3>' +
          '<p class="vcard-meta">' +
            '<span class="meta-views"><span data-views-for="' + esc(v.slug) + '" data-base="' + (v.views || 0) + '">' + fmtViews(views) + '</span> izlənmə</span>' +
            '<span class="meta-dot" aria-hidden="true">•</span>' +
            '<span class="meta-date">' + fmtDate(v.uploadedAt) + '</span>' +
          '</p>' +
          (tagsHtml ? '<ul class="vcard-tags">' + tagsHtml + '</ul>' : '') +
        '</div>' +
      '</article>'
    );
  }

  /* ==================================================================
     AXTARIŞ SƏHİFƏSİ  (/axtaris?q=...)  — tam brauzerdə
     ================================================================== */
  (function searchPage() {
    var path = window.location.pathname.replace(/\/+$/, '');
    if (path !== '/axtaris') return;

    var q = '';
    try {
      q = (new URLSearchParams(window.location.search).get('q') || '').trim();
    } catch (e) {
      var m = /[?&]q=([^&]*)/.exec(window.location.search);
      q = m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
    }

    var inlineInput = $('#q2');
    if (inlineInput && q) inlineInput.value = q;

    var headSub = $('.page-head .page-sub');
    var grid = $('.video-grid');
    var emptyBox = $('.empty-state');

    if (!q) {
      if (headSub) headSub.textContent = 'Bütün videolar';
      return;
    }

    document.title = 'Axtarış: ' + q + ' — PalmaPlay';
    if (headSub) headSub.innerHTML = '"<strong>' + esc(q) + '</strong>" üçün axtarış edilir…';

    loadVideos().then(function (data) {
      var list = rankList(data.videos || [], q, data.tags, data.categories);
      var main = $('#main');

      if (!list.length) {
        if (grid) grid.parentNode.removeChild(grid);
        if (headSub) {
          headSub.innerHTML = '"<strong>' + esc(q) + '</strong>" üçün 0 nəticə';
        }
        if (!emptyBox && main) {
          var div = d.createElement('div');
          div.className = 'empty-state';
          div.innerHTML =
            '<span class="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.4" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m16 16 4.2 4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg></span>' +
            '<p class="empty-text">"' + esc(q) + '" üçün heç bir video tapılmadı.</p>' +
            '<a class="btn btn-primary" href="/">Ana səhifəyə qayıt</a>';
          main.appendChild(div);
        }
        return;
      }

      if (headSub) {
        headSub.innerHTML = '"<strong>' + esc(q) + '</strong>" üçün ' + list.length + ' nəticə';
      }
      if (emptyBox && emptyBox.parentNode) emptyBox.parentNode.removeChild(emptyBox);

      var html =
        '<div class="video-grid" role="list">' +
        list
          .map(function (v) {
            return '<div role="listitem">' + cardHtml(v) + '</div>';
          })
          .join('') +
        '</div>';

      if (grid && grid.parentNode) {
        grid.outerHTML = html;
      } else if (main) {
        main.insertAdjacentHTML('beforeend', html);
      }

      initPreviews();
      applyLocalViews();
      revealCards();
    });
  })();

  /* ==================================================================
     AXTARIŞ TƏKLİFLƏRİ (header) — statik videos.json üzərindən
     ================================================================== */
  (function searchSuggest() {
    var form = $('#searchForm');
    var input = $('#searchInput');
    var box = $('#searchSuggest');
    if (!form || !input || !box) return;

    var timer = 0;
    var items = [];
    var cursor = -1;
    var lastQ = '';

    function hide() {
      box.hidden = true;
      box.innerHTML = '';
      items = [];
      cursor = -1;
      input.setAttribute('aria-expanded', 'false');
    }

    function render(results) {
      if (!results.length) {
        hide();
        return;
      }
      box.innerHTML = results
        .map(function (r) {
          return (
            '<a class="suggest-item" role="option" href="/v/' + encodeURIComponent(r.slug) + '/">' +
            '<img class="suggest-thumb" src="' + esc(r.poster) + '" alt="" loading="lazy" decoding="async">' +
            '<span class="suggest-text"><span class="suggest-title">' + esc(r.title) + '</span>' +
            '<span class="suggest-meta">' + fmtViews(r.views) + ' izlənmə</span></span></a>'
          );
        })
        .join('');
      box.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      items = $$('.suggest-item', box);
      cursor = -1;
    }

    on(input, 'input', function () {
      var q = input.value.trim();
      if (q === lastQ) return;
      lastQ = q;
      clearTimeout(timer);
      if (q.length < 1) {
        hide();
        return;
      }
      timer = setTimeout(function () {
        loadVideos().then(function (data) {
          if (input.value.trim() !== q) return;
          var list = rankList(data.videos || [], q, data.tags, data.categories).slice(0, 8);
          render(list);
        });
      }, 140);
    });

    on(input, 'keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!items.length) return;
        cursor = (cursor + 1) % items.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!items.length) return;
        cursor = (cursor - 1 + items.length) % items.length;
      } else if (e.key === 'Enter') {
        if (cursor > -1 && items[cursor]) {
          e.preventDefault();
          window.location.href = items[cursor].getAttribute('href');
          return;
        }
        return;
      } else if (e.key === 'Escape') {
        hide();
        return;
      } else {
        return;
      }
      items.forEach(function (el, i) {
        el.classList.toggle('is-cursor', i === cursor);
      });
    });

    on(input, 'blur', function () {
      setTimeout(hide, 140);
    });
    on(input, 'focus', function () {
      if (input.value.trim() && items.length) box.hidden = false;
    });

    on(form, 'submit', function (e) {
      var q = input.value.trim();
      if (!q) {
        e.preventDefault();
        window.location.href = '/axtaris/';
      }
    });
  })();

  /* ------------------------------------------------- kartların çıxış effekti */
  function revealCards() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    var cards = $$('.vcard:not(.is-in), .side-card:not(.is-in)');
    if (!cards.length) return;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    cards.forEach(function (c) { io.observe(c); });
  }
  revealCards();
})();
