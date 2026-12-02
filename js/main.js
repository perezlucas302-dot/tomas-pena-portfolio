// ============================================
// TOMAS PEÑA — main.js
// ============================================

/* ---- Configuración ----
   WHATSAPP_NUMBER: número con código de país, sin "+", espacios ni guiones
   (Argentina: 549 + característica sin 0 + número sin 15 → "5493431234567").
   Mientras esté vacío, los botones de WhatsApp no se muestran. */
const WHATSAPP_NUMBER = '5491125246075';

/* ---- Siempre arrancar arriba en un refresh ----
   Por default, el navegador restaura el scroll donde quedó antes de
   recargar. Con secciones con animación ligada al scroll (como
   "Proyecto destacado" más abajo) eso puede mostrar el sitio a mitad de
   una transición antes de que el usuario vuelva a moverse. Se apaga esa
   restauración automática y se fuerza el scroll a 0 en cada carga. */
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

/* ---- Scroll suave (Lenis) ----
   La librería se carga desde un <script> en cada página. Si no está (sin
   conexión al CDN) o el usuario pidió menos movimiento, queda el scroll
   nativo y todo sigue funcionando igual. En touch Lenis deja el scroll
   nativo del celular a propósito. */
const lenis = (() => {
  if (!window.Lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const l = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  const raf = (time) => { l.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  if (document.documentElement.classList.contains('is-intro')) l.stop();

  // Links internos (#proyectos, /#contacto estando en la home, etc.)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href*="#"]');
    if (!link) return;
    const url = new URL(link.getAttribute('href'), location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.querySelector(url.hash);
    if (!target) return;
    e.preventDefault();
    l.scrollTo(target, { duration: 1.4 });
    history.pushState(null, '', url.hash);
  });
  return l;
})();

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Nav: background on scroll ---- */
  const nav = document.getElementById('nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- Nav: mobile toggle ---- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---- Scroll reveal ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---- View Transitions: conecta cada thumbnail con su página de proyecto ----
     Le da el mismo view-transition-name a la card (en home / listado) y al
     frame de media (en la página del proyecto), para que el navegador anime
     una "crece hacia" la otra en vez de solo cross-fadear todo el documento.
     Si el navegador no soporta View Transitions, esto no hace nada visible. */
  if ('startViewTransition' in document) {
    const slugFromHref = (href) => {
      try {
        return new URL(href, location.href).pathname.split('/').pop().replace('.html', '');
      } catch { return null; }
    };

    document.querySelectorAll('.work-card:not(.work-card--teaser)').forEach((card) => {
      const slug = slugFromHref(card.getAttribute('href'));
      const frame = card.querySelector('.work-card__frame');
      if (slug && frame) frame.style.viewTransitionName = `vt-${slug}`;
    });

    const mediaFrame = document.querySelector('.project-media__frame');
    if (mediaFrame) {
      const slug = location.pathname.split('/').pop().replace('.html', '');
      if (slug) mediaFrame.style.viewTransitionName = `vt-${slug}`;
    }
  }

  /* ---- Work cards: cursor "REC" + preview de video al pasar el mouse (desktop) ----
     Un solo cursor custom (círculo con el rec-dot + "Ver") sigue al mouse y
     se activa al entrar a una card; al mismo tiempo, crea el <video> liviano
     de preview y lo cruza con la portada. Todo comparte el mismo listener
     de hover para no duplicar trabajo. En touch/mobile no se activa nada de
     esto: se queda con la imagen estática y el cursor normal del sistema. */
  const canHoverVideo = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHoverVideo) {
    const cursor = document.createElement('div');
    cursor.className = 'cursor-rec';
    cursor.innerHTML = '<span class="rec-dot"></span><span class="cursor-rec__label">Ver</span>';
    document.body.appendChild(cursor);

    let cx = -100, cy = -100, cursorScale = 0.6;
    const renderCursor = () => {
      cursor.style.transform = `translate3d(${cx - 34}px, ${cy - 34}px, 0) scale(${cursorScale})`;
    };
    window.addEventListener('mousemove', (e) => {
      cx = e.clientX; cy = e.clientY;
      renderCursor();
    }, { passive: true });

    document.querySelectorAll('.work-card:not(.work-card--teaser)').forEach((card) => {
      const frame = card.querySelector('.work-card__frame');
      if (!frame) return;

      let slug;
      try {
        slug = new URL(card.getAttribute('href'), location.href).pathname.split('/').pop().replace('.html', '');
      } catch { return; }
      if (!slug) return;

      const video = document.createElement('video');
      video.className = 'work-card__preview';
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'none';
      video.innerHTML = `<source src="/assets/video/hover/${slug}-hover.mp4" type="video/mp4">`;
      frame.appendChild(video);

      video.addEventListener('playing', () => card.classList.add('is-previewing'));

      let playPromise = null;
      card.addEventListener('mouseenter', () => {
        video.currentTime = 0;
        playPromise = video.play().catch(() => {});
        cursor.classList.add('is-active');
        cursorScale = 1;
        renderCursor();
      });
      card.addEventListener('mouseleave', () => {
        card.classList.remove('is-previewing');
        // Esperamos a que play() termine de resolver antes de pausar: si se
        // llama pause() mientras play() todavía está en curso (muy común en
        // grids densos, donde el mouse cruza varias cards rápido), el video
        // puede quedar "trabado" sin volver a reproducirse nunca.
        Promise.resolve(playPromise).finally(() => video.pause());
        cursor.classList.remove('is-active');
        cursorScale = 0.6;
        renderCursor();
      });
    });
  }

  /* ---- Typewriter: "Hablemos." on scroll into view ---- */
  const hablemosTitle = document.getElementById('hablemosTitle');
  if (hablemosTitle) {
    const textEl = hablemosTitle.querySelector('.contact__title-text');
    const fullText = 'Hablemos.';

    const typeWriter = (el, text, speed = 75) => {
      let i = 0;
      el.textContent = '';
      const timer = setInterval(() => {
        el.textContent += text.charAt(i);
        i++;
        if (i >= text.length) clearInterval(timer);
      }, speed);
    };

    if ('IntersectionObserver' in window) {
      const titleObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            typeWriter(textEl, fullText);
            titleObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      titleObserver.observe(hablemosTitle);
    } else {
      textEl.textContent = fullText;
    }
  }

  /* ---- Autoplay Videos on Scroll ---- */
  const videos = document.querySelectorAll('.video-on-scroll');
  if ('IntersectionObserver' in window && videos.length) {
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // El video entra en pantalla: intenta darle play
          entry.target.play().catch(err => console.warn("Auto-play prevenido por el navegador:", err));
        } else {
          // El video sale de la pantalla: lo pausa
          entry.target.pause();
        }
      });
    }, { threshold: 0.5 }); // 0.5 = Arranca cuando el 50% del video es visible

    videos.forEach(video => videoObserver.observe(video));
  }

  /* ---- Live clock: Paraná / Buenos Aires (America/Argentina/Cordoba, UTC-3) ---- */
  const clockEl = document.getElementById('clock');
  const yearEl = document.getElementById('year');

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (clockEl) {
    const updateClock = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('es-AR', {
        timeZone: 'America/Argentina/Cordoba',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(now);
      clockEl.textContent = formatted;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

});

/* ============================================
   SERVICIOS — acordeón (tap/click, uno abierto a la vez)
   ============================================ */
(function () {
  const rows = document.querySelectorAll('.service-row');
  if (!rows.length) return;

  const closeRow = (row) => {
    row.classList.remove('is-open');
    const t = row.querySelector('.service-row__trigger');
    if (t) t.setAttribute('aria-expanded', 'false');
    const panel = row.querySelector('.service-row__panel');
    if (panel) panel.style.maxHeight = '0px';
    const v = row.querySelector('video');
    if (v) v.pause();
  };

  const openRow = (row) => {
    row.classList.add('is-open');
    const t = row.querySelector('.service-row__trigger');
    if (t) t.setAttribute('aria-expanded', 'true');
    const panel = row.querySelector('.service-row__panel');
    const content = row.querySelector('.service-row__panel-content');
    if (panel && content) panel.style.maxHeight = content.offsetHeight + 'px';
    const video = row.querySelector('video');
    if (video) {
      video.preload = 'auto';
      video.play().catch(() => {});
    }
  };

  rows.forEach((row) => {
    const trigger = row.querySelector('.service-row__trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const wasOpen = row.classList.contains('is-open');
      rows.forEach(closeRow);
      if (!wasOpen) openRow(row);
    });
  });

  // Si la ventana cambia de tamaño con un panel abierto, recalcula el alto
  // (evita que el texto quede cortado si el reflow cambia la altura del contenido).
  window.addEventListener('resize', () => {
    const openRowEl = document.querySelector('.service-row.is-open');
    if (!openRowEl) return;
    const panel = openRowEl.querySelector('.service-row__panel');
    const content = openRowEl.querySelector('.service-row__panel-content');
    if (panel && content) panel.style.maxHeight = content.offsetHeight + 'px';
  });
})();

