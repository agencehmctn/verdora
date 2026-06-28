"use client";

// app/providers.jsx
// Enveloppe l'app avec le SessionProvider de NextAuth, pour que
// useSession() fonctionne côté client.
//
// À brancher dans ton app/[locale]/layout.jsx, au même niveau que tes
// autres providers (FavoritesProvider, CartProvider) :
//
//   import AuthProvider from "@/app/providers";
//   <AuthProvider>
//     <FavoritesProvider>
//       <CartProvider>{children}</CartProvider>
//     </FavoritesProvider>
//   </AuthProvider>

import { SessionProvider } from "next-auth/react";

export default function AuthProvider({ children }) {
  return <SessionProvider>{children}</SessionProvider>;
}
