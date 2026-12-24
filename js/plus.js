/* ÉpiDémoStat, extension : laboratoire vivant, entraînement sans fin, enquête, examen blanc, carnet de bord.
   Les formules suivent le cours : rang de Q1 = ⌈N/4⌉, rang de Q3 = ⌈3N/4⌉, variance divisée par N − 1,
   test Z si n ≥ 30 dans chaque groupe, test t sinon, χ² valable si tous les effectifs théoriques ≥ 5.
   La progression reste dans l'appareil de l'étudiant : rien n'est envoyé. */
(() => {
  "use strict";
  const E = window.EDS; if (!E) return;
  const { Rt, ce, ke, ft, Lt } = E;
  // espaces insécables avant la ponctuation double et les unités
  const insec = k => typeof k === "string" ? k.replace(/ ([:;?!»%‰])/g, "\u00a0$1").replace(/« /g, "«\u00a0") : Array.isArray(k) ? k.map(insec) : k;
  const x = (t, a, ...k) => E.x(t, a, ...k.map(insec));
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- outils ---------- */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const un = t => t[Math.floor(Math.random() * t.length)];
  const melange = t => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = R(0, i); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const som = t => t.reduce((a, b) => a + b, 0);
  const arr = (v, d = 2) => Math.round((v + Number.EPSILON) * 10 ** d) / 10 ** d;
  const f = (v, d = 2) => Number.isFinite(v) ? (arr(v, d) + 0).toLocaleString("fr-FR", { maximumFractionDigits: d }).replace("-", "−") : "—";
  const lire = s => { s = String(s).replace(/[\s\u00a0\u202f%‰]/g, "").replace("−", "-").replace(",", "."); return /^-?\d*\.?\d+$|^-?\d+\.$/.test(s) ? Number(s) : NaN; };
  const tri = t => [...t].sort((a, b) => a - b);
  const moy = t => som(t) / t.length;
  const med = t => { t = tri(t); const n = t.length; return n % 2 ? t[(n - 1) / 2] : (t[n / 2 - 1] + t[n / 2]) / 2; };
  const q1 = t => tri(t)[Math.ceil(t.length / 4) - 1], q3 = t => tri(t)[Math.ceil(3 * t.length / 4) - 1];
  const vari = t => { const m = moy(t); return som(t.map(v => (v - m) ** 2)) / (t.length - 1); };
  function phi(z) { // fonction de répartition de la loi normale
    const a = Math.abs(z);
    const u = a / Math.SQRT2, k = 1 / (1 + 0.5 * u);
    const r = k * Math.exp(-u * u - 1.26551223 + k * (1.00002368 + k * (0.37409196 + k * (0.09678418 + k * (-0.18628806 + k * (0.27886807 + k * (-1.13520398 + k * (1.48851587 + k * (-0.82215223 + k * 0.17087277)))))))));
    return z >= 0 ? 1 - r / 2 : r / 2;
  }
  const dens = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const zc = p => { let a = -6, b = 6; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; phi(m) < p ? a = m : b = m; } return (a + b) / 2; };
  const pBi = z => 2 * (1 - phi(Math.abs(z)));
  const seuilT = (() => { // seuil bilatéral à 5 % de la loi de Student, par intégration
    const memo = {};
    const aire = (t, n) => { const N = 400, h = t / N, g = u => (1 + u * u / n) ** (-(n + 1) / 2); let s = g(0) + g(t); for (let i = 1; i < N; i++) s += g(i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
    return n => memo[n] ||= (() => { let c = 0; { // aire totale, changement de variable u = tan(θ)·√n
        const N = 2000, h = Math.PI / 2 / N; for (let i = 0; i < N; i++) c += Math.cos((i + .5) * h) ** (n - 1) * h; c *= Math.sqrt(n); }
      let a = 1.9, b = 13; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; aire(m, n) / c < .95 ? a = m : b = m; } return arr((a + b) / 2, 2); })();
  })();
  const pTxt = p => p < .001 ? "< 0,001" : f(p, 3);
  const nf = v => v.toLocaleString("fr-FR");

  /* ---------- mémoire de l'appareil ---------- */
  const CLE = "eds-plus-1";
  let M = { badges: {}, notions: {}, missions: {}, examens: [], jours: [], enquetes: {} };
  try { M = { ...M, ...JSON.parse(localStorage.getItem(CLE) || "{}") }; } catch { /* navigation privée */ }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(M)); } catch { /* rien */ } };
  const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function serieJours() { let n = 0, d = new Date(); if (!M.jours.includes(jour(d))) d.setDate(d.getDate() - 1); while (M.jours.includes(jour(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
  function present(voie) { const j = jour(); if (!M.jours.includes(j)) { M.jours = [...M.jours, j].slice(-120); garder(); } if (serieJours() >= 3) badge(voie, "cap"); }

  const cadre = (retour, plus = {}) => ({ vue: "quiz", scene: "phare", guide: "hublot", retour, ...plus });
  const tete = (titre, sous) => x("div", { class: "tete-voie" }, x("h2", {}, titre), sous ? x("p", { class: "etiquette-mode" }, sous) : null);

  /* ---------- badges ---------- */
  const BADGES = v => [
    ...LABO[v].map(id => ({ id: "labo-" + id, sigle: SIMS[id].sigle, nom: SIMS[id].titre, but: "Réussir toutes les missions de cette expérience" })),
    { id: "enquete", sigle: "?", nom: "Fin limier", but: "Au moins 8 bonnes réponses sur 10 à une enquête" },
    { id: "cinq", sigle: "5", nom: "Cinq notions", but: "Maîtriser 5 notions à l’entraînement" },
    { id: "toutes", sigle: "★", nom: "Tour du monde", but: "Maîtriser toutes les notions de la voie" },
    { id: "exam12", sigle: "12", nom: "Prêt·e pour l’examen", but: "Obtenir au moins 12 / 20 à un examen blanc" },
    { id: "exam16", sigle: "16", nom: "Mention très bien", but: "Obtenir au moins 16 / 20 à un examen blanc" },
    { id: "cap", sigle: "3j", nom: "Cap tenu", but: "S’entraîner trois jours de suite" }
  ];
  function badge(v, id) {
    const c = `${v}:${id}`; if (M.badges[c]) return false;
    M.badges[c] = jour(); garder();
    const b = BADGES(v).find(b => b.id === id);
    ke("recompense", .3); Rt.humeur("joie", 5); ft(`Nouvelle médaille : ${b.nom}`); return true;
  }
  const medaille = (b, ok) => x("li", { class: "eds-medaille" + (ok ? " ok" : "") }, x("span", { class: "eds-rond", "aria-hidden": "true" }, b.sigle), x("b", {}, b.nom), x("small", {}, ok ? "Obtenue" : b.but));

  /* ---------- toile et réglages ---------- */
  const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();
  function toile(h, dessin, alt) {
    const c = x("canvas", { class: "eds-toile", role: "img", "aria-label": alt }); c.style.height = h + "px";
    const o = { el: c, w: 0, h, refaire() { const g = c.getContext("2d"), w = c.clientWidth; if (!w) return; const d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } o.w = w; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.font = "600 12.5px Manrope, system-ui, sans-serif"; g.textBaseline = "middle"; g.lineJoin = "round";
      dessin(g, w, h, { a: css("--laiton"), ac: css("--laiton-clair"), iv: css("--ivoire"), em: css("--embrun"), ok: css("--jade"), ro: css("--vermeil"), fi: css("--filet") }); } };
    new ResizeObserver(() => o.refaire()).observe(c); return o;
  }
  const txt = (g, s, X, Y, c, al = "center", gros) => { g.save(); g.fillStyle = c; g.textAlign = al; if (gros) g.font = `700 ${gros}px Manrope, system-ui, sans-serif`; g.fillText(s, X, Y); g.restore(); };
  function regle(nom, min, max, pas, val, fmt, quand) {
    const s = x("output", {}, fmt(val));
    const i = x("input", { type: "range", min: String(min), max: String(max), step: String(pas), "aria-label": nom }); i.value = String(val);
    const lab = x("label", { class: "eds-regle" }, x("span", {}, nom, s), i);
    i.setAttribute("aria-valuetext", fmt(val));
    i.addEventListener("input", () => { const v = Number(i.value); s.textContent = fmt(v); i.setAttribute("aria-valuetext", fmt(v)); quand(v); });
    return lab;
  }
  function mesures(noms) { const s = noms.map(() => x("dd", {}, "—")); return { el: x("dl", { class: "eds-mesures" }, noms.map((n, i) => x("div", {}, x("dt", {}, n), s[i]))), mettre(v) { v.forEach((t, i) => { s[i].textContent = t; }); } }; }
  const choix = (nom, opts, val, quand) => { const bs = opts.map(([v, t]) => x("button", { type: "button", class: "eds-puce", "aria-pressed": String(v === val), onclick: () => { ke("clic"); bs.forEach((b, i) => b.setAttribute("aria-pressed", String(opts[i][0] === v))); quand(v); } }, t)); return x("div", { class: "eds-choix", role: "group", "aria-label": nom }, x("span", {}, nom), bs); };

  /* ---------- tracé d'une courbe ---------- */
  function courbe(g, fn, a, b, X, Y, coul, plein) { g.beginPath(); const N = 160; for (let i = 0; i <= N; i++) { const u = a + (b - a) * i / N; i ? g.lineTo(X(u), Y(fn(u))) : g.moveTo(X(u), Y(fn(u))); } if (plein) { g.lineTo(X(b), Y(0)); g.lineTo(X(a), Y(0)); g.closePath(); g.fillStyle = coul; g.globalAlpha = plein; g.fill(); g.globalAlpha = 1; } else { g.strokeStyle = coul; g.lineWidth = 2.4; g.stroke(); } }
  const trait = (g, x1, y1, x2, y2, c, l = 1, tirets = []) => { g.save(); g.strokeStyle = c; g.lineWidth = l; g.setLineDash(tirets); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); };
  const rond = (g, X, Y, r, c) => { g.beginPath(); g.arc(X, Y, r, 0, 7); g.fillStyle = c; g.fill(); };

  /* =====================================================================
     LABORATOIRE : chaque expérience renvoie { corps, lecture, missions, demarrer }
     ===================================================================== */
  const SIMS = {
    balance: { sigle: "x̄", titre: "La balance des données", texte: "Déplacez les points : la moyenne bascule, la médiane résiste.",
      monter(maj) {
        let P = [4, 6, 7, 8, 10], sel = 2, tenu = false;
        const m = mesures(["Moyenne", "Médiane", "Q1", "Q3", "Écart interquartile", "Écart-type"]);
        const T = toile(230, (g, w, h, c) => {
          const X = v => 22 + v * (w - 44) / 20, yb = h - 62, mo = moy(P), me = med(P), a = q1(P), b = q3(P);
          g.fillStyle = c.a; g.globalAlpha = .2; g.fillRect(X(a) - (a === b ? 2 : 0), 34, Math.max(4, X(b) - X(a)), yb - 34); g.globalAlpha = 1;
          txt(g, "Q1 à Q3", (X(a) + X(b)) / 2, 22, c.ac);
          trait(g, 12, yb, w - 12, yb, c.em, 4);
          for (let v = 0; v <= 20; v += w < 420 ? 4 : 2) txt(g, String(v), X(v), yb + 15, c.em);
          trait(g, X(me), 34, X(me), yb, c.ok, 2.5, [6, 5]);
          const vus = {}; P.forEach((v, i) => { const k = vus[v] = (vus[v] || 0) + 1, y = yb - 13 - (k - 1) * 21; rond(g, X(v), y, 10, i === sel ? c.iv : c.a); if (i === sel) { g.strokeStyle = c.a; g.lineWidth = 3; g.stroke(); } });
          g.beginPath(); g.moveTo(X(mo), yb + 25); g.lineTo(X(mo) - 12, yb + 45); g.lineTo(X(mo) + 12, yb + 45); g.closePath(); g.fillStyle = c.ro; g.fill();
          const d = X(mo) > w - 120 ? -1 : 1; txt(g, `moyenne ${f(mo)}`, X(mo) + d * 18, yb + 38, c.iv, d > 0 ? "left" : "right");
          const e = X(me) > w - 110 ? -1 : 1; txt(g, `médiane ${f(me)}`, X(me) + e * 7, 44, c.ok, e > 0 ? "left" : "right");
        }, "Points sur un axe de 0 à 20 avec la moyenne, la médiane et les quartiles");
        const el = T.el; el.tabIndex = 0; el.style.touchAction = "none";
        const val = ev => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(20, Math.round((ev.clientX - r.left - 22) / (r.width - 44) * 20))); };
        el.addEventListener("pointerdown", ev => { const v = val(ev); sel = P.reduce((k, p, i) => Math.abs(p - v) < Math.abs(P[k] - v) ? i : k, 0); tenu = true; try { el.setPointerCapture(ev.pointerId); } catch { /* rien */ } go(); });
        el.addEventListener("pointermove", ev => { if (tenu) { const v = val(ev); if (v !== P[sel]) { P[sel] = v; ke("clic"); go(); } } });
        for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => { if (tenu) { tenu = false; go(true); } });
        el.addEventListener("keydown", ev => { const k = ev.key; if (k === "ArrowLeft" || k === "ArrowRight") { P[sel] = Math.max(0, Math.min(20, P[sel] + (k === "ArrowLeft" ? -1 : 1))); } else if (k === "ArrowUp" || k === "ArrowDown") sel = (sel + (k === "ArrowUp" ? 1 : P.length - 1)) % P.length; else return; ev.preventDefault(); go(true); });
        const lecture = x("p", {});
        function go(fin) { const a = moy(P), b = med(P); m.mettre([f(a), f(b), f(q1(P)), f(q3(P)), f(q3(P) - q1(P)), f(Math.sqrt(vari(P)))]); const d = a - b;
          lecture.textContent = Math.abs(d) < .005 ? "La moyenne et la médiane coïncident : les écarts de part et d’autre se compensent." : `La moyenne est tirée vers les ${d > 0 ? "grandes" : "petites"} valeurs (${f(Math.abs(d))} d’écart). La médiane ne regarde que les rangs.`; T.refaire(); if (fin) maj(); }
        const N = n => { if (n > 0 && P.length < 12) { P.push(R(3, 17)); sel = P.length - 1; } else if (n < 0 && P.length > 5) { P.splice(sel, 1); sel = 0; } else return ft(n > 0 ? "Douze points au maximum." : "Cinq points au minimum."); go(true); };
        return { corps: [T.el, m.el, x("div", { class: "eds-rangee" }, ce("Ajouter un point", () => N(1), "secondaire"), ce("Retirer le point choisi", () => N(-1), "secondaire"))], lecture, go,
          missions: [["Déplacez les points pour que la moyenne dépasse la médiane d’au moins 2.", () => moy(P) - med(P) >= 2], ["Rendez la moyenne égale à la médiane, avec une étendue d’au moins 12.", () => Math.abs(moy(P) - med(P)) < .005 && Math.max(...P) - Math.min(...P) >= 12], ["Obtenez un écart interquartile nul avec une étendue d’au moins 8.", () => q1(P) === q3(P) && Math.max(...P) - Math.min(...P) >= 8]] };
      } },

    foule: { sigle: "RR", titre: "Deux foules, un risque", texte: "Exposés et non-exposés : le RR et l’OR se calculent sous vos yeux.",
      monter(maj) {
        let a = 20, c = 10; const o1 = melange([...Array(100).keys()]), o2 = melange([...Array(100).keys()]);
        const m = mesures(["Risque des exposés", "Risque des non-exposés", "RR = R1 ÷ R0", "OR = ad ÷ bc"]);
        const T = toile(innerWidth < 600 ? 205 : 250, (g, w, h, k) => {
          const L = (w - 28) / 2, pas = Math.min(L / 10, (h - 40) / 10);
          [[o1, a, "100 exposés", 0], [o2, c, "100 non-exposés", L + 28]].forEach(([o, n, t, x0]) => { const dx = x0 + (L - pas * 10) / 2; txt(g, t, x0 + L / 2, 14, k.iv, "center", 14);
            for (let i = 0; i < 100; i++) { const X = dx + (i % 10 + .5) * pas, Y = 36 + (Math.floor(i / 10) + .5) * pas, malade = o.indexOf(i) < n, r = pas * .17; g.globalAlpha = malade ? 1 : .42; const co = malade ? k.ro : k.em; rond(g, X, Y - r * 1.25, r, co); g.beginPath(); g.moveTo(X - r * 1.6, Y + r * 2.1); g.quadraticCurveTo(X - r * 1.5, Y + r * .1, X, Y + r * .1); g.quadraticCurveTo(X + r * 1.5, Y + r * .1, X + r * 1.6, Y + r * 2.1); g.closePath(); g.fillStyle = co; g.fill(); } g.globalAlpha = 1; });
        }, "Deux groupes de cent personnes, les malades en rouge");
        const lecture = x("p", {}); const RR = () => a / c, OR = () => a * (100 - c) / (c * (100 - a));
        function go() { const r = RR(); m.mettre([`${a} %`, `${c} %`, f(r), f(OR())]); lecture.textContent = r === 1 ? "RR = 1 : pas d’association entre l’exposition et la maladie." : r > 1 ? `RR > 1 : facteur de risque. Le risque des exposés vaut ${f(r)} fois celui des non-exposés.` : `RR < 1 : facteur protecteur. Le risque des exposés vaut ${f(r)} fois celui des non-exposés.`; T.refaire(); }
        return { corps: [T.el, m.el, regle("Case a : malades parmi les exposés", 1, 95, 1, a, v => `${v} sur 100`, v => { a = v; go(); maj(); }), regle("Case c : malades parmi les non-exposés", 1, 95, 1, c, v => `${v} sur 100`, v => { c = v; go(); maj(); })], lecture, go,
          missions: [["Obtenez un RR égal à 3.", () => a === 3 * c], ["Transformez l’exposition en facteur protecteur : RR = 0,5.", () => c === 2 * a], ["Quand la maladie est rare, l’OR se rapproche du RR. Trouvez RR ≥ 2 avec moins de 0,1 d’écart entre les deux.", () => RR() >= 2 && Math.abs(OR() - RR()) < .1]] };
      } },

    bassin: { sigle: "P", titre: "Le bassin des malades", texte: "Les nouveaux cas remplissent, la guérison vide : voici la prévalence.",
      monter(maj, vivant) {
        let I = 20, D = 6, P = 0, t = 0, hist = []; const eq = () => { const k = I / 1000 * D; return k / (1 + k); }; P = eq();
        const m = mesures(["Nouveaux cas", "Durée moyenne", "Prévalence actuelle", "Prévalence à l’équilibre"]);
        const T = toile(240, (g, w, h, c) => {
          const bw = Math.min(190, w * .42), x0 = 14, y0 = 46, bh = h - 84, niv = Math.min(1, P / .5);
          const y = y0 + bh * (1 - niv);
          g.fillStyle = c.a; g.globalAlpha = .75; g.beginPath(); g.moveTo(x0, y0 + bh); for (let i = 0; i <= 30; i++) g.lineTo(x0 + bw * i / 30, y + (calme ? 0 : Math.sin(i * .6 + t * 1.2) * 2.5)); g.lineTo(x0 + bw, y0 + bh); g.fill(); g.globalAlpha = 1;
          g.strokeStyle = c.em; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y0 + bh); g.lineTo(x0 + bw, y0 + bh); g.lineTo(x0 + bw, y0); g.stroke();
          txt(g, "nouveaux cas", x0 + bw / 2, 12, c.iv); txt(g, "guérisons, décès", x0 + bw / 2, h - 10, c.iv);
          const nb = Math.round(I / 6) + 1; for (let i = 0; i < nb; i++) { const u = (t * .35 + i / nb) % 1; rond(g, x0 + bw / 2 + Math.sin(i * 2.4) * 18, 22 + u * Math.max(8, y - 26), 3, c.ro); }
          const ns = Math.max(1, Math.round(P * 1000 / D / 6)); for (let i = 0; i < ns; i++) { const u = (t * .35 + i / ns) % 1; rond(g, x0 + bw / 2 + Math.sin(i * 1.9) * 14, y0 + bh + 4 + u * 20, 3, c.ok); }
          txt(g, `${f(P * 100, 1)} %`, x0 + bw / 2, Math.min(y0 + bh - 14, y + 20), "#1b1206", "center", 17);
          const gx = x0 + bw + 46, gw = w - gx - 10, Y = v => y0 + bh * (1 - v / .5); for (const v of [0, .25, .5]) { trait(g, gx, Y(v), gx + gw, Y(v), c.fi); txt(g, `${v * 100} %`, gx - 6, Y(v), c.em, "right"); }
          trait(g, gx, Y(eq()), gx + gw, Y(eq()), c.ok, 1.6, [5, 5]); txt(g, "équilibre", gx + gw, Y(eq()) - 10, c.ok, "right");
          g.beginPath(); hist.forEach((v, i) => { const X = gx + gw * i / 240; i ? g.lineTo(X, Y(v)) : g.moveTo(X, Y(v)); }); g.strokeStyle = c.a; g.lineWidth = 2.5; g.stroke(); txt(g, "temps", gx + gw, y0 + bh + 14, c.em, "right");
        }, "Bassin dont le niveau représente la prévalence, et sa courbe au cours du temps");
        const lecture = x("p", {});
        function go() { m.mettre([`${I} ‰ par mois`, `${D} mois`, `${f(P * 100, 1)} %`, `${f(eq() * 100, 1)} %`]); lecture.textContent = `Avec ces réglages, la prévalence tend vers ${f(eq() * 100, 1)} %. Elle dépend de deux choses : combien de nouveaux cas arrivent, et combien de temps on reste malade.`; T.refaire(); }
        let avant = 0; (function boucle(ts) { if (avant && !vivant()) return; const dt = Math.min(.05, avant ? (ts - avant) / 1000 : 0); avant = ts || 1; const mois = dt * 8; P += (I / 1000 * (1 - P) - P / D) * mois; t += dt; if (Math.floor(t * 20) !== Math.floor((t - dt) * 20)) { hist.push(P); if (hist.length > 240) hist.shift(); m.mettre([`${I} ‰ par mois`, `${D} mois`, `${f(P * 100, 1)} %`, `${f(eq() * 100, 1)} %`]); } T.refaire(); requestAnimationFrame(boucle); })(0);
        return { corps: [T.el, m.el, regle("Incidence : nouveaux cas par mois, pour 1 000 personnes à risque", 5, 60, 1, I, v => `${v} ‰`, v => { I = v; go(); maj(); }), regle("Durée moyenne de la maladie", 1, 24, 1, D, v => `${v} mois`, v => { D = v; go(); maj(); })], lecture, go, note: "Modèle simplifié : population stable, risque constant.",
          missions: [["Faites dépasser 20 % à la prévalence d’équilibre sans dépasser 20 ‰ de nouveaux cas.", () => I <= 20 && eq() > .2], ["Une épidémie de courte durée : au moins 40 ‰ de nouveaux cas, mais une prévalence d’équilibre sous 10 %.", () => I >= 40 && eq() < .1]] };
      } },

    pyramide: { sigle: "△", titre: "La pyramide qui vieillit", texte: "Changez la fécondité et l’espérance de vie, puis laissez passer les années.",
      monter(maj, vivant) {
        const G = 17, poids = [.1, .24, .26, .2, .13, .06, .01]; let F = 3, e0 = 70, an = 0, joue = false;
        const std = i => { const a = i * 5; return Math.exp(-(.06 * (1 - Math.exp(-a)) + .00012 / .092 * (Math.exp(.092 * a) - 1) + .0012 * a)); };
        const lx = al => Array.from({ length: 22 }, (_, i) => i ? 1 / (1 + Math.exp(2 * al) * (1 - std(i)) / std(i)) : 1);
        const esp = l => som(l.slice(0, 21).map((v, i) => 2.5 * (v + l[i + 1])));
        const table = e => { let a = -4, b = 4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; esp(lx(m)) > e ? a = m : b = m; } return lx((a + b) / 2); };
        function pas(P, F, e) { const l = table(e), L = Array.from({ length: 21 }, (_, i) => (l[i] + l[i + 1]) / 2), s = i => i < G - 1 ? L[i + 1] / L[i] : som(L.slice(G)) / som(L.slice(G - 1)); const N = P.map(t => { const n = Array(G).fill(0); for (let i = 0; i < G; i++) n[Math.min(G - 1, i + 1)] += t[i] * s(i); return n; }); let nais = 0; for (let k = 0; k < 7; k++) nais += (P[1][3 + k] + N[1][3 + k]) / 2 * F * poids[k]; N[0][0] = nais * .512 * L[0]; N[1][0] = nais * .488 * L[0]; return [N, nais]; }
        let P = [Array(G).fill(10), Array(G).fill(10)], nais = 0; for (let i = 0; i < 50; i++) { [P, nais] = pas(P, i < 42 ? 5 : 3, i < 42 ? 55 : 68); const t = som(P.flat()); if (i < 49) { P = P.map(a => a.map(v => v / t * 1000)); } }
        const base = som(P.flat()); const part = (a, b) => (som(P[0].slice(a, b)) + som(P[1].slice(a, b))) / som(P.flat()) * 100;
        const m = mesures(["Années écoulées", "Moins de 15 ans", "15 à 59 ans", "60 ans et plus", "Population (départ = 100)"]);
        const T = toile(300, (g, w, h, c) => { const mid = w / 2, bh = (h - 34) / G, tot = som(P.flat()), mx = Math.max(.07, ...P.flat().map(v => v / tot)), L = mid - 30; txt(g, "Hommes", mid - 34, 10, c.ac, "right"); txt(g, "Femmes", mid + 34, 10, c.ok, "left");
          for (let i = 0; i < G; i++) { const y = 22 + (G - 1 - i) * bh, a = P[0][i] / tot / mx * L, b = P[1][i] / tot / mx * L; g.fillStyle = c.a; g.fillRect(mid - 25 - a, y + 1, a, bh - 2); g.fillStyle = c.ok; g.fillRect(mid + 25, y + 1, b, bh - 2); g.font = "600 10.5px Manrope, system-ui, sans-serif"; txt(g, i === G - 1 ? "80+" : `${i * 5}-${i * 5 + 4}`, mid, y + bh / 2, c.iv); }
        }, "Pyramide des âges, hommes à gauche et femmes à droite");
        const lecture = x("p", {});
        function go() { const j = part(0, 3), v = part(12, G); m.mettre([String(an), `${f(j, 1)} %`, `${f(part(3, 12), 1)} %`, `${f(v, 1)} %`, f(som(P.flat()) / base * 100, 0)]); lecture.textContent = j > 35 ? "Base large, sommet étroit : population jeune, à forte natalité." : v > 20 ? "Base rétrécie, sommet élargi : population vieillissante." : "Forme intermédiaire : la population est en transition."; T.refaire(); }
        const avance = () => { [P, nais] = pas(P, F, e0); an += 5; go(); maj(); };
        const b = ce("Laisser passer le temps", () => { joue = !joue; b.textContent = joue ? "Pause" : "Laisser passer le temps"; if (joue) (function tic() { if (!joue || !vivant()) return; avance(); if (an % 100 === 0) { joue = false; b.textContent = "Laisser passer le temps"; return; } setTimeout(tic, 420); })(); }, "secondaire");
        return { corps: [T.el, m.el, regle("Nombre moyen d’enfants par femme", 1, 7, .1, F, v => f(v, 1), v => { F = v; }), regle("Espérance de vie à la naissance", 45, 85, 1, e0, v => `${v} ans`, v => { e0 = v; }), x("div", { class: "eds-rangee" }, b, ce("Avancer de 5 ans", avance, "secondaire"))], lecture, go, note: "Population fictive, modèle simplifié sans migrations.",
          missions: [["Faites vieillir la population : au moins 25 % de personnes de 60 ans et plus.", () => part(12, G) >= 25], ["Rajeunissez-la : au moins 40 % de moins de 15 ans.", () => part(0, 3) >= 40]] };
      } },

    pluie: { sigle: "σ/√n", titre: "La pluie d’échantillons", texte: "Tirez des centaines d’échantillons et regardez naître la cloche.",
      monter(maj) {
        let n = 5, S = [], dernier = []; const mu = 20, B = 40, petits = { v: false }; const tire = () => -mu * Math.log(1 - Math.random());
        const m = mesures(["Échantillons tirés", "Moyenne des moyennes", "Dispersion observée des moyennes", "Erreur standard σ ÷ √n"]);
        const T = toile(290, (g, w, h, c) => { const mx = 80, X = v => 12 + Math.min(v, mx) / mx * (w - 24), y1 = 100, y2 = h - 24;
          txt(g, "Population : temps d’attente (minutes), très étalé à droite", 12, 10, c.iv, "left"); courbe(g, v => Math.exp(-v / mu), 0, mx, X, v => y1 - v * 72, c.em, .3); courbe(g, v => Math.exp(-v / mu), 0, mx, X, v => y1 - v * 72, c.em); dernier.forEach(v => rond(g, X(v), y1 - 5, 4, c.ro)); trait(g, 12, y1, w - 12, y1, c.em, 1.5);
          txt(g, `Moyennes des échantillons de taille n = ${n}`, 12, y1 + 22, c.iv, "left");
          const H = Array(B * 2).fill(0), lb = mx / H.length; S.forEach(v => { H[Math.min(H.length - 1, Math.floor(v / lb))]++; }); const se = mu / Math.sqrt(n), dMax = Math.max(1 / se * .42, ...H.map(k => k / Math.max(1, S.length) / lb)), Y = d => y2 - d / dMax * (y2 - y1 - 42);
          H.forEach((k, i) => { if (k) { g.fillStyle = c.a; const t = Y(k / S.length / lb); g.fillRect(X(i * lb) + .5, t, Math.max(1, X(lb) - X(0) - 1), y2 - t); } });
          if (S.length >= 100) courbe(g, v => dens((v - mu) / se) / se, 0, mx, X, Y, c.iv); trait(g, X(mu), y1 + 36, X(mu), y2, c.ok, 2, [5, 5]); trait(g, 12, y2, w - 12, y2, c.em, 1.5); for (let v = 0; v <= mx; v += 20) txt(g, String(v), X(v), y2 + 13, c.em); }, "Distribution de la population, puis histogramme des moyennes d’échantillons");
        const lecture = x("p", {});
        function go() { const s = S.length > 1 ? Math.sqrt(vari(S)) : NaN; m.mettre([nf(S.length), S.length ? f(moy(S)) : "—", f(s), f(mu / Math.sqrt(n))]); lecture.textContent = S.length < 100 ? "Tirez au moins 100 échantillons : la courbe normale attendue s’affichera par-dessus." : n >= 30 ? "La population n’est pas normale, mais la distribution des moyennes l’est presque. C’est ce qui autorise le test Z quand n ≥ 30." : "Avec de petits échantillons, les moyennes gardent une partie de l’étalement de la population."; T.refaire(); }
        const plus = k => { for (let i = 0; i < k; i++) { dernier = Array.from({ length: n }, tire); S.push(moy(dernier)); } if (S.length > 5000) S = S.slice(-5000); if (n <= 5 && S.length >= 200) petits.v = true; go(); maj(); };
        return { corps: [T.el, m.el, regle("Taille de chaque échantillon (n)", 2, 100, 1, n, v => String(v), v => { n = v; S = []; dernier = []; go(); maj(); }), x("div", { class: "eds-rangee" }, ce("Tirer 1 échantillon", () => plus(1), "secondaire"), ce("En tirer 200", () => plus(200)))], lecture, go,
          missions: [["Tirez au moins 200 échantillons avec n ≤ 5 : observez l’asymétrie.", () => petits.v], ["Tirez au moins 400 échantillons avec n ≥ 30 : la cloche apparaît.", () => n >= 30 && S.length >= 400], ["Trouvez une taille n qui ramène l’erreur standard à 2 minutes ou moins (σ = 20).", () => mu / Math.sqrt(n) <= 2]] };
      } },

    cent: { sigle: "IC", titre: "Cent intervalles de confiance", texte: "Que veut dire « 95 % de confiance » ? Lancez cent enquêtes à la fois.",
      monter(maj) {
        const mu = 25, sg = 4; let n = 25, conf = .95, I = [], tot = 0, bon = 0; const marge = () => zc((1 + conf) / 2) * sg / Math.sqrt(n);
        const m = mesures(["Marge d’erreur", "Intervalles justes", "Depuis le début"]);
        const T = toile(320, (g, w, h, c) => { const X = v => 10 + (v - 20) / 10 * (w - 20), y0 = 24; I.forEach((v, i) => { const y = y0 + (i + .5) * (h - y0 - 20) / 100, ok = Math.abs(v - mu) <= marge(); trait(g, X(v - marge()), y, X(v + marge()), y, ok ? c.em : c.ro, ok ? 1.3 : 2.6); }); trait(g, X(mu), 18, X(mu), h - 18, c.ok, 2.2); txt(g, "vraie moyenne μ = 25", X(mu), 9, c.ok); for (const v of [21, 23, 27, 29]) txt(g, String(v), X(v), h - 8, c.em); if (!I.length) txt(g, "Lancez une première série d’enquêtes", w / 2, h / 2 - 20, c.iv, "center", 14); }, "Cent intervalles de confiance, en rouge ceux qui manquent la vraie moyenne");
        const lecture = x("p", {});
        function go() { const j = I.filter(v => Math.abs(v - mu) <= marge()).length; m.mettre([`± ${f(marge())}`, I.length ? `${j} sur 100` : "—", tot ? `${f(bon / tot * 100, 1)} % de ${nf(tot)}` : "—"]); lecture.textContent = I.length ? `${100 - j} enquête${100 - j > 1 ? "s" : ""} sur 100 rate${100 - j > 1 ? "nt" : ""} la vraie moyenne (en rouge). Les ${f(conf * 100, 0)} % décrivent la méthode, sur un grand nombre d’enquêtes.` : "Chaque trait sera l’intervalle calculé par une enquête sur l’IMC."; T.refaire(); }
        const raz = () => { I = []; tot = bon = 0; go(); maj(); };
        return { corps: [T.el, m.el, choix("Confiance", [[.9, "90 %"], [.95, "95 %"], [.99, "99 %"]], conf, v => { conf = v; raz(); }), regle("Taille de chaque enquête (n)", 10, 250, 5, n, v => String(v), v => { n = v; raz(); }), ce("Lancer 100 enquêtes", () => { I = Array.from({ length: 100 }, () => mu + sg / Math.sqrt(n) * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())); tot += 100; bon += I.filter(v => Math.abs(v - mu) <= marge()).length; go(); maj(); })], lecture, go, note: "IMC fictif, écart-type de la population connu : σ = 4 kg/m².",
          missions: [["Lancez au moins 5 séries de 100 enquêtes à 95 %, sans changer de réglage.", () => conf === .95 && tot >= 500], ["À 95 %, partez de n = 25 et divisez la marge d’erreur par deux.", () => conf === .95 && marge() <= 1.96 * sg / 5 / 2 + .001], ["À 99 % de confiance, obtenez une marge de 0,8 ou moins.", () => conf === .99 && marge() <= .8]] };
      } },

    rejet: { sigle: "Z", titre: "La zone de rejet", texte: "Différence, dispersion, effectif : qui fait basculer la décision ?",
      monter(maj) {
        let d = .8, s = 3.5, n = 40; const es = () => Math.sqrt(2 * s * s / n), z = () => d / es();
        const m = mesures(["Erreur standard", "z calculé", "p-value", "IC à 95 % de la différence"]);
        const T = toile(230, (g, w, h, c) => { const X = v => 10 + (v + 5) / 10 * (w - 20), yb = h - 26, Y = v => yb - v / .4 * (yb - 34); courbe(g, dens, -1.96, 1.96, X, Y, c.ok, .22); courbe(g, dens, -5, -1.96, X, Y, c.ro, .8); courbe(g, dens, 1.96, 5, X, Y, c.ro, .8); courbe(g, dens, -5, 5, X, Y, c.iv); trait(g, 10, yb, w - 10, yb, c.em, 1.5); for (const v of [-1.96, 0, 1.96]) { txt(g, f(v), X(v), yb + 14, c.iv); trait(g, X(v), yb, X(v), yb + 5, c.iv); } txt(g, "non-rejet de H₀", X(-.1), Y(.045), c.iv); if (w > 420) { txt(g, "rejet", X(-3.2), Y(.08), c.ro); txt(g, "rejet", X(3.2), Y(.08), c.ro); }
          const v = Math.min(4.9, z()); trait(g, X(v), 26, X(v), yb, c.a, 3); txt(g, `z = ${f(z())}${z() > 4.9 ? " →" : ""}`, X(v), 13, c.ac, v > 3.6 ? "right" : "center", 15); }, "Loi normale avec les zones de rejet et la valeur de z");
        const lecture = x("p", {});
        function go() { const v = z(); m.mettre([f(es(), 3), f(v), pTxt(pBi(v)), `[${f(d - 1.96 * es())} ; ${f(d + 1.96 * es())}]`]); lecture.textContent = v > 1.96 ? `${f(v)} > 1,96 : on rejette H₀. La différence est statistiquement significative, et l’intervalle ne contient pas 0.` : `${f(v)} ≤ 1,96 : on ne rejette pas H₀. Cela ne prouve pas que les moyennes sont égales.`; T.refaire(); }
        return { corps: [T.el, m.el, regle("Différence des moyennes d’IMC (m₁ − m₂)", 0, 4, .1, d, v => `${f(v, 1)} kg/m²`, v => { d = v; go(); maj(); }), regle("Écart-type dans chaque groupe (s)", 1, 6, .1, s, v => f(v, 1), v => { s = v; go(); maj(); }), regle("Effectif de chaque groupe (n)", 30, 400, 2, n, v => String(v), v => { n = v; go(); maj(); })], lecture, go,
          missions: [["Sans augmenter la différence (0,8) ni réduire l’écart-type (3,5), rendez le résultat significatif.", () => d <= .8 && s >= 3.5 && z() > 1.96], ["Trouvez un z entre 1,65 et 1,96 : significatif en unilatéral, pas en bilatéral.", () => z() > 1.65 && z() < 1.96], ["Obtenez un résultat significatif avec une différence de 0,5 ou moins : significatif ne veut pas dire important.", () => d > 0 && d <= .5 && z() > 1.96]] };
      } },

    khi: { sigle: "χ²", titre: "Le χ² en direct", texte: "Modifiez les effectifs observés et suivez chaque case jusqu’à la décision.",
      monter(maj) {
        let O = [12, 8, 8, 12]; const L = ["Fumeurs", "Non-fumeurs"], K = ["Malades", "Non malades"];
        const calc = () => { const l = [O[0] + O[1], O[2] + O[3]], k = [O[0] + O[2], O[1] + O[3]], N = l[0] + l[1], C = [l[0] * k[0], l[0] * k[1], l[1] * k[0], l[1] * k[1]].map(v => N ? v / N : 0), p = O.map((o, i) => C[i] ? (o - C[i]) ** 2 / C[i] : 0); return { l, k, N, C, p, x2: C.every(v => v > 0) ? som(p) : NaN }; };
        const cases = O.map((v, i) => { const s = x("b", {}, String(v)), c = x("small", {}), q = x("small", {}); const mod = d => () => { const n = O[i] + d; if (n < 0 || n > 200) return; O[i] = n; ke("clic"); go(); maj(); }; return { s, c, q, td: x("td", {}, x("div", { class: "eds-pas" }, x("button", { type: "button", "aria-label": `Retirer 1 : ${L[i >> 1]}, ${K[i % 2]}`, onclick: mod(-1) }, "−"), s, x("button", { type: "button", "aria-label": `Ajouter 1 : ${L[i >> 1]}, ${K[i % 2]}`, onclick: mod(1) }, "+")), c, q) }; });
        const tl = [x("td", {}), x("td", {})], tk = [x("td", {}), x("td", {}), x("td", {})];
        const T = toile(92, (g, w, h, c) => { const { x2 } = calc(), mx = 12, X = v => 10 + Math.min(v, mx) / mx * (w - 20), y = 44; g.fillStyle = c.ok; g.globalAlpha = .3; g.fillRect(10, y - 9, X(3.84) - 10, 18); g.fillStyle = c.ro; g.globalAlpha = .55; g.fillRect(X(3.84), y - 9, w - 10 - X(3.84), 18); g.globalAlpha = 1; txt(g, "0", 12, y + 24, c.em); txt(g, "seuil 3,84", X(3.84), y + 24, c.iv); txt(g, "rejet de H₀", w - 12, y + 24, c.ro, "right"); if (Number.isFinite(x2)) { const u = X(x2); rond(g, u, y, 10, c.iv); txt(g, `χ² = ${f(x2)}`, Math.max(48, Math.min(w - 48, u)), 14, c.ac, "center", 15); } }, "Position du khi-deux par rapport au seuil de 3,84");
        const m = mesures(["% malades, fumeurs", "% malades, non-fumeurs", "χ² calculé", "p-value"]), lecture = x("p", {});
        function go() { const r = calc(); O.forEach((o, i) => { cases[i].s.textContent = String(o); cases[i].c.textContent = `théorique ${f(r.C[i])}`; cases[i].q.textContent = `(O − C)² ÷ C = ${f(r.p[i])}`; cases[i].td.classList.toggle("bas", r.C[i] < 5); }); tl.forEach((t, i) => t.textContent = r.l[i]); tk.forEach((t, i) => t.textContent = i < 2 ? r.k[i] : r.N); m.mettre([r.l[0] ? `${f(O[0] / r.l[0] * 100, 1)} %` : "—", r.l[1] ? `${f(O[2] / r.l[1] * 100, 1)} %` : "—", f(r.x2), Number.isFinite(r.x2) ? pTxt(pBi(Math.sqrt(r.x2))) : "—"]);
          lecture.textContent = !Number.isFinite(r.x2) ? "Une ligne ou une colonne est vide : le test n’a pas de sens." : r.C.some(v => v < 5) ? "Attention : un effectif théorique est inférieur à 5. La condition du χ² n’est pas remplie, il faut le χ² corrigé." : r.x2 > 3.84 ? `${f(r.x2)} > 3,84 : on rejette H₀, les deux pourcentages diffèrent significativement.` : `${f(r.x2)} ≤ 3,84 : on ne rejette pas H₀.`; T.refaire(); }
        const ok = () => { const r = calc(); return Number.isFinite(r.x2) && r.C.every(v => v >= 5); };
        return { corps: [x("div", { class: "defile" }, x("table", { class: "grille eds-khi" }, x("thead", {}, x("tr", {}, x("th", {}, "Observés"), K.map(t => x("th", { scope: "col" }, t)), x("th", {}, "Total"))), x("tbody", {}, [0, 1].map(i => x("tr", {}, x("th", { scope: "row" }, L[i]), cases[2 * i].td, cases[2 * i + 1].td, tl[i])), x("tr", { class: "total" }, x("th", {}, "Total"), tk)))), T.el, m.el], lecture, go, note: "Effectifs fictifs.",
          missions: [["Obtenez χ² = 0 : les observés égalent les théoriques.", () => ok() && calc().x2 < 1e-9], ["Obtenez une différence significative, avec un test valable (théoriques ≥ 5).", () => ok() && calc().x2 > 3.84], ["Fabriquez un tableau où le χ² n’est plus permis.", () => { const r = calc(); return Number.isFinite(r.x2) && r.C.some(v => v < 5); }]] };
      } },

    puissance: { sigle: "1−β", titre: "Les deux façons de se tromper", texte: "α, β et la puissance : baisser un risque fait monter l’autre.",
      monter(maj) {
        let al = .05, d = .4, n = 30; const c0 = () => zc(1 - al), D = () => d * Math.sqrt(n / 2), be = () => phi(c0() - D());
        const m = mesures(["α : rejeter H₀ à tort", "β : ne pas voir une vraie différence", "Puissance 1 − β"]);
        const T = toile(240, (g, w, h, c) => { const X = v => 8 + (v + 3.5) / 11 * (w - 16), yb = h - 26, Y = v => yb - v / .4 * (yb - 46), k = c0(), h1 = v => dens(v - D()); courbe(g, h1, -3.5, k, X, Y, c.a, .5); courbe(g, dens, k, 7.5, X, Y, c.ro, .85); courbe(g, dens, -3.5, 7.5, X, Y, c.iv); courbe(g, h1, -3.5, 7.5, X, Y, c.a); trait(g, 8, yb, w - 8, yb, c.em, 1.5); trait(g, X(k), 40, X(k), yb, c.em, 2, [5, 4]); const u = X(Math.min(6.5, D())), pr = u - X(0) < 64; txt(g, "H₀ vraie", X(0) - (pr ? 34 : 0), 28, c.iv); txt(g, "H₁ vraie", u + (pr ? 34 : 0), 28, c.ac); txt(g, "seuil", X(k), yb + 14, c.em); }, "Courbes sous H0 et sous H1 avec les risques alpha et bêta");
        const lecture = x("p", {});
        function go() { m.mettre([`${f(al * 100, 1)} %`, `${f(be() * 100, 1)} %`, `${f((1 - be()) * 100, 1)} %`]); lecture.textContent = `En rouge, α. En couleur sous l’autre courbe, β. Si la différence existe vraiment, cette étude la détecte ${f((1 - be()) * 100, 0)} fois sur 100.`; T.refaire(); }
        return { corps: [T.el, m.el, regle("Seuil α", .01, .1, .005, al, v => `${f(v * 100, 1)} %`, v => { al = v; go(); maj(); }), regle("Taille de la différence (en écarts-types)", .1, 1, .05, d, v => f(v), v => { d = v; go(); maj(); }), regle("Effectif de chaque groupe (n)", 10, 300, 5, n, v => String(v), v => { n = v; go(); maj(); })], lecture, go, note: "Test unilatéral à droite, pour n’avoir qu’une zone de rejet à regarder.",
          missions: [["Pour une petite différence (0,4 ou moins), atteignez 80 % de puissance avec α ≤ 5 %.", () => d <= .4 && al <= .05 && 1 - be() >= .8], ["Avec α = 1 %, atteignez quand même 90 % de puissance.", () => al <= .0101 && 1 - be() >= .9]] };
      } }
  };
  const LABO = { S1: ["balance", "foule", "bassin", "pyramide"], S5: ["balance", "pluie", "cent", "rejet", "khi", "puissance"] };

  function labo(v, retour) {
    Lt(false);
    Rt.afficher(x("div", { class: "hub" }, tete("Le laboratoire vivant", `Voie ${v}`), x("p", { class: "aide" }, "Touchez, déplacez, observez. Chaque expérience a ses missions : réussissez-les toutes pour gagner sa médaille."),
      x("div", { class: "eds-liste" }, LABO[v].map(id => { const s = SIMS[id], nb = (M.missions[`${v}:${id}`] || []).length; return x("button", { type: "button", class: "voyage hub-case", onclick: () => { ke("voile"); experience(v, id, () => labo(v, retour)); } }, x("span", { class: "medaillon eds-sigle", "aria-hidden": "true" }, s.sigle), x("span", { class: "ile-nom" }, s.titre, x("small", {}, s.texte), nb ? x("small", { class: "etat" }, M.badges[`${v}:labo-${id}`] ? "Médaille obtenue" : `${nb} mission${nb > 1 ? "s" : ""} réussie${nb > 1 ? "s" : ""}`) : null)); })),
      ce("Retour", retour, "lien")), cadre(retour, { large: true }));
  }
  function experience(v, id, retour) {
    Lt(true); present(v);
    const s = SIMS[id], cle = `${v}:${id}`, fait = new Set(M.missions[cle] || []); let pret = false, ecran = -1, lis = [];
    const vivant = () => ecran === -1 || ecran === Rt.ecran;
    const maj = () => { if (!pret) return; let neuf = false; o.missions.forEach(([, t], i) => { if (!fait.has(i) && t()) { fait.add(i); neuf = true; lis[i].classList.add("ok"); lis[i].querySelector("em").textContent = "Réussie"; } }); cap(); if (!neuf) return; M.missions[cle] = [...fait]; garder(); ke("juste"); Rt.humeur("joie", 3); Rt.geste("pouce", 3); if (fait.size === o.missions.length) badge(v, "labo-" + id); else ft("Mission réussie !"); };
    const o = s.monter(maj, vivant);
    lis = o.missions.map(([t], i) => x("li", { class: fait.has(i) ? "ok" : null }, x("span", {}, t), x("em", {}, fait.has(i) ? "Réussie" : "")));
    const but = x("p", { class: "eds-cap" }), cap = () => { const i = o.missions.findIndex((_, i) => !fait.has(i)); but.replaceChildren(x("b", {}, i < 0 ? "Bravo ! " : `Mission ${i + 1} sur ${o.missions.length} : `), insec(i < 0 ? "Toutes les missions sont réussies." : o.missions[i][0])); }; cap();
    const autres = LABO[v], suiv = autres[(autres.indexOf(id) + 1) % autres.length];
    Rt.afficher(x("div", { class: "eds-exp" }, tete(s.titre, "Laboratoire"), but, x("div", { class: "eds-cols" }, x("div", {}, o.corps), x("div", {}, x("div", { class: "eds-lecture", "aria-live": "polite" }, x("h3", {}, "Ce que vous voyez"), o.lecture), x("h3", {}, "Vos missions"), x("ol", { class: "eds-missions" }, lis), o.note ? x("p", { class: "aide" }, o.note) : null)),
      x("div", { class: "rangee liens" }, ce("Le laboratoire", retour, "lien"), ce("Expérience suivante", () => experience(v, suiv, retour), "lien"))), cadre(retour, { plein: true }));
    ecran = Rt.ecran; pret = true; o.go(); Rt.geste("explique", 6);
  }

  /* =====================================================================
     ENTRAÎNEMENT : exercices tirés au hasard, corrigés pas à pas.
     pieges : erreurs classiques reconnues d'après la valeur écrite.
     ===================================================================== */
  const serie = (n, a, b) => { let t; do { t = Array.from({ length: n }, () => R(a, b)); } while (new Set(t).size < Math.min(4, n - 1)); return t; };
  const liste = t => t.map(v => f(v)).join(" ; ");
  const VILLES = ["Fès", "Meknès", "Taza", "Sefrou", "Ifrane", "Oujda", "Tétouan", "Safi"], MAL = ["une anémie", "un diabète", "une hypertension", "une obésité", "une carence en vitamine D"], INF = ["une toxi-infection alimentaire", "une hépatite A", "une rougeole", "une grippe"];
  const VAR = [["Apports en fibres (g/jour)", 12, 34, "g/jour"], ["Portions de fruits et légumes par semaine", 6, 30, ""], ["Glycémies à jeun (mg/dL)", 78, 118, "mg/dL"], ["Âges de patients (ans)", 18, 60, "ans"]];
  const tabEff = (xs, ns) => ({ tete: ["xᵢ", ...xs.map(v => f(v))], lignes: [["nᵢ", ...ns.map(String)]] });
  const G = {
    ratio: { nom: "Ratio", voies: ["S1"], f() { const b = R(8, 40), k = un([2, 3, 4, 1.5, 2.5]), B = k % 1 ? b * 2 : b, a = B * k; return { q: `Une promotion compte ${a} femmes et ${B} hommes. Quel est le ratio femmes / hommes ?`, r: a / B, tol: .01, aide: "Ratio = X ÷ Y : le numérateur n’est pas compris dans le dénominateur.", et: [`Femmes ÷ hommes = ${a} ÷ ${B}`, `Ratio = ${f(a / B)} : il y a ${f(a / B)} femmes pour 1 homme.`], pi: [[B / a, "Vous avez inversé le rapport : la question demande femmes ÷ hommes."], [a / (a + B), "C’est une proportion : vous avez divisé par le total. Un ratio compare un groupe à l’autre."], [a / (a + B) * 100, "C’est une proportion en %. Un ratio compare un groupe à l’autre."]] }; } },
    prev: { nom: "Prévalence", voies: ["S1"], f() { const N = R(4, 40) * 50, p = R(4, 40) / 2, c = Math.round(N * p / 100), nx = Math.max(1, Math.round(c * .3)); return { q: `À ${un(VILLES)}, ${nf(N)} personnes sont examinées le 1er novembre. ${c} ont ${un(MAL)}, dont ${nx} diagnostiquées le mois précédent. Quelle est la prévalence, en % ?`, r: c / N * 100, tol: .06, u: "%", aide: "Prévalence = cas existants à l’instant t ÷ population × 100. Cas anciens et récents comptent.", et: [`Cas présents ce jour-là : ${c} (les ${nx} récents sont déjà dedans)`, `${c} ÷ ${nf(N)} × 100 = ${f(c / N * 100)} %`], pi: [[nx / N * 100, "Vous n’avez compté que les cas récents. La prévalence compte tous les cas présents."], [(c + nx) / N * 100, "Les cas récents sont déjà compris dans le total : ne les ajoutez pas."], [c / N, "Il manque la multiplication par 100."]] }; } },
    inc: { nom: "Incidence cumulée", voies: ["S1"], f() { const N = R(4, 20) * 50, d = R(1, 6) * 10, a = N - d, c = R(4, Math.round(a * .2)); return { q: `On suit ${nf(N)} étudiants pendant un an. Au départ, ${d} ont déjà la maladie. Pendant l’année, ${c} autres la développent. Quelle est l’incidence cumulée, en % ?`, r: c / a * 100, tol: .06, u: "%", aide: "Incidence cumulée = nouveaux cas ÷ population à risque au départ × 100.", et: [`Population à risque : ${nf(N)} − ${d} = ${nf(a)}`, `${c} ÷ ${nf(a)} × 100 = ${f(c / a * 100)} %`], pi: [[c / N * 100, `Les ${d} personnes déjà malades ne sont plus à risque : retirez-les du dénominateur.`], [(c + d) / N * 100, "C’est une prévalence de fin de période. L’incidence ne compte que les nouveaux cas."], [c / a, "Il manque la multiplication par 100."]] }; } },
    leta: { nom: "Létalité", voies: ["S1"], f() { const c = R(4, 30) * 10, d = R(2, Math.max(3, Math.round(c * .15))), N = R(20, 90) * 1000; return { q: `Dans une ville de ${nf(N)} habitants, ${c} personnes contractent ${un(INF)} et ${d} en meurent. Quelle est la létalité, en % ?`, r: d / c * 100, tol: .06, u: "%", aide: "Létalité = décès dus à la maladie ÷ nombre de cas de cette maladie × 100.", et: ["Le dénominateur, ce sont les malades, pas toute la ville.", `${d} ÷ ${c} × 100 = ${f(d / c * 100)} %`], pi: [[d / N * 1000, "C’est la mortalité par cette maladie, pour 1 000 habitants. La létalité se calcule parmi les malades."], [d / N * 100, "Vous avez divisé par toute la population. La létalité se calcule parmi les malades."], [d / c, "Il manque la multiplication par 100."]] }; } },
    nata: { nom: "Taux brut de natalité", voies: ["S1"], f() { const N = R(10, 90) * 1000, t = R(20, 60) / 2, n = Math.round(N * t / 1000); return { q: `${un(VILLES)} fictive : ${nf(N)} habitants et ${nf(n)} naissances vivantes dans l’année. Quel est le taux brut de natalité, en ‰ ?`, r: n / N * 1000, tol: .06, u: "‰", aide: "TN = naissances vivantes ÷ population totale × 1 000.", et: [`${nf(n)} ÷ ${nf(N)} × 1 000 = ${f(n / N * 1000)} ‰`, `Soit ${f(n / N * 1000)} naissances vivantes pour 1 000 habitants.`], pi: [[n / N * 100, "Vous avez calculé en %. La natalité s’exprime en ‰ : multipliez par 1 000."]] }; } },
    mort: { nom: "Taux brut de mortalité", voies: ["S1"], f() { const N = R(10, 90) * 1000, t = R(8, 24) / 2, n = Math.round(N * t / 1000); return { q: `Dans une population de ${nf(N)} habitants, ${nf(n)} décès, toutes causes confondues, surviennent en un an. Quel est le taux brut de mortalité, en ‰ ?`, r: n / N * 1000, tol: .06, u: "‰", aide: "TM = décès de l’année ÷ population totale × 1 000.", et: [`${nf(n)} ÷ ${nf(N)} × 1 000 = ${f(n / N * 1000)} ‰`], pi: [[n / N * 100, "Vous avez calculé en %. La mortalité brute s’exprime en ‰ : multipliez par 1 000."]] }; } },
    rr: { nom: "Risque relatif", voies: ["S1"], f() { const t = tab22(); const { a, b, c, d } = t, r = (a / (a + b)) / (c / (c + d)); return { q: `Étude de cohorte fictive : ${t.sujet}. Calculez le risque relatif (deux décimales).`, tb: t.tb, r, tol: .03, aide: "RR = R1 ÷ R0, avec R1 = a ÷ (a + b) et R0 = c ÷ (c + d).", et: [`R1 = ${a} ÷ ${a + b} = ${f(a / (a + b), 4)}`, `R0 = ${c} ÷ ${c + d} = ${f(c / (c + d), 4)}`, `RR = ${f(r)} : ${r > 1 ? "facteur de risque" : r < 1 ? "facteur protecteur" : "pas d’association"}`], pi: [[a * d / (b * c), "C’est l’odds ratio. Le RR compare deux risques : a ÷ (a + b) et c ÷ (c + d)."], [1 / r, "Vous avez inversé : le risque des exposés va au numérateur."], [(a / b) / (c / d), "Vous avez divisé par les non-malades. Un risque se calcule sur toute la ligne."], [(a / (a + c)) / (b / (b + d)), "Vous avez calculé en colonnes. Un risque se lit en ligne, par groupe d’exposition."]] }; } },
    or: { nom: "Odds ratio", voies: ["S1"], f() { const t = tab22(); const { a, b, c, d } = t, r = a * d / (b * c); return { q: `Étude cas-témoins fictive : ${t.sujet}. Calculez l’odds ratio (deux décimales).`, tb: t.tb, r, tol: .03, aide: "OR = (a × d) ÷ (b × c) : le produit en croix.", et: [`a × d = ${a} × ${d} = ${nf(a * d)}`, `b × c = ${b} × ${c} = ${nf(b * c)}`, `OR = ${nf(a * d)} ÷ ${nf(b * c)} = ${f(r)}`], pi: [[1 / r, "Le produit est inversé : a × d va en haut."], [(a / (a + b)) / (c / (c + d)), "C’est le risque relatif. Dans une étude cas-témoins, on calcule l’OR."], [a * b / (c * d), "Vérifiez la croix : a avec d, b avec c."], [a * c / (b * d), "Vérifiez la croix : a avec d, b avec c."]] }; } },
    moyp: { nom: "Moyenne pondérée", voies: ["S1", "S5"], f() { const k = R(4, 5), x0 = R(8, 20), xs = Array.from({ length: k }, (_, i) => x0 + i), ns = xs.map(() => R(2, 9)), N = som(ns), s = som(xs.map((v, i) => v * ns[i])); return { q: "Calculez la moyenne de cette série (deux décimales).", tb: tabEff(xs, ns), r: s / N, tol: .02, aide: "Moyenne = Σ(nᵢ × xᵢ) ÷ N.", et: [`N = ${ns.join(" + ")} = ${N}`, `Σ nᵢxᵢ = ${xs.map((v, i) => `${ns[i]} × ${v}`).join(" + ")} = ${s}`, `m = ${s} ÷ ${N} = ${f(s / N)}`], pi: [[moy(xs), "Vous avez fait la moyenne des xᵢ sans tenir compte des effectifs."], [s / k, "Divisez par l’effectif total N, pas par le nombre de valeurs différentes."]] }; } },
    medi: { nom: "Médiane", voies: ["S1", "S5"], f() { const [nom, a, b, u] = un(VAR), n = R(7, 10); let t; do { t = serie(n, a, b); } while (med(t) === moy(t) || n % 2 && t[(n - 1) / 2] === med(t)); const o = tri(t); return { q: `${nom} : ${liste(t)}. Quelle est la médiane ?`, r: med(t), tol: .01, u, aide: "Classez d’abord. N impair : rang (N + 1) ÷ 2. N pair : moyenne des rangs N ÷ 2 et N ÷ 2 + 1.", et: [`Série classée : ${liste(o)}`, n % 2 ? `N = ${n}, impair : rang ${(n + 1) / 2}` : `N = ${n}, pair : rangs ${n / 2} et ${n / 2 + 1}, soit (${o[n / 2 - 1]} + ${o[n / 2]}) ÷ 2`, `Médiane = ${f(med(t))}`], pi: [[n % 2 ? t[(n - 1) / 2] : (t[n / 2 - 1] + t[n / 2]) / 2, "Vous avez pris le milieu sans classer la série dans l’ordre croissant."], [moy(t), "C’est la moyenne. La médiane se lit par le rang."], [n % 2 ? (n + 1) / 2 : (n + 1) / 2, "C’est le rang. Il faut donner la valeur située à ce rang."]] }; } },
    quar: { nom: "Quartiles", voies: ["S1", "S5"], f() { const [nom, a, b, u] = un(VAR), n = R(8, 14), t = serie(n, a, b), o = tri(t), premier = Math.random() < .5, k = premier ? Math.ceil(n / 4) : Math.ceil(3 * n / 4), r = o[k - 1]; return { q: `${nom} : ${liste(t)}. Quelle est la valeur de ${premier ? "Q1" : "Q3"} ?`, r, tol: .01, u, aide: premier ? "Rang de Q1 = N ÷ 4, arrondi à l’entier supérieur. Classez d’abord la série." : "Rang de Q3 = 3N ÷ 4, arrondi à l’entier supérieur. Classez d’abord la série.", et: [`Série classée : ${liste(o)}`, `${premier ? `${n} ÷ 4` : `3 × ${n} ÷ 4`} = ${f(premier ? n / 4 : 3 * n / 4)}, donc rang ${k}`, `La valeur au rang ${k} est ${f(r)}`], pi: [[k, "C’est le rang. Le quartile est la valeur observée à ce rang."], [t[k - 1], "Bon rang, mais dans la série non classée."], [premier ? q3(t) : q1(t), `Vous avez donné ${premier ? "Q3" : "Q1"}.`]] }; } },
    iqr: { nom: "Écart interquartile", voies: ["S1", "S5"], f() { const [nom, a, b, u] = un(VAR), n = un([8, 9, 11, 12]), t = serie(n, a, b), o = tri(t), A = q1(t), B = q3(t); return { q: `${nom} : ${liste(o)} (série déjà classée). Calculez l’écart interquartile.`, r: B - A, tol: .01, u, aide: "Écart interquartile = Q3 − Q1, avec les valeurs, pas les rangs.", et: [`Q1 : rang ${Math.ceil(n / 4)}, valeur ${f(A)}`, `Q3 : rang ${Math.ceil(3 * n / 4)}, valeur ${f(B)}`, `Q3 − Q1 = ${f(B)} − ${f(A)} = ${f(B - A)}`], pi: [[Math.ceil(3 * n / 4) - Math.ceil(n / 4), "Vous avez soustrait les rangs. Il faut soustraire les valeurs lues à ces rangs."], [o[n - 1] - o[0], "C’est l’étendue. L’écart interquartile va de Q1 à Q3."]] }; } },
    vari: { nom: "Variance", voies: ["S1", "S5"], f() { const p = un([[2, 4, 6, 8, 10], [5, 7, 9, 11, 13], [8, 9, 10, 11, 12], [4, 6, 8, 10, 12], [1, 3, 5, 9, 12], [3, 5, 6, 9, 12], [2, 5, 7, 10, 11]]), dec = R(0, 12), t = p.map(v => v + dec), m = moy(t), s = som(t.map(v => (v - m) ** 2)); return { q: `Calculez la variance de la série : ${liste(melange(t))}.`, r: s / 4, tol: .02, aide: "Var(X) = Σ(xᵢ − m)² ÷ (N − 1).", et: [`m = ${som(t)} ÷ 5 = ${f(m)}`, `Carrés des écarts : ${t.map(v => f((v - m) ** 2)).join(" + ")} = ${f(s)}`, `Var = ${f(s)} ÷ (5 − 1) = ${f(s / 4)}`], pi: [[s / 5, "Vous avez divisé par N. Le cours divise par N − 1."], [Math.sqrt(s / 4), "C’est l’écart-type. La variance est avant la racine carrée."], [s, "Il reste à diviser la somme par N − 1."]] }; } },
    cv: { nom: "Coefficient de variation", voies: ["S1", "S5"], f() { const m = R(40, 90), s = R(20, 140) / 10, v = Math.random() < .4; return { q: v ? `Un groupe a un poids moyen de ${m} kg et une variance de ${f(s * s)} kg². Calculez le coefficient de variation, en %.` : `Un groupe a un poids moyen de ${m} kg et un écart-type de ${f(s, 1)} kg. Calculez le coefficient de variation, en %.`, r: s / m * 100, tol: .11, u: "%", aide: "CV = écart-type ÷ moyenne × 100.", et: [v ? `Écart-type = √${f(s * s)} = ${f(s)}` : `Écart-type = ${f(s, 1)} kg`, `CV = ${f(s, 1)} ÷ ${m} × 100 = ${f(s / m * 100)} %`], pi: [[m / s * 100, "Vous avez inversé : l’écart-type est au numérateur."], [s / m, "Il manque la multiplication par 100."], [s * s / m * 100, "Vous avez utilisé la variance. Prenez d’abord sa racine carrée."]] }; } },
    theo: { nom: "Effectif théorique", voies: ["S5"], f() { const t = tab22(8, 40), { a, b, c, d } = t, N = a + b + c + d, r = (a + b) * (a + c) / N; return { q: `${maj1(t.sujet)} (données fictives). Calculez l’effectif théorique de la case « exposés, malades » (deux décimales).`, tb: t.tb, r, tol: .03, aide: "C = total de la ligne × total de la colonne ÷ N.", et: [`Total ligne = ${a + b}, total colonne = ${a + c}, N = ${N}`, `C = ${a + b} × ${a + c} ÷ ${N} = ${f(r)}`], pi: [[a, "C’est l’effectif observé. L’effectif théorique se calcule avec les totaux."], [(a + b) * (b + d) / N, "Vous avez pris la mauvaise colonne : il faut le total des malades."], [(a + b) * (a + c), "Il reste à diviser par N."]] }; } },
    khi2: { nom: "Test du χ²", voies: ["S5"], f() { let t, C; do { t = tab22(6, 32); const { a, b, c, d } = t, N = a + b + c + d; C = [(a + b) * (a + c), (a + b) * (b + d), (c + d) * (a + c), (c + d) * (b + d)].map(v => v / N); } while (C.some(v => v < 5)); const O = [t.a, t.b, t.c, t.d], p = O.map((o, i) => (o - C[i]) ** 2 / C[i]), r = som(p), e = O[0] - C[0]; return { q: `${maj1(t.sujet)} (données fictives). Calculez le χ² (deux décimales).`, tb: t.tb, r, tol: Math.max(.06, r * .015), aide: "Pour chaque case : (O − C)² ÷ C, puis additionnez les quatre.", et: [`Effectifs théoriques : ${C.map(v => f(v)).join(" ; ")} (tous ≥ 5)`, `Écart O − C, le même au signe près : ${f(Math.abs(e))}, au carré ${f(e * e)}`, `χ² = ${p.map(v => f(v)).join(" + ")} = ${f(r)}`, `${f(r)} ${r > 3.84 ? ">" : "≤"} 3,84 : ${r > 3.84 ? "on rejette H₀" : "on ne rejette pas H₀"}`], pi: [[som(O.map((o, i) => (o - C[i]) ** 2)), "Vous avez oublié de diviser chaque carré par C."], [som(O.map((o, i) => (o - C[i]) ** 2 / o)), "Divisez par l’effectif théorique C, pas par l’observé."], [p[0], "Vous n’avez calculé que la première case : il en faut quatre."]] }; } },
    z: { nom: "Test Z", voies: ["S5"], f() { const n1 = R(32, 90), n2 = R(32, 90), s1 = R(25, 48) / 10, s2 = R(25, 48) / 10, m2 = R(215, 240) / 10, dd = R(5, 28) / 10, m1 = arr(m2 + dd, 1), es = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2), r = dd / es; return { q: "Données fictives : IMC de deux groupes d’étudiants indépendants. Calculez z (deux décimales).", tb: { tete: ["Groupe", "n", "m", "s"], lignes: [["1", n1, f(m1), f(s1)], ["2", n2, f(m2), f(s2)]] }, r, tol: Math.max(.03, r * .015), aide: "z = |m₁ − m₂| ÷ √(s₁² ÷ n₁ + s₂² ÷ n₂).", et: [`Haut : ${f(m1)} − ${f(m2)} = ${f(dd)}`, `Bas : √(${f(s1 * s1)} ÷ ${n1} + ${f(s2 * s2)} ÷ ${n2}) = ${f(es, 3)}`, `z = ${f(dd)} ÷ ${f(es, 3)} = ${f(r)}`, `${f(r)} ${r > 1.96 ? ">" : "≤"} 1,96 : ${r > 1.96 ? "différence significative" : "différence non significative"}`], pi: [[dd / (es * es), "Vous avez oublié la racine carrée au dénominateur."], [dd / Math.sqrt(s1 / n1 + s2 / n2), "Il faut élever chaque écart-type au carré avant de diviser par n."], [es, "C’est l’erreur standard. Il reste à diviser la différence par ce nombre."]] }; } },
    t: { nom: "Test t de Student", voies: ["S5"], f() { const n1 = R(10, 22), n2 = R(10, 22), v1 = R(90, 220), v2 = R(90, 220), m2 = R(120, 132), dd = R(4, 18), m1 = m2 + dd, s = ((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2), es = Math.sqrt(s * (1 / n1 + 1 / n2)), r = dd / es, dl = n1 + n2 - 2, S = seuilT(dl); return { q: "Données fictives : tension systolique de deux groupes indépendants, distributions normales et variances supposées égales. Calculez t (deux décimales).", tb: { tete: ["Groupe", "n", "m", "s²"], lignes: [["1", n1, m1, v1], ["2", n2, m2, v2]] }, r, tol: Math.max(.03, r * .015), aide: "D’abord s² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²] ÷ (n₁ + n₂ − 2), puis t = |m₁ − m₂| ÷ √[s² × (1/n₁ + 1/n₂)].", et: [`s² = (${n1 - 1} × ${v1} + ${n2 - 1} × ${v2}) ÷ ${dl} = ${f(s)}`, `Erreur standard = √(${f(s)} × (1/${n1} + 1/${n2})) = ${f(es)}`, `t = ${dd} ÷ ${f(es)} = ${f(r)}`, `ddl = ${dl}, seuil ${f(S)} : ${r > S ? "différence significative" : "différence non significative"}`], pi: [[dd / (es * es), "Vous avez oublié la racine carrée au dénominateur."], [s, "C’est la variance commune. Il reste l’erreur standard, puis t."], [es, "C’est l’erreur standard. Divisez la différence par ce nombre."]] }; } },
    ddl: { nom: "Degrés de liberté", voies: ["S5"], f() { if (Math.random() < .5) { const a = R(8, 29), b = R(8, 29); return { q: `Un test t compare deux groupes indépendants de ${a} et ${b} patients. Combien de degrés de liberté ?`, r: a + b - 2, tol: 0, aide: "Test t : ddl = n₁ + n₂ − 2.", et: [`${a} + ${b} − 2 = ${a + b - 2}`], pi: [[a + b, "Il faut retirer 2 : un pour chaque moyenne estimée."], [a + b - 1, "Il y a deux groupes : on retire 2."]] }; } const l = R(2, 4), c = R(2, 5); return { q: `Un tableau croise une variable à ${l} modalités et une autre à ${c} modalités. Combien de degrés de liberté pour le χ² ?`, r: (l - 1) * (c - 1), tol: 0, aide: "χ² : ddl = (lignes − 1) × (colonnes − 1).", et: [`(${l} − 1) × (${c} − 1) = ${(l - 1) * (c - 1)}`], pi: [[l * c, "Retirez 1 au nombre de lignes et au nombre de colonnes avant de multiplier."], [l * c - 1, "Le calcul est (lignes − 1) × (colonnes − 1)."]] }; } },
    ic: { nom: "Intervalle de confiance", voies: ["S5"], f() { const d = R(10, 45) / 10, es = R(30, 95) / 100, haut = Math.random() < .5, r = haut ? d + 1.96 * es : d - 1.96 * es; return { q: `La différence entre deux moyennes est ${f(d)} kg/m², avec une erreur standard de ${f(es)} (n ≥ 30 dans chaque groupe). Quelle est la borne ${haut ? "supérieure" : "inférieure"} de l’IC à 95 % ?`, r, tol: .02, u: "kg/m²", aide: "IC à 95 % = différence ± 1,96 × erreur standard.", et: [`Marge = 1,96 × ${f(es)} = ${f(1.96 * es)}`, `IC = [${f(d - 1.96 * es)} ; ${f(d + 1.96 * es)}]`, d - 1.96 * es > 0 ? "0 n’est pas dans l’intervalle : différence significative." : "0 est dans l’intervalle : différence non significative."], pi: [[haut ? d - 1.96 * es : d + 1.96 * es, "C’est l’autre borne."], [haut ? d + es : d - es, "Multipliez l’erreur standard par 1,96."], [1.96 * es, "C’est la marge. Il reste à l’ajouter ou à la retrancher."]] }; } }
  };
  const maj1 = s => s[0].toUpperCase() + s.slice(1);
  function tab22(min = 0, max = 0) {
    const [sujet, e, ne, sens] = un([["tabac et maladie coronarienne", "fumeurs", "non-fumeurs", 1], ["boissons sucrées et surpoids", "en boivent", "n’en boivent pas", 1], ["sédentarité et hypertension", "sédentaires", "actifs", 1], ["huile d’olive quotidienne et maladie coronarienne", "en consomment", "n’en consomment pas", -1]]);
    let a, b, c, d; do { if (max) { [a, b, c, d] = [0, 0, 0, 0].map(() => R(min, max)); } else { const E = R(4, 12) * 25, F0 = R(4, 12) * 25; a = R(Math.round(E * .06), Math.round(E * .4)); c = R(Math.round(F0 * .06), Math.round(F0 * .4)); b = E - a; d = F0 - c; } } while ((a * d - b * c) * sens <= 0);
    return { a, b, c, d, sujet, tb: { tete: ["", "Malades", "Non malades"], lignes: [[`Exposés (${e})`, a, b], [`Non exposés (${ne})`, c, d]] } };
  }
  const notions = v => Object.keys(G).filter(k => G[k].voies.includes(v));
  const etat = (v, k) => M.notions[`${v}:${k}`] || { n: 0, vu: 0, bon: 0, le: "" };
  function tirer(v, evite) { const D = [0, 1, 3, 7], t = []; for (const k of notions(v)) { if (k === evite) continue; const e = etat(v, k), age = e.le ? (new Date(jour()) - new Date(e.le)) / 864e5 : 99; const p = e.n >= 3 ? (age >= D[3] ? 4 : .6) : (4 - e.n) * (e.n && age < D[e.n] ? .6 : 1.4); t.push([k, p]); } let r = Math.random() * som(t.map(a => a[1])); for (const [k, p] of t) if ((r -= p) <= 0) return k; return t[0][0]; }
  const exo = k => { for (;;) { const o = G[k].f(); o.pi = (o.pi || []).filter(([v]) => Number.isFinite(v) && Math.abs(v - o.r) > o.tol * 1.5 + 1e-9); if (Number.isFinite(o.r)) return o; } };
  const tableau = t => t ? x("div", { class: "defile" }, x("table", { class: "grille" }, x("thead", {}, x("tr", {}, t.tete.map(c => x("th", { scope: "col" }, c)))), x("tbody", {}, t.lignes.map(l => x("tr", {}, l.map((c, i) => x(i ? "td" : "th", i ? {} : { scope: "row" }, String(c)))))))) : null;
  const etapes = o => x("ol", { class: "eds-etapes" }, o.et.map(t => x("li", {}, t)));
  const juste = (o, v) => Math.abs(v - o.r) <= o.tol + 1e-9;
  const diag = (o, v) => o.pi.find(([p]) => Math.abs(p - v) <= Math.max(.006, Math.abs(p) * .006))?.[1];
  const saisie = (u, val) => { const i = x("input", { class: "champ nombre", inputmode: "decimal", autocomplete: "off", "aria-label": "Votre réponse" + (u ? `, en ${u}` : ""), placeholder: "Votre réponse" }); if (val) i.value = val; return [i, x("div", { class: "saisie eds-saisie" }, i, u ? x("span", {}, u) : null)]; };
  const niveau = n => x("span", { class: "eds-niv", role: "img", "aria-label": `Niveau ${n} sur 3` }, [1, 2, 3].map(i => x("i", { class: i <= n ? "ok" : null })));

  let suite = 0;
  function menuEntr(v, retour) {
    Lt(false); const ici = () => menuEntr(v, retour), ks = notions(v), mt = ks.filter(k => etat(v, k).n >= 3).length;
    Rt.afficher(x("div", { class: "hub" }, tete("Entraînement sans fin", `${mt} notion${mt > 1 ? "s" : ""} maîtrisée${mt > 1 ? "s" : ""} sur ${ks.length}`), x("p", { class: "aide" }, "Des exercices toujours nouveaux, avec d’autres chiffres à chaque fois. Le choix automatique insiste sur vos points faibles et fait revenir les notions au bon moment."),
      ce("Choisir pour moi", () => question(v, null, ici)), x("h3", {}, "Ou travaillez une notion précise"),
      x("div", { class: "eds-notions" }, ks.map(k => x("button", { type: "button", class: "eds-notion", onclick: () => { ke("clic"); question(v, k, ici); } }, x("span", {}, G[k].nom), niveau(etat(v, k).n)))), ce("Retour", retour, "lien")), cadre(retour, { large: true }));
  }
  function question(v, fixe, retour, evite) {
    Lt(true); present(v); const k = fixe || tirer(v, evite), o = exo(k), cle = `${v}:${k}`; let essais = 0, fini = false;
    const [i, bloc] = saisie(o.u), aide = x("div", { class: "aides", "aria-live": "polite" }), pied = x("div", {});
    const noter = ok => { const e = { ...etat(v, k) }; e.vu++; if (ok) { e.bon++; e.n = Math.min(3, e.n + 1); } else e.n = Math.max(0, e.n - 1); e.le = jour(); M.notions[cle] = e; garder(); niv.replaceChildren(niveau(e.n)); const nb = notions(v).filter(q => etat(v, q).n >= 3).length; if (nb >= 5) badge(v, "cinq"); if (nb === notions(v).length) badge(v, "toutes"); };
    const niv = x("span", {}, niveau(etat(v, k).n));
    const fin = () => { fini = true; i.disabled = true; val.hidden = true; const s = ce("Exercice suivant", () => question(v, fixe, retour, k)); pied.replaceChildren(s); s.scrollIntoView({ block: "nearest", behavior: calme ? "auto" : "smooth" }); s.focus({ preventScroll: true }); };
    const valider = () => { if (fini) return; const r = lire(i.value); if (!Number.isFinite(r)) return ft("Écrivez un nombre, par exemple 7,5."); essais++;
      if (juste(o, r)) { suite = essais === 1 ? suite + 1 : 0; if (essais === 1) noter(true); i.classList.add("juste"); aide.replaceChildren(x("div", { class: "verdict juste" }, x("strong", {}, essais === 1 ? "Juste, du premier coup !" : "Vous y êtes !"), etapes(o))); fin(); Rt.reagir(true, suite); return; }
      const d = diag(o, r); Rt.reagir(false, 0, { erreurs: essais });
      if (essais === 1) { suite = 0; noter(false); aide.replaceChildren(x("div", {}, x("p", { class: "indice" }, x("b", {}, d ? "Je vois votre erreur. " : "Pas encore. "), d || o.aide), d ? x("p", { class: "aide" }, o.aide) : null)); i.select(); }
      else { aide.replaceChildren(x("div", { class: "verdict" }, x("strong", {}, `La réponse est ${f(o.r)}${o.u ? " " + o.u : ""}.`), d ? x("p", {}, d) : null, etapes(o))); fin(); } };
    const val = ce("Valider", valider); i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); valider(); } });
    Rt.afficher(x("div", { class: "eds-q" }, x("div", { class: "tete-question" }, x("p", { class: "etiquette-mode" }, G[k].nom), niv), x("p", { class: "enonce" }, o.q), tableau(o.tb), bloc, val, aide, pied, x("div", { class: "rangee liens" }, ce("Choisir une notion", retour, "lien"), ce("Autre exercice", () => question(v, fixe, retour, k), "lien"))), cadre(retour, { large: true }));
  }

  /* ---------- examen blanc ---------- */
  const EX = { nb: 10, min: 25 };
  function examen(v, retour) {
    Lt(false); const h = M.examens.filter(e => e.v === v).slice(-5).reverse();
    Rt.afficher(x("div", {}, tete("Examen blanc", `Voie ${v}`), x("p", {}, `${EX.nb} exercices de calcul tirés au hasard, ${EX.min} minutes, aucune aide. La correction détaillée arrive à la fin, sur 20.`), x("p", { class: "aide" }, "Préparez une feuille et votre calculatrice. Ce n’est pas le sujet de votre professeure : c’est un entraînement, et la note reste sur votre appareil."),
      h.length ? x("div", {}, x("h3", {}, "Vos derniers résultats"), x("ul", { class: "eds-histo" }, h.map(e => x("li", {}, x("span", {}, e.j.split("-").reverse().join("/")), x("b", {}, `${f(e.n)} / 20`))))) : null, ce("Commencer", () => passer(v, retour)), ce("Retour", retour, "lien")), cadre(retour, { large: true }));
  }
  function passer(v, retour) {
    Lt(true); present(v); const ks = melange(notions(v)).slice(0, EX.nb), S = ks.map(k => ({ k, o: exo(k), rep: "" })), fin = Date.now() + EX.min * 6e4; let j = 0, rendu = false, ecran = 0;
    const h = x("b", { class: "eds-chrono", role: "timer" });
    const rendre = () => { if (rendu) return; rendu = true; clearInterval(tic); corriger(v, S, retour); };
    const tic = setInterval(() => { if (ecran !== Rt.ecran) return clearInterval(tic); const s = Math.max(0, Math.round((fin - Date.now()) / 1000)); h.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; h.classList.toggle("court", s < 120); if (!s) { ft("Le temps est écoulé."); rendre(); } }, 500);
    const zone = x("div", {}), pts = x("div", { class: "eds-pts" });
    const montrer = () => { const { k, o } = S[j], [i, bloc] = saisie(o.u, S[j].rep); i.addEventListener("input", () => { S[j].rep = i.value; peindre(); }); i.addEventListener("keydown", e => { if (e.key === "Enter" && j < S.length - 1) { j++; montrer(); } }); zone.replaceChildren(x("p", { class: "etiquette-mode" }, `Exercice ${j + 1} : ${G[k].nom}`), x("p", { class: "enonce" }, o.q), ...[tableau(o.tb)].filter(Boolean), bloc, x("div", { class: "eds-rangee" }, ...(j ? [ce("Précédent", () => { j--; montrer(); }, "secondaire")] : []), ...(j < S.length - 1 ? [ce("Suivant", () => { j++; montrer(); })] : []))); peindre(); };
    const peindre = () => pts.replaceChildren(...S.map((s, n) => x("button", { type: "button", class: (Number.isFinite(lire(s.rep)) ? "ok" : "") + (n === j ? " ici" : ""), "aria-label": `Exercice ${n + 1}${Number.isFinite(lire(s.rep)) ? ", répondu" : ""}`, onclick: () => { j = n; montrer(); } }, String(n + 1))));
    let averti = false; const b = ce("Rendre ma copie", () => { const m = S.filter(s => !Number.isFinite(lire(s.rep))).length; if (m && !averti) { averti = true; return ft(`${m} exercice${m > 1 ? "s" : ""} sans réponse. Touchez encore pour rendre quand même.`); } rendre(); }, "secondaire");
    let quitter = false; const sortir = () => { if (!quitter) { quitter = true; return ft("Quitter efface cet examen. Touchez encore Retour pour confirmer."); } clearInterval(tic); retour(); };
    Rt.afficher(x("div", { class: "eds-q" }, x("div", { class: "tete-question" }, x("span", {}, "Examen blanc"), h), pts, zone, b, ce("Abandonner", sortir, "lien")), cadre(sortir, { large: true, sansSoustitre: true })); ecran = Rt.ecran; montrer();
  }
  function corriger(v, S, retour) {
    Lt(false); S.forEach(s => { s.v = lire(s.rep); s.ok = Number.isFinite(s.v) && juste(s.o, s.v); const c = `${v}:${s.k}`, e = { ...etat(v, s.k) }; e.vu++; if (s.ok) { e.bon++; e.n = Math.min(3, e.n + 1); } else e.n = Math.max(0, e.n - 1); e.le = jour(); M.notions[c] = e; });
    const nb = S.filter(s => s.ok).length, n = arr(nb / S.length * 20, 1); M.examens = [...M.examens, { v, j: jour(), n }].slice(-40); garder();
    if (n >= 12) badge(v, "exam12"); if (n >= 16) badge(v, "exam16");
    const ici = () => examen(v, retour);
    Rt.afficher(x("div", { class: "eds-exp" }, tete("Votre examen blanc", `${nb} exercice${nb > 1 ? "s" : ""} juste${nb > 1 ? "s" : ""} sur ${S.length}`), x("p", { class: "note" }, `${f(n)} / 20`), x("p", {}, n >= 16 ? "Vous êtes prêt·e. Gardez le rythme." : n >= 12 ? "La base est solide. Reprenez les notions marquées ci-dessous." : "On reprend, une notion à la fois. Chaque correction montre où ça a glissé."),
      S.map((s, i) => x("details", { class: "fiche eds-copie " + (s.ok ? "ok" : "non"), open: s.ok ? null : true }, x("summary", {}, `${i + 1}. ${G[s.k].nom} : ${s.ok ? "juste" : Number.isFinite(s.v) ? "à revoir" : "sans réponse"}`), x("p", {}, s.o.q), tableau(s.o.tb), !s.ok && Number.isFinite(s.v) ? x("p", { class: "indice" }, `Vous avez écrit ${f(s.v, 4)}. `, diag(s.o, s.v) || "") : null, etapes(s.o), s.ok ? null : ce(`M’entraîner : ${G[s.k].nom}`, () => question(v, s.k, () => menuEntr(v, retour)), "secondaire"))),
      ce("Un autre examen blanc", ici), ce("Retour", retour, "lien")), cadre(retour, { plein: true }));
    ke(n >= 12 ? "fanfare" : "voile"); Rt.humeur(n >= 12 ? "joie" : "triste", 5); Rt.geste(n >= 16 ? "applaudit" : n >= 12 ? "bravo" : "soutien", 7);
  }

  /* ---------- enquêtes ---------- */
  const ENQ = {
    S5: { titre: "Quel test choisir ?", texte: "Dix situations de terrain. À vous de trouver le bon test.", choix: { khi: "Test du χ²", z: "Test Z", t: "Test t de Student", app: "Test pour groupes appariés" },
      why: { khi: "On compare des pourcentages : la variable est qualitative. C’est le χ².", z: "On compare deux moyennes, groupes indépendants, au moins 30 personnes dans chacun : test Z.", t: "On compare deux moyennes, groupes indépendants, et au moins un groupe compte moins de 30 personnes : test t.", app: "Ce sont les mêmes personnes mesurées deux fois : les groupes sont appariés. Ni Z ni t pour groupes indépendants." },
      cas() { const g = () => R(32, 120), p = () => R(9, 28); const T = [
        ["khi", () => `Comparer le pourcentage d’étudiants anémiés chez ${g()} filles et ${g()} garçons.`], ["khi", () => `Le tabagisme (oui / non) est-il lié à l’hypertension (oui / non) chez ${g() + 60} adultes ?`], ["khi", () => `La proportion d’obèses diffère-t-elle entre ${g()} citadins et ${g()} ruraux ?`], ["khi", () => `Prendre un petit-déjeuner (oui / non) selon le collège : ${g()} et ${g()} élèves interrogés.`],
        ["z", () => `Comparer l’IMC moyen de ${g()} étudiantes et de ${g()} étudiants.`], ["z", () => `Glycémie moyenne : ${g()} patients sous régime A, ${g()} autres patients sous régime B.`], ["z", () => `L’apport calorique moyen diffère-t-il entre ${g()} internes et ${g()} externes ?`],
        ["t", () => `Comparer la tension moyenne de ${p()} fumeurs et de ${p()} non-fumeurs (distributions normales, variances égales).`], ["t", () => `Cholestérol moyen : ${p()} sportifs contre ${g()} sédentaires (distributions normales, variances égales).`], ["t", () => `Perte de poids moyenne de ${p()} patients sous régime méditerranéen et de ${p()} autres sous régime classique (distributions normales, variances égales).`],
        ["app", () => { const n = g(); return `Le poids de ${n} patients est mesuré avant, puis après trois mois de régime.`; }], ["app", () => `La glycémie des mêmes ${p()} volontaires est mesurée à jeun, puis deux heures après un repas.`], ["app", () => `Les mêmes ${p()} étudiants notent leur stress avant et après les examens.`]]; return melange(T).slice(0, 10).map(([k, q]) => [k, q()]); } },
    S1: { titre: "Quel indicateur choisir ?", texte: "Dix questions de santé publique. Quel indicateur y répond ?", choix: { prev: "Prévalence", inc: "Incidence", leta: "Létalité", mort: "Mortalité", nata: "Natalité", rr: "Risque relatif", or: "Odds ratio" },
      why: { prev: "On compte tous les cas présents à un moment donné : c’est la prévalence.", inc: "On compte seulement les nouveaux cas apparus pendant une période : c’est l’incidence.", leta: "On compte les décès parmi les malades : c’est la létalité.", mort: "On compte les décès dans toute la population : c’est la mortalité.", nata: "On compte les naissances vivantes dans la population : c’est la natalité.", rr: "On part de l’exposition et on suit les groupes : on compare deux risques, c’est le RR.", or: "On part de la maladie et on remonte vers l’exposition passée : étude cas-témoins, donc OR." },
      cas() { const n = () => nf(R(4, 40) * 50); const T = [["prev", () => `Le 1er décembre, combien des ${n()} étudiants examinés ont une anémie ?`], ["prev", () => "Quelle part de la population vit aujourd’hui avec un diabète, ancien ou récent ?"], ["inc", () => `Sur ${n()} personnes saines suivies un an, combien deviennent diabétiques ?`], ["inc", () => "À quelle vitesse apparaissent les nouveaux cas d’hépatite A dans la province cette année ?"], ["leta", () => "Parmi les personnes atteintes de méningite, quelle part en décède ?"], ["leta", () => `${R(120, 400)} malades hospitalisés, ${R(4, 20)} décès dus à cette maladie : quelle est sa gravité ?`], ["mort", () => `Combien de décès, toutes causes confondues, pour 1 000 habitants à ${un(VILLES)} cette année ?`], ["mort", () => "On rapporte tous les décès de l’année à la population totale de la ville."], ["nata", () => "Combien de bébés naissent vivants pour 1 000 habitants en un an ?"], ["nata", () => "La maternité doit prévoir ses lits : combien de naissances vivantes dans la population cette année ?"], ["rr", () => `On suit ${n()} fumeurs et ${n()} non-fumeurs pendant dix ans : qui développe un cancer ?`], ["rr", () => "Deux groupes sains, l’un sédentaire et l’autre actif, sont suivis cinq ans. De combien le risque d’hypertension est-il multiplié ?"], ["or", () => `On interroge ${R(60, 150)} malades et ${R(60, 150)} témoins sur leur consommation passée de viande crue.`], ["or", () => "On part de patients déjà atteints et de témoins sains, puis on cherche qui était exposé."]]; return melange(T).slice(0, 10).map(([k, q]) => [k, q()]); } }
  };
  function enquete(v, retour) {
    Lt(true); present(v); const Q = ENQ[v], C = Q.cas(); let j = 0, bon = 0, serie = 0; const rates = [];
    const suivant = () => { if (j >= C.length) return bilan(); const [k, q] = C[j]; let fait = false; const aide = x("div", { class: "aides", "aria-live": "polite" }), pied = x("div", {});
      const bs = Object.entries(Q.choix).map(([c, t]) => { const b = x("button", { type: "button", class: "tuile", onclick: () => { if (fait) return; fait = true; const ok = c === k; bs.forEach(e => { e.b.disabled = true; if (e.c === k) e.b.classList.add("juste"); }); if (ok) { bon++; serie++; } else { serie = 0; b.classList.add("fausse", "choisie"); rates.push([q, k]); } aide.append(x("div", { class: "verdict" + (ok ? " juste" : "") }, x("strong", {}, ok ? "Bien vu !" : `C’était : ${Q.choix[k]}`), x("p", {}, Q.why[k]))); const s = ce(j < C.length - 1 ? "Situation suivante" : "Voir mon résultat", () => { j++; suivant(); }); pied.append(s); s.scrollIntoView({ block: "nearest" }); s.focus({ preventScroll: true }); Rt.reagir(ok, serie); } }, x("span", { class: "texte" }, t)); return { c, b }; });
      Rt.afficher(x("div", { class: "eds-q" }, x("div", { class: "tete-question" }, x("p", { class: "etiquette-mode" }, Q.titre), x("span", { class: "compte" }, `${j + 1} / ${C.length}`)), x("p", { class: "enonce" }, q), x("div", { class: "tuiles eds-tuiles" }, bs.map(e => e.b)), aide, pied, ce("Arrêter l’enquête", retour, "lien")), cadre(retour, { large: true })); };
    const bilan = () => { Lt(false); M.enquetes[v] = Math.max(M.enquetes[v] || 0, bon); garder(); if (bon >= 8) badge(v, "enquete"); Rt.afficher(x("div", {}, tete("Enquête bouclée", `Record : ${M.enquetes[v]} / 10`), x("p", { class: "note" }, `${bon} / 10`), rates.length ? x("div", {}, x("h3", {}, "À retenir"), x("ul", { class: "eds-rates" }, rates.map(([q, k]) => x("li", {}, x("span", {}, q), x("b", {}, Q.choix[k]))))) : x("p", {}, "Aucune erreur : vous choisissez comme un·e pro."), ce("Nouvelle enquête", () => enquete(v, retour)), ce("Retour", retour, "lien")), cadre(retour, { large: true })); ke(bon >= 8 ? "fanfare" : "voile"); Rt.geste(bon >= 8 ? "bravo" : "soutien", 6); };
    suivant();
  }

  /* ---------- carnet de bord ---------- */
  function carnet(v, retour) {
    Lt(false); const B = BADGES(v), eu = B.filter(b => M.badges[`${v}:${b.id}`]).length, s = serieJours(), ks = notions(v), ex = M.examens.filter(e => e.v === v); let sur = false;
    const faible = ks.filter(k => etat(v, k).vu && etat(v, k).n < 2).slice(0, 3);
    Rt.afficher(x("div", { class: "eds-exp" }, tete("Mon carnet de bord", `Voie ${v}`), x("dl", { class: "eds-mesures" }, [["Médailles", `${eu} sur ${B.length}`], ["Notions maîtrisées", `${ks.filter(k => etat(v, k).n >= 3).length} sur ${ks.length}`], ["Jours de suite", String(s)], ["Meilleur examen blanc", ex.length ? `${f(Math.max(...ex.map(e => e.n)))} / 20` : "—"]].map(([a, b]) => x("div", {}, x("dt", {}, a), x("dd", {}, b)))),
      faible.length ? x("div", { class: "eds-lecture" }, x("h3", {}, "À travailler en premier"), x("div", { class: "eds-rangee" }, faible.map(k => ce(G[k].nom, () => question(v, k, () => carnet(v, retour)), "secondaire")))) : null,
      x("h3", {}, "Mes médailles"), x("ul", { class: "eds-album" }, B.map(b => medaille(b, !!M.badges[`${v}:${b.id}`]))), x("h3", {}, "Mes notions"), x("ul", { class: "eds-bilan" }, ks.map(k => { const e = etat(v, k); return x("li", {}, x("span", {}, G[k].nom), x("small", {}, e.vu ? `${e.bon} réussi${e.bon > 1 ? "s" : ""} sur ${e.vu}` : "pas encore vue"), niveau(e.n)); })),
      x("p", { class: "aide" }, "Votre carnet reste sur cet appareil. Il n’est envoyé à personne."), x("div", { class: "rangee liens" }, ce("Retour", retour, "lien"), ce("Effacer mon carnet", () => { if (!sur) { sur = true; return ft("Touchez encore pour effacer définitivement votre progression."); } M = { badges: {}, notions: {}, missions: {}, examens: [], jours: [], enquetes: {} }; garder(); carnet(v, retour); }, "lien"))), cadre(retour, { plein: true }));
  }

  /* ---------- entrée dans le menu de la voie ---------- */
  window.EDS_PLUS = {
    ouvrir: experience, entrainer: question, nom: k => G[k].nom,
    pont(v) {
      if (!LABO[v]) return null; const r = () => Rt.hub(v), nb = BADGES(v).filter(b => M.badges[`${v}:${b.id}`]).length, tot = BADGES(v).length;
      const t = (cl, sig, nom, sous, go) => x("button", { type: "button", class: "eds-carte " + cl, onclick: () => { ke("voile"); (window.EDS_VAGUE || (s => s()))(() => go(v, r)); } }, x("span", { class: "eds-sig", "aria-hidden": "true" }, sig), x("b", {}, nom), x("small", {}, sous));
      return x("section", { class: "eds-pont", "aria-label": "S’entraîner" }, t("grande", v === "S5" ? "χ²" : "RR", "Le laboratoire vivant", `${LABO[v].length} expériences à manipuler, avec des missions`, labo), t("", "∞", "Entraînement sans fin", "Vos erreurs expliquées", menuEntr), t("", "?", ENQ[v].titre, "10 situations", enquete), t("", "20", "Examen blanc", `${EX.nb} exercices, ${EX.min} min`, examen), t("", "★", "Mon carnet de bord", `${nb} médaille${nb > 1 ? "s" : ""} sur ${tot}`, carnet));
    },
    _test: { G, exo, notions, juste, diag, seuilT, phi, zc, SIMS, LABO, q1, q3, vari, lire, f }
  };

  if ("serviceWorker" in navigator && /(\.github\.io|^localhost)$/.test(location.hostname)) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
