import { db } from "../src/db/connection";
import { randomUUID } from "crypto";

const categories = [
  { name: "Carpenter", slug: "carpenter", description: "Woodwork and furniture making" },
  { name: "Electrician", slug: "electrician", description: "Electrical installation and repair" },
  { name: "Plumber", slug: "plumber", description: "Plumbing installation and repair" },
  { name: "Painter", slug: "painter", description: "House and interior painting" },
  { name: "Mason", slug: "mason", description: "Masonry and construction work" },
  { name: "Welder", slug: "welder", description: "Metal welding and fabrication" },
  { name: "Mechanic", slug: "mechanic", description: "Vehicle repair and maintenance" },
  { name: "Driver", slug: "driver", description: "Driving services" },
  { name: "Cook", slug: "cook", description: "Cooking and catering services" },
  { name: "Cleaner", slug: "cleaner", description: "Cleaning and housekeeping services" },
  { name: "Gardener", slug: "gardener", description: "Gardening and landscaping" },
  { name: "Tailor", slug: "tailor", description: "Tailoring and clothing alteration" },
  { name: "AC Technician", slug: "ac-technician", description: "Air conditioning repair and installation" },
  { name: "Security Guard", slug: "security-guard", description: "Security services" },
  { name: "Delivery", slug: "delivery", description: "Delivery and courier services" },
];

async function seed() {
  console.log("Seeding categories...");

  for (const category of categories) {
    // Check if category exists
    const existing = await db
      .selectFrom("categories")
      .select(["id"])
      .where("slug", "=", category.slug)
      .executeTakeFirst();

    if (!existing) {
      await db
        .insertInto("categories")
        .values({
          id: randomUUID(),
          name: category.name,
          slug: category.slug,
          description: category.description,
          level: 0,
          sortOrder: categories.indexOf(category),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .execute();
      console.log(`  Created: ${category.name}`);
    } else {
      console.log(`  Skipped (exists): ${category.name}`);
    }
  }

  console.log("Seeding complete!");
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });

