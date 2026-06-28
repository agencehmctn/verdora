// lib/auth.js
// Configuration NextAuth (v4) avec login email + mot de passe.
//
// Sécurité :
//  • Les mots de passe ne sont jamais stockés en clair : on compare
//    le mot de passe saisi au HASH bcrypt stocké dans account.passwordHash.
//  • La session embarque le rôle (admin / nursery) et l'id du compte,
//    pour que les routes serveur puissent décider des droits.
//  • bcrypt fait la comparaison en temps constant (résistant au timing).

import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { sanityRead } from "./sanity";

export const authOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login", // notre page de connexion custom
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

        // On récupère le compte par email.
        const account = await sanityRead.fetch(
          `*[_type == "account" && email == $email][0]{
            _id, email, role, displayName, passwordHash
          }`,
          { email }
        );

        // Compte introuvable OU sans hash → échec.
        // On lance quand même un compare bidon pour ne pas révéler par le
        // temps de réponse si l'email existe (anti-énumération).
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

        // Ce qui est renvoyé ici alimente le token JWT (callback jwt).
        return {
          id: account._id,
          email: account.email,
          name: account.displayName,
          role: account.role,
        };
      },
    }),
  ],
  callbacks: {
    // On copie role + id dans le token à la connexion.
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accountId = user.id;
      }
      return token;
    },
    // On expose role + accountId dans la session côté app.
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role;
        session.user.accountId = token.accountId;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
