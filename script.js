/* ==========================================================================
   Vinothini S — Cinematic Developer Portfolio
   Vanilla JavaScript · no frameworks · respects prefers-reduced-motion
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Helpers ---------- */
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const root = document.documentElement;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let reduceMotion = motionQuery.matches;
  const onMotionChange = (event) => { reduceMotion = event.matches; };
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
  else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);

  const rafThrottle = (fn) => {
    let queued = false;
    return (...args) => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        fn(...args);
      });
    };
  };

  const hasObserver = 'IntersectionObserver' in window;

  /* ---------- Cinematic loader ---------- */
  function initLoader() {
    const loader = $('#loader');
    if (!loader) {
      root.classList.remove('is-loading');
      document.body.classList.add('is-loaded');
      document.dispatchEvent(new Event('portfolio:ready'));
      return;
    }

    const bar = $('#loader-bar');
    const percent = $('#loader-percent');
    const minTime = reduceMotion ? 350 : 2300;
    const start = performance.now();
    let pageLoaded = document.readyState === 'complete';
    let finished = false;

    window.addEventListener('load', () => { pageLoaded = true; }, { once: true });

    const finish = () => {
      if (finished) return;
      finished = true;
      if (bar) bar.style.transform = 'scaleX(1)';
      if (percent) percent.textContent = '100';
      loader.classList.add('is-done');
      root.classList.remove('is-loading');
      document.body.classList.add('is-loaded');
      document.dispatchEvent(new Event('portfolio:ready'));
      window.setTimeout(() => loader.remove(), reduceMotion ? 50 : 1400);
    };

    const tick = (now) => {
      if (finished) return;
      const timeProgress = clamp((now - start) / minTime, 0, 1);
      const eased = 1 - Math.pow(1 - timeProgress, 2.2);
      const progress = pageLoaded ? eased : Math.min(eased, 0.92);
      if (bar) bar.style.transform = `scaleX(${progress.toFixed(3)})`;
      if (percent) percent.textContent = String(Math.round(progress * 100));
      if (timeProgress >= 1 && pageLoaded) finish();
      else requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
    window.setTimeout(finish, 7000); // safety net: never trap the visitor on the loader
  }

  /* ---------- Navigation: sticky state, scroll-spy, mobile menu, progress ---------- */
  function initNav() {
    const header = $('.site-header');
    const toggle = $('#nav-toggle');
    const menu = $('#nav-menu');
    const progress = $('#scroll-progress');
    const links = $$('.nav-link');
    if (!header || !toggle || !menu) return;

    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('is-open', open);
      root.classList.toggle('menu-open', open);
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    links.forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1060 && menu.classList.contains('is-open')) setOpen(false);
    });

    const onScroll = rafThrottle(() => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
        progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    if (!hasObserver) return;
    const targets = links
      .map((link) => ({ link, section: $(link.getAttribute('href')) }))
      .filter((item) => item.section);

    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        targets.forEach(({ link, section }) => {
          const active = section === entry.target;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    targets.forEach(({ section }) => spy.observe(section));
  }

  /* ---------- Scroll-triggered reveals ---------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    items.forEach((el) => {
      if (el.dataset.delay) el.style.setProperty('--d', `${parseInt(el.dataset.delay, 10) || 0}ms`);
    });

    if (!hasObserver) {
      items.forEach((el) => el.classList.add('in-view'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });

    items.forEach((el) => observer.observe(el));
  }

  /* ---------- Typing animation for the developer title ---------- */
  function initTyping() {
    const el = $('#typed');
    if (!el) return;

    const phrases = [
      'Aspiring Java Full Stack Developer',
      'Computer Science Engineering Student',
      'Kabaddi Player & College Sports Coordinator'
    ];

    if (reduceMotion) {
      el.textContent = phrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const step = () => {
      const phrase = phrases[phraseIndex];
      charIndex += deleting ? -1 : 1;
      el.textContent = phrase.slice(0, charIndex);

      let delay = deleting ? 30 : 66;
      if (!deleting && charIndex === phrase.length) {
        delay = phraseIndex === 0 ? 2800 : 1900;
        deleting = true;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 420;
      }
      window.setTimeout(step, delay);
    };

    el.textContent = '';
    const begin = () => window.setTimeout(step, 900);
    if (document.body.classList.contains('is-loaded')) begin();
    else document.addEventListener('portfolio:ready', begin, { once: true });
  }

  /* ---------- Golden particle field ---------- */
  function initParticles() {
    const canvas = $('#particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = ['245,213,138', '212,175,55', '255,140,0', '255,200,120'];
    const mouse = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;
    let particles = [];
    let frameId = 0;
    let running = false;

    const rand = (min, max) => min + Math.random() * (max - min);

    const spawn = (anywhere) => ({
      x: rand(0, width),
      y: anywhere ? rand(0, height) : height + rand(10, 80),
      r: rand(0.6, 2.4),
      vx: rand(-0.12, 0.12),
      vy: -rand(0.08, 0.42),
      alpha: rand(0.28, 0.9),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.012, 0.032),
      color: palette[(Math.random() * palette.length) | 0]
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = clamp(Math.round((width * height) / 17000), 28, 85);
      particles = Array.from({ length: count }, () => spawn(true));
      if (!running) render();
    };

    const update = () => {
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 0.01) {
          const force = (1 - dist / 130) * 1.3;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }

        if (p.y < -20 || p.x < -20 || p.x > width + 20) Object.assign(p, spawn(false));
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (width > 760) {
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const a = particles[i];
            const b = particles[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < 115) {
              ctx.strokeStyle = `rgba(212,175,55,${((1 - d / 115) * 0.16).toFixed(3)})`;
              ctx.lineWidth = 0.6;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      for (const p of particles) {
        const twinkle = 0.55 + 0.45 * Math.sin(p.phase);
        const alpha = p.alpha * twinkle;
        if (p.r > 1.5) {
          ctx.fillStyle = `rgba(${p.color},${(alpha * 0.16).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${p.color},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      if (!running) return;
      if (reduceMotion) {
        running = false;
        render();
        return;
      }
      update();
      render();
      frameId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      frameId = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frameId);
    };

    window.addEventListener('resize', rafThrottle(resize));
    window.addEventListener('pointermove', (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    }, { passive: true });
    document.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    resize();
    start();
  }

  /* ---------- Mouse-follow glow (fine pointers only) ---------- */
  function initGlow() {
    const glow = $('#cursor-glow');
    if (!glow || reduceMotion || !finePointer.matches) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    let running = false;

    const loop = () => {
      x += (targetX - x) * 0.12;
      y += (targetY - y) * 0.12;
      glow.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(targetX - x) > 0.2 || Math.abs(targetY - y) > 0.2) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    window.addEventListener('pointermove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      glow.classList.add('is-active');
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', () => glow.classList.remove('is-active'));
  }

  /* ---------- Card spotlight + subtle 3D tilt ---------- */
  function initCards() {
    $$('.card').forEach((card) => {
      const tilt = card.hasAttribute('data-tilt');

      card.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        card.style.setProperty('--mx', `${px}px`);
        card.style.setProperty('--my', `${py}px`);

        if (tilt && finePointer.matches && !reduceMotion) {
          const rx = (-(py / rect.height - 0.5) * 5).toFixed(2);
          const ry = ((px / rect.width - 0.5) * 6).toFixed(2);
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
        }
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Animated counters ---------- */
  function initCounters() {
    const counters = $$('[data-count]');
    if (!counters.length) return;

    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      if (Number.isNaN(target)) return;
      if (reduceMotion) {
        el.textContent = target.toFixed(decimals);
        return;
      }
      const duration = 1700;
      const begin = performance.now();
      const step = (now) => {
        const t = clamp((now - begin) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!hasObserver) return;
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.7 });
    counters.forEach((el) => observer.observe(el));
  }

  /* ---------- Education timeline: gold line fills while scrolling ---------- */
  function initTimeline() {
    const timeline = $('#timeline');
    if (!timeline) return;

    const update = () => {
      if (reduceMotion) {
        timeline.style.setProperty('--tl', '1');
        return;
      }
      const rect = timeline.getBoundingClientRect();
      const progress = clamp((window.innerHeight * 0.68 - rect.top) / rect.height, 0, 1);
      timeline.style.setProperty('--tl', progress.toFixed(4));
    };

    const throttled = rafThrottle(update);
    window.addEventListener('scroll', throttled, { passive: true });
    window.addEventListener('resize', throttled);
    update();
  }

  /* ---------- Copy email + toast ---------- */
  function initCopyEmail() {
    const button = $('#copy-email');
    const toast = $('#toast');
    if (!button) return;

    const label = $('.copy-label', button);
    let toastTimer = 0;
    let labelTimer = 0;

    const showToast = (message) => {
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add('is-visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
    };

    const copyText = async (text) => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (error) {
        /* fall through to the legacy method */
      }
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, text.length);
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (error) { ok = false; }
      area.remove();
      return ok;
    };

    button.addEventListener('click', async () => {
      const email = button.dataset.copy || '';
      const ok = await copyText(email);
      showToast(ok ? 'Email copied to clipboard' : `Copy failed. Email: ${email}`);
      if (ok && label) {
        button.classList.add('is-copied');
        label.textContent = 'Copied!';
        window.clearTimeout(labelTimer);
        labelTimer = window.setTimeout(() => {
          button.classList.remove('is-copied');
          label.textContent = 'Copy Email';
        }, 2200);
      }
    });
  }

  /* ---------- Ad-blocker UI preview (ON/OFF switch + demo counter) ---------- */
  function initExtensionPreview() {
    const toggle = $('#ext-toggle');
    const status = $('#ext-status');
    const count = $('#ext-count');
    const popup = $('#ext-popup');
    if (!toggle || !status || !count || !popup) return;

    let on = true;
    let visible = false;
    let total = 0;
    let timer = 0;

    const sync = () => {
      window.clearInterval(timer);
      timer = 0;
      if (on && visible && !reduceMotion) {
        timer = window.setInterval(() => {
          total += 1;
          count.textContent = String(total);
        }, 1100);
      }
    };

    const setState = (next) => {
      on = next;
      toggle.setAttribute('aria-checked', String(on));
      status.textContent = on ? 'Protection ON' : 'Protection OFF';
      popup.classList.toggle('is-off', !on);
      sync();
    };

    const visual = popup.closest('.project-visual');
    if (visual) {
      visual.style.cursor = 'pointer';
      visual.addEventListener('click', () => setState(!on));
    }

    if (hasObserver) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        sync();
      }, { threshold: 0.3 }).observe(popup);
    }
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------- Boot ---------- */
  function init() {
    initLoader();
    initNav();
    initReveal();
    initTyping();
    initParticles();
    initGlow();
    initCards();
    initCounters();
    initTimeline();
    initCopyEmail();
    initExtensionPreview();
    initYear();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
