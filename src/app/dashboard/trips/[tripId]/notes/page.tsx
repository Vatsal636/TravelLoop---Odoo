import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { NotesClient } from "./notes-client";

export default async function NotesPage({ params }: { params: Promise<{ tripId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { tripId } = await params;

  const trip = await prisma.trip.findUnique({
    where: { id: tripId, userId: session.user.id },
    include: { notes: { orderBy: { createdAt: "desc" } } },
  });

  if (!trip) notFound();
  return <NotesClient trip={JSON.parse(JSON.stringify(trip))} />;
}
