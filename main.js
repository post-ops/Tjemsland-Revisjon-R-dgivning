(() => {
  // ---------- Current year ----------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Nav: scroll shrink + burger ----------
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.nav__burger');
  const links = document.querySelector('.nav__links');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  }, { passive: true });

  if (burger && links) {
    burger.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        links.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- Scroll reveal ----------
  const toReveal = document.querySelectorAll('.section__head, .about__text, .about__pillars li, .service, .person, .contact-card, .contact__text');
  toReveal.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${Math.min(i % 6, 5) * 60}ms`;
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
  toReveal.forEach((el) => io.observe(el));

  // ---------- Count up (year) ----------
  const counter = document.querySelector('.meta__num[data-count]');
  if (counter) {
    const target = parseInt(counter.dataset.count, 10);
    const start = target - 80;
    const duration = 1800;
    let startedAt = null;

    const step = (ts) => {
      if (!startedAt) startedAt = ts;
      const p = Math.min((ts - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      counter.textContent = Math.floor(start + (target - start) * eased);
      if (p < 1) requestAnimationFrame(step);
      else counter.textContent = target;
    };

    const startObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          requestAnimationFrame(step);
          startObs.disconnect();
        }
      });
    }, { threshold: 0.5 });
    startObs.observe(counter);
  }

  // ---------- Tilt effect on service cards ----------
  const tiltEls = document.querySelectorAll('[data-tilt]');
  const isTouch = matchMedia('(hover: none)').matches;
  if (!isTouch) {
    tiltEls.forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 6;
        const ry = (x - 0.5) * 8;
        el.style.transform = `translateY(-6px) perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  // ---------- Smooth anchor offset (accounts for fixed nav) ----------
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navH = nav.getBoundingClientRect().height;
      const top = target.getBoundingClientRect().top + window.scrollY - navH + 2;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
