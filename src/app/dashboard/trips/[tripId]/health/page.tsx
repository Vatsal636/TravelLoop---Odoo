import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { HealthClient } from "./health-client";

export default async function HealthPage({ params }: { params: Promise<{ tripId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { tripId } = await params;

  const trip = await prisma.trip.findUnique({
    where: { id: tripId, userId: session.user.id },
    include: {
      stops: { include: { city: true, tripActivities: { include: { activity: true } } } },
      budgetItems: true,
      packingItems: true,
      notes: true,
      sharedTrip: true,
    },
  });

  if (!trip) notFound();
  return <HealthClient trip={JSON.parse(JSON.stringify(trip))} />;
}