/* ============================================
   COLOR GRADING — comparador antes/después (drag)
   ============================================ */
(function () {
  const compares = document.querySelectorAll('[data-compare]');
  if (!compares.length) return;

  compares.forEach((el) => {
    const handle = el.querySelector('.compare__handle');
    let dragging = false;

    const setPos = (clientX) => {
      const rect = el.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.min(100, Math.max(0, pct));
      el.style.setProperty('--pos', pct + '%');
      if (handle) handle.style.left = pct + '%';
    };

    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      el.setPointerCapture(e.pointerId);
      setPos(e.clientX);
    });
    el.addEventListener('pointermove', (e) => {
      if (dragging) setPos(e.clientX);
    });
    el.addEventListener('pointerup', () => { dragging = false; });
    el.addEventListener('pointercancel', () => { dragging = false; });
  });
})();

/* ============================================
   PROYECTOS DESTACADOS — scroll cinematográfico + "corte" al segundo
   --------------------------------------------
   Toda la sección es un solo pin. El avance del scroll (p, 0→1) se reparte:
     0.00 – CUT_START  → McDonald's: zoom lento + aparecen título y botón
     CUT_START – CUT_END → la transición: "film" (la tira de película se
                          achica y se desliza un cuadro) o "corte" (CERO
                          CERO entra desde abajo con el playhead rojo)
     CUT_END – 1.00    → CERO CERO: aparecen título y botón
   Si el usuario frena a mitad del corte, se completa solo hacia el lado
   al que venía scrolleando (así "un scroll más" alcanza para pasar).
   ============================================ */
