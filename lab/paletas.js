/* ==========================================================================
   Bancada de paletas (só aparece com ?lab no endereço)
   Troque de paleta pelo painel ou com as setas ← → do teclado.
   "Copiar CSS" copia o bloco pronto para colar no :root do styles.css.
   ========================================================================== */
(() => {
  const PALETAS = [
    {
      id: "brasa", nome: "Brasa", nota: "Atual. Carvão quente com vermelho suave.",
      ink: "#0c0b0a", elev: "#1a1816", paper: "#ece6dc", acc: "#e5534b",
    },
    {
      id: "grafite", nome: "Grafite e ciano", nota: "Neutro frio com ciano. Visual técnico, de painel de monitoramento.",
      ink: "#0b0c0d", elev: "#17191c", paper: "#e8eaeb", acc: "#4cc9f0",
    },
    {
      id: "vinho", nome: "Vinho", nota: "Fundo levemente avermelhado, destaque rosa-vinho. Mais sóbrio.",
      ink: "#0e0a0b", elev: "#1c1315", paper: "#f0e4e1", acc: "#d6546f",
    },
    {
      id: "fosforo", nome: "Fósforo", nota: "Terminal monocromático verde. Conversa direto com a fonte pixel.",
      ink: "#090c0a", elev: "#131915", paper: "#dfe9e1", acc: "#5cd68a",
    },
    {
      id: "noite", nome: "Noite e laranja", nota: "Azul-marinho profundo com laranja. Contraste quente/frio.",
      ink: "#0a0c11", elev: "#151a26", paper: "#e4e8f0", acc: "#ff8150",
    },
    {
      id: "petroleo", nome: "Petróleo e coral", nota: "Verde-azulado escuro com coral. Mais editorial.",
      ink: "#071012", elev: "#0f1e21", paper: "#dfeceb", acc: "#ff6f61",
    },
    {
      id: "ameixa", nome: "Ameixa e lima", nota: "Roxo escuro com verde-lima. A opção mais ousada.",
      ink: "#0f0b13", elev: "#1b1524", paper: "#ece6f2", acc: "#c3ec5a",
    },
    {
      id: "papel", nome: "Papel (claro)", nota: "Versão clara completa: papel creme, tinta escura, vermelho.",
      ink: "#f1ece3", elev: "#e4dccf", paper: "#1a1714", acc: "#c4372f",
    },
  ];

  const rgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  };

  const root = document.documentElement;
  const KEY = "paleta-lab";
  const pedida = new URLSearchParams(location.search).get("lab") || localStorage.getItem(KEY);
  let atual = Math.max(0, PALETAS.findIndex((p) => p.id === pedida));

  function aplicar(i) {
    atual = (i + PALETAS.length) % PALETAS.length;
    const p = PALETAS[atual];
    root.style.setProperty("--ink", p.ink);
    root.style.setProperty("--ink-rgb", rgb(p.ink));
    root.style.setProperty("--elev", p.elev);
    root.style.setProperty("--paper", p.paper);
    root.style.setProperty("--paper-rgb", rgb(p.paper));
    root.style.setProperty("--acc", p.acc);
    root.style.setProperty("--acc-rgb", rgb(p.acc));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", p.ink);
    localStorage.setItem(KEY, p.id);
    document.dispatchEvent(new Event("palettechange"));
    lista.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-pressed", j === atual));
    nota.textContent = p.nota;
  }

  function css(p) {
    return [
      `  --ink: ${p.ink};      --ink-rgb: ${rgb(p.ink)};`,
      `  --elev: ${p.elev};`,
      `  --paper: ${p.paper};    --paper-rgb: ${rgb(p.paper)};`,
      `  --acc: ${p.acc};      --acc-rgb: ${rgb(p.acc)};`,
    ].join("\n");
  }

  /* ---------- painel ---------- */
  const style = document.createElement("style");
  style.textContent = `
    .lab { position: fixed; right: 16px; bottom: 16px; z-index: 300; width: 280px;
      background: var(--panel); color: var(--text); border: 1px solid var(--line);
      font-family: var(--f-mono); font-size: 12px; box-shadow: 0 12px 40px rgba(0,0,0,.35); }
    .lab__head { display: flex; justify-content: space-between; align-items: center;
      padding: 10px 12px; border-bottom: 1px solid var(--line); }
    .lab__head b { font-family: var(--f-px); font-size: 11px; letter-spacing: .08em; font-weight: 400; color: var(--fg); }
    .lab__head button { all: unset; cursor: pointer; color: var(--muted); padding: 0 4px; }
    .lab__list { display: grid; gap: 2px; padding: 6px; max-height: 50vh; overflow: auto; }
    .lab__list button { all: unset; cursor: pointer; display: flex; align-items: center; gap: 10px;
      padding: 7px 8px; border: 1px solid transparent; color: var(--text); }
    .lab__list button:hover { border-color: var(--line); }
    .lab__list button[aria-pressed="true"] { border-color: var(--acc); color: var(--fg); }
    .lab__sw { display: flex; }
    .lab__sw i { width: 14px; height: 14px; display: block; box-shadow: inset 0 0 0 1px rgba(127,127,127,.25); }
    .lab__nota { padding: 8px 12px; border-top: 1px solid var(--line); color: var(--muted); line-height: 1.45; min-height: 3.2em; }
    .lab__foot { display: flex; gap: 6px; padding: 8px 12px 12px; }
    .lab__foot button { all: unset; cursor: pointer; padding: 6px 10px; border: 1px solid var(--line); color: var(--fg); }
    .lab__foot button:hover { border-color: var(--acc); color: var(--acc); }
    .lab.is-min .lab__list, .lab.is-min .lab__nota, .lab.is-min .lab__foot { display: none; }
  `;
  document.head.appendChild(style);

  const painel = document.createElement("aside");
  painel.className = "lab";
  painel.setAttribute("aria-label", "Bancada de paletas");
  painel.innerHTML = `
    <div class="lab__head"><b>PALETAS</b><span><span class="muted">← →</span> <button type="button" data-min title="Minimizar">–</button></span></div>
    <div class="lab__list"></div>
    <p class="lab__nota"></p>
    <div class="lab__foot"><button type="button" data-copy>Copiar CSS</button></div>`;
  document.body.appendChild(painel);

  const lista = painel.querySelector(".lab__list");
  const nota = painel.querySelector(".lab__nota");

  PALETAS.forEach((p, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<span class="lab__sw"><i style="background:${p.ink}"></i><i style="background:${p.elev}"></i><i style="background:${p.paper}"></i><i style="background:${p.acc}"></i></span>${p.nome}`;
    b.addEventListener("click", () => aplicar(i));
    lista.appendChild(b);
  });

  painel.querySelector("[data-min]").addEventListener("click", (e) => {
    painel.classList.toggle("is-min");
    e.currentTarget.textContent = painel.classList.contains("is-min") ? "+" : "–";
  });

  painel.querySelector("[data-copy]").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(css(PALETAS[atual]));
      btn.textContent = "Copiado";
    } catch {
      console.log(css(PALETAS[atual]));
      btn.textContent = "Veja o console";
    }
    setTimeout(() => (btn.textContent = "Copiar CSS"), 1600);
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight") aplicar(atual + 1);
    if (e.key === "ArrowLeft") aplicar(atual - 1);
  });

  aplicar(atual);
})();
