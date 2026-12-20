/* RÉGLAGES DU SITE — modifiez uniquement ce qui est entre guillemets. Voir GUIDE.html. */
window.CONFIG = {
  ENSEIGNANTE: "Dr. KASSAB Kenza",
  ETABLISSEMENT: "ISPITS de Fès, Diététique et Nutrition",

  // Étape 1 du guide : adresse du script Google Sheets (se termine par /exec)
  URL_SCRIPT: "",

  // Étape 2 du guide : configuration Firebase, pour le jeu en direct. Exemple :
  // FIREBASE: { apiKey: "...", authDomain: "...", databaseURL: "https://....firebasedatabase.app", projectId: "...", appId: "..." },
  FIREBASE: null,

  // Nom affiché de l’application (modifiable)
  NOM_APP: "ÉpiDémoStat",

  // Code demandé à l'entrée de l'espace enseignante : changez-le.
  CODE_ENSEIGNANT: "citron2026",

  GROUPES: ["Groupe 1", "Groupe 2"],
  QUESTIONS_PAR_ILE: 10,

  // Simulations : réglez-les comme vos vraies épreuves (nombre de questions, durée en minutes)
  CONTROLE: { questions: 10, minutes: 10 },
  EXAMEN: { questions: 20, minutes: 30 }
};
