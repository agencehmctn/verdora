import { plants } from "@/lib/collection";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const plant = plants.find((p) => p.id === id);
  return { title: plant ? plant.name : "Verdora" };
}

export default function PlantLayout({ children }) {
  return children;
}