import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Clean existing data
  await prisma.sharedTrip.deleteMany();
  await prisma.note.deleteMany();
  await prisma.packingItem.deleteMany();
  await prisma.budgetItem.deleteMany();
  await prisma.tripActivity.deleteMany();
  await prisma.tripStop.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.city.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // ─── Demo User ──────────────────────────────────
  const hashedPassword = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.create({
    data: {
      name: "Arjun Mehta",
      email: "arjun@traveloop.com",
      password: hashedPassword,
    },
  });
  console.log("✅ Demo user created");

  // ─── Cities ─────────────────────────────────────
  const cities = await Promise.all([
    prisma.city.create({ data: { name: "Mumbai", country: "India", countryCode: "IN", latitude: 19.076, longitude: 72.8777, costIndex: 4, popularity: 5, imageUrl: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Delhi", country: "India", countryCode: "IN", latitude: 28.6139, longitude: 77.209, costIndex: 3, popularity: 5, imageUrl: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Goa", country: "India", countryCode: "IN", latitude: 15.2993, longitude: 74.124, costIndex: 3, popularity: 5, imageUrl: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Jaipur", country: "India", countryCode: "IN", latitude: 26.9124, longitude: 75.7873, costIndex: 2, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Udaipur", country: "India", countryCode: "IN", latitude: 24.5854, longitude: 73.7125, costIndex: 3, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Varanasi", country: "India", countryCode: "IN", latitude: 25.3176, longitude: 82.9739, costIndex: 2, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1561361058-c24cecae35ca?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Kerala", country: "India", countryCode: "IN", latitude: 10.8505, longitude: 76.2711, costIndex: 3, popularity: 5, imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Manali", country: "India", countryCode: "IN", latitude: 32.2396, longitude: 77.1887, costIndex: 3, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Rishikesh", country: "India", countryCode: "IN", latitude: 30.0869, longitude: 78.2676, costIndex: 2, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1600298882525-1ac26d10b56d?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Agra", country: "India", countryCode: "IN", latitude: 27.1767, longitude: 78.0081, costIndex: 2, popularity: 5, imageUrl: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Bangalore", country: "India", countryCode: "IN", latitude: 12.9716, longitude: 77.5946, costIndex: 3, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Kolkata", country: "India", countryCode: "IN", latitude: 22.5726, longitude: 88.3639, costIndex: 2, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1558431382-27e303142255?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Chennai", country: "India", countryCode: "IN", latitude: 13.0827, longitude: 80.2707, costIndex: 3, popularity: 3, imageUrl: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Hyderabad", country: "India", countryCode: "IN", latitude: 17.385, longitude: 78.4867, costIndex: 3, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1572638319885-a2e7ed407a-bde2?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Leh Ladakh", country: "India", countryCode: "IN", latitude: 34.1526, longitude: 77.5771, costIndex: 4, popularity: 5, imageUrl: "https://images.unsplash.com/photo-1626015365107-75aaee7d2e6e?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Shimla", country: "India", countryCode: "IN", latitude: 31.1048, longitude: 77.1734, costIndex: 3, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1597074866923-dc0589150458?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Darjeeling", country: "India", countryCode: "IN", latitude: 27.0360, longitude: 88.2627, costIndex: 2, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1622308644420-b20142dc993c?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Pondicherry", country: "India", countryCode: "IN", latitude: 11.9416, longitude: 79.8083, costIndex: 2, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Amritsar", country: "India", countryCode: "IN", latitude: 31.6340, longitude: 74.8723, costIndex: 2, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1609947017136-9daf32f5e989?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Mysore", country: "India", countryCode: "IN", latitude: 12.2958, longitude: 76.6394, costIndex: 2, popularity: 3, imageUrl: "https://images.unsplash.com/photo-1600850056064-a8b380df8395?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Jodhpur", country: "India", countryCode: "IN", latitude: 26.2389, longitude: 73.0243, costIndex: 2, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800", timezone: "Asia/Kolkata" } }),
    prisma.city.create({ data: { name: "Andaman Islands", country: "India", countryCode: "IN", latitude: 11.7401, longitude: 92.6586, costIndex: 4, popularity: 4, imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800", timezone: "Asia/Kolkata" } }),
  ]);
  console.log(`✅ ${cities.length} cities created`);

  // City lookup helper
  const cityMap: Record<string, string> = {};
  cities.forEach((c) => { cityMap[c.name] = c.id; });

  // ─── Activities ─────────────────────────────────
  const activityData = [
    // Mumbai
    { name: "Gateway of India Visit", category: "SIGHTSEEING", costEstimate: 0, duration: 60, cityId: cityMap["Mumbai"] },
    { name: "Marine Drive Walk", category: "SIGHTSEEING", costEstimate: 0, duration: 90, cityId: cityMap["Mumbai"] },
    { name: "Street Food Tour - Chowpatty", category: "FOOD", costEstimate: 500, duration: 120, cityId: cityMap["Mumbai"] },
    // Delhi
    { name: "Red Fort Tour", category: "CULTURE", costEstimate: 250, duration: 120, cityId: cityMap["Delhi"] },
    { name: "Chandni Chowk Food Walk", category: "FOOD", costEstimate: 800, duration: 150, cityId: cityMap["Delhi"] },
    { name: "Qutub Minar Visit", category: "SIGHTSEEING", costEstimate: 200, duration: 90, cityId: cityMap["Delhi"] },
    // Goa
    { name: "Baga Beach Day", category: "RELAXATION", costEstimate: 500, duration: 240, cityId: cityMap["Goa"] },
    { name: "Old Goa Churches Tour", category: "CULTURE", costEstimate: 300, duration: 180, cityId: cityMap["Goa"] },
    { name: "Scuba Diving", category: "ADVENTURE", costEstimate: 3500, duration: 180, cityId: cityMap["Goa"] },
    { name: "Night Market Shopping", category: "SHOPPING", costEstimate: 2000, duration: 150, cityId: cityMap["Goa"] },
    { name: "Sunset Cruise", category: "RELAXATION", costEstimate: 1500, duration: 120, cityId: cityMap["Goa"] },
    // Jaipur
    { name: "Amber Fort Tour", category: "CULTURE", costEstimate: 500, duration: 180, cityId: cityMap["Jaipur"] },
    { name: "Hawa Mahal Photography", category: "SIGHTSEEING", costEstimate: 100, duration: 60, cityId: cityMap["Jaipur"] },
    { name: "Jaipur Bazaar Shopping", category: "SHOPPING", costEstimate: 3000, duration: 180, cityId: cityMap["Jaipur"] },
    { name: "Dal Baati Churma Dinner", category: "FOOD", costEstimate: 600, duration: 90, cityId: cityMap["Jaipur"] },
    // Udaipur
    { name: "Lake Pichola Boat Ride", category: "SIGHTSEEING", costEstimate: 800, duration: 90, cityId: cityMap["Udaipur"] },
    { name: "City Palace Tour", category: "CULTURE", costEstimate: 400, duration: 150, cityId: cityMap["Udaipur"] },
    { name: "Rooftop Dinner at Lake View", category: "FOOD", costEstimate: 1500, duration: 120, cityId: cityMap["Udaipur"] },
    // Varanasi
    { name: "Ganga Aarti at Dashashwamedh", category: "CULTURE", costEstimate: 0, duration: 90, cityId: cityMap["Varanasi"] },
    { name: "Boat Ride at Sunrise", category: "SIGHTSEEING", costEstimate: 300, duration: 90, cityId: cityMap["Varanasi"] },
    { name: "Kashi Vishwanath Temple", category: "CULTURE", costEstimate: 0, duration: 60, cityId: cityMap["Varanasi"] },
    { name: "Banarasi Silk Shopping", category: "SHOPPING", costEstimate: 5000, duration: 120, cityId: cityMap["Varanasi"] },
    // Manali
    { name: "Rohtang Pass Excursion", category: "ADVENTURE", costEstimate: 2000, duration: 480, cityId: cityMap["Manali"] },
    { name: "Solang Valley Paragliding", category: "ADVENTURE", costEstimate: 2500, duration: 120, cityId: cityMap["Manali"] },
    { name: "Old Manali Café Hopping", category: "FOOD", costEstimate: 800, duration: 180, cityId: cityMap["Manali"] },
    { name: "Hadimba Temple Visit", category: "CULTURE", costEstimate: 0, duration: 60, cityId: cityMap["Manali"] },
    // Rishikesh
    { name: "River Rafting", category: "ADVENTURE", costEstimate: 1500, duration: 180, cityId: cityMap["Rishikesh"] },
    { name: "Bungee Jumping", category: "ADVENTURE", costEstimate: 3500, duration: 60, cityId: cityMap["Rishikesh"] },
    { name: "Beatles Ashram Visit", category: "CULTURE", costEstimate: 600, duration: 90, cityId: cityMap["Rishikesh"] },
    { name: "Yoga Session", category: "RELAXATION", costEstimate: 500, duration: 90, cityId: cityMap["Rishikesh"] },
    // Agra
    { name: "Taj Mahal at Sunrise", category: "SIGHTSEEING", costEstimate: 1100, duration: 180, cityId: cityMap["Agra"] },
    { name: "Agra Fort Tour", category: "CULTURE", costEstimate: 400, duration: 120, cityId: cityMap["Agra"] },
    { name: "Petha Tasting", category: "FOOD", costEstimate: 200, duration: 45, cityId: cityMap["Agra"] },
    // Bangalore
    { name: "Lalbagh Botanical Garden", category: "SIGHTSEEING", costEstimate: 50, duration: 120, cityId: cityMap["Bangalore"] },
    { name: "Microbrewery Hopping", category: "NIGHTLIFE", costEstimate: 2000, duration: 180, cityId: cityMap["Bangalore"] },
    { name: "Nandi Hills Sunrise", category: "ADVENTURE", costEstimate: 500, duration: 300, cityId: cityMap["Bangalore"] },
    // Kerala
    { name: "Alleppey Houseboat Stay", category: "ACCOMMODATION", costEstimate: 6000, duration: 1440, cityId: cityMap["Kerala"] },
    { name: "Munnar Tea Plantation Tour", category: "SIGHTSEEING", costEstimate: 500, duration: 240, cityId: cityMap["Kerala"] },
    { name: "Ayurvedic Spa Session", category: "RELAXATION", costEstimate: 3000, duration: 120, cityId: cityMap["Kerala"] },
    { name: "Kerala Sadhya Meal", category: "FOOD", costEstimate: 400, duration: 60, cityId: cityMap["Kerala"] },
    // Kolkata
    { name: "Victoria Memorial Tour", category: "CULTURE", costEstimate: 200, duration: 120, cityId: cityMap["Kolkata"] },
    { name: "Park Street Food Walk", category: "FOOD", costEstimate: 600, duration: 120, cityId: cityMap["Kolkata"] },
    { name: "Howrah Bridge Photography", category: "SIGHTSEEING", costEstimate: 0, duration: 60, cityId: cityMap["Kolkata"] },
    // Leh Ladakh
    { name: "Pangong Lake Visit", category: "SIGHTSEEING", costEstimate: 3000, duration: 600, cityId: cityMap["Leh Ladakh"] },
    { name: "Nubra Valley Camp", category: "ADVENTURE", costEstimate: 4000, duration: 1440, cityId: cityMap["Leh Ladakh"] },
    { name: "Khardung La Pass Drive", category: "ADVENTURE", costEstimate: 2000, duration: 300, cityId: cityMap["Leh Ladakh"] },
    { name: "Monastery Tour", category: "CULTURE", costEstimate: 500, duration: 240, cityId: cityMap["Leh Ladakh"] },
    // Shimla
    { name: "Mall Road Walk", category: "SIGHTSEEING", costEstimate: 0, duration: 120, cityId: cityMap["Shimla"] },
    { name: "Toy Train Ride", category: "TRANSPORT", costEstimate: 800, duration: 300, cityId: cityMap["Shimla"] },
    { name: "Kufri Snow Adventure", category: "ADVENTURE", costEstimate: 1500, duration: 240, cityId: cityMap["Shimla"] },
    // Pondicherry
    { name: "Promenade Beach Walk", category: "RELAXATION", costEstimate: 0, duration: 90, cityId: cityMap["Pondicherry"] },
    { name: "Auroville Visit", category: "CULTURE", costEstimate: 0, duration: 180, cityId: cityMap["Pondicherry"] },
    { name: "French Quarter Café", category: "FOOD", costEstimate: 600, duration: 90, cityId: cityMap["Pondicherry"] },
    // Amritsar
    { name: "Golden Temple Visit", category: "CULTURE", costEstimate: 0, duration: 180, cityId: cityMap["Amritsar"] },
    { name: "Wagah Border Ceremony", category: "SIGHTSEEING", costEstimate: 0, duration: 180, cityId: cityMap["Amritsar"] },
    { name: "Amritsari Kulcha at Kesar Da Dhaba", category: "FOOD", costEstimate: 300, duration: 60, cityId: cityMap["Amritsar"] },
    // Jodhpur
    { name: "Mehrangarh Fort Tour", category: "CULTURE", costEstimate: 600, duration: 180, cityId: cityMap["Jodhpur"] },
    { name: "Blue City Photography Walk", category: "SIGHTSEEING", costEstimate: 0, duration: 120, cityId: cityMap["Jodhpur"] },
    { name: "Zip-lining at Mehrangarh", category: "ADVENTURE", costEstimate: 1800, duration: 90, cityId: cityMap["Jodhpur"] },
    // Andaman
    { name: "Radhanagar Beach Day", category: "RELAXATION", costEstimate: 0, duration: 300, cityId: cityMap["Andaman Islands"] },
    { name: "Snorkeling at Elephant Beach", category: "ADVENTURE", costEstimate: 2000, duration: 180, cityId: cityMap["Andaman Islands"] },
    { name: "Cellular Jail Light Show", category: "CULTURE", costEstimate: 300, duration: 120, cityId: cityMap["Andaman Islands"] },
    // Generic activities (no city)
    { name: "Train Journey", category: "TRANSPORT", costEstimate: 1500, duration: 480, cityId: null },
    { name: "Flight Transfer", category: "TRANSPORT", costEstimate: 5000, duration: 180, cityId: null },
    { name: "Bus Transfer", category: "TRANSPORT", costEstimate: 800, duration: 360, cityId: null },
    { name: "Hotel Check-in", category: "ACCOMMODATION", costEstimate: 3000, duration: 30, cityId: null },
    { name: "Hostel Check-in", category: "ACCOMMODATION", costEstimate: 800, duration: 30, cityId: null },
  ];

  for (const a of activityData) {
    await prisma.activity.create({
      data: {
        name: a.name,
        category: a.category as any,
        costEstimate: a.costEstimate,
        duration: a.duration,
        cityId: a.cityId || undefined,
      },
    });
  }
  console.log(`✅ ${activityData.length} activities created`);

  // ─── Demo Trip ──────────────────────────────────
  const trip = await prisma.trip.create({
    data: {
      userId: user.id,
      name: "Western India Explorer",
      description: "A 10-day journey through the vibrant cities and serene landscapes of western India.",
      coverImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200",
      startDate: new Date("2026-06-15"),
      endDate: new Date("2026-06-25"),
      budget: 45000,
      status: "UPCOMING",
    },
  });

  // Add stops
  const stop1 = await prisma.tripStop.create({
    data: { tripId: trip.id, cityId: cityMap["Mumbai"], order: 0, startDate: new Date("2026-06-15"), endDate: new Date("2026-06-17") },
  });
  const stop2 = await prisma.tripStop.create({
    data: { tripId: trip.id, cityId: cityMap["Goa"], order: 1, startDate: new Date("2026-06-18"), endDate: new Date("2026-06-21") },
  });
  const stop3 = await prisma.tripStop.create({
    data: { tripId: trip.id, cityId: cityMap["Udaipur"], order: 2, startDate: new Date("2026-06-22"), endDate: new Date("2026-06-25") },
  });

  // Add budget items
  await prisma.budgetItem.createMany({
    data: [
      { tripId: trip.id, category: "TRANSPORT", label: "Mumbai-Goa Flight", amount: 4500, date: new Date("2026-06-17") },
      { tripId: trip.id, category: "TRANSPORT", label: "Goa-Udaipur Flight", amount: 5500, date: new Date("2026-06-21") },
      { tripId: trip.id, category: "ACCOMMODATION", label: "Mumbai Hotel (2 nights)", amount: 6000 },
      { tripId: trip.id, category: "ACCOMMODATION", label: "Goa Resort (3 nights)", amount: 9000 },
      { tripId: trip.id, category: "ACCOMMODATION", label: "Udaipur Heritage Hotel (3 nights)", amount: 7500 },
      { tripId: trip.id, category: "MEALS", label: "Daily food budget", amount: 5000 },
    ],
  });

  // Add packing items
  const packingData = [
    { category: "CLOTHING", items: ["T-Shirts (5)", "Shorts (3)", "Swimwear", "Light Jacket", "Underwear (7)", "Socks (5)"] },
    { category: "TOILETRIES", items: ["Toothbrush", "Toothpaste", "Sunscreen SPF 50", "Shampoo", "Deodorant"] },
    { category: "ELECTRONICS", items: ["Phone Charger", "Power Bank", "Camera", "Earphones"] },
    { category: "DOCUMENTS", items: ["Aadhar Card", "Flight Tickets", "Hotel Bookings", "Cash + Cards"] },
    { category: "MEDICINES", items: ["Pain Relievers", "Band-Aids", "Motion Sickness Pills", "Antacids"] },
    { category: "ACCESSORIES", items: ["Sunglasses", "Hat/Cap", "Water Bottle", "Backpack"] },
  ];

  for (const cat of packingData) {
    for (const item of cat.items) {
      await prisma.packingItem.create({
        data: { tripId: trip.id, name: item, category: cat.category as any, packed: false },
      });
    }
  }

  // Add notes
  await prisma.note.create({
    data: {
      tripId: trip.id,
      userId: user.id,
      title: "Pre-trip Checklist",
      content: "1. Confirm all hotel bookings\n2. Download offline maps for Goa and Udaipur\n3. Check weather forecast\n4. Arrange airport pickup in Mumbai",
      day: null,
    },
  });
  await prisma.note.create({
    data: {
      tripId: trip.id,
      userId: user.id,
      title: "Goa Restaurant Recommendations",
      content: "• Baba Au Rhum - French Quarter\n• Gunpowder - Assagao\n• Fisherman's Wharf - Cavelossim\n• Vinayak Family Restaurant - Mapusa (local favorite)",
      day: 4,
    },
  });

  console.log("✅ Demo trip with stops, budget, packing, and notes created");
  console.log("\n🎉 Seed completed!");
  console.log("📧 Demo login: arjun@traveloop.com / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
