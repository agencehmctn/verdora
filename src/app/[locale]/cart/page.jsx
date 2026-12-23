import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartView from "@/components/CartView";
import { setRequestLocale } from "next-intl/server";
export const metadata = {
  title: "Panier",
};
export default async function CartPage({ params }) {
  setRequestLocale((await params).locale);

  return (
    <>
      <Navbar />
      <main>
        <CartView />
      </main>
      <Footer />
    </>
  );
}
