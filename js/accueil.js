/* ÉpiDémoStat, accueil : une nuée de points, une personne par point, prend tour à tour la forme
   d'une foule, d'un histogramme, de deux groupes comparés, d'une pyramide des âges et d'une loi normale. */
(() => {
  "use strict";
  const E = window.EDS; if (!E) return;
  const { Rt, x, ce, ke, Lt } = E, calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const borne = (v, a, b) => Math.max(a, Math.min(b, v)), lisse = t => t * t * (3 - 2 * t);
  const large = () => innerWidth >= 900 || innerWidth > innerHeight && innerHeight <= 560;

  /* ---------- la vague : passage d'un écran à l'autre ---------- */
  const vague = document.createElement("div"); vague.id = "eds-vague"; vague.setAttribute("aria-hidden", "true");
  const crete = "M0 60C120 10 240 10 360 52S600 104 720 60 960 8 1080 50 1320 100 1440 60";
  vague.innerHTML = `<svg viewBox="0 0 1440 900" preserveAspectRatio="none"><path class="v1" d="${crete}V900H0Z"/></svg><svg viewBox="0 0 1440 900" preserveAspectRatio="none"><path class="v2" d="${crete}V900H0Z"/><path class="ecume" d="${crete}"/></svg>`;
  document.body.append(vague); let enCours = false;
  window.EDS_VAGUE = suite => { if (calme || !vague.animate) return suite(); if (enCours) return; enCours = true; vague.classList.add("active");
    const [a, b] = vague.children, o = { duration: 460, easing: "cubic-bezier(.55,.05,.35,1)", fill: "forwards" };
    a.animate([{ transform: "translateY(108%)" }, { transform: "translateY(-8%)" }], o); b.animate([{ transform: "translateY(108%)" }, { transform: "translateY(-8%)" }], { ...o, delay: 90 });
    setTimeout(() => { try { suite(); } finally { requestAnimationFrame(() => { const p = { duration: 620, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }; b.animate([{ transform: "translateY(-8%)" }, { transform: "translateY(108%)" }], p); a.animate([{ transform: "translateY(-8%)" }, { transform: "translateY(108%)" }], { ...p, delay: 110 }); setTimeout(() => { vague.classList.remove("active"); enCours = false; }, 740); }); } }, 570); };

  /* ---------- la nuée ---------- */
  const C = document.createElement("canvas"); C.id = "eds-nuee"; C.setAttribute("aria-hidden", "true"); document.getElementById("guide").before(C);
  const g = C.getContext("2d"), N = innerWidth < 700 ? 720 : 1300; let W = 0, H = 0, tAvant = 0, formes = [], logo = null, mode = "off", etape = 0, voile = 0, force = 0, boucle = 0, eclate = 0; const doigt = { x: -999, y: -999 };
  const IV = [248, 243, 231], RO = [255, 118, 98], OR = [255, 178, 84], JA = [102, 217, 163], BL = [112, 200, 245];
  const P = Array.from({ length: N }, (_, i) => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: 0, vy: 0, d: Math.random(), a: Math.random() * 7, r: 0, i }));
  const alea = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; });
  function zone() { return large() ? { x: W * .45, y: H * .15, w: W * .41, h: H * .68 } : { x: W * .07, y: 176, w: W * .82, h: Math.max(150, H * .57 - 176) }; }
  function calculer() {
    const z = zone(), r = alea(), F = [], pose = f => { const t = []; for (let i = 0; i < N; i++) t.push(f(i, r)); F.push(t); };
    pose((i, r) => [r() * W, r() * H, 1 + r() * 1.6, OR, .55]);                                   // 0 : lanternes
    const col = Math.ceil(Math.sqrt(N * z.w / z.h)), lig = Math.ceil(N / col), px = z.w / col, py = z.h / lig, rp = Math.min(px, py) * .3;
    pose((i, r) => [z.x + (i % col + .5 + (r() - .5) * .35) * px, z.y + (Math.floor(i / col) + .5 + (r() - .5) * .35) * py, rp, IV, .95, 1]); // 1 : foule
    const barres = [.18, .42, .78, 1, .74, .4, .16], S = barres.reduce((a, b) => a + b), nb = barres.length, lb = z.w / nb;  // 2 : histogramme
    { const t = []; let i = 0; barres.forEach((b, k) => { const n = k === nb - 1 ? N - i : Math.round(N * b / S), c = Math.max(4, Math.round(Math.sqrt(N / S * lb * .86 / z.h))), pas = lb * .86 / c, dy = Math.min(pas, z.h / (N / S / c)); for (let j = 0; j < n; j++, i++) t.push([z.x + k * lb + lb * .07 + (j % c + .5) * pas, z.y + z.h - (Math.floor(j / c) + .5) * dy, Math.min(pas, dy) * .38, k === 3 ? IV : OR, 1]); }); F.push(t); }
    const R = Math.min(z.w * .235, z.h * .46), m = N / 2;                                           // 3 : exposés, non-exposés
    pose((i, r) => { const k = i % 2, j = i >> 1, q = R * Math.sqrt((j + .5) / m), a = j * 2.39996, ill = r() < (k ? .1 : .3); return [z.x + z.w * (k ? .755 : .245) + Math.cos(a) * q, z.y + z.h * .5 + Math.sin(a) * q, R / Math.sqrt(m) * .72 * (ill ? 1.25 : 1), ill ? RO : k ? BL : IV, ill ? 1 : .72]; });
    const ages = [1, .97, .95, .93, .9, .86, .8, .74, .67, .59, .5, .4, .3, .2, .11, .05], A = ages.reduce((a, b) => a + b); // 4 : pyramide
    { const t = [], hb = z.h / ages.length, demi = z.w * .47; for (let s = 0; s < 2; s++) { const tot = s ? N - (N >> 1) : N >> 1; let i = 0; ages.forEach((b, k) => { const n = k === ages.length - 1 ? tot - i : Math.min(tot - i, Math.round(tot * b / A)), rg = 3, c = Math.max(1, Math.ceil(n / rg)); for (let j = 0; j < n; j++, i++) t.push([z.x + z.w / 2 + (s ? 1 : -1) * (z.w * .02 + (Math.floor(j / rg) + .5) / c * demi * b), z.y + z.h - (k + .16 + (j % rg + .5) / rg * .72) * hb, Math.min(hb * .13, demi / (tot / A / rg) * .4), s ? JA : OR, 1]); }); } F.push(t); }
    { const t = [], f = u => Math.exp(-u * u / 2); let k = 0; while (t.length < N && k++ < 1e5) { const u = -3.3 + r() * 6.6, v = r(); if (v < f(u)) t.push([z.x + (u + 3.3) / 6.6 * z.w, z.y + z.h - v * z.h * .94, 2.5, Math.abs(u) > 1.96 ? RO : BL, 1]); } F.push(t); } // 5 : loi normale
    pose((i, r) => { const c = logo && logo[i % logo.length], b = boiteLogo(); return c ? [b.x + c[0] * b.c, b.y + c[1] * b.c, b.c / 118, c[2], 1] : [r() * W, r() * H, 1.5, OR, .5]; }); // 6 : logo
    formes = F;
  }
  function boiteLogo() { if (mode === "depart") { const e = document.querySelector(".depart-logo")?.getBoundingClientRect(); if (e?.width) return { x: e.left, y: e.top, c: e.width }; } const z = zone(), c = Math.min(z.w, z.h); return { x: z.x + (z.w - c) / 2, y: z.y + (z.h - c) / 2, c }; }
  function lireLogo(img) { try { const k = 110, c = document.createElement("canvas"); c.width = c.height = k; const q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(img, 0, 0, k, k); const d = q.getImageData(0, 0, k, k).data, t = []; for (let i = 0; i < k * k; i++) if (d[i * 4 + 3] > 150) t.push([(i % k + .5) / k, (Math.floor(i / k) + .5) / k, [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]].map(v => Math.min(255, v * 1.08 + 8))]); const r = alea()(); let s = 11; const h = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } logo = t; calculer(); } catch { /* logo illisible : on garde les lanternes */ } }
  function taille() { const d = Math.min(1.75, devicePixelRatio || 1); W = innerWidth; H = innerHeight; C.width = W * d; C.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); calculer(); }
  addEventListener("resize", taille);
  addEventListener("pointermove", e => { doigt.x = e.clientX; doigt.y = e.clientY; }, { passive: true });
  addEventListener("pointerdown", e => { doigt.x = e.clientX; doigt.y = e.clientY; if (mode === "recit" && !e.target.closest("button")) eclate = 1; }, { passive: true });
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") doigt.x = doigt.y = -999; }, { passive: true });
  function image(ts) {
    boucle = requestAnimationFrame(image); const pas = borne(Math.round((ts - tAvant) / 16.7), 1, 6); tAvant = ts; const t = ts / 1000, but = mode === "off" ? 0 : 1; force += (but - force) * .09; if (!but && force < .01) { g.clearRect(0, 0, W, H); cancelAnimationFrame(boucle); boucle = 0; return; }
    const s = mode === "recit" ? etape : mode === "depart" ? 6 : 0, k = borne(Math.floor(s), 0, 6), u = s - k, A = formes[k], B = formes[Math.min(6, k + 1)];
    const vb = mode === "recit" ? .64 * borne(s * 1.4, 0, 1) : mode === "depart" ? .45 : 0; voile += (vb - voile) * .08;
    g.clearRect(0, 0, W, H); if (voile > .01) { g.fillStyle = `rgba(4,14,24,${voile * force})`; g.fillRect(0, 0, W, H); }
    const flotte = s < .5 ? 1 : 0, ray = large() ? 90 : 60;
    for (const p of P) { const a = A[p.i], b = B[p.i], q = u ? lisse(borne((u - .12 - p.d * .3) / .46, 0, 1)) : 0, arc = Math.sin(q * Math.PI);
      let X = a[0] + (b[0] - a[0]) * q + Math.sin(p.a + q * 5) * arc * 70, Y = a[1] + (b[1] - a[1]) * q - Math.cos(p.a * 1.7 + q * 4) * arc * 56;
      if (!calme) { const f = flotte ? 16 : .9; X += Math.sin(t * .6 + p.a) * f; Y += Math.cos(t * .7 + p.a * 2) * f; }
      const dx = p.x - doigt.x, dy = p.y - doigt.y, d2 = dx * dx + dy * dy, rr = eclate ? ray * 3 : ray; if (d2 < rr * rr && !calme) { const d = Math.sqrt(d2) + .1, f = (1 - d / rr) * (eclate ? 26 : 3.2); p.vx += dx / d * f; p.vy += dy / d * f; }
      if (calme) { p.x = X; p.y = Y; } else for (let j = 0; j < pas; j++) { p.vx = (p.vx + (X - p.x) * .075) * .72; p.vy = (p.vy + (Y - p.y) * .075) * .72; p.x += p.vx; p.y += p.vy; }
      const c0 = a[3], c1 = b[3], r = a[2] + (b[2] - a[2]) * q, al = (a[4] + (b[4] - a[4]) * q) * force * (flotte ? .6 + .4 * Math.sin(t * 1.3 + p.a) : 1), pers = q < .5 ? a[5] : b[5];
      g.globalAlpha = Math.max(0, al); g.fillStyle = `rgb(${c0[0] + (c1[0] - c0[0]) * q | 0},${c0[1] + (c1[1] - c0[1]) * q | 0},${c0[2] + (c1[2] - c0[2]) * q | 0})`; g.beginPath();
      if (pers) { g.arc(p.x, p.y - r * .75, r * .62, 0, 6.3); g.moveTo(p.x + r, p.y + r * 1.15); g.arc(p.x, p.y + r * 1.15, r, 0, Math.PI, true); } else g.arc(p.x, p.y, Math.max(.5, r), 0, 6.3);
      g.fill(); }
    g.globalAlpha = 1; eclate = 0;
  }
  function regler(m) { mode = m; if (m === "depart") calculer(); document.body.classList.toggle("eds-recit", m === "recit"); if (m !== "off" && !boucle) boucle = requestAnimationFrame(image); }
  new MutationObserver(() => { const f = document.querySelector("#ui .feuille"); regler(!f ? "off" : f.classList.contains("eds-accueil") ? "recit" : f.querySelector(".depart") ? "depart" : f.classList.contains("scene-ouverture") || f.querySelector(".ouv") ? "ouverture" : "off"); if (mode !== "recit") { etape = 0; } }).observe(document.getElementById("ui"), { childList: true });

  /* ---------- écran de départ ---------- */
  const depart = document.querySelector(".depart");
  if (depart) { const f = depart.closest(".feuille"); f.classList.add("eds-depart"); const img = depart.querySelector(".depart-logo"); const pret = () => { lireLogo(img); if (logo) { img.style.opacity = "0"; regler("depart"); } }; taille(); img.complete && img.naturalWidth ? pret() : img.addEventListener("load", pret); f.addEventListener("click", e => { if (e.target.closest("button")) { for (const p of P) { const a = Math.random() * 6.3, v = 10 + Math.random() * 34; p.vx += Math.cos(a) * v; p.vy += Math.sin(a) * v; } } }); }
  else taille();

  /* ---------- accueil ---------- */
  const mots = t => t.split(" ").map((m, i) => { const s = x("span", { class: "eds-mot" }, x("span", {}, m)); s.firstChild.style.transitionDelay = `${i * 70}ms`; return [s, " "]; });
  const SCENES = [
    { d: "accueil", nom: "Accueil" },
    { d: "coffre", nom: "Des gens", h: "D’abord, des gens.", p: "Chaque point est une personne : une patiente, un étudiant, un nouveau-né. Touchez-les." },
    { d: "barres", nom: "Décrire", h: "On les compte.", p: "Moyenne, médiane, quartiles : le désordre prend une forme.", b: ["Déplacer les données", null, "balance"] },
    { d: "longuevue", nom: "Comparer", h: "On les compare.", p: "Exposés à gauche, non-exposés à droite, malades en rouge. Le risque se voit avant de se calculer.", b: ["Faire varier le risque", "S1", "foule"] },
    { d: "pyramide", nom: "Vieillir", h: "On les regarde vieillir.", p: "Naissances, décès, espérance de vie : chaque population a sa silhouette.", b: ["Laisser passer les années", "S1", "pyramide"] },
    { d: "balance", nom: "Décider", h: "Puis on décide.", p: "Le hasard explique presque tout. Ce qui tombe dans le rouge mérite qu’on s’y arrête.", b: ["Explorer la zone de rejet", "S5", "rejet"] },
    { d: "accueil", nom: "Embarquer", h: "À vous de jouer." }
  ];
  let dernier = 0;
  window.EDS_ACCUEIL = ({ In, niveaux, choisir, autre, espace, nom }) => {
    Lt(false); const vs = niveaux.filter(n => !In || n.id === In), refaire = () => { dernier = f ? Math.round(f.scrollTop / f.clientHeight) : 0; };
    const portes = () => x("div", { class: "eds-portes" + (In ? " seule" : "") }, vs.map(n => x("button", { type: "button", class: "eds-porte", "data-v": n.id, onclick: () => { ke("voile"); dernier = 0; window.EDS_VAGUE(() => choisir(n.id)); } }, x("b", {}, In ? `Embarquer en ${n.id}` : `Voie ${n.id}`), x("small", {}, n.resume), x("i", { "aria-hidden": "true" }, "→"))));
    const liens = () => x("div", { class: "eds-liens" }, In ? ce("L’autre voie", () => { dernier = 0; window.EDS_VAGUE(autre); }, "lien") : null, ce("Espace enseignante", espace, "lien"));
    const parle = [["Bonjour !", "bienvenue", "rire", 3], ["Un conseil ?", null, "explique", 6], ["Faites-moi rire", "chatouille", "rire", 3]]; let anec = 0;
    const puces = x("div", { class: "eds-parle", role: "group", "aria-label": "Parler à Moukoutaya" }, parle.map(([t, v, ge, d]) => x("button", { type: "button", class: "eds-puce", onclick: () => { ke("clic"); Rt.geste(ge, d); if (ge === "rire") Rt.humeur("joie", 3); E.st(v || "anecdote" + (1 + anec++ % 5)); } }, t)));
    const aller = i => f.scrollTo({ top: i * f.clientHeight, behavior: calme ? "auto" : "smooth" });
    const secs = SCENES.map((s, i) => x("section", { class: `eds-sc eds-sc${i}`, "aria-label": s.nom }, i === 0
      ? x("div", { class: "eds-heros" }, x("p", { class: "eds-sur" }, "ISPITS de Fès, Diététique et Nutrition"), x("h1", {}, mots("Faites parler les chiffres.")), x("p", { class: "eds-ph" }, In ? vs[0].resume + "." : "Biostatistique, épidémiologie et démographie, avec Moukoutaya."), portes(), puces, x("button", { type: "button", class: "eds-defile", onclick: () => aller(1) }, "Descendez : les chiffres s’animent", x("i", { "aria-hidden": "true" })))
      : i === SCENES.length - 1
        ? x("div", { class: "eds-bloc" }, x("h2", {}, mots(s.h)), portes(), liens(), x("p", { class: "aide" }, `${window.CONFIG.ENSEIGNANTE}, ${window.CONFIG.ETABLISSEMENT}`), window.BANQUE.exemple ? x("p", { class: "aide" }, "Version d’essai : les questions du voyage des îles sont des exemples.") : null)
        : x("div", { class: "eds-bloc" }, x("h2", {}, mots(s.h)), x("p", { class: "eds-ph" }, s.p), s.b && window.EDS_PLUS ? ce(s.b[0], () => { refaire(); const v = s.b[1] || In || "S1"; window.EDS_VAGUE(() => { Rt.choisirVoie(v); window.EDS_PLUS.ouvrir(v, s.b[2], () => window.EDS_VAGUE(() => Rt.accueil())); }); }, "secondaire") : null)));
    const pts = SCENES.map((s, i) => x("button", { type: "button", "aria-label": s.nom, title: s.nom, onclick: () => aller(i) }, x("span", {}, s.nom)));
    Rt.afficher(x("div", { class: "eds-pages" }, secs, x("nav", { class: "eds-route", "aria-label": "Étapes de l’accueil" }, pts)), { vue: "accueil", musique: "tarhib", guide: "grand", racine: true, sansSoustitre: false });
    const f = document.querySelector("#ui .feuille"); f.classList.add("eds-accueil"); regler("recit"); let cur = -1; const ecran = Rt.ecran;
    const suivre = () => { if (ecran !== Rt.ecran) return; etape = borne(f.scrollTop / f.clientHeight, 0, SCENES.length - 1); const i = Math.round(etape); secs.forEach((s, j) => s.classList.toggle("vu", Math.abs(etape - j) < .38)); if (i === cur) return; const avant = cur; cur = i; pts.forEach((p, j) => { p.setAttribute("aria-current", j === i ? "true" : "false"); }); if (avant >= 0) ke("voile"); Rt.decor(SCENES[i].d, "tarhib"); Rt.cadreGuide(i === 0 ? "grand" : "hublot"); document.body.dataset.scene = String(i); if (avant >= 0 && i) Rt.geste(i === SCENES.length - 1 ? "bravo" : "explique", 4); if (i === SCENES.length - 1) Rt.monde?.fete(3); };
    f.addEventListener("scroll", suivre, { passive: true }); if (dernier) { f.style.scrollBehavior = "auto"; f.scrollTop = dernier * f.clientHeight; } suivre();
    dernier = 0;
  };
})();
