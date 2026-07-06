// src/app/[locale]/dashboard/pepinieres/page.jsx
// Admin : liste de toutes les pépinières + suppression. Lecture fraîche.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, MapPin, Truck, Store } from "lucide-react";
import DeleteNurseryButton from "./DeleteNurseryButton";
import ResetPasswordButton from "./ResetPasswordButton";
export const dynamic = "force-dynamic";
export const metadata = { title: "Pépinières" };

export default async function PepinieresPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) redirect(`/${locale}/login?callbackUrl=/dashboard/pepinieres`);
  if (session.user.role !== "admin") redirect(`/${locale}/dashboard`);

  const nurseries = await sanityReadFresh.fetch(
    `*[_type == "nursery"] | order(name asc){
      _id,
      name,
      governorate,
      city,
      delivery,
      "ownerEmail": owner->email,
      "offerCount": count(*[_type == "offer" && references(^._id)])
    }`
  );

  return (
    <main className="min-h-screen bg-background pt-28 pb-24 px-6 md:px-margin-desktop">
      <div className="max-w-container-max mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" aria-hidden="true" />
          Retour au tableau de bord
        </Link>

        <header className="mb-10">
          <h1 className="font-display-lg text-[1.8rem] md:text-[2.2rem] font-light text-primary mb-2">
            Pépinières
          </h1>
          <p className="text-on-surface-variant text-body-md">
            {nurseries.length} pépinière{nurseries.length > 1 ? "s" : ""} au total.
          </p>
        </header>

        {nurseries.length === 0 ? (
          <p className="text-on-surface-variant py-12">
            Aucune pépinière pour le moment. Crée un accès depuis la page Comptes.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {nurseries.map((n) => (
              <div key={n._id} className="bg-white border border-outline-variant p-6 flex flex-col">
                <h2 className="font-headline-md text-[1.15rem] font-light text-primary mb-2">
                  {n.name}
                </h2>

                <p className="flex items-center gap-1.5 text-sm text-on-surface-variant mb-1">
                  <MapPin size={13} aria-hidden="true" className="text-secondary" />
                  {n.city ? `${n.city} · ` : ""}
                  {n.governorate || "Gouvernorat non renseigné"}
                </p>

                <p className="flex items-center gap-1.5 text-sm text-on-surface-variant mb-4">
                  {n.delivery ? (
                    <Truck size={13} aria-hidden="true" className="text-on-tertiary-container" />
                  ) : (
                    <Store size={13} aria-hidden="true" className="text-secondary" />
                  )}
                  {n.delivery ? "Livraison" : "Retrait sur place"}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-outline-variant/50 text-[11px] uppercase tracking-[0.12em]">
                  <span className="text-on-surface-variant">
                    {n.offerCount} offre{n.offerCount > 1 ? "s" : ""}
                  </span>
                  <span className="text-secondary truncate max-w-[55%]" title={n.ownerEmail}>
                    {n.ownerEmail || "Sans compte"}
                  </span>
                </div>

               <DeleteNurseryButton nurseryId={n._id} nurseryName={n.name} />
                <ResetPasswordButton nurseryId={n._id} nurseryName={n.name} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}