import type { Libro } from "@/lib/libros/names";

/**
 * Comportamiento del visor de libros (ver visor.tsx). Es DOM imperativo a propósito: la animación de la hoja y el zoom
 * dependen de estilos que cambian cuadro a cuadro, y así React no los pisa al renderizar. Devuelve la función que
 * deshace todo (escuchas, temporizadores) para cuando el visor se desmonta.
 */
export function iniciarVisor(root: HTMLElement, libro: Libro): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(name: string) => root.querySelector<T>(`[data-lv="${name}"]`)!;
  const slug = libro.slug, N = libro.paginas, R = libro.ratio;
  const pad = (n: number) => String(n).padStart(3, "0");
  const url = (n: number) => `/libros-robotica/imagen/${slug}/p${pad(n)}.webp`;
  const miniUrl = (n: number) => `/libros-robotica/imagen/${slug}/t${pad(n)}.webp`;
  const cache = new Map<number, Promise<void>>();
  const cargar = (n: number | null): Promise<void> => {
    if (!n) return Promise.resolve();
    if (!cache.has(n)) cache.set(n, new Promise<void>((resolve) => { const img = new Image(); img.onload = img.onerror = () => resolve(); img.src = url(n); }));
    return cache.get(n)!;
  };

  const cleanups: Array<() => void> = [];
  const on = (target: Window | Document | HTMLElement, type: string, handler: (event: never) => void, options?: AddEventListenerOptions) => {
    target.addEventListener(type, handler as EventListener, options);
    cleanups.push(() => target.removeEventListener(type, handler as EventListener, options));
  };

  type Spread = [number | null, number | null];
  let single = false, spreads: Spread[] = [], s = 0, ocupado = false, zoom = false, destruido = false;
  const escena = $("escena"), libroEl = $("libro"), izq = $("izq"), der = $("der"), hojaD = $("hojaD"), hojaI = $("hojaI");
  const imgI = izq.querySelector("img")!, imgD = der.querySelector("img")!;
  const contador = $("contador"), prog = $("prog"), mini = $("mini"), indice = $("indice"), velo = $("velo");
  const iniParam = Number(new URLSearchParams(location.search).get("p"));
  let paginaInicial = Number.isInteger(iniParam) && iniParam >= 1 ? Math.min(iniParam, N) : 1;

  const paginaActual = () => { const sp = spreads[s]; return sp ? (sp[1] ?? sp[0] ?? 1) : paginaInicial; };

  function armar() {
    const actual = paginaActual();
    single = innerWidth < 760 || innerWidth / innerHeight < 1.05 || R > 1;   // libros apaisados: una página a la vez
    if (single) spreads = Array.from({ length: N }, (_, i) => [null, i + 1] as Spread);
    else { spreads = [[null, 1]]; for (let i = 2; i <= N; i += 2) spreads.push([i, i + 1 <= N ? i + 1 : null]); }
    s = Math.max(0, spreads.findIndex((sp) => sp.includes(actual)));
    const W = escena.clientWidth, H = escena.clientHeight;
    const ph = single ? Math.min(H * 0.98, W * 0.98 / R) : Math.min(H * 0.98, W * 0.98 / 2 / R);
    for (const el of [libroEl, izq, der, hojaD, hojaI]) { el.style.setProperty("--ph", `${ph}px`); el.style.setProperty("--pw", `${ph * R}px`); }
    $("sombra").style.width = `${single ? ph * R : 2 * ph * R}px`;
    izq.style.display = single ? "none" : "";
    pintar(s);
  }

  const desplazo = (i: number) => {
    if (single) return 0;
    const pw = parseFloat(libroEl.style.getPropertyValue("--pw"));
    const sp = spreads[i];
    if (!sp[0]) return -pw / 2;   // portada: centrada
    if (!sp[1]) return pw / 2;    // contraportada sola a la izquierda
    return 0;
  };
  const poner = (img: HTMLImageElement, mitad: HTMLElement, n: number | null) => {
    mitad.classList.toggle("lv-vacia", !n);
    if (n) img.src = url(n); else img.removeAttribute("src");
  };

  function pintar(i: number) {
    const sp = spreads[i];
    poner(imgI, izq, sp[0]); poner(imgD, der, sp[1]);
    libroEl.style.setProperty("--tx", `${desplazo(i)}px`);
    const pag = sp[1] ?? sp[0] ?? 1;
    contador.textContent = single || !(sp[0] && sp[1]) ? `${pag} / ${N}` : `${sp[0]}–${sp[1]} / ${N}`;
    prog.style.width = `${100 * pag / N}%`;
    $<HTMLButtonElement>("ant").disabled = $<HTMLButtonElement>("ini").disabled = i === 0;
    $<HTMLButtonElement>("sig").disabled = $<HTMLButtonElement>("fin").disabled = i === spreads.length - 1;
    mini.querySelectorAll<HTMLElement>("button").forEach((b) => b.classList.toggle("lv-actual", Number(b.dataset.p) === pag || Number(b.dataset.p) === sp[0]));
    history.replaceState(null, "", `/libros-robotica/${slug}?p=${pag}`);
    paginaInicial = pag;
    for (const j of [i - 1, i + 1, i + 2]) { const x = spreads[j]; if (x) { void cargar(x[0]); void cargar(x[1]); } }
  }

  async function ir(dest: number) {
    if (ocupado || dest < 0 || dest >= spreads.length || dest === s) return;
    ocupado = true;
    try {
      const cur = spreads[s], nxt = spreads[dest];
      await Promise.all([cargar(nxt[0]), cargar(nxt[1]), cargar(cur[0]), cargar(cur[1])]);
      if (destruido) return;
      const dir = dest > s ? 1 : -1, mov = Math.abs(dest - s) === 1;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (single || !mov || reduce) {
        if (!reduce && single) {
          const salida = imgD.animate([{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: `translateX(${-dir * 28}px)` }], { duration: 130, fill: "forwards" });
          await salida.finished;
          s = dest; pintar(s); salida.cancel();
          await imgD.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: "translateX(0)" }], { duration: 170 }).finished;
        } else { s = dest; pintar(s); }
        return;
      }
      // Volteo de hoja: la hoja se despega por el lado de la página que se pasa y aterriza en la otra mitad.
      const hoja = dir > 0 ? hojaD : hojaI, angulo = dir > 0 ? "-180deg" : "180deg";
      const [frente, dorso] = Array.from(hoja.querySelectorAll("img"));
      if (dir > 0) { frente.src = url(cur[1]!); dorso.src = url(nxt[0]!); poner(imgD, der, nxt[1]); }
      else { frente.src = url(cur[0]!); dorso.src = url(nxt[1]!); poner(imgI, izq, nxt[0]); }
      libroEl.style.setProperty("--tx", `${desplazo(dest)}px`);
      hoja.style.display = "block";
      await hoja.animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${angulo})` }], { duration: 780, easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" }).finished;
      s = dest; pintar(s);
      hoja.getAnimations().forEach((a) => a.cancel()); hoja.style.display = "none";
    } finally { ocupado = false; }
  }
  const sig = () => void ir(s + 1), ant = () => void ir(s - 1);
  const irPagina = (n: number) => { n = Math.max(1, Math.min(N, n)); const i = spreads.findIndex((sp) => sp.includes(n)); if (i >= 0) void ir(i); };

  /* controles */
  on($("sig"), "click", sig); on($("ant"), "click", ant);
  on($("ini"), "click", () => void ir(0)); on($("fin"), "click", () => void ir(spreads.length - 1));
  on($("zonaS"), "click", sig); on($("zonaA"), "click", ant);
  const campoIr = $<HTMLInputElement>("ir");
  on(campoIr, "keydown", (e: KeyboardEvent) => { if (e.key === "Enter") { irPagina(parseInt(campoIr.value, 10)); campoIr.value = ""; campoIr.blur(); } e.stopPropagation(); });
  on(window, "keydown", (e: KeyboardEvent) => {
    if ((e.target as HTMLElement | null)?.tagName === "INPUT" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (root.dataset.intro === "abierto") return;   // la introducción narrada maneja sus propias teclas
    const k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || k === " ") { e.preventDefault(); sig(); }
    else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); ant(); }
    else if (k === "Home") void ir(0); else if (k === "End") void ir(spreads.length - 1);
    else if (k === "f" || k === "F") pantalla();
    else if (k === "z" || k === "Z") acercar(!zoom);
    else if (k === "t" || k === "T") abrirIndice(true);
    else if (k === "Escape") { abrirIndice(false); acercar(false); }
  });
  function pantalla() { if (document.fullscreenElement) void document.exitFullscreen(); else void root.requestFullscreen?.(); }
  on($("pantalla"), "click", pantalla);

  /* zoom */
  function acercar(v: boolean) {
    zoom = v; root.classList.toggle("lv-zoom", v); $("zoom").setAttribute("aria-pressed", String(v));
    libroEl.style.setProperty("--z", v ? "2.2" : "1");
    if (!v) { libroEl.style.setProperty("--ox", "50%"); libroEl.style.setProperty("--oy", "50%"); }
  }
  on($("zoom"), "click", () => acercar(!zoom));
  on(libroEl, "click", (e: MouseEvent) => {
    if (ocupado) return;
    if (!zoom) { const r = libroEl.getBoundingClientRect(); libroEl.style.setProperty("--ox", `${100 * (e.clientX - r.left) / r.width}%`); libroEl.style.setProperty("--oy", `${100 * (e.clientY - r.top) / r.height}%`); }
    acercar(!zoom);
  });
  on(escena, "mousemove", (e: MouseEvent) => {
    if (!zoom) return;
    const r = escena.getBoundingClientRect();
    libroEl.style.setProperty("--ox", `${100 * (e.clientX - r.left) / r.width}%`); libroEl.style.setProperty("--oy", `${100 * (e.clientY - r.top) / r.height}%`);
  });

  /* deslizar con el dedo */
  let tx: number | null = null, ty = 0;
  on(escena, "touchstart", (e: TouchEvent) => { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
  on(escena, "touchend", (e: TouchEvent) => {
    if (tx === null || zoom) { tx = null; return; }
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { if (dx < 0) sig(); else ant(); e.preventDefault(); }
  }, { passive: false });

  /* índice de miniaturas (se arma la primera vez que se abre) */
  let miniHecho = false;
  function abrirIndice(v: boolean) {
    indice.classList.toggle("lv-abierto", v); velo.classList.toggle("lv-abierto", v);
    if (v && !miniHecho) {
      miniHecho = true;
      for (let n = 1; n <= N; n++) {
        const b = document.createElement("button");
        b.type = "button"; b.dataset.p = String(n); b.setAttribute("aria-label", `Página ${n}`);
        const img = document.createElement("img");
        img.loading = "lazy"; img.draggable = false; img.alt = ""; img.src = miniUrl(n);
        const num = document.createElement("span"); num.textContent = String(n);
        b.appendChild(img); b.appendChild(num);
        b.onclick = () => { abrirIndice(false); irPagina(n); };
        mini.appendChild(b);
      }
      pintar(s);
    }
    if (v) mini.querySelector(".lv-actual")?.scrollIntoView({ block: "center" });
  }
  on($("indice-abrir"), "click", () => abrirIndice(true)); on($("indice-cerrar"), "click", () => abrirIndice(false)); on(velo, "click", () => abrirIndice(false));

  /* barras que se esconden al estar quieto */
  let calma: ReturnType<typeof setTimeout>;
  const despertar = () => { root.classList.remove("lv-calma"); clearTimeout(calma); calma = setTimeout(() => { if (!indice.classList.contains("lv-abierto")) root.classList.add("lv-calma"); }, 4500); };
  for (const ev of ["mousemove", "touchstart", "keydown"]) on(window, ev, despertar, { passive: true });
  despertar();
  const ayuda = setTimeout(() => { $("ayuda").style.opacity = "0"; }, 5000);

  /* protección ligera: sin menú contextual ni arrastre de imágenes */
  on(root, "contextmenu", (e: Event) => e.preventDefault());
  on(root, "dragstart", (e: Event) => e.preventDefault());

  let rz: ReturnType<typeof setTimeout>;
  on(window, "resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (!ocupado) armar(); }, 150); });

  armar();
  return () => { destruido = true; clearTimeout(calma); clearTimeout(rz); clearTimeout(ayuda); for (const fn of cleanups) fn(); };
}
