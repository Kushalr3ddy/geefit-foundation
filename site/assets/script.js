document.addEventListener("DOMContentLoaded", () => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- mobile nav ---- */
  const toggle = document.querySelector(".hamburger");
  const nav = document.querySelector("nav.primary");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "✕" : "☰";
    });
    nav.querySelectorAll("a").forEach(a =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
      })
    );
  }

  /* ---- header gains a background once you scroll ---- */
  const header = document.querySelector("header.site");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---- scroll progress bar ---- */
  const bar = document.querySelector(".scroll-progress");
  if (bar && !reduced) {
    const onProg = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    };
    onProg();
    window.addEventListener("scroll", onProg, { passive: true });
    window.addEventListener("resize", onProg, { passive: true });
  }

  /* ---- stub forms (no backend yet: static site) ---- */
  document.querySelectorAll("form[data-stub]").forEach(form => {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const note = form.querySelector(".form-note") ||
                   form.parentElement.querySelector(".form-note");
      if (note) {
        note.textContent = "Thank you — we've received your details. Someone from the team will be in touch soon.";
        note.hidden = false;
      }
      form.reset();
    });
  });

  /* ---- scroll reveals ---- */
  const revealEls = document.querySelectorAll(".rise, .reveal-title, .zoom, .reveal-left, .reveal-right, .pop");
  const STAGGER = "rise reveal-left reveal-right pop".split(" ");

  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(el => el.classList.add("in"));
  } else {
    // stagger items that share a parent (grids, rows)
    const groups = new Map();
    revealEls.forEach(el => {
      if (!STAGGER.some(c => el.classList.contains(c))) return;
      const p = el.parentElement;
      const arr = groups.get(p) || [];
      arr.push(el);
      groups.set(p, arr);
    });
    groups.forEach(arr => {
      if (arr.length < 2) return;
      arr.forEach((el, i) => { el.style.transitionDelay = Math.min(i, 5) * 80 + "ms"; });
    });

    const show = el => { el.classList.add("in"); io.unobserve(el); };
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting || entry.boundingClientRect.top < innerHeight) show(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    revealEls.forEach(el => io.observe(el));

    // safety net so nothing stays hidden after a fast scroll / anchor jump
    let sweeping = false;
    const sweep = () => {
      sweeping = false;
      document.querySelectorAll(".rise:not(.in), .reveal-title:not(.in), .zoom:not(.in), .reveal-left:not(.in), .reveal-right:not(.in), .pop:not(.in)").forEach(el => {
        if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in");
      });
    };
    const queueSweep = () => { if (!sweeping) { sweeping = true; requestAnimationFrame(sweep); } };
    window.addEventListener("scroll", queueSweep, { passive: true });
    window.addEventListener("load", queueSweep);
    queueSweep();
  }

  /* ---- count up the stat numerals ---- */
  document.querySelectorAll(".stat .num[data-to]").forEach(el => {
    const run = () => {
      const target = parseFloat(el.dataset.to);
      const unit = el.querySelector(".u");
      const unitHTML = unit ? unit.outerHTML : "";
      const start = performance.now(), dur = 1400;
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.innerHTML = Math.round(target * eased) + unitHTML;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (reduced || !("IntersectionObserver" in window)) return;
    const counter = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        obs.unobserve(el);
        run();
      });
    }, { threshold: 0.5 });
    counter.observe(el);
  });

  /* ---- hero background video: fade in when playing; respect reduced motion ---- */
  const heroVid = document.querySelector(".hero-media video");
  if (heroVid) {
    if (reduced) {
      heroVid.removeAttribute("autoplay");
      heroVid.pause();
    } else {
      const showHero = () => heroVid.classList.add("ready");
      if (heroVid.readyState >= 3) showHero();
      heroVid.addEventListener("playing", showHero, { once: true });
      heroVid.addEventListener("loadeddata", () => heroVid.play().catch(()=>{}), { once: true });
    }
  }

  /* ---- pause the mission-band video when off-screen (saves battery/data) ---- */
  const bgVid = document.querySelector(".mission-band video");
  if (bgVid && "IntersectionObserver" in window) {
    const vio = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) bgVid.play().catch(()=>{}); else bgVid.pause(); });
    }, { threshold: 0.1 });
    vio.observe(bgVid);
  }
});
