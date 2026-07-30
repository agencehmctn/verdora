// src/app/[locale]/dashboard/collection/origins.js
// Source unique des origines proposées dans le dashboard admin.
// Les clés DOIVENT exister dans Card.origins des messages/*.json,
// sinon la carte publique affiche la valeur brute.
// Triées par libellé français.

export const ORIGINS = [
  ["east-africa", "Afrique de l'Est"],
  ["west-africa", "Afrique de l'Ouest"],
  ["south-africa", "Afrique du Sud"],
  ["tropical-africa", "Afrique tropicale"],
  ["central-america", "Amérique centrale"],
  ["north-america", "Amérique du Nord"],
  ["south-america", "Amérique du Sud"],
  ["central-asia", "Asie centrale"],
  ["southeast-asia", "Asie du Sud-Est"],
  ["australia", "Australie"],
  ["borneo", "Bornéo"],
  ["brazil", "Brésil"],
  ["chile", "Chili"],
  ["china", "Chine"],
  ["cuba-florida", "Cuba et Floride"],
  ["namib-desert", "Désert du Namib"],
  ["europe", "Europe"],
  ["horticultural-hybrid", "Hybride horticole"],
  ["socotra-island", "Île de Socotra"],
  ["india", "Inde"],
  ["japan", "Japon"],
  ["madagascar", "Madagascar"],
  ["mediterranean", "Méditerranée"],
  ["mexico", "Mexique"],
  ["horticultural", "Origine horticole"],
  ["arabian-peninsula", "Péninsule arabique"],
  ["middle-east", "Proche-Orient"],
  ["tropical-worldwide", "Régions tropicales"],
  ["sumatra", "Sumatra"],
  ["taiwan", "Taïwan"],
];

// Renvoie la liste augmentée de la valeur courante si celle-ci n'y figure pas.
// Évite qu'une origine inconnue (saisie dans Sanity, clé renommée) soit
// silencieusement remise à vide puis effacée à l'enregistrement.
export function withCurrentOrigin(value) {
  if (!value || ORIGINS.some(([key]) => key === value)) return ORIGINS;
  return [...ORIGINS, [value, `${value} — hors liste`]];
}