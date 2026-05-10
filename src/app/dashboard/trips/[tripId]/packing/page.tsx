import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { PackingClient } from "./packing-client";

export default async function PackingPage({ params }: { params: Promise<{ tripId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { tripId } = await params;

  const trip = await prisma.trip.findUnique({
    where: { id: tripId, userId: session.user.id },
    include: { packingItems: { orderBy: { category: "asc" } } },
  });

  if (!trip) notFound();
  return <PackingClient trip={JSON.parse(JSON.stringify(trip))} />;
}
