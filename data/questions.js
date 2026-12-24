/* =====================================================================
   BANQUE DE QUESTIONS — c'est ici que l'on modifie le contenu du quiz.
   ⚠ Questions d'EXEMPLE, à remplacer par celles tirées de vos cours.

   Types de questions :
   - "qcm"   : une seule bonne réponse, précédée d'une étoile *
   - "multi" : plusieurs bonnes réponses, chacune précédée d'une étoile *
   - "vf"    : vrai ou faux  →  reponse: true  ou  reponse: false
   - "num"   : réponse chiffrée  →  reponse: 7.5, tolerance: 0.05, unite: "%"
   - "ordre" : éléments écrits dans le bon ordre, l'application les mélange

   Facultatif, sur n'importe quelle question :
   - indice: "…"       → bouton « Chuchoter un indice » (un rappel de cours, pas la réponse)
   - notion: "…"       → nom affiché dans la fiche « Mes points à revoir »
   - piege: true       → Moukoutaya prévient « Attention au piège ! »  (piege: "unites" pour les unités)
   - schema: { type: "droite", valeurs: [4, 6, 8] }        → droite graduée avec moyenne et médiane
   - schema: { type: "part", partie: 150, total: 2000 }    → la proportion sur cent carreaux
   (Passez exemple à false quand ce sont vos questions.)
   Chaque question a un identifiant "id" unique (il sert dans Google Sheets).
   ===================================================================== */
