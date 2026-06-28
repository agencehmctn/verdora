// app/api/auth/[...nextauth]/route.js
// Le point d'entrée NextAuth (App Router, Next.js 13+).

import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
