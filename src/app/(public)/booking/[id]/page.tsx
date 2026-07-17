import { notFound } from "next/navigation";
import { getChefById } from "@/lib/mock-data";
import { BookingWizard } from "@/components/booking/booking-wizard";

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chef = getChefById(id);
  if (!chef) notFound();
  return <BookingWizard chef={chef} />;
}