window.BANQUE = {
  exemple: true,
  niveaux: [
    {
      id: "S1",
      nom: "Semestre 1",
      resume: "Épidémiologie, statistique descriptive et démographie",
      chapitres: [
        {
          id: "s1-epi", nom: "Épidémiologie", ile: "phare", fruit: "🍊",
          questions: [
            { id: "S1-EPI-01", type: "qcm", q: "La prévalence d'une maladie mesure :",
              options: ["*La proportion de personnes atteintes à un moment donné", "Le nombre de nouveaux cas apparus pendant une période", "La proportion de décès parmi les malades", "La gravité clinique de la maladie"],
              notion: "Prévalence et incidence", indice: "Demandez-vous : parle-t-on d’un instant donné, ou d’une période ?", explication: "La prévalence est une photographie : elle compte tous les cas, anciens et nouveaux, à un instant donné." },
            { id: "S1-EPI-02", type: "vf", q: "L'incidence compte uniquement les nouveaux cas apparus pendant une période donnée.", reponse: true,
              explication: "L'incidence décrit la vitesse d'apparition de la maladie : seuls les nouveaux cas sont comptés." },
            { id: "S1-EPI-03", type: "num", q: "Dans une population de 2 000 personnes, 150 sont diabétiques un jour donné. Quelle est la prévalence, en % ?", reponse: 7.5, tolerance: 0.05, unite: "%",
              notion: "Prévalence", indice: "Prévalence = nombre de cas présents ÷ population totale × 100.", schema: { type: "part", partie: 150, total: 2000 }, explication: "150 ÷ 2 000 × 100 = 7,5 %." },
            { id: "S1-EPI-04", type: "qcm", q: "On suit pendant 5 ans des personnes exposées et non exposées pour voir qui développe la maladie. Quel est ce type d'étude ?",
              options: ["*Étude de cohorte", "Étude cas-témoins", "Étude transversale", "Étude écologique"],
              notion: "Types d’études", explication: "La cohorte part de l'exposition et observe l'apparition de la maladie au cours du temps." },
            { id: "S1-EPI-05", type: "qcm", q: "Dans un essai clinique, pourquoi attribue-t-on les traitements par tirage au sort ?",
              options: ["*Pour obtenir des groupes comparables", "Pour augmenter la taille de l'échantillon", "Pour réduire le coût de l'étude", "Pour éviter les données manquantes"],
              notion: "Types d’études", explication: "Le tirage au sort répartit au hasard les caractéristiques des patients : les groupes ne diffèrent alors, en principe, que par le traitement reçu." },
            { id: "S1-EPI-06", type: "multi", q: "Lesquelles de ces mesures sont des mesures de fréquence d'une maladie ?",
              options: ["*La prévalence", "*Le taux d'incidence", "L'âge moyen des patients", "L'écart-type du poids"],
              explication: "Prévalence et incidence quantifient la fréquence. L'âge moyen et l'écart-type décrivent des variables." },
            { id: "S1-EPI-07", type: "num", q: "Sur 400 personnes atteintes d'une maladie, 12 en meurent. Quelle est la létalité, en % ?", reponse: 3, tolerance: 0.05, unite: "%",
              notion: "Létalité", piege: true, indice: "La létalité rapporte les décès aux malades, pas à toute la population.", schema: { type: "part", partie: 12, total: 400 }, explication: "La létalité rapporte les décès aux malades : 12 ÷ 400 × 100 = 3 %." }
          ]
        },
        {
          id: "s1-desc", nom: "Statistique descriptive", ile: "barres", fruit: "🍋",
          questions: [
            { id: "S1-DES-01", type: "qcm", q: "La variable « groupe sanguin » est :",
              options: ["*Qualitative nominale", "Qualitative ordinale", "Quantitative discrète", "Quantitative continue"],
              notion: "Types de variables", explication: "Les modalités A, B, AB et O sont des catégories sans ordre." },
            { id: "S1-DES-02", type: "qcm", q: "Le nombre d'enfants par famille est une variable :",
              options: ["*Quantitative discrète", "Quantitative continue", "Qualitative nominale", "Qualitative ordinale"],
              explication: "C'est un comptage : 0, 1, 2, 3… sans valeurs intermédiaires." },
            { id: "S1-DES-03", type: "num", q: "Calculez la moyenne de la série : 4, 6, 8, 10, 12.", reponse: 8, tolerance: 0.01,
              notion: "Moyenne", indice: "Moyenne = somme des valeurs ÷ nombre de valeurs.", schema: { type: "droite", valeurs: [4, 6, 8, 10, 12] }, explication: "(4 + 6 + 8 + 10 + 12) ÷ 5 = 40 ÷ 5 = 8." },
            { id: "S1-DES-04", type: "num", q: "Calculez la médiane de la série : 7, 3, 9, 5, 11, 1.", reponse: 6, tolerance: 0.01,
              notion: "Médiane", piege: true, indice: "Avant de chercher le milieu, rangez la série dans l’ordre.", schema: { type: "droite", valeurs: [7, 3, 9, 5, 11, 1] }, explication: "Série rangée : 1, 3, 5, 7, 9, 11. Effectif pair : (5 + 7) ÷ 2 = 6." },
            { id: "S1-DES-05", type: "vf", q: "Le mode est la valeur la plus fréquente d'une série.", reponse: true,
              explication: "Une série peut d'ailleurs avoir plusieurs modes." },
            { id: "S1-DES-08", type: "num", q: "Calculez la moyenne de la série : 4, 5, 6, 7, 38.", reponse: 12, tolerance: 0.01, notion: "Moyenne et valeurs extrêmes", piege: true,
              indice: "Additionnez tout, puis divisez par 5. Une valeur très grande pèse lourd.", schema: { type: "droite", valeurs: [4, 5, 6, 7, 38] },
              explication: "(4 + 5 + 6 + 7 + 38) ÷ 5 = 12. La médiane, elle, vaut 6." },
            { id: "S1-DES-09", type: "ordre", q: "Remettez dans l'ordre les étapes du calcul de la médiane.", notion: "Médiane",
              options: ["Ranger les valeurs par ordre croissant", "Compter l'effectif n", "Repérer le rang du milieu", "Lire la valeur à ce rang"],
              explication: "On range toujours la série avant de chercher la position centrale." },
            { id: "S1-DES-06", type: "qcm", q: "Quel graphique convient à une variable quantitative continue regroupée en classes ?",
              options: ["*Histogramme", "Diagramme circulaire", "Diagramme en bâtons", "Pictogramme"],
              explication: "Dans l'histogramme, les rectangles sont jointifs et leur surface représente l'effectif." },
            { id: "S1-DES-07", type: "qcm", q: "La corpulence classée en « maigreur, normal, surpoids, obésité » est une variable :",
              options: ["*Qualitative ordinale", "Qualitative nominale", "Quantitative continue", "Quantitative discrète"],
              explication: "Les catégories ont un ordre naturel." }
          ]
        },
        {
          id: "s1-demo", nom: "Démographie", ile: "pyramide", fruit: "🥝",
          questions: [
            { id: "S1-DEM-01", type: "qcm", q: "La pyramide des âges représente la répartition d'une population selon :",
              options: ["*L'âge et le sexe", "L'âge et le revenu", "Le sexe et la région", "L'année et le niveau d'études"],
              explication: "Chaque barre correspond à une tranche d'âge, avec les hommes d'un côté et les femmes de l'autre." },
            { id: "S1-DEM-02", type: "num", q: "Une ville de 50 000 habitants enregistre 900 naissances vivantes en un an. Quel est le taux brut de natalité, en ‰ ?", reponse: 18, tolerance: 0.05, unite: "‰",
              explication: "900 ÷ 50 000 × 1 000 = 18 ‰." },
            { id: "S1-DEM-03", type: "qcm", q: "Le solde naturel est la différence entre :",
              options: ["*Les naissances et les décès", "Les arrivées et les départs", "Les mariages et les divorces", "La population urbaine et la population rurale"],
              explication: "La différence entre arrivées et départs est le solde migratoire." },
            { id: "S1-DEM-04", type: "vf", q: "La mortalité infantile rapporte les décès avant l'âge d'un an aux naissances vivantes de la même année.", reponse: true,
              explication: "Elle s'exprime en ‰ et reflète l'état sanitaire d'une population." },
            { id: "S1-DEM-05", type: "qcm", q: "Une pyramide à base large et sommet étroit évoque une population :",
              options: ["*Jeune, à forte natalité", "Vieillissante, à faible natalité", "Stable, à espérance de vie très élevée", "Sans aucun décès infantile"],
              explication: "Une base large traduit de nombreuses naissances récentes." },
            { id: "S1-DEM-06", type: "qcm", q: "Un recensement est :",
              options: ["*Un dénombrement de toute la population", "Une enquête sur un échantillon tiré au sort", "Le registre des seules naissances", "Une projection de la population future"],
              explication: "Le recensement est exhaustif, contrairement au sondage." },
            { id: "S1-DEM-07", type: "num", q: "1 200 décès surviennent en un an dans une population de 200 000 habitants. Quel est le taux brut de mortalité, en ‰ ?", reponse: 6, tolerance: 0.05, unite: "‰",
              explication: "1 200 ÷ 200 000 × 1 000 = 6 ‰." }
          ]
        }
      ]
    },
    {
      id: "S5",
      nom: "Semestre 5",
      resume: "Biostatistique descriptive et inférentielle",
      chapitres: [
        {
          id: "s5-desc", nom: "Statistique descriptive", ile: "barres", fruit: "🍓",
          questions: [
            { id: "S5-DES-01", type: "num", q: "Calculez la variance de la série : 2, 4, 6, 8, 10.", reponse: 10, tolerance: 0.01,
              explication: "Moyenne = 6. Somme des carrés des écarts = 16 + 4 + 0 + 4 + 16 = 40, puis 40 ÷ (5 − 1) = 10." },
            { id: "S5-DES-02", type: "qcm", q: "Le coefficient de variation sert surtout à :",
              options: ["*Comparer la dispersion de séries d'unités ou d'ordres de grandeur différents", "Mesurer le lien entre deux variables", "Tester une hypothèse", "Calculer la médiane d'une série"],
              explication: "CV = écart-type ÷ moyenne : il est sans unité." },
            { id: "S5-DES-03", type: "num", q: "La moyenne vaut 25 et l'écart-type 5. Quel est le coefficient de variation, en % ?", reponse: 20, tolerance: 0.05, unite: "%",
              explication: "5 ÷ 25 × 100 = 20 %." },
            { id: "S5-DES-04", type: "vf", q: "La médiane est moins sensible que la moyenne aux valeurs extrêmes.", reponse: true,
              explication: "La médiane dépend du rang des valeurs, pas de leur grandeur." },
            { id: "S5-DES-05", type: "qcm", q: "Dans une distribution étalée vers la droite, on observe généralement :",
              options: ["*Une moyenne supérieure à la médiane", "Une moyenne inférieure à la médiane", "Une moyenne égale au minimum", "Un écart-type nul"],
              explication: "Les grandes valeurs tirent la moyenne vers la droite." },
            { id: "S5-DES-06", type: "qcm", q: "L'intervalle interquartile contient :",
              options: ["*Les 50 % centraux des observations", "Les 25 % les plus faibles", "Les 75 % les plus élevées", "Toutes les observations"],
              explication: "Il va du premier quartile Q1 au troisième quartile Q3." },
            { id: "S5-DES-07", type: "qcm", q: "Dans une loi normale, quelle proportion des valeurs se trouve environ entre μ − 2σ et μ + 2σ ?",
              options: ["*95 %", "68 %", "50 %", "99,7 %"],
              explication: "Repères : environ 68 % à 1 σ, 95 % à 2 σ et 99,7 % à 3 σ." }
          ]
        },
        {
          id: "s5-est", nom: "Échantillonnage et estimation", ile: "longuevue", fruit: "🍍",
          questions: [
            { id: "S5-EST-01", type: "num", q: "Écart-type = 15 et n = 100. Quelle est l'erreur standard de la moyenne ?", reponse: 1.5, tolerance: 0.01,
              explication: "Erreur standard = σ ÷ √n = 15 ÷ 10 = 1,5." },
            { id: "S5-EST-02", type: "qcm", q: "À niveau de confiance égal, quand la taille de l'échantillon augmente, l'intervalle de confiance :",
              options: ["*Devient plus étroit", "Devient plus large", "Ne change pas", "Disparaît"],
              explication: "La précision augmente car l'erreur standard diminue en 1 ÷ √n." },
            { id: "S5-EST-03", type: "qcm", q: "Pour un intervalle de confiance à 95 % fondé sur la loi normale, la valeur z est :",
              options: ["*1,96", "1,00", "2,58", "0,05"],
              explication: "2,58 correspond à un niveau de confiance de 99 %." },
            { id: "S5-EST-04", type: "num", q: "Moyenne observée = 72 kg, σ = 10 kg (connu), n = 100. Quelle est la borne supérieure de l'IC à 95 %, en kg ?", reponse: 73.96, tolerance: 0.05, unite: "kg",
              explication: "72 + 1,96 × 10 ÷ √100 = 72 + 1,96 = 73,96 kg." },
            { id: "S5-EST-05", type: "vf", q: "Sur les mêmes données, l'IC à 99 % est plus large que l'IC à 95 %.", reponse: true,
              explication: "Plus de confiance demande un intervalle plus large." },
            { id: "S5-EST-06", type: "qcm", q: "Que signifie « intervalle de confiance à 95 % » ?",
              options: ["*En répétant l'échantillonnage, environ 95 % des intervalles construits contiendraient la vraie valeur", "95 % des individus ont une valeur située dans l'intervalle", "La moyenne de l'échantillon a 95 % de chances d'être fausse", "95 % de la population a été étudiée"],
              explication: "La confiance porte sur la méthode de construction de l'intervalle, pas sur les individus." },
            { id: "S5-EST-07", type: "qcm", q: "Quel sondage donne à chaque individu la même probabilité d'être tiré directement de la liste complète ?",
              options: ["*Aléatoire simple", "Par quotas", "De convenance", "Par volontariat"],
              explication: "Il exige une base de sondage complète." }
          ]
        },
        {
          id: "s5-test", nom: "Tests d'hypothèses", ile: "balance", fruit: "🥭",
          questions: [
            { id: "S5-TST-01", type: "qcm", q: "Pour comparer deux moyennes, l'hypothèse nulle H0 énonce :",
              options: ["*L'absence de différence entre les moyennes", "L'existence d'une grande différence", "Que les deux échantillons ont la même taille", "Que la variable est qualitative"],
              explication: "H0 est l'hypothèse de référence, celle que le test cherche à mettre en défaut." },
            { id: "S5-TST-02", type: "qcm", q: "On obtient p = 0,03 avec un seuil α = 0,05. Quelle est la décision ?",
              options: ["*On rejette H0", "On ne rejette pas H0", "On prouve que H0 est vraie", "On ne peut rien décider"],
              explication: "p est inférieure à α : la différence est dite statistiquement significative." },
            { id: "S5-TST-03", type: "qcm", q: "L'erreur de première espèce (α) consiste à :",
              options: ["*Rejeter H0 alors qu'elle est vraie", "Ne pas rejeter H0 alors qu'elle est fausse", "Mal mesurer la variable", "Choisir un échantillon trop grand"],
              explication: "Ne pas rejeter une H0 fausse est l'erreur de seconde espèce (β)." },
            { id: "S5-TST-04", type: "qcm", q: "On compare l'IMC moyen de deux groupes indépendants (distribution normale, variances égales). Quel test ?",
              options: ["*Test t de Student pour échantillons indépendants", "Test du khi-deux", "Test t apparié", "Coefficient de corrélation"],
              explication: "Deux moyennes, deux groupes distincts : t de Student indépendant." },
            { id: "S5-TST-05", type: "qcm", q: "On étudie le lien entre le sexe et la prise du petit déjeuner (oui / non), effectifs suffisants. Quel test ?",
              options: ["*Test du khi-deux", "Test t de Student", "Analyse de variance", "Corrélation de Pearson"],
              explication: "Les deux variables sont qualitatives." },
            { id: "S5-TST-06", type: "num", q: "Combien de degrés de liberté a un test du khi-deux sur un tableau de 3 lignes et 4 colonnes ?", reponse: 6, tolerance: 0,
              explication: "(3 − 1) × (4 − 1) = 6." },
            { id: "S5-TST-07", type: "qcm", q: "Les mêmes patients sont pesés avant et après un régime. Quel test compare les deux poids moyens (différences normales) ?",
              options: ["*Test t apparié", "Test t indépendant", "Test du khi-deux", "Test de Fisher sur les variances"],
              explication: "Les deux mesures viennent des mêmes personnes : les séries sont appariées." },
            { id: "S5-TST-08", type: "vf", q: "La valeur p est la probabilité que l'hypothèse nulle soit vraie.", reponse: false,
              explication: "C'est la probabilité d'obtenir un résultat au moins aussi extrême si H0 est vraie." }
          ]
        }
      ]
    }
  ]
};
