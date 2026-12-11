(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Relógio local (Bahia) ---------- */
  const clock = document.getElementById("clock");
  const fmt = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Bahia", hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 15000);

  /* ---------- Matriz de pontos no hero ---------- */
  const canvas = document.querySelector(".hero__dots");
  const ctx = canvas.getContext("2d");
  const hero = document.querySelector(".hero");
  const STEP = 24;
  let w = 0, h = 0, dpr = 1, cols = 0, rows = 0;
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  let visible = true;

  // cores do canvas vêm das variáveis CSS (acompanham a paleta ativa)
  const colors = { acc: "76, 201, 240", paper: "232, 234, 235" };
  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    colors.acc = cs.getPropertyValue("--acc-rgb").trim() || colors.acc;
    colors.paper = cs.getPropertyValue("--paper-rgb").trim() || colors.paper;
    if (reduced) draw(0);
  }
  document.addEventListener("palettechange", readColors);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / STEP) + 1;
    rows = Math.ceil(h / STEP) + 1;
    if (reduced) draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    mouse.x += (mouse.tx - mouse.x) * 0.12;
    mouse.y += (mouse.ty - mouse.y) * 0.12;
    const R = 140;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = i * STEP + STEP / 2;
        const y = j * STEP + STEP / 2;
        // onda lenta, varrendo na diagonal como uma "leitura" de dados
        const wave = Math.sin((i + j) * 0.18 - t * 0.0011) * 0.5 + 0.5;
        const dx = x - mouse.x, dy = y - mouse.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        const near = d < R ? 1 - d / R : 0;

        if (near > 0.02) {
          const s = 1.2 + near * 1.6;
          ctx.fillStyle = `rgba(${colors.acc}, ${0.12 + near * 0.55})`;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        } else {
          const a = 0.04 + Math.pow(wave, 6) * 0.07;
          ctx.fillStyle = `rgba(${colors.paper}, ${a})`;
          ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
        }
      }
    }
  }

  function loop(t) {
    if (visible) draw(t);
    requestAnimationFrame(loop);
  }

  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top;
    if (mouse.x < -1000) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
  });
  hero.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = -9999; mouse.x = mouse.y = -9999; });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  window.addEventListener("resize", resize);
  resize();
  readColors();
  if (!reduced) requestAnimationFrame(loop);

  /* ---------- Contadores ---------- */
  const nf = new Intl.NumberFormat("pt-BR");
  function count(el) {
    const end = Number(el.dataset.count);
    if (reduced) { el.textContent = nf.format(end); return; }
    const dur = 1800, start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = nf.format(Math.round(end * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Revelação ao rolar ---------- */
  const targets = document.querySelectorAll(
    ".head, .feature, .work, .job, .edu__card, .skills__row"
  );
  targets.forEach((el) => el.classList.add("reveal"));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      e.target.querySelectorAll("[data-count]").forEach(count);
      io.unobserve(e.target);
    });
  }, { threshold: 0.2 });

  targets.forEach((el, i) => {
    // pequeno escalonamento entre irmãos
    const sibs = [...el.parentElement.children];
    el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 6) * 70}ms`;
    io.observe(el);
  });
  io.observe(document.querySelector(".plan"));

  /* ---------- Link ativo na barra ---------- */
  const links = [...document.querySelectorAll(".topbar__nav a")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["projetos", "experiencia", "formacao", "stack", "contato"].forEach((id) => spy.observe(document.getElementById(id)));
})();

/* Bancada de paletas: abra a página com ?lab no fim do endereço */
if (new URLSearchParams(location.search).has("lab")) {
  const el = document.createElement("script");
  el.src = "lab/paletas.js";
  document.body.appendChild(el);
}
