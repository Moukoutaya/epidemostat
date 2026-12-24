/* ÉpiDémoStat : simulation de l'examen final (sujet, chronomètre, note, copie corrigée).
   Le contenu est dans data/examen.js. Les réponses restent dans l'appareil de l'étudiant. */
(() => {
  "use strict";
  const S = window.EDS; if (!S || !window.EXAMEN_FINAL) return;
  const { Rt, x, ce, ke, ft, Lt } = S, L = "ABCD";
  const f = (v, d = 2) => (Math.round((v + Number.EPSILON) * 10 ** d) / 10 ** d).toLocaleString("fr-FR", { maximumFractionDigits: d }).replace("-", "−");
  const fx = (v, d) => v.toFixed(d).replace(".", ",").replace("-", "−");
  const lire = s => { s = String(s ?? "").replace(/[\s\u00a0\u202f%]/g, "").replace("−", "-").replace(",", "."); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN; };
  const cle = E => `eds-examen-${E.id}`;
  const charger = E => { try { return JSON.parse(localStorage.getItem(cle(E)) || "{}"); } catch { return {}; } };
  const memo = {}; // si le navigateur refuse l'enregistrement
  const etat = E => memo[E.id] ||= charger(E);
  const garder = E => { try { localStorage.setItem(cle(E), JSON.stringify(etat(E))); } catch { /* rien */ } };
  const cadre = (retour, o = {}) => ({ vue: "quiz", scene: "phare", guide: "hublot", retour, ...o });

  /* tableau statistique attendu : [clé, titre, décimales, tolérance, total ?] */
  const COL = [["x", "xᵢ", 0, 0], ["n", "nᵢ", 0, 0, 1], ["f", "fᵢ", 3, .0052, 1], ["fp", "fᵢ (%)", 1, .06, 1], ["N", "Nᵢ", 0, 0], ["F", "Fᵢ", 3, .011], ["nx", "nᵢxᵢ", 0, 0, 1], ["e", "xᵢ − x̄", 0, .01], ["e2", "(xᵢ − x̄)²", 2, .01], ["ne2", "nᵢ(xᵢ − x̄)²", 2, .05, 1]];
  function attendu(X) {
    const t = X.x.map((v, i) => [v, X.n[i]]).sort((a, b) => a[0] - b[0]), N = t.reduce((s, a) => s + a[1], 0), s = t.reduce((s, a) => s + a[0] * a[1], 0), m = s / N; let c = 0;
    const l = t.map(([v, n]) => (c += n, { x: v, n, f: n / N, fp: 100 * n / N, N: c, F: c / N, nx: n * v, e: v - m, e2: (v - m) ** 2, ne2: n * (v - m) ** 2 }));
    return [...l, { n: N, f: 1, fp: 100, nx: s, ne2: l.reduce((s, a) => s + a.ne2, 0) }];
  }
  const cases = E => { const A = attendu(E.ex1), n = A.length - 1, r = []; A.forEach((l, i) => COL.forEach(([k, , d, tol, tot]) => { if (i < n || tot) r.push({ id: `t${i}${k}`, v: l[k], txt: k === "f" && i === n ? "1" : fx(l[k], k === "fp" && i === n ? 0 : d), tol }); })); return r; };
  const juste = (c, s) => { const v = lire(s); return Number.isFinite(v) && Math.abs(v - c.v) <= c.tol + 1e-9; };
  const cases2 = E => E.ex2.tableau.c.map(([, v, t, tol], i) => ({ id: `u${i}`, v, txt: t, tol }));

  /* toutes les questions à cocher, avec leur identifiant */
  const qcms = E => [...E.ex1.qcm.map((q, i) => ({ id: `a${i}`, ...q })), ...E.ex1.param.l.map((q, i) => ({ id: `p${i}`, pts: E.ex1.param.pts, ...q })), ...E.ex2.avant.map((q, i) => ({ id: `b${i}`, ...q })), ...E.ex2.param.l.map((q, i) => ({ id: `r${i}`, pts: E.ex2.param.pts, ...q })), ...E.ex2.apres.map((q, i) => ({ id: `c${i}`, ...q }))];
  function noter(E, rep) {
    const part = (cs, pts) => { const ok = cs.filter(c => juste(c, rep[c.id])).length; return { ok, sur: cs.length, pts: pts * ok / cs.length }; };
    const t1 = part(cases(E), E.ex1.tableau.pts), t2 = part(cases2(E), E.ex2.tableau.pts), som = r => qcms(E).filter(q => r.test(q.id) && rep[q.id] === q.b).reduce((s, q) => s + q.pts, 0);
    const ex1 = som(/^[ap]/) + t1.pts, ex2 = som(/^[brc]/) + t2.pts; return { t1, t2, ex1, ex2, total: Math.round((ex1 + ex2) * 100) / 100 };
  }

  /* la feuille : on compose (rep modifiable) ou on lit le corrigé (rep facultatif) */
  function feuille(E, rep, corrige, change) {
    const copie = corrige && rep, coche = (q, i, t) => { const l = L[i], b = x("button", { type: "button", class: "coche", "aria-pressed": String(!!rep && rep[q.id] === l), disabled: corrige, onclick: () => { rep[q.id] = rep[q.id] === l ? null : l; [...b.parentNode.children].forEach(e => e.matches?.(".coche") && e.setAttribute("aria-pressed", String(e === b && rep[q.id] === l))); ke("clic"); change(); } }, x("span", { class: "carre", "aria-hidden": "true" }), x("span", { class: "exf-txt" }, x("b", {}, `${l}. `), t)); if (corrige && l === q.b) { b.classList.add("bonne"); b.append(x("em", {}, "Bonne réponse")); } else if (copie && rep[q.id] === l) b.append(x("em", {}, "Votre choix")); return b; };
    const marque = q => copie ? rep[q.id] === q.b ? " juste" : " faux" : "", pt = v => x("small", { class: "exf-pt" }, `(${f(v)} pt${v >= 2 ? "s" : ""})`);
    const expl = q => corrige ? x("p", { class: "exf-expl" }, q.e) : null;
    const bloc = (q, n) => x("fieldset", { class: "question" + marque(q) }, x("legend", {}, `${n}. ${q.q} `, pt(q.pts)), x("div", { class: "cases-rep" + (q.o.some(t => t.length > 48) ? " longues" : "") }, q.o.map((t, i) => coche(q, i, t))), expl(q));
    const ligne = q => x("fieldset", { class: "question exf-ligne" + marque(q) }, x("legend", {}, q.nom), x("div", { class: "cases-rep" }, q.o.map((t, i) => coche(q, i, t))), expl(q));
    const cellule = (c, nom) => { if (!corrige) { const i = x("input", { class: "case-saisie", inputmode: "text", autocomplete: "off", "aria-label": nom }); i.value = rep[c.id] || ""; i.addEventListener("input", () => { rep[c.id] = i.value; change(); }); return x("td", {}, i); } const ok = !copie || juste(c, rep[c.id]); return x("td", { class: ok ? null : "fausse" }, c.txt, ok ? null : x("small", { class: "exf-votre" }, String(rep[c.id] || "").trim() ? `vous : ${rep[c.id]}` : "vide")); };
    const Q = qcms(E), de = p => Q.filter(q => q.id[0] === p), C = Object.fromEntries(cases(E).map(c => [c.id, c])), nl = E.ex1.x.length, U = cases2(E), titre = X => x("h3", {}, X.titre, x("span", {}, `${X.pts} points`));
    return x("div", { class: "copie exf" }, titre(E.ex1), x("p", { class: "situation" }, x("b", {}, "Situation : "), E.ex1.situation),
      x("div", { class: "defile" }, x("table", { class: "grille" }, x("tbody", {}, [["xᵢ", E.ex1.x], ["nᵢ", E.ex1.n]].map(([t, l]) => x("tr", {}, x("th", { scope: "row" }, t), l.map(v => x("td", {}, String(v)))))))),
      de("a").map((q, i) => bloc(q, i + 1)),
      x("h4", {}, `5. ${E.ex1.tableau.q} `, pt(E.ex1.tableau.pts)),
      x("div", { class: "defile" }, x("table", { class: "grille copie-tableau" }, x("thead", {}, x("tr", {}, COL.map(c => x("th", { scope: "col" }, c[1])))), x("tbody", {}, Array.from({ length: nl + 1 }, (_, i) => x("tr", { class: i === nl ? "total" : null }, COL.map(([k, t], j) => C[`t${i}${k}`] ? cellule(C[`t${i}${k}`], `${t}, ${i === nl ? "total" : `ligne ${i + 1}`}`) : x(j ? "td" : "th", {}, j ? "—" : "Total"))))))),
      x("h4", {}, `6. ${E.ex1.param.q} `, x("small", { class: "exf-pt" }, "(4 pts, 0,4 pt chacun)")), de("p").map(ligne),
      titre(E.ex2), x("p", { class: "situation" }, x("b", {}, "Situation : "), E.ex2.situation), de("b").map((q, i) => bloc(q, i + 1)),
      x("h4", {}, `5. ${E.ex2.tableau.q} `, x("small", { class: "exf-pt" }, "(3 pts : 1 + 1 + 1)")),
      x("div", { class: "defile" }, x("table", { class: "grille copie-tableau" }, x("thead", {}, x("tr", {}, E.ex2.tableau.c.map(c => x("th", { scope: "col" }, c[0])))), x("tbody", {}, x("tr", {}, U.map((c, i) => cellule(c, E.ex2.tableau.c[i][0])))))),
      de("r").map(ligne), de("c").map((q, i) => bloc(q, i + 6)), corrige ? x("p", { class: "exf-expl" }, `Remarque : ${E.remarque[0].toLowerCase()}${E.remarque.slice(1)}`) : null);
  }
  const tete = (t, s) => x("div", { class: "tete-voie" }, x("h2", {}, t), x("p", { class: "etiquette-mode" }, s));

  function ouvrir(v, retour) {
    const E = window.EXAMEN_FINAL[v], M = etat(E); Lt(false);
    if (M.debut && Date.now() > M.debut + E.minutes * 6e4) { ft("Le temps de votre examen est écoulé : voici votre copie."); return rendre(v, retour); }
    Rt.afficher(x("div", {}, tete("Simulation de l’examen final", `Voie ${v}`), x("p", {}, `Deux exercices sur 20 points, ${E.minutes} minutes, comme le jour de l’examen.`), x("p", { class: "aide" }, E.consignes),
      x("p", { class: "aide" }, "Préparez une feuille de brouillon et votre calculatrice. Vos réponses et votre note restent sur cet appareil."),
      M.notes?.length ? x("p", { class: "avis" }, `Votre dernière note : ${f(M.notes.at(-1))} / 20${M.notes.length > 1 ? `. La meilleure : ${f(Math.max(...M.notes))} / 20` : ""}.`) : null,
      ce(M.debut ? "Reprendre mon examen" : "Commencer l’examen", () => { if (!M.debut) { M.debut = Date.now(); M.rep = {}; garder(E); } composer(v, retour); }),
      M.copie && !M.debut ? ce("Revoir ma copie corrigée", () => resultat(v, retour), "secondaire") : null, ce("Retour", retour, "lien")), cadre(retour, { large: true }));
  }
  function composer(v, retour) {
    Lt(true); const E = window.EXAMEN_FINAL[v], M = etat(E), fin = M.debut + E.minutes * 6e4, h = x("b", { role: "timer" }), n = x("span", {}), total = qcms(E).length + cases(E).length + cases2(E).length; let averti = 0;
    const compte = () => { const q = qcms(E).filter(q => M.rep[q.id]).length, c = [...cases(E), ...cases2(E)].filter(c => String(M.rep[c.id] || "").trim()).length; n.textContent = `${q} / ${qcms(E).length} QCM, ${c} / ${total - qcms(E).length} cases`; return total - q - c; };
    const quitter = () => { clearInterval(tic); garder(E); ft("Vos réponses sont gardées, mais le temps continue de courir."); retour(); };
    let ecran = -1; const heure = () => { if (ecran !== -1 && ecran !== Rt.ecran) return clearInterval(tic); const s = Math.max(0, Math.round((fin - Date.now()) / 1000)); h.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; h.classList.toggle("court", s < 300); if (!s) { clearInterval(tic); ft("Le temps est écoulé."); rendre(v, retour); } };
    const tic = setInterval(heure, 500);
    Rt.afficher(x("div", {}, x("div", { class: "exf-barre" }, h, n), x("h2", {}, E.titre), x("p", { class: "aide" }, E.consignes), feuille(E, M.rep, false, () => { averti = 0; compte(); garder(E); }),
      ce("Rendre ma copie", () => { const r = compte(); if (r && Date.now() - averti > 6000) { averti = Date.now(); return ft(`${r} réponse${r > 1 ? "s" : ""} encore vide${r > 1 ? "s" : ""}. Touchez encore pour rendre quand même.`); } clearInterval(tic); rendre(v, retour); }), ce("Quitter et reprendre plus tard", quitter, "lien")), cadre(quitter, { plein: true, sansSoustitre: true }));
    ecran = Rt.ecran; heure(); compte();
  }
  function rendre(v, retour) { const E = window.EXAMEN_FINAL[v], M = etat(E); M.copie = M.rep || {}; M.notes = [...(M.notes || []), noter(E, M.copie).total].slice(-20); delete M.debut; delete M.rep; garder(E); resultat(v, retour, true); }
  function resultat(v, retour, neuf) {
    Lt(false); const E = window.EXAMEN_FINAL[v], M = etat(E), N = noter(E, M.copie), ici = () => ouvrir(v, retour), P = window.EDS_PLUS;
    const revoir = [...new Set(qcms(E).filter(q => q.k && M.copie[q.id] !== q.b).map(q => q.k))].filter(k => P?.entrainer);
    Rt.afficher(x("div", {}, tete("Votre copie corrigée", `Voie ${v}`), x("p", { class: "note" }, `${f(N.total)} / 20`),
      x("p", {}, N.total >= 16 ? "Excellent. Vous abordez l’examen final avec de vraies bases." : N.total >= 12 ? "La base est solide. Lisez les corrections en rouge, puis recommencez." : "On reprend, question par question. Chaque explication est sous sa question."),
      x("dl", { class: "eds-mesures" }, [["Exercice 1", `${f(N.ex1)} / 10`], ["Tableau statistique", `${N.t1.ok} cases sur ${N.t1.sur}, ${f(N.t1.pts)} / ${E.ex1.tableau.pts}`], ["Exercice 2", `${f(N.ex2)} / 10`], ["Tableau du test", `${N.t2.ok} cases sur ${N.t2.sur}, ${f(N.t2.pts)} / ${E.ex2.tableau.pts}`]].map(([a, b]) => x("div", {}, x("dt", {}, a), x("dd", {}, b)))),
      revoir.length ? x("div", { class: "eds-lecture" }, x("h3", {}, "À retravailler avec d’autres chiffres"), x("div", { class: "eds-rangee" }, revoir.map(k => ce(P.nom(k), () => P.entrainer(v, k, () => resultat(v, retour)), "secondaire")))) : null,
      feuille(E, M.copie, true), ce("Recommencer la simulation", ici), ce("Retour", retour, "lien")), cadre(retour, { plein: true }));
    if (neuf) { ke(N.total >= 12 ? "fanfare" : "voile"); Rt.humeur(N.total >= 12 ? "joie" : "triste", 5); Rt.geste(N.total >= 16 ? "applaudit" : N.total >= 12 ? "bravo" : "soutien", 7); }
  }
  function corrige(v, retour) {
    Lt(false); const E = window.EXAMEN_FINAL[v], M = etat(E), lireCorrige = () => Rt.afficher(x("div", {}, tete("Corrigé de la simulation", `Voie ${v}`), x("p", { class: "aide" }, "Les bonnes réponses et leur explication, question par question."), feuille(E, null, true), ce("Passer la simulation", () => ouvrir(v, retour)), ce("Retour", retour, "lien")), cadre(retour, { plein: true }));
    if (M.notes?.length && !M.debut) return lireCorrige();
    Rt.afficher(x("div", {}, tete("Corrigé de la simulation", `Voie ${v}`), x("p", {}, M.debut ? "Votre examen est en cours. Terminez-le avant de regarder les réponses." : "Vous n’avez pas encore passé la simulation. Essayez d’abord : c’est en cherchant que vous verrez ce qui vous manque."), ce(M.debut ? "Reprendre mon examen" : "Passer la simulation", () => ouvrir(v, retour)), ce("Voir quand même le corrigé", lireCorrige, "secondaire"), ce("Retour", retour, "lien")), cadre(retour, { large: true }));
  }
  window.EDS_EXAMEN = { a: v => !!window.EXAMEN_FINAL[v], ouvrir, corrige, _test: { noter, cases, cases2, qcms } };
})();
