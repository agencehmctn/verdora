// app/[locale]/rare/page.jsx
// L'ancienne URL /rare est conservée uniquement pour rediriger : les liens
// déjà partagés ou indexés continuent de fonctionner.
// Ce dossier ne doit plus contenir que ce fichier — RareClient.jsx a été
// déplacé dans app/[locale]/collection/rare/.

import { permanentRedirect } from "next/navigation";

export default async function LegacyRarePage({ params }) {
  const { locale } = await params;
  permanentRedirect(`/${locale}/collection/rare`);
}