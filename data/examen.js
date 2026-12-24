/* SIMULATION DE L'EXAMEN FINAL — sujet et corrigé de Dr. KASSAB Kenza (S5, 2026-2027).
   Pour chaque question : q = énoncé, o = propositions (A, B, C, D), b = bonne réponse, pts = points, e = explication du corrigé. */
window.EXAMEN_FINAL = {
  S5: {
    id: "s5-2026-1", titre: "Simulation d’examen final de biostatistique", minutes: 60,
    consignes: "Durée 1 heure ; une seule réponse correcte par QCM. Calculatrice simple autorisée. Arrondir les résultats à deux décimales (trois décimales pour s₁²/n₁, s₂²/n₂ et l’erreur standard). L’exercice 2 réutilise les résultats de l’exercice 1.",
    ex1: {
      titre: "Exercice 1 — Statistique descriptive", pts: 10,
      situation: "dans le cadre d’un programme de lutte contre l’obésité, un centre de nutrition propose à des adultes obèses (IMC ≥ 30 kg/m²) le régime alimentaire A. Après un mois, on relève le nombre de portions de fruits et légumes consommées par jour par 41 patients ayant suivi ce régime. Les résultats sont regroupés ci-dessous, sans ordre particulier (xᵢ : nombre de portions par jour ; nᵢ : nombre de patients).",
      x: [4, 6, 2, 5, 1, 3], n: [10, 5, 4, 13, 3, 6],
      qcm: [
        { q: "La population statistique étudiée correspond à :", pts: .5, b: "B", o: ["Les 41 patients ayant suivi le régime A", "Tous les adultes obèses (IMC ≥ 30)", "Le centre de nutrition", "Les portions de fruits et légumes"], e: "La population est l’ensemble visé par l’étude ; les 41 patients n’en sont qu’une partie." },
        { q: "L’échantillon et l’unité statistique correspondent respectivement à :", pts: 1, b: "A", o: ["Les 41 patients et chaque patient", "Les 41 patients et le nombre de portions", "Le centre de nutrition et chaque patient", "Tous les adultes obèses et chaque patient"], e: "Échantillon : les 41 patients suivis (N = 41) ; unité statistique : un patient." },
        { q: "La variable étudiée est :", pts: .5, b: "C", o: ["Qualitative nominale", "Qualitative ordinale", "Quantitative discrète", "Quantitative continue"], e: "Nombre de portions : valeurs entières → quantitative discrète." },
        { q: "La meilleure représentation graphique de cette variable est :", pts: 1, b: "D", o: ["L’histogramme", "Le diagramme en secteurs", "Le diagramme en barres", "Le diagramme en bâtons"], e: "Variable discrète → diagramme en bâtons ; l’histogramme est réservé aux variables continues." }
      ],
      tableau: { q: "Classer les xᵢ par ordre croissant et compléter le tableau.", pts: 3 },
      param: { q: "Calculer les paramètres statistiques et cocher la bonne réponse.", pts: .4, l: [
        { nom: "Moyenne x̄", b: "C", o: ["3,50", "6,83", "4,00", "4,50"], e: "Σ nᵢxᵢ / N = 164 / 41", k: "moyp" },
        { nom: "Médiane Me", b: "A", o: ["4", "3", "3,5", "5"], e: "rang (N + 1)/2 = 21 → premier Nᵢ ≥ 21", k: "medi" },
        { nom: "Mode Mo", b: "D", o: ["4", "6", "13", "5"], e: "valeur de plus grand effectif (nᵢ = 13)" },
        { nom: "Premier quartile Q₁", b: "B", o: ["2", "3", "4", "10,25"], e: "rang ⌈N/4⌉ = ⌈10,25⌉ = 11 → premier Nᵢ ≥ 11", k: "quar" },
        { nom: "Troisième quartile Q₃", b: "D", o: ["4", "6", "30,75", "5"], e: "rang ⌈3N/4⌉ = ⌈30,75⌉ = 31 → premier Nᵢ ≥ 31", k: "quar" },
        { nom: "Étendue", b: "A", o: ["5", "4", "6", "10"], e: "6 − 1" },
        { nom: "Écart interquartile", b: "C", o: ["1", "3", "2", "8"], e: "Q₃ − Q₁ = 5 − 3", k: "iqr" },
        { nom: "Variance corrigée s²", b: "B", o: ["1,43", "2,05", "2,00", "82,00"], e: "Σ nᵢ(xᵢ − x̄)² / (N − 1) = 82 / 40", k: "vari" },
        { nom: "Écart-type s", b: "D", o: ["1,41", "2,05", "9,06", "1,43"], e: "√2,05", k: "vari" },
        { nom: "Coefficient de variation CV", b: "A", o: ["35,8 %", "35,3 %", "51,3 %", "143 %"], e: "s / x̄ × 100 = 1,43 / 4,00 × 100", k: "cv" }
      ] }
    },
    ex2: {
      titre: "Exercice 2 — Statistique inférentielle", pts: 10,
      situation: "on compare le régime A (exercice 1) au régime B, suivi par un second groupe de patients obèses : n₂ = 45 patients ; x̄₂ = 3,2 portions par jour ; s₂ = 1,5 portion par jour.",
      avant: [
        { q: "Quelle est la question de recherche ?", pts: 1, b: "B", o: ["Le régime A permet-il aux patients obèses de perdre plus de poids que le régime B ?", "La consommation moyenne de fruits et légumes diffère-t-elle entre les deux régimes A et B ?", "La consommation moyenne de fruits et légumes est-elle plus élevée avec le régime A qu’avec le B ?", "Les patients obèses consomment-ils en moyenne 5 portions de fruits et légumes par jour ?"], e: "Deux groupes à comparer : la question porte sur une différence de moyennes." },
        { q: "Quelles sont les hypothèses du test ?", pts: 1.5, b: "C", o: ["H₀ : la consommation moyenne diffère entre les deux régimes (x̄₁ ≠ x̄₂)\nH₁ : la consommation moyenne est identique entre les deux régimes (x̄₁ = x̄₂)", "H₀ : la consommation moyenne est identique entre les deux régimes (x̄₁ = x̄₂)\nH₁ : la consommation moyenne est plus élevée avec le régime A (x̄₁ > x̄₂)", "H₀ : la consommation moyenne est identique entre les deux régimes (x̄₁ = x̄₂)\nH₁ : la consommation moyenne diffère entre les deux régimes (x̄₁ ≠ x̄₂)", "H₀ : la consommation moyenne est identique entre les deux régimes (x̄₁ = x̄₂)\nH₁ : la consommation moyenne est plus faible avec le régime A (x̄₁ < x̄₂)"], e: "Deux échantillons comparés : x̄₁ et x̄₂. H₀ : pas de différence ; H₁ : différence, sans préciser le sens → test bilatéral." },
        { q: "Le seuil α (valeur usuelle et signification) correspond à :", pts: 1.5, b: "A", o: ["α = 5 % : le risque de rejeter H₀ alors qu’elle est vraie", "α = 5 % : la probabilité que H₀ soit vraie", "α = 5 % : le risque de ne pas rejeter H₀ alors qu’elle est fausse", "α = 95 % : la probabilité de rejeter H₀ à raison"], e: "α = 5 % est le risque de première espèce : rejeter H₀ à tort." },
        { q: "Le test statistique adéquat pour comparer ces deux moyennes est :", pts: 1.5, b: "B", o: ["Le test t de Student, car au moins un échantillon est inférieur à 30", "Le test Z, car n₁ ≥ 30 et n₂ ≥ 30", "Le test du χ², car les deux variables sont qualitatives"], e: "Deux moyennes, groupes indépendants, n₁ et n₂ ≥ 30 → test Z (le t sert si un groupe a moins de 30)." }
      ],
      tableau: { q: "Remplir le tableau, puis cocher la bonne réponse.", pts: 1,
        c: [["x̄₁", 4, "4,00", .01], ["x̄₂", 3.2, "3,20", .001], ["n₁", 41, "41", 0], ["n₂", 45, "45", 0], ["s₁²", 2.05, "2,05", .011], ["s₂²", 2.25, "2,25", .001], ["s₁²/n₁", .05, "0,050", .0011], ["s₂²/n₂", .05, "0,050", .0011], ["x̄₁ − x̄₂", .8, "0,80", .01]] },
      param: { pts: 1, l: [
        { nom: "Erreur standard ES", b: "C", o: ["0,100", "0,224", "0,316", "0,632"], e: "ES = √(0,050 + 0,050) = √0,100 = 0,316", k: "z" },
        { nom: "Statistique de test", b: "B", o: ["8,00", "2,53", "3,58", "1,27"], e: "(4,00 − 3,20) / 0,316 = 0,80 / 0,316 = 2,53", k: "z" }
      ] },
      apres: [
        { q: "Sachant que le seuil est 1,96, la décision à propos de H₀ est :", pts: 1, b: "D", o: ["On ne rejette pas H₀ : la statistique de test est inférieure à 1,96", "On rejette H₀ : la statistique de test est inférieure à 1,96", "On accepte H₀ : la statistique de test est supérieure à 1,96", "On rejette H₀ : la statistique de test est supérieure à 1,96"], e: "2,53 > 1,96 → on rejette H₀ (p ≈ 0,01 < 0,05) ; on ne dit jamais « on accepte H₀ »." },
        { q: "La conclusion est :", pts: .5, b: "A", o: ["Il existe une différence significative entre les deux régimes", "Il n’existe pas de différence significative entre les deux régimes", "Les deux régimes sont strictement identiques", "On ne peut pas conclure car les échantillons sont trop petits"], e: "Z = 2,53 > 1,96 : on rejette H₀ ; on conclut seulement qu’il y a une différence (4,00 contre 3,20 portions par jour), sans dire dans quel sens à ce stade." }
      ]
    },
    remarque: "Selon les arrondis intermédiaires, les résultats peuvent différer de 0,01 environ ; la décision reste la même."
  }
};
