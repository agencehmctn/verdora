// src/app/[locale]/dashboard/ma-pepiniere/page.jsx
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import NurseryForm from "./NurseryForm";
import ChangePasswordForm from "./ChangePasswordForm";
export const dynamic = "force-dynamic";
export const metadata = { title: "Ma pépinière" };

export default async function MaPepinierePage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) redirect(`/${locale}/login?callbackUrl=/dashboard/ma-pepiniere`);

  const accountId = session.user.accountId;
  const isAdmin = session.user.role === "admin";

  const nursery = await sanityReadFresh.fetch(
    `*[_type == "nursery" && owner._ref == $accountId][0]{
      _id, name, nameAr, governorate, city, cityAr,
      description, descriptionAr, whatsapp, phone,
      delivery, deliveryPrice, deliveryNote, deliveryNoteAr, instagram, facebook,
      published,
      "imageUrl": image.asset->url
    }`,
    { accountId }
  );

  if (!nursery) {
    if (isAdmin) redirect(`/${locale}/dashboard`);
    return (
      <main className="min-h-screen bg-background pt-28 pb-24 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-on-surface-variant">
            Aucune pépinière associée à ce compte. Contacte l&apos;administrateur.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background pt-28 pb-24 px-6 md:px-margin-desktop">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" aria-hidden="true" />
          Retour au tableau de bord
        </Link>

        <header className="mb-10">
          <h1 className="font-display-lg text-[1.8rem] md:text-[2.2rem] font-light text-primary mb-2">
            Ma pépinière
          </h1>
          <p className="text-on-surface-variant text-body-md">
            Complète tes informations. Elles apparaissent sur ta fiche publique
            une fois que tu cliques sur Publier.
          </p>
        </header>

        <NurseryForm nursery={nursery} />
        <ChangePasswordForm />
      </div>
    </main>
  );
}