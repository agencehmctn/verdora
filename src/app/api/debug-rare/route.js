// app/api/debug-rare/route.js
// Ouvre http://localhost:3000/api/debug-rare — à SUPPRIMER après diagnostic.
import { createClient } from "@sanity/client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? null;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? null;

  const out = {
    env: {
      NEXT_PUBLIC_SANITY_PROJECT_ID: projectId,
      NEXT_PUBLIC_SANITY_DATASET: dataset,
      attendu: { projectId: "rhhe5dbn", dataset: "production" },
      correspond: projectId === "rhhe5dbn" && (dataset ?? "production") === "production",
    },
  };

  if (!projectId) {
    out.verdict = "❌ NEXT_PUBLIC_SANITY_PROJECT_ID absent du .env.local de l'app Next.";
    return Response.json(out, { status: 200 });
  }

  const c = createClient({
    projectId,
    dataset: dataset ?? "production",
    apiVersion: "2024-01-01",
    useCdn: false,
  });

  try {
    out.rare = await c.fetch(
      `*[_type == "plant" && badge == "rare"]{ name, "slug": slug.current, status }`
    );
    out.requeteDeLaPage = await c.fetch(
      `*[_type == "plant" && status != "pending" && badge == "rare"]{ "slug": slug.current }`
    );
    out.totalPlantes = await c.fetch(`count(*[_type == "plant"])`);
    out.verdict =
      out.rare.length === 10
        ? "✅ L'app Next VOIT les données → le problème est le cache Next (§3)."
        : `⚠️ L'app Next ne voit que ${out.rare.length} rare(s) → problème d'env (§2).`;
  } catch (err) {
    out.erreur = { statusCode: err.statusCode ?? null, message: err.message };
    out.verdict = "❌ La requête échoue depuis l'app Next — voir le champ erreur.";
  }

  return Response.json(out, { status: 200 });
}