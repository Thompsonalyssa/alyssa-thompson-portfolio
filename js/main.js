/* Alyssa Thompson portfolio — interactions */
(() => {
  // Reels shown in the "On camera" grid. Each file lives in /video/reels/.
  const REELS = [
    { title: "Life insurance as a wealth tool", poster: "/video/reels/wealth.webp", mp4: "/video/reels/wealth.mp4", webm: "/video/reels/wealth.webm" },
    { title: "The types of life insurance", poster: "/video/reels/policies.webp", mp4: "/video/reels/policies.mp4", webm: "/video/reels/policies.webm" },
    { title: "Renters who could already buy", poster: "/video/reels/renters.webp", mp4: "/video/reels/renters.mp4", webm: "/video/reels/renters.webm" },
    { title: "Your 401(k) is tax-later", poster: "/video/reels/401k.webp", mp4: "/video/reels/401k.mp4", webm: "/video/reels/401k.webm" },
    { title: "If people rely on you", poster: "/video/reels/protect.webp", mp4: "/video/reels/protect.mp4", webm: "/video/reels/protect.webm" },
    { title: "“The market is going to crash”", poster: "/video/reels/market.webp", mp4: "/video/reels/market.mp4", webm: "/video/reels/market.webm" },
  ];

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- nav ---------- */
  const nav = $(".nav");
  let lastY = 0;
  const onScroll = (y) => {
    nav.classList.toggle("is-scrolled", y > 40);
    nav.classList.toggle("is-hidden", y > 400 && y > lastY + 4);
    if (y < lastY - 4) nav.classList.remove("is-hidden");
    lastY = y;
  };
  window.addEventListener("scroll", () => onScroll(window.scrollY), { passive: true });

  /* ---------- reels grid ---------- */
  const grid = $("[data-reels]");
  if (grid) {
    if (!REELS.length) grid.hidden = true;
    REELS.forEach((r) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "reel";
      btn.setAttribute("aria-label", `Play reel: ${r.title}`);
      btn.innerHTML = `
        <video muted loop playsinline preload="none" poster="${r.poster}">
          <source src="${r.webm}" type="video/webm"><source src="${r.mp4}" type="video/mp4">
        </video>
        <span class="reel__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M8 5v14l11-7z"/></svg></span>
        <span class="reel__cap">${r.title}</span>`;
      const v = btn.querySelector("video");
      const play = () => { v.play().then(() => btn.classList.add("is-playing")).catch(() => {}); };
      const stop = () => { v.pause(); btn.classList.remove("is-playing"); };
      if (fine) {
        btn.addEventListener("mouseenter", play);
        btn.addEventListener("mouseleave", stop);
        btn.addEventListener("focus", play);
        btn.addEventListener("blur", stop);
      }
      btn.addEventListener("click", () => {
        if (!fine) {
          $$(".reel.is-playing").forEach((o) => o !== btn && (o.querySelector("video").pause(), o.classList.remove("is-playing")));
        }
        if (v.paused) { v.muted = false; play(); } else if (v.muted) { v.muted = false; } else stop();
      });
      grid.appendChild(btn);
    });
  }

  /* ---------- hero reel ---------- */
  const hv = $(".hero__video");
  const sound = $(".hero__sound");
  if (hv && hv.dataset.ready === "true") {
    const start = () => {
      hv.poster = hv.dataset.poster || "";
      hv.innerHTML = `<source src="${hv.dataset.webm}" type="video/webm"><source src="${hv.dataset.mp4}" type="video/mp4">`;
      hv.load();
      hv.addEventListener("playing", () => {
        hv.classList.add("is-on");
        $(".hero").classList.add("has-video");
        $(".hero__frame").classList.add("is-video");
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      }, { once: true });
      if (!reduce) hv.play().catch(() => {});
      sound.hidden = false;
    };
    window.addEventListener("load", () => setTimeout(start, 300), { once: true });
    sound.addEventListener("click", () => {
      const on = hv.muted;
      hv.muted = !on;
      if (on) { hv.currentTime = 0; hv.play(); }
      sound.setAttribute("aria-pressed", String(on));
      sound.querySelector("span").textContent = on ? "Mute" : "Play with sound";
    });
  }

  /* ---------- contact form ---------- */
  const form = $("[data-form]");
  if (form) {
    const status = $(".form__status", form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const key = form.access_key.value;
      if (!key || key.includes("ACCESS_KEY")) {
        status.textContent = "The form isn't connected yet. Please email me directly at thompsonialyssa@gmail.com.";
        return;
      }
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      status.textContent = "Sending…";
      try {
        const res = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
        const data = await res.json();
        if (data.success) { form.reset(); status.textContent = "Thanks! I'll get back to you within a day."; }
        else status.textContent = "Something went wrong. Please email me directly at thompsonialyssa@gmail.com.";
      } catch {
        status.textContent = "Something went wrong. Please email me directly at thompsonialyssa@gmail.com.";
      }
      btn.disabled = false;
    });
  }

  /* ---------- motion ---------- */
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on("scroll", (l) => { ScrollTrigger.update(); onScroll(l.scroll); });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id === "#top" ? 0 : $(id);
        if (target === null) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -70 });
      })
    );
  }

  const splitChars = (el) => {
    $$(".line", el).forEach((line) => {
      const host = line.querySelector("em") || line;
      const text = host.textContent;
      host.textContent = "";
      [...text].forEach((ch) => {
        const s = document.createElement("span");
        s.textContent = ch;
        s.style.display = "inline-block";
        host.appendChild(s);
      });
    });
  };

  // 1. Hero: letters rise, media wipes open, then drifts as you leave
  const name = $(".hero__name");
  splitChars(name);
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.from($$(".line span", name), { yPercent: 115, duration: 1.2, stagger: 0.035 })
    .from(".hero .eyebrow, .hero__pitch, .hero__ctas", { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, "-=0.9")
    .from(".hero__frame", { clipPath: "inset(18% 18% 18% 18% round 18px)", duration: 1.5, ease: "power4.out" }, 0.15);
  gsap.to(".hero__frame", { yPercent: 8, scale: 0.96, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // 2. Stats: count up once
  $$("[data-count]").forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const suf = el.dataset.suffix || "";
    const o = { v: 0 };
    el.textContent = (0).toFixed(dec) + suf;
    gsap.to(o, {
      v: end, duration: 1.8, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
      onUpdate: () => (el.textContent = o.v.toFixed(dec) + suf),
    });
  });

  // 3. About: quote fills in word by word as you scroll; photos move at different speeds
  const q = $("[data-words]");
  if (q) {
    q.innerHTML = q.textContent.split(" ").map((w) => `<span class="w">${w}</span>`).join(" ");
    gsap.fromTo($$(".w", q), { opacity: 0.14 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: q, start: "top 80%", end: "bottom 45%", scrub: true } });
  }
  gsap.fromTo(".about__img--main", { yPercent: 6 }, { yPercent: -6, ease: "none", scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.fromTo(".about__img--float", { yPercent: 30 }, { yPercent: -20, ease: "none", scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".about__copy p", { y: 30, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".about__copy p", start: "top 85%" } });

  // 4. Experience: the gold line draws down the timeline while the heading stays pinned (CSS sticky)
  const tlEl = $(".timeline");
  gsap.fromTo(tlEl, { "--progress": 0 }, { "--progress": 1, ease: "none", scrollTrigger: { trigger: tlEl, start: "top 70%", end: "bottom 70%", scrub: true } });
  $$(".role").forEach((r) => gsap.from(r, { x: 40, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: r, start: "top 82%" } }));
  gsap.from(".exp__img", { clipPath: "inset(100% 0 0 0 round 18px)", duration: 1.4, ease: "power4.out", scrollTrigger: { trigger: ".exp__img", start: "top 85%" } });

  // 5. Skills: badges flip in, cards rise
  gsap.from(".badge", { rotateX: -80, y: 20, opacity: 0, transformOrigin: "50% 0%", duration: 0.9, stagger: 0.1, ease: "back.out(1.6)", scrollTrigger: { trigger: ".badges", start: "top 85%" } });
  gsap.from(".skillcard", { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".skillgrid", start: "top 85%" } });

  // 6. On camera: reels slide up in a wave
  if (REELS.length) gsap.from(".reel", { y: 90, opacity: 0, duration: 1.1, stagger: 0.09, ease: "expo.out", scrollTrigger: { trigger: ".reels", start: "top 85%" } });

  // 7. Testimonials and contact
  gsap.from(".quote", { y: 40, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".quotes__list", start: "top 85%" } });
  gsap.from(".contact__title", { yPercent: 40, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".contact__title", start: "top 88%" } });
  gsap.fromTo(".contact__media img", { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "center center", scrub: true } });
})();
