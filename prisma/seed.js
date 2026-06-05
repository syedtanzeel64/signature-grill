const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Create Admin
  const adminCount = await prisma.admin.count();
  if (adminCount === 0) {
    const hashedPassword = await bcrypt.hash("password123", 12);
    await prisma.admin.create({
      data: {
        username: "admin",
        passwordHash: hashedPassword,
      },
    });
    console.log("Admin created: admin / password123");
  } else {
    console.log("Admin already exists.");
  }

  // 2. Create Settings
  const settingsCount = await prisma.setting.count();
  if (settingsCount === 0) {
    await prisma.setting.create({
      data: {
        id: "site_settings",
        restaurantName: "Signature Grill",
        tagline: "Premium Fast Food Experience",
        contactNumber: "+91 98765 43210",
        email: "hello@signaturegrill.com",
        address: "102 Luxury Boulevard, Gourmet Market, SG 11002",
        heroTitle: "Taste the Real Flavor",
        heroSubtitle: "Experience the pinnacle of culinary indulgence with our chef-crafted gourmet fast food collection.",
        whatsappNumber: "919876543210",
        deliveryCharge: 50.00,
        taxRate: 0.05,
        currency: "₹",
        openingHours: "Mon - Sun: 11:00 AM - 11:30 PM",
        seoTitle: "Signature Grill | Premium Fast Food Restaurant",
        seoDescription: "Signature Grill is a premium, digital-first fast food dining experience serving gourmet burgers, pizzas, momos, shawarma, and more.",
      },
    });
    console.log("Settings created.");
  } else {
    console.log("Settings already exist.");
  }

  // 3. Create Categories
  const categoryCount = await prisma.category.count();
  const defaultCategories = [
    { name: "Burgers", slug: "burgers", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600", sortOrder: 1 },
    { name: "Pizza", slug: "pizza", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600", sortOrder: 2 },
    { name: "Fried Chicken", slug: "fried-chicken", image: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&q=80&w=600", sortOrder: 3 },
    { name: "Momos", slug: "momos", image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=600", sortOrder: 4 },
    { name: "Shawarma", slug: "shawarma", image: "https://images.unsplash.com/photo-1642683215881-c7db0e18583a?auto=format&fit=crop&q=80&w=600", sortOrder: 5 },
    { name: "Pasta", slug: "pasta", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=600", sortOrder: 6 },
    { name: "BBQ & Grill", slug: "bbq-grill", image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600", sortOrder: 7 },
    { name: "Beverages", slug: "beverages", image: "https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&q=80&w=600", sortOrder: 8 },
  ];

  if (categoryCount === 0) {
    for (const cat of defaultCategories) {
      await prisma.category.create({
        data: cat,
      });
    }
    console.log("Categories created.");
  } else {
    console.log("Categories already exist.");
  }

  // 4. Create Kashmiri Testimonials
  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    const testimonials = [
      {
        name: "Fayaz Bhat",
        role: "Srinagar Food Guide",
        rating: 5,
        comment: "The best gourmet burgers in town! The patty is incredibly juicy, and the quality is absolutely premium. Srinagar was missing a place like Signature Grill.",
        initials: "FB"
      },
      {
        name: "Nazima",
        role: "Kashmiri Home Maker",
        rating: 5,
        comment: "My kids absolutely love their thin-crust pizzas and momos. The ordering experience via WhatsApp is extremely seamless, and the food arrives piping hot.",
        initials: "NZ"
      },
      {
        name: "Syed Farah",
        role: "Local Pediatrician",
        rating: 5,
        comment: "Pristine hygiene and outstanding flavors. The shawarma is packed with flavor and authentic spices. This is now my go-to fast food spot in Kashmir.",
        initials: "SF"
      }
    ];

    for (const t of testimonials) {
      await prisma.testimonial.create({
        data: t
      });
    }
    console.log("Kashmiri testimonials seeded.");
  } else {
    console.log("Testimonials already exist.");
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
