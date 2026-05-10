import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { BudgetClient } from "./budget-client";

export default async function BudgetPage({ params }: { params: Promise<{ tripId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { tripId } = await params;

  const trip = await prisma.trip.findUnique({
    where: { id: tripId, userId: session.user.id },
    include: {
      budgetItems: { orderBy: { category: "asc" } },
      stops: { include: { tripActivities: { include: { activity: true } }, city: true } },
    },
  });

  if (!trip) notFound();
  return <BudgetClient trip={JSON.parse(JSON.stringify(trip))} />;
}
