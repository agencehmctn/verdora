import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartView from "@/components/CartView";
export const metadata = {
  title: "Panier",
};
export default function CartPage() {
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
