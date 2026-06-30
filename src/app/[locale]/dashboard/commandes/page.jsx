// src/app/[locale]/dashboard/commandes/page.jsx
// Admin : toutes les commandes. Pépinière : uniquement les siennes.
// Lecture fraîche, suppression réservée à l'admin.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, Phone, MapPin, Package, Store } from "lucide-react";
import DeleteOrderButton from "./DeleteOrderButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Commandes reçues" };

export default async function CommandesPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect(`/${locale}/login?callbackUrl=/dashboard/commandes`);
  }

  const isAdmin = session.user.role === "admin";
  const accountId = session.user.accountId;

  // Admin → toutes les commandes. Pépinière → celles de SA pépinière.
  const orders = isAdmin
    ? await sanityReadFresh.fetch(
        `*[_type == "order"] | order(createdAt desc){
          _id, customerName, phone, address, note, total, status, createdAt,
          items,
          "nurseryName": nursery->name
        }`
      )
    : await sanityReadFresh.fetch(
        `*[_type == "order" && nursery->owner._ref == $accountId] | order(createdAt desc){
          _id, customerName, phone, address, note, total, status, createdAt,
          items,
          "nurseryName": nursery->name
        }`,
        { accountId }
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
            {isAdmin ? "Commandes reçues" : "Mes commandes"}
          </h1>
          <p className="text-on-surface-variant text-body-md">
            {orders.length} commande{orders.length > 1 ? "s" : ""}
            {isAdmin ? " au total." : " pour votre pépinière."}
          </p>
        </header>

        {orders.length === 0 ? (
          <p className="text-on-surface-variant py-12">
            Aucune commande pour le moment.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((o) => (
              <div key={o._id} className="bg-white border border-outline-variant p-6">
                {/* En-tête : client + total + date */}
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-headline-md text-[1.15rem] font-light text-primary">
                      {o.customerName}
                    </h2>
                    {/* Le nom de la pépinière n'est utile qu'à l'admin */}
                    {isAdmin && (
                      <p className="flex items-center gap-1.5 text-sm text-secondary mt-0.5">
                        <Store size={13} />
                        {o.nurseryName || "Pépinière supprimée"}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="font-display-lg text-lg text-primary">
                      {o.total} DT
                    </span>
                    <p className="text-[11px] text-on-surface-variant/70 mt-0.5">
                      {new Date(o.createdAt).toLocaleString("fr-FR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>

                {/* Contact */}
                <div className="grid sm:grid-cols-2 gap-2 text-sm text-on-surface-variant mb-4">
                  <p className="flex items-center gap-1.5">
                    <Phone size={13} className="text-secondary" />
                    {o.phone}
                  </p>
                  {o.address && (
                    <p className="flex items-center gap-1.5">
                      <MapPin size={13} className="text-secondary" />
                      {o.address}
                    </p>
                  )}
                </div>

                {/* Note éventuelle */}
                {o.note && (
                  <p className="text-sm text-on-surface-variant/80 italic mb-4">
                    « {o.note} »
                  </p>
                )}

                {/* Articles */}
                <div className="border-t border-outline-variant/50 pt-4">
                  <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-secondary mb-2">
                    <Package size={13} />
                    Articles
                  </p>
                  <ul className="space-y-1 text-sm text-on-surface-variant">
                    {o.items?.map((it, i) => (
                      <li key={i} className="flex justify-between gap-4">
                        <span>
                          {it.qty} × {it.name} {it.size ? `(${it.size})` : ""}
                        </span>
                        <span className="text-primary">{it.price * it.qty} DT</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Suppression : admin uniquement */}
                {isAdmin && (
                  <DeleteOrderButton orderId={o._id} customerName={o.customerName} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}