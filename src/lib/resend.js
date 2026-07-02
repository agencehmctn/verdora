// src/lib/resend.js
// Client Resend partagé, côté serveur uniquement.
// Nécessite RESEND_API_KEY dans .env.local

import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

// Adresse d'expédition. Doit appartenir à un domaine VÉRIFIÉ dans Resend.
// Tant que ton domaine n'est pas vérifié, tu peux tester avec
// "onboarding@resend.dev" (uniquement vers ta propre adresse).
export const FROM_EMAIL = "Verdora <onboarding@resend.dev>";