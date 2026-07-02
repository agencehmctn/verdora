// src/app/[locale]/dashboard/commandes/page.jsx
// Affichage amélioré : bloc "client" (fond teinté) distinct du
// bloc "contenu de la commande". Statut + actions + pagination.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, Phone, MapPin, Package, Store, User, ChevronLeft, ChevronRight } from "lucide-react";
import DeleteOrderButton from "./DeleteOrderButton";
import OrderStatusButtons from "./OrderStatusButtons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Commandes reçues" };

const PER_PAGE = 10;

function normalizeStatus(s) {
  if (s === "traitee" || s === "traitée") return "livree";
  if (s === "nouvelle") return "recue";
  if (s === "annulée") return "annulee";
  return s || "recue";
}

const STATUS_LABEL = { recue: "Reçue", livree: "Livrée", annulee: "Annulée" };
const STATUS_STYLE = {
  recue: "bg-amber-50 text-amber-700 border-amber-200",
  livree: "bg-green-50 text-green-700 border-green-200",
  annulee: "bg-red-50 text-red-700 border-red-200",
};
// Barre latérale colorée de la carte selon le statut.
const CARD_ACCENT = {
  recue: "border-s-amber-300",
  livree: "border-s-green-300",
  annulee: "border-s-red-300",
};

export default async function CommandesPage({ params, searchParams }) {
  const { locale } = await params;
  const sp = await searchParams;
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect(`/${locale}/login?callbackUrl=/dashboard/commandes`);
  }

  const isAdmin = session.user.role === "admin";
  const accountId = session.user.accountId;

  const page = Math.max(1, parseInt(sp?.page || "1", 10));
  const start = (page - 1) * PER_PAGE;
  const end = start + PER_PAGE;

  const projection = `{
    _id, customerName, phone, address, note, total, status, createdAt,
    items,
    "nurseryName": nursery->name
  }`;

  const baseFilter = isAdmin
    ? `_type == "order"`
    : `_type == "order" && nursery->owner._ref == $accountId`;

  const { total, orders } = await sanityReadFresh.fetch(
    `{
      "total": count(*[${baseFilter}]),
      "orders": *[${baseFilter}] | order(createdAt desc)[$start...$end] ${projection}
    }`,
    { accountId, start, end }
  );

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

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
            {total} commande{total > 1 ? "s" : ""}
            {isAdmin ? " au total." : " pour votre pépinière."}
          </p>
        </header>

        {total === 0 ? (
          <p className="text-on-surface-variant py-12">
            Aucune commande pour le moment.
          </p>
        ) : (
          <div className="flex flex-col gap-5">
            {orders.map((o) => {
              const status = normalizeStatus(o.status);
              return (
                <div
                  key={o._id}
                  className={`bg-white border border-outline-variant border-s-4 ${CARD_ACCENT[status]} rounded-xl overflow-hidden`}
                >
                  {/* ── Bloc CLIENT : fond légèrement teinté ── */}
                  <div className="bg-surface-container-low/60 px-6 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary shrink-0">
                            <User size={15} />
                          </span>
                          <h2 className="font-headline-md text-[1.15rem] font-light text-primary truncate">
                            {o.customerName}
                          </h2>
                          <span
                            className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full border ${STATUS_STYLE[status]}`}
                          >
                            {STATUS_LABEL[status]}
                          </span>
                        </div>

                        {/* Contact */}
                        <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2.5 ms-10 text-sm text-on-surface-variant">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone size={13} className="text-secondary" />
                            {o.phone}
                          </span>
                          {o.address && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin size={13} className="text-secondary" />
                              {o.address}
                            </span>
                          )}
                        </div>

                        {isAdmin && (
                          <p className="flex items-center gap-1.5 text-sm text-secondary mt-1.5 ms-10">
                            <Store size={13} />
                            {o.nurseryName || "Pépinière supprimée"}
                          </p>
                        )}
                      </div>

                      <div className="text-end shrink-0">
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

                    {/* Note éventuelle */}
                    {o.note && (
                      <p className="text-sm text-on-surface-variant/80 italic mt-3 ms-10">
                        « {o.note} »
                      </p>
                    )}
                  </div>

                  {/* ── Bloc CONTENU : fond blanc ── */}
                  <div className="px-6 py-4">
                    <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-secondary mb-2.5">
                      <Package size={13} />
                      Contenu de la commande
                    </p>
                    <ul className="space-y-1.5 text-sm text-on-surface-variant">
                      {o.items?.map((it, i) => (
                        <li
                          key={i}
                          className="flex justify-between gap-4 py-1 border-b border-outline-variant/30 last:border-0"
                        >
                          <span>
                            <span className="text-primary font-medium">
                              {it.qty}×
                            </span>{" "}
                            {it.name} {it.size ? `(${it.size})` : ""}
                          </span>
                          <span className="text-primary whitespace-nowrap">
                            {it.price * it.qty} DT
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Actions */}
                    {!isAdmin && (
                      <OrderStatusButtons orderId={o._id} status={status} />
                    )}
                    {isAdmin && (
                      <DeleteOrderButton
                        orderId={o._id}
                        customerName={o.customerName}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-8">
            {page > 1 ? (
              <Link
                href={`/dashboard/commandes?page=${page - 1}`}
                className="inline-flex items-center gap-1 px-3 py-2 text-sm text-on-surface-variant hover:text-primary transition"
              >
                <ChevronLeft size={16} className="rtl:rotate-180" /> Précédent
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-2 text-sm text-on-surface-variant/40">
                <ChevronLeft size={16} className="rtl:rotate-180" /> Précédent
              </span>
            )}
            <span className="text-sm text-on-surface-variant">
              Page {page} / {totalPages}
            </span>
            {page < totalPages ? (
              <Link
                href={`/dashboard/commandes?page=${page + 1}`}
                className="inline-flex items-center gap-1 px-3 py-2 text-sm text-on-surface-variant hover:text-primary transition"
              >
                Suivant <ChevronRight size={16} className="rtl:rotate-180" />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-2 text-sm text-on-surface-variant/40">
                Suivant <ChevronRight size={16} className="rtl:rotate-180" />
              </span>
            )}
          </div>
        )}
      </div>
    </main>
  );
}