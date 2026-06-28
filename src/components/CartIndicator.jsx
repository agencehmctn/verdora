"use client";

import { Link } from "@/i18n/navigation";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

// Icône panier + badge compteur, à placer dans la Navbar (desktop & mobile).
// `variant` : "light" (sur fond sombre) ou "dark" (sur fond clair).
export default function CartIndicator({ variant = "dark", className = "" }) {
  const { count } = useCart();
  const color =
    variant === "light"
      ? "text-white hover:text-white/70"
      : "text-neutral-700 hover:text-primary";

  return (
    <Link
      href="/cart"
      aria-label={`Panier (${count})`}
      className={`relative w-9 h-9 flex items-center justify-center transition-colors duration-500 ${color} ${className}`}
    >
      <ShoppingBag size={18} />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 bg-on-tertiary-container text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
          {count}
        </span>
      )}
    </Link>
  );
}
