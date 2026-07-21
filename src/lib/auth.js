// lib/auth.js
// Configuration NextAuth (v4) : login email/mot de passe (pro) +
// connexions sociales Google / Facebook (membres communauté).
//
// Sécurité (inchangée pour le pro) :
//  • Mots de passe jamais en clair : compare bcrypt contre passwordHash.
//  • Session porte role (admin / nursery / member) + accountId.
//  • Compare bidon anti-énumération conservé.
//
// Social (nouveau) :
//  • Une première connexion Google/Facebook crée un `account` Sanity
//    avec role "member" (upsert par email). Les connexions suivantes le
//    retrouvent. Un member a un accountId (pour lier ses posts) mais
//    AUCUN accès au dashboard pro — les gardes existantes le renvoient.
//  • On ne touche jamais aux comptes admin/nursery : si un email social
//    correspond déjà à un compte pro, on NE downgrade PAS son rôle.
//
// Correctif Facebook (email) :
//  • Le scope `email public_profile` est demandé explicitement, sinon
//    Graph API renvoie « Invalid Scopes: email ».
//  • Le bloc `userinfo` force les champs id/name/email/picture, car
//    Facebook ne remonte pas l'email par défaut — sans lui, le callback
//    signIn ci-dessous refuserait la connexion (return false si !email).

import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import bcrypt from "bcryptjs";
import { sanityRead, sanityWrite } from "./sanity";

// Retrouve un compte par email (lecture fraîche via sanityRead).
async function findAccountByEmail(email) {
  if (!email) return null;
  return sanityRead.fetch(
    `*[_type == "account" && email == $email][0]{
      _id, email, role, displayName, image
    }`,
    { email: email.toLowerCase().trim() }
  );
}

export const authOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Email et mot de passe",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.toLowerCase().trim();

        const account = await sanityRead.fetch(
          `*[_type == "account" && email == $email][0]{
            _id, email, role, displayName, passwordHash
          }`,
          { email }
        );

        if (!account?.passwordHash) {
          await bcrypt.compare(
            credentials.password,
            "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva"
          );
          return null;
        }

        const ok = await bcrypt.compare(
          credentials.password,
          account.passwordHash
        );
        if (!ok) return null;

        return {
          id: account._id,
          email: account.email,
          name: account.displayName,
          role: account.role,
        };
      },
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      // On force la sélection de compte pour éviter la connexion muette.
      authorization: { params: { prompt: "select_account" } },
    }),

    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
      // Scope explicite : corrige « Invalid Scopes: email ».
      authorization: {
        params: { scope: "email public_profile" },
      },
      // Facebook ne renvoie pas l'email par défaut → on le demande.
      userinfo: {
        url: "https://graph.facebook.com/me",
        params: { fields: "id,name,email,picture{url}" },
      },
      // On normalise le profil pour garantir un `email` exploitable.
      profile(profile) {
        return {
          id: profile.id,
          name: profile.name,
          email: profile.email,
          image: profile.picture?.data?.url ?? null,
        };
      },
    }),
  ],

  callbacks: {
    // Connexions sociales : on garantit qu'un `account` existe.
    // Credentials : rien à faire ici (authorize a déjà tout validé).
    async signIn({ account, profile, user }) {
      if (!account || account.provider === "credentials") return true;

      const email = (user?.email || profile?.email || "").toLowerCase().trim();
      // Sans email vérifiable, on refuse : on ne peut pas rattacher le compte.
      if (!email) return false;

      const existing = await findAccountByEmail(email);

      // Compte déjà présent (member OU pro) → on le laisse tel quel.
      // Important : on ne downgrade jamais un admin/nursery en member.
      if (existing) return true;

      // Première connexion sociale → création d'un compte member.
      try {
        await sanityWrite.create({
          _type: "account",
          email,
          role: "member",
          displayName: user?.name || profile?.name || "Membre Verdora",
          image: user?.image || null,
          provider: account.provider,
          createdAt: new Date().toISOString(),
        });
      } catch {
        // Si la création échoue (course, doublon), on ne bloque pas la
        // connexion : le jwt retentera de résoudre le compte par email.
      }
      return true;
    },

    async jwt({ token, user, account, trigger, session }) {
      // Connexion credentials : user porte déjà role + id.
      if (user && account?.provider === "credentials") {
        token.role = user.role;
        token.accountId = user.id;
        return token;
      }

      // Connexion sociale (ou refresh) : on résout role + accountId
      // depuis Sanity via l'email du token.
      if (!token.accountId && token.email) {
        const acc = await findAccountByEmail(token.email);
        if (acc) {
          token.role = acc.role;
          token.accountId = acc._id;
          // Amorce le nom/avatar dans le token au premier passage.
          if (acc.displayName) token.name = acc.displayName;
          if (acc.image !== undefined) token.picture = acc.image;
        } else {
          // Compte pas encore propagé : rôle member par défaut, sans id.
          token.role = token.role || "member";
        }
      }

      // Rafraîchissement déclenché par update() côté client
      // (après édition du profil dans l'espace perso).
      if (trigger === "update" && session) {
        if (session.name) token.name = session.name;
        if (session.image !== undefined) token.picture = session.image;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role;
        session.user.accountId = token.accountId;
        // Remonter le nom/avatar (mis à jour via update() ou au login).
        if (token.name) session.user.name = token.name;
        if (token.picture !== undefined) session.user.image = token.picture;
      }
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};