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

  /* ---------- hero background loop + reel player ---------- */
  const tall = () => window.matchMedia("(max-aspect-ratio: 4/5)").matches;
  const srcs = (el, o) => `<source src="${el.dataset[o + "Webm"]}" type="video/webm"><source src="${el.dataset[o + "Mp4"]}" type="video/mp4">`;
  const loop = $(".hero__loop");
  if (loop && !reduce) {
    const start = () => {
      loop.innerHTML = srcs(loop, tall() ? "v" : "h");
      loop.load();
      loop.addEventListener("playing", () => loop.classList.add("is-on"), { once: true });
      loop.play().catch(() => {});
    };
    if (document.readyState === "complete") setTimeout(start, 200);
    else window.addEventListener("load", () => setTimeout(start, 200), { once: true });
    // pause the loop while it's off screen
    new IntersectionObserver(([e]) => {
      if (!loop.classList.contains("is-on") || (player && player.open)) return;
      if (e.isIntersecting) loop.play().catch(() => {}); else loop.pause();
    }).observe($(".hero"));
  }
  const player = $(".player");
  const pv = player && $(".player__video", player);
  if (player) {
    const open = () => {
      const o = tall() ? "v" : "h";
      if (pv.dataset.o !== o) { pv.dataset.o = o; pv.poster = pv.dataset[o + "Poster"]; pv.innerHTML = srcs(pv, o); pv.load(); }
      player.showModal();
      pv.currentTime = 0;
      pv.muted = false;
      pv.play().catch(() => {});
      if (loop) loop.pause();
    };
    const close = () => player.close();
    $$("[data-open-reel]").forEach((btn) => btn.addEventListener("click", open));
    $(".player__close", player).addEventListener("click", close);
    player.addEventListener("click", (e) => { if (e.target === player) close(); });
    player.addEventListener("close", () => { pv.pause(); if (loop && loop.classList.contains("is-on")) loop.play().catch(() => {}); });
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

  // 1. Hero: letters rise over the moving background. Scrolling away, the background
  //    eases back into a rounded card and the type lifts off, handing over to the stats.
  const name = $(".hero__name");
  splitChars(name);
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.from(".hero__still, .hero__loop", { scale: 1.12, duration: 2.4, ease: "power3.out" }, 0)
    .from($$(".line span", name), { yPercent: 115, duration: 1.2, stagger: 0.035 }, 0.2)
    .from(".hero .eyebrow, .hero__pitch, .hero__ctas > *", { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.7)
    .from(".ticker", { opacity: 0, duration: 1.2 }, 1.1);
  const leave = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".hero__bg", { scale: 0.9, borderRadius: 28, yPercent: 6, ease: "none", scrollTrigger: leave });
  gsap.to(".hero__inner", { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: Object.assign({}, leave, { end: "75% top" }) });
  gsap.to(".ticker", { opacity: 0, ease: "none", scrollTrigger: Object.assign({}, leave, { end: "30% top" }) });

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
    gsap.fromTo($$(".w", q), { opacity: 0.5 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: q, start: "top 80%", end: "bottom 45%", scrub: true } });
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

  // 7. Contact
  gsap.from(".contact__title", { yPercent: 40, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".contact__title", start: "top 88%" } });
  gsap.fromTo(".contact__media img", { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "center center", scrub: true } });
})();
