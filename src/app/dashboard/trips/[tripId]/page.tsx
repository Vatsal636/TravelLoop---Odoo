import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { TripDetailClient } from "./trip-detail-client";

export default async function TripDetailPage({ params }: { params: Promise<{ tripId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { tripId } = await params;

  const trip = await prisma.trip.findUnique({
    where: { id: tripId, userId: session.user.id },
    include: {
      stops: {
        include: {
          city: true,
          tripActivities: {
            include: { activity: true },
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
      budgetItems: true,
      packingItems: true,
      notes: true,
      sharedTrip: true,
    },
  });

  if (!trip) notFound();

  const cities = await prisma.city.findMany({ orderBy: { popularity: "desc" } });
  const activities = await prisma.activity.findMany({
    include: { city: true },
    orderBy: { name: "asc" },
  });

  return (
    <TripDetailClient
      trip={JSON.parse(JSON.stringify(trip))}
      cities={JSON.parse(JSON.stringify(cities))}
      activities={JSON.parse(JSON.stringify(activities))}
    />
  );
}
