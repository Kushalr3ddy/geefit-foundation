document.addEventListener("DOMContentLoaded", () => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- mobile nav ---- */
  const toggle = document.querySelector(".hamburger");
  const nav = document.querySelector("nav.primary");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach(a =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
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

  if (reduced || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
    return;
  }

  /* ---- scroll reveal ---- */
  const targets = document.querySelectorAll(
    ".section-head, .card, .stat-strip, .chain-step, .panel, .cta-band, .info-card, .split-media"
  );
  const show = el => { el.classList.add("in"); revealer.unobserve(el); };
  const revealer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting || entry.boundingClientRect.top < innerHeight) show(entry.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
  targets.forEach((el, i) => {
    el.classList.add("reveal");
    el.style.transitionDelay = (i % 4) * 70 + "ms";
    revealer.observe(el);
  });

  // Safety net so nothing stays hidden after a fast scroll / anchor jump.
  let sweeping = false;
  const sweep = () => {
    sweeping = false;
    document.querySelectorAll(".reveal:not(.in)").forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) show(el);
    });
  };
  const queueSweep = () => { if (!sweeping) { sweeping = true; requestAnimationFrame(sweep); } };
  window.addEventListener("scroll", queueSweep, { passive: true });
  window.addEventListener("resize", queueSweep, { passive: true });
  window.addEventListener("load", queueSweep);
  document.addEventListener("visibilitychange", queueSweep);
  queueSweep();

  /* ---- count up the stat numerals ---- */
  document.querySelectorAll(".stat .num[data-to]").forEach(el => {
    const counter = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        obs.unobserve(el);
        const target = parseFloat(el.dataset.to);
        const unit = el.querySelector(".u");
        const unitHTML = unit ? unit.outerHTML : "";
        const start = performance.now(), dur = 1000;
        const tick = now => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = Math.round(target * eased);
          el.firstChild && (el.innerHTML = val + unitHTML);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });
    counter.observe(el);
  });
});
