import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function GET() {
  try {
    // 1. Check if Admin table is empty
    const adminCount = await prisma.admin.count();
    let adminCreated = false;

    if (adminCount === 0) {
      const hashedPassword = await hashPassword("password123");
      await prisma.admin.create({
        data: {
          username: "admin",
          passwordHash: hashedPassword,
        },
      });
      adminCreated = true;
    }

    // 2. Check if Settings exist
    const settingsCount = await prisma.setting.count();
    let settingsCreated = false;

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
      settingsCreated = true;
    }

    // 3. Seed default categories if none exist
    const categoryCount = await prisma.category.count();
    let categoriesCreated = 0;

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
        categoriesCreated++;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Setup routine check complete.",
      adminCreated,
      settingsCreated,
      categoriesCreated,
    });
  } catch (error: any) {
    console.error("Setup Error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
