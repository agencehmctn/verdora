// src/app/[locale]/dashboard/demandes/page.jsx
// Admin : liste des demandes d'adhésion pépinière. Lecture fraîche.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, MapPin, Phone, Mail, Clock, KeyRound } from "lucide-react";
import JoinRequestActions from "./JoinRequestActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Demandes d'adhésion" };

export default async function DemandesPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) redirect(`/${locale}/login?callbackUrl=/dashboard/demandes`);
  if (session.user.role !== "admin") redirect(`/${locale}/dashboard`);

  const requests = await sanityReadFresh.fetch(
    `*[_type == "joinRequest"] | order(createdAt desc){
      _id, nurseryName, contactName, email, phone,
      governorate, city, message, status, createdAt, tempPassword
    }`
  );

  const pending = requests.filter((r) => r.status === "pending").length;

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
            Demandes d'adhésion
          </h1>
          <p className="text-on-surface-variant text-body-md">
            {pending} en attente · {requests.length} au total.
          </p>
        </header>

        {requests.length === 0 ? (
          <p className="text-on-surface-variant py-12">
            Aucune demande pour le moment.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {requests.map((r) => (
              <div
                key={r._id}
                className="bg-white border border-outline-variant p-6 flex flex-col"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h2 className="font-headline-md text-[1.15rem] font-light text-primary">
                    {r.nurseryName}
                  </h2>
                  <StatusBadge status={r.status} />
                </div>

                {r.contactName && (
                  <p className="text-sm text-on-surface-variant mb-1">
                    {r.contactName}
                  </p>
                )}
                <p className="flex items-center gap-1.5 text-sm text-on-surface-variant mb-1">
                  <Mail size={13} aria-hidden="true" className="text-secondary" />
                  {r.email}
                </p>
                <p className="flex items-center gap-1.5 text-sm text-on-surface-variant mb-1">
                  <Phone size={13} aria-hidden="true" className="text-secondary" />
                  {r.phone}
                </p>
                <p className="flex items-center gap-1.5 text-sm text-on-surface-variant mb-3">
                  <MapPin size={13} aria-hidden="true" className="text-secondary" />
                  {r.city ? `${r.city} · ` : ""}
                  {r.governorate || "—"}
                </p>

                {r.message && (
                  <p className="text-sm text-on-surface-variant/90 bg-surface-container-low p-3 mb-3 leading-relaxed">
                    {r.message}
                  </p>
                )}

                {/* Identifiants générés à l'approbation */}
                {r.status === "approved" && r.tempPassword && (
                  <div className="bg-primary/5 border border-primary/20 p-3 mb-3">
                    <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-primary mb-2">
                      <KeyRound size={13} aria-hidden="true" />
                      Accès créé — à transmettre
                    </p>
                    <dl className="text-sm space-y-1">
                      <div className="flex gap-2">
                        <dt className="text-on-surface-variant/70 w-20 shrink-0">
                          Identifiant
                        </dt>
                        <dd className="text-primary font-medium break-all">
                          {r.email}
                        </dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-on-surface-variant/70 w-20 shrink-0">
                          Mot de passe
                        </dt>
                        <dd className="text-primary font-mono font-medium">
                          {r.tempPassword}
                        </dd>
                      </div>
                    </dl>
                    <p className="text-[11px] text-on-surface-variant/70 mt-2 leading-relaxed">
                      La pépinière pourra le changer depuis « Ma pépinière ».
                    </p>
                  </div>
                )}

                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-on-surface-variant/70 mt-auto pt-3 border-t border-outline-variant/50">
                  <Clock size={12} aria-hidden="true" />
                  {new Date(r.createdAt).toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>

                <JoinRequestActions requestId={r._id} status={r.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function StatusBadge({ status }) {
  const map = {
    pending: { label: "En attente", cls: "text-secondary" },
    approved: { label: "Approuvée", cls: "text-on-tertiary-container" },
    rejected: { label: "Refusée", cls: "text-red-700" },
  };
  const { label, cls } = map[status] || map.pending;
  return (
    <span className={`shrink-0 text-[10px] uppercase tracking-[0.14em] ${cls}`}>
      {label}
    </span>
  );
}