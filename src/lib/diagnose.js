// ─────────────────────────────────────────────────────────────
// Moteur de diagnostic guidé (questions / réponses)
// Deux parcours :
//   1) "problem" — ma plante a un souci → causes probables + gestes
//   2) "recommend" — quelle plante choisir → reco depuis la collection
//
// Tout le texte affiché passe par les clés i18n (messages/*.json,
// namespace "Diagnose"). Ici on ne stocke que la LOGIQUE et les clés.
// Les messages de résultat existent en FR et en AR (darija).
// ─────────────────────────────────────────────────────────────

// ── Parcours 1 : diagnostic d'un problème ────────────────────
// Chaque question a un id, et des options qui pointent vers une
// "issue" (cause) ou vers une question suivante. On garde un arbre
// peu profond : 2 à 3 questions suffisent pour une démo crédible.

export const problemFlow = {
  start: "symptom",
  questions: {
    symptom: {
      id: "symptom",
      // "symptom" = symptôme principal observé
      options: [
        { id: "yellow-leaves", next: "watering-habit" },
        { id: "dry-brown-tips", next: "light-habit" },
        { id: "drooping", next: "watering-habit" },
        { id: "no-growth", next: "light-habit" },
        { id: "pests", result: "pests" },
      ],
    },
    "watering-habit": {
      id: "watering-habit",
      options: [
        { id: "very-often", result: "overwatering" },
        { id: "rarely", result: "underwatering" },
        { id: "not-sure", result: "overwatering" },
      ],
    },
    "light-habit": {
      id: "light-habit",
      options: [
        { id: "direct-sun", result: "too-much-sun" },
        { id: "dark-corner", result: "too-little-light" },
        { id: "bright-indirect", result: "underwatering" },
      ],
    },
  },
  // Les "issues" = résultats de diagnostic. Le texte (titre, cause,
  // gestes) vient de l'i18n via la clé. On liste juste les ids ici.
  issues: [
    "overwatering",
    "underwatering",
    "too-much-sun",
    "too-little-light",
    "pests",
  ],
};

// ── Parcours 2 : recommandation de plante ────────────────────
// On collecte 3 critères (lumière, arrosage, niveau d'entretien)
// puis on filtre la collection. Les clés correspondent aux champs
// de tes plantes (light / watering / care).

export const recommendFlow = {
  start: "light",
  questions: {
    light: {
      id: "light",
      options: [
        { id: "low", value: "low" },
        { id: "bright-indirect", value: "brightIndirect" },
        { id: "full-sun", value: "fullSun" },
      ],
      next: "watering",
      criterion: "light",
    },
    watering: {
      id: "watering",
      options: [
        { id: "rarely", value: "rarely" },
        { id: "weekly", value: "weekly" },
        { id: "often", value: "biWeekly" },
      ],
      next: "care",
      criterion: "watering",
    },
    care: {
      id: "care",
      options: [
        { id: "easy", value: "easy" },
        { id: "moderate", value: "moderate" },
        { id: "any", value: "any" },
      ],
      next: null,
      criterion: "care",
    },
  },
};

// Filtre la collection selon les réponses du parcours reco.
// `products` = ta liste existante (lib/collection). On reste
// tolérant : si trop peu de résultats, on relâche le critère "care".
export function recommendPlants(products, answers) {
  const { light, watering, care } = answers;

  const matchLight = (p) => {
    if (!light) return true;
    // map souple : plusieurs valeurs de fiche tombent dans un même seau
    const lightBuckets = {
      low: ["low", "lowToBright", "moderate", "dappledShade"],
      brightIndirect: ["brightIndirect", "lowToBright", "moderate"],
      fullSun: ["fullSun"],
    };
    return (lightBuckets[light] || []).includes(p.light);
  };

  const matchWatering = (p) => {
    if (!watering) return true;
    return p.watering === watering;
  };

  const matchCare = (p) => {
    if (!care || care === "any") return true;
    return p.care === care;
  };

  let results = products.filter(
    (p) => matchLight(p) && matchWatering(p) && matchCare(p)
  );

  // Relâche "care" si trop peu de résultats
  if (results.length < 3) {
    results = products.filter((p) => matchLight(p) && matchWatering(p));
  }
  // Relâche "watering" en dernier recours
  if (results.length < 3) {
    results = products.filter((p) => matchLight(p));
  }

  return results.slice(0, 6);
}
