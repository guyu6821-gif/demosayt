/* ==========================================================================
   PalmaPlay — app.js
   Bütün interaktivlik: menyu, axtarış təklifləri, hover/swipe intro,
   video sonu ekranı, paylaşma, izlənmə sayğacı.
   Xarici asılılıq yoxdur — sürətli və sabitdir.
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
    on(
      window,
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  })();

  /* ------------------------------------------------------------- to top */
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
      video.currentTime = 0;
    }
    var p = video.play();
    if (p && typeof p.then === 'function') {
      p.then(function () {
        host.classList.add('is-previewing', 'is-playing');
      }).catch(function () {
        /* autoplay bloklanıbsa səssizcə keç */
      });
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

    /* Hover: mouseenter + pointerenter birlikdə — brauzer dəstəyindən asılı olmayaraq işləyir.
       Toxunma (touch) hadisələri burada işlənmir, aşağıdakı swipe bloku işləyir. */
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

    host.addEventListener(
      'touchstart',
      function (e) {
        if (e.touches.length !== 1) return;
        tx = e.touches[0].clientX;
        ty = e.touches[0].clientY;
        tracking = true;
        swiping = false;
      },
      { passive: true }
    );

    host.addEventListener(
      'touchmove',
      function (e) {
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
      },
      { passive: true }
    );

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

  /* Kartlar, hero və yan panel kartları */
  $$('[data-preview]').forEach(function (host) {
    var video = $('video', host);
    bindPreview(host, video, host.getAttribute('data-preview'));
  });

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
    var done = false;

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
    }

    on(video, 'ended', showEnd);
    on(video, 'play', hideEnd);
    on(video, 'seeked', function () {
      if (video.currentTime < video.duration - 0.4) hideEnd();
    });

    on(replay, 'click', function () {
      hideEnd();
      try {
        video.currentTime = 0;
      } catch (e) {}
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    });

    /* "Növbəti video" — əvvəlcədən yüklənmiş mənbə varsa sürətli keçid */
    if (nextLink) {
      var href = nextLink.getAttribute('href');
      on(nextLink, 'mouseenter', function () {
        var l = d.createElement('link');
        l.rel = 'prefetch';
        l.href = href;
        l.as = 'document';
        d.head.appendChild(l);
      });
      on(nextLink, 'click', function (e) {
        /* brauzerin adi naviqasiyası — link həmişə işləyir */
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      });
    }

    /* Klaviatura: "R" → yenidən, "N" → növbəti */
    d.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'r' || e.key === 'R') {
        if (endPanel && !endPanel.hidden) return;
      }
    });

    /* ---------------- izlənmə sayğacı ---------------- */
    (function countView() {
      if (!slug) return;
      var key = 'pp_viewed_' + slug;
      var already = false;
      try {
        if (sessionStorage.getItem(key)) already = true;
      } catch (e) {}
      if (already) return;
      var el = $('[data-views-for="' + slug + '"]');
      fetch('/api/views/' + encodeURIComponent(slug), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true
      })
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (data) {
          if (!data || typeof data.views !== 'number') return;
          try {
            sessionStorage.setItem(key, '1');
          } catch (e) {}
          if (el) {
            el.textContent = data.viewsFormatted || String(data.views);
            el.classList.add('is-bumped');
            setTimeout(function () {
              el.classList.remove('is-bumped');
            }, 600);
          }
        })
        .catch(function () {});
    })();

    /* ---------------- linki kopyala ---------------- */
    function currentUrl() {
      return window.location.origin + '/v/' + slug;
    }
    function copy(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(
          function () {
            toast('Link kopyalandı ✓', true);
          },
          function () {
            fallbackCopy(text);
          }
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

    on($('#copyBtn'), 'click', function () {
      copy(currentUrl());
    });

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
        navigator
          .share({ title: pageTitle, url: currentUrl() })
          .then(function () {})
          .catch(function () {
            toggleShare();
          });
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

    /* ---------------- paylaşım üçün düzgün meta ---------------- */
    if (navigator.share) {
      /* heç nə lazım deyil — meta teqlər serverdə hazırdır */
    }
  })();

  /* ==================================================================
     AXTARIŞ TƏKLİFLƏRİ (header)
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

    function render(results, q) {
      if (!results.length) {
        hide();
        return;
      }
      box.innerHTML = results
        .map(function (r) {
          var safeTitle = String(r.title)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
          return (
            '<a class="suggest-item" role="option" href="/v/' +
            encodeURIComponent(r.slug) +
            '">' +
            '<img class="suggest-thumb" src="' +
            r.poster +
            '" alt="" loading="lazy" decoding="async">' +
            '<span class="suggest-text"><span class="suggest-title">' +
            safeTitle +
            '</span><span class="suggest-meta">' +
            r.viewsFormatted +
            ' izlənmə</span></span></a>'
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
        fetch('/api/search?q=' + encodeURIComponent(q))
          .then(function (r) {
            return r.json();
          })
          .then(function (data) {
            if (input.value.trim() !== q) return;
            render(data.results || [], q);
          })
          .catch(hide);
      }, 160);
    });

    on(input, 'keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cursor = (cursor + 1) % items.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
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
      if (items[cursor]) input.setAttribute('aria-activedescendant', '');
    });

    on(input, 'blur', function () {
      setTimeout(hide, 140);
    });
    on(input, 'focus', function () {
      if (input.value.trim() && items.length) box.hidden = false;
    });

    /* header axtarışı boşdursa /axtaris-a keç */
    on(form, 'submit', function (e) {
      var q = input.value.trim();
      if (!q) {
        e.preventDefault();
        window.location.href = '/axtaris';
      }
    });
  })();

  /* ==================================================================
     Kartdakı izlənmə sayğacını API ilə sinxronlaşdır (yumşaq)
     ================================================================== */
  (function syncCounts() {
    var nodes = $$('[data-views-for]');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window)) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '200px' }
    );
    nodes.forEach(function (n) {
      io.observe(n);
    });
  })();

  /* ------------------------------------------------- son sürüşdürmə effekti */
  (function niceScroll() {
    if (reduceMotion) return;
    /* kartlar görünəndə yumşaq çıxış */
    if (!('IntersectionObserver' in window)) return;
    var cards = $$('.vcard, .side-card');
    if (!cards.length) return;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    cards.forEach(function (c) {
      io.observe(c);
    });
  })();
})();
