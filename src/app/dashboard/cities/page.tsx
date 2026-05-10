import { prisma } from "@/lib/prisma";
import { CitiesClient } from "./cities-client";

export default async function CitiesPage() {
  const cities = await prisma.city.findMany({
    orderBy: { popularity: "desc" },
    include: { _count: { select: { activities: true } } },
  });

  return <CitiesClient cities={JSON.parse(JSON.stringify(cities))} />;
}