(function () {
  const featured = document.getElementById('featured');
  if (!featured) return;

  const slide1 = featured.querySelector('.featured__slide--1');
  const slide2 = featured.querySelector('.featured__slide--2');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!slide1 || !slide2) return;

  // Transición entre destacados: "film" (tira de película) o "corte".
  // ?transicion=corte / ?transicion=film en la URL pisa lo del HTML.
  const forced = new URLSearchParams(location.search).get('transicion');
  if (forced === 'film' || forced === 'corte') featured.dataset.transition = forced;
  const isFilm = () => featured.dataset.transition === 'film';

  if (reduced) {
    [slide1, slide2].forEach(s => s.classList.add('is-beat-2', 'is-beat-3'));
    return;
  }

  const track = featured.querySelector('.featured__track');
  const smooth = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); };

  const media1 = slide1.querySelector('.featured__media-fg-frame');
  const media2 = slide2.querySelector('.featured__media-fg-frame');
  const counterNum = featured.querySelector('.featured__counter-num');
  const timecode = featured.querySelector('.featured__timecode');
  const scrollLabel = featured.querySelector('.featured__scroll-label');

  const CUT_START = 0.42;
  const CUT_END = 0.64;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const pad = (n) => String(n).padStart(2, '0');

  let lastY = window.scrollY;
  let dir = 1;
  let ticking = false;

  function metrics() {
    const rect = featured.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    return { rect, scrollable, p: clamp01(-rect.top / scrollable) };
  }

  function update() {
    const { rect, p } = metrics();
    const t = clamp01((p - CUT_START) / (CUT_END - CUT_START));
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    // Slide 1
    if (media1) media1.style.setProperty('--fscale', (1 + clamp01(p / CUT_START) * 0.1).toFixed(3));
    slide1.classList.toggle('is-beat-2', p > 0.1);
    slide1.classList.toggle('is-beat-3', p > 0.24);

    // Corte
    featured.style.setProperty('--t', eased.toFixed(4));
    featured.style.setProperty('--wipe', ((1 - eased) * 100).toFixed(2) + '%');
    if (track && isFilm()) {
      // achica (0–30%), viaja un cuadro (15–85%), vuelve a llenar (70–100%)
      const shrink = smooth(0, 0.3, t) - smooth(0.7, 1, t);
      const ts = 1 - shrink * 0.24;
      const gap = window.innerWidth * 0.04;
      const travel = smooth(0.15, 0.85, t);
      featured.style.setProperty('--ts', ts.toFixed(4));
      featured.style.setProperty('--tx', (-travel * (window.innerWidth + gap) * ts).toFixed(1) + 'px');
    }
    featured.classList.toggle('is-cutting', t > 0.001 && t < 0.999);
    featured.classList.toggle('is-on-2', t > 0.5);
    if (media2 && isFilm()) media2.style.setProperty('--fscale', (1 + clamp01((p - CUT_END) / (1 - CUT_END)) * 0.06).toFixed(3));
    else if (media2) media2.style.setProperty('--fscale', (1.12 - eased * 0.12 + clamp01((p - CUT_END) / (1 - CUT_END)) * 0.05).toFixed(3));
    if (timecode && t > 0 && t < 1) {
      // timecode "de edición": corre con el corte, 25 fps
      const frames = Math.round(t * 25 * 4);
      timecode.textContent = `00:00:${pad(Math.floor(frames / 25))}:${pad(frames % 25)}`;
    }

    // Slide 2
    slide2.classList.toggle('is-beat-2', p > CUT_END + 0.04);
    slide2.classList.toggle('is-beat-3', p > CUT_END + 0.12);

    // Contador y pista de scroll
    featured.style.setProperty('--seg1', clamp01(p / CUT_START).toFixed(3));
    featured.style.setProperty('--seg2', clamp01((p - CUT_START) / (1 - CUT_START)).toFixed(3));
    if (counterNum) counterNum.textContent = t > 0.5 ? '02' : '01';
    const hintOn1 = p > 0.3 && p < CUT_START;
    const hintOn2 = p > CUT_END + 0.18;
    featured.classList.toggle('is-hint', hintOn1 || hintOn2);
    if (scrollLabel) scrollLabel.textContent = hintOn1 ? 'Siguiente destacado' : 'Seguir scrolleando';

    ticking = false;
  }

  // Auto-completar el corte cuando el scroll se detiene a mitad de camino
  let idleTimer = null;
  let autoScrolling = false;
  function settle() {
    const { rect, scrollable, p } = metrics();
    if (p <= CUT_START + 0.005 || p >= CUT_END - 0.005) return;
    const targetP = dir > 0 ? CUT_END + 0.02 : CUT_START - 0.02;
    const sectionTop = window.scrollY + rect.top;
    autoScrolling = true;
    const top = sectionTop + targetP * scrollable;
    if (lenis) lenis.scrollTo(top, { duration: 0.9 });
    else window.scrollTo({ top, behavior: 'smooth' });
    setTimeout(() => { autoScrolling = false; }, 900);
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (!autoScrolling && y !== lastY) dir = y > lastY ? 1 : -1;
    lastY = y;
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
    clearTimeout(idleTimer);
    if (!autoScrolling) idleTimer = setTimeout(settle, 160);
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* ============================================
   INTRO — claqueta con timecode (solo home, una vez por sesión)
   ============================================ */
(function () {
  const intro = document.getElementById('intro');
  const root = document.documentElement;
  if (!intro || !root.classList.contains('is-intro')) return;

  const tc = document.getElementById('introTc');
  const FPS = 25;
  const TOTAL_FRAMES = 2 * FPS;      // cuenta hasta 00:00:01:24
  const DURATION = 1300;             // ms que tarda en contar
  const pad = (n) => String(n).padStart(2, '0');
  intro.classList.add('is-running');

  const start = performance.now();
  const tick = (now) => {
    const k = Math.min(1, (now - start) / DURATION);
    const f = Math.min(TOTAL_FRAMES - 1, Math.floor(k * TOTAL_FRAMES));
    if (tc) tc.textContent = `00:00:${pad(Math.floor(f / FPS))}:${pad(f % FPS)}`;
    if (k < 1) { requestAnimationFrame(tick); return; }

    // El "corte": la línea roja cruza y la pantalla se cierra hacia el centro
    intro.classList.add('is-cut');
    setTimeout(() => {
      intro.classList.add('is-out');
      root.classList.remove('is-intro');
      if (lenis) lenis.start();
      try { sessionStorage.setItem('tp-intro', '1'); } catch (e) {}
    }, 380);
    setTimeout(() => { intro.classList.remove('is-running'); intro.remove(); }, 1050);
  };
  requestAnimationFrame(tick);
})();

/* ============================================
   WHATSAPP — botón flotante + columna en Contacto
   ============================================ */
(function () {
  if (!WHATSAPP_NUMBER) return;

  // En una página de proyecto, el mensaje ya menciona cuál vio
  const projectTitle = document.querySelector('.project-hero__title');
  const msg = projectTitle
    ? `Hola Tomas, vi tu trabajo de ${projectTitle.textContent.trim()} en tu portfolio y quiero consultarte por un proyecto.`
    : 'Hola Tomas, vi tu portfolio y quiero consultarte por un proyecto.';
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

  const waContact = document.getElementById('waContact');
  if (waContact) {
    waContact.hidden = false;
    waContact.querySelector('a').href = href;
  }

  const btn = document.createElement('a');
  btn.className = 'wa-float';
  btn.href = href;
  btn.target = '_blank';
  btn.rel = 'noopener';
  btn.setAttribute('aria-label', 'Escribir por WhatsApp');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.7 2.6 4.1 3.6 1.5.7 2.1.7 2.9.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2z"/></svg>';
  document.body.appendChild(btn);

  // Se esconde en el hero (ya hay CTA) y en Contacto (ya está el link grande)
  const hero = document.querySelector('.hero');
  const contact = document.getElementById('contacto');
  const update = () => {
    const vh = window.innerHeight;
    const inHero = hero && hero.getBoundingClientRect().bottom > vh * 0.4;
    const inContact = contact && contact.getBoundingClientRect().top < vh * 0.8;
    btn.classList.toggle('is-hidden', !!(inHero || inContact));
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
})();
