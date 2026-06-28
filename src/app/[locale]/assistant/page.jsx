import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PlantDoctor from "@/components/PlantDoctor";
export const metadata = {
  title: "Assistant",
};
export default function AssistantPage() {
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
