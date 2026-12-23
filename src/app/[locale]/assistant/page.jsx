import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PlantDoctor from "@/components/PlantDoctor";
import { setRequestLocale } from "next-intl/server";
export const metadata = {
  title: "Assistant",
};
export default async function AssistantPage({ params }) {
  setRequestLocale((await params).locale);

  return (
    <>
      <Navbar />
      <main>
        <PlantDoctor />
      </main>
      <Footer />
    </>
  );
}
