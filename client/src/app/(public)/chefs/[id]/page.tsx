import { notFound } from "next/navigation";
import { CHEFS, getChefById } from "@/lib/mock-data";
import { ChefDetail } from "@/components/chefs/chef-detail";

export function generateStaticParams() {
  return CHEFS.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chef = getChefById(id);
  if (!chef) return { title: "Chef not found" };
  return {
    title: `${chef.name} — ${chef.specialization}`,
    description: chef.bio,
  };
}

export default async function ChefDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chef = getChefById(id);
  if (!chef) notFound();
  return <ChefDetail chef={chef} />;
}
