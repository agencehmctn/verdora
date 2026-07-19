// src/app/api/community/list/route.js
// Pagination publique du mur — renvoie les posts `published` suivants.
// Lecture seule, aucune authentification requise.

import { NextResponse } from "next/server";
import { getCommunityPosts } from "@/lib/community-data";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const offset = Math.max(0, parseInt(searchParams.get("offset") || "0", 10));
  const pageSize = 12;

  try {
    const { posts, hasMore } = await getCommunityPosts(offset, pageSize);
    return NextResponse.json({ posts, hasMore });
  } catch {
    return NextResponse.json({ posts: [], hasMore: false }, { status: 500 });
  }
}