// VerseWalls website: hero slideshow, gallery filters, scroll reveals. No tracking, no requests.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hero: cross-fade each device's wallpapers, the phone half a beat after the monitor.
  document.querySelectorAll("[data-slides]").forEach((box, n) => {
    const imgs = [...box.querySelectorAll("img")];
    if (imgs.length < 2 || still) return;
    let i = 0;
    setTimeout(() => setInterval(() => {
      if (document.hidden) return;
      imgs[i].classList.remove("is-on");
      i = (i + 1) % imgs.length;
      imgs[i].loading = "eager";
      imgs[i].classList.add("is-on");
    }, 4200), n * 2100);
  });

  // Gallery: device, price, collection and search, all client-side over server-rendered cards.
  const f = document.querySelector("[data-filters]");
  const grid = document.querySelector("[data-grid]");
  if (f && grid) {
    const cards = [...grid.children];
    const empty = document.querySelector("[data-empty]");
    const state = { kind: "all", tier: "all", series: "all", q: "" };
    if (location.hash === "#premium") state.tier = "premium";
    const sync = () => {
      f.querySelectorAll("[data-kind]").forEach(b => b.classList.toggle("is-on", b.dataset.kind === state.kind));
      f.querySelectorAll("[data-tier]").forEach(b => b.classList.toggle("is-on", b.dataset.tier === state.tier));
      f.querySelectorAll(".chip").forEach(b => b.classList.toggle("is-on", b.dataset.series === state.series));
      const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      const seriesSeen = new Set();
      let shown = 0;
      for (const c of cards) {
        const base = (state.kind === "all" || c.dataset.kind === state.kind) &&
                     (state.tier === "all" || c.dataset.tier === state.tier);
        if (base) seriesSeen.add(c.dataset.series);
        const ok = base && (state.series === "all" || c.dataset.series === state.series) &&
                   words.every(w => c.dataset.q.includes(w));
        c.hidden = !ok;
        if (ok) shown++;
      }
      // Hide collections that the device/price choice has emptied.
      f.querySelectorAll(".chip[data-series]").forEach(b => { if (b.dataset.series !== "all") b.hidden = !seriesSeen.has(b.dataset.series); });
      if (empty) empty.hidden = shown > 0;
    };
    f.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.kind) state.kind = b.dataset.kind;
      if (b.dataset.tier) state.tier = b.dataset.tier;
      if (b.dataset.series) state.series = b.dataset.series;
      if (b.dataset.kind || b.dataset.tier) {
        const chip = f.querySelector(`.chip[data-series="${CSS.escape(state.series)}"]`);
        if (chip && chip.hidden) state.series = "all";
      }
      sync();
    });
    f.querySelector("[data-search]")?.addEventListener("input", e => { state.q = e.target.value; sync(); });
    sync();
  }

  // Sections fade up once as they arrive.
  if (!still && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".section, .band, .related").forEach(s => { s.classList.add("reveal"); io.observe(s); });
  }
})();
