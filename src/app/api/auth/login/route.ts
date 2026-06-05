import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyPassword, signToken, hashPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: "Username and password are required" },
        { status: 400 }
      );
    }

    // Auto-seed database if admin count is 0
    const adminCount = await prisma.admin.count();
    if (adminCount === 0) {
      const hashedPassword = await hashPassword("password123");
      await prisma.admin.create({
        data: {
          username: "admin",
          passwordHash: hashedPassword,
        },
      });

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
            deliveryCharge: 0.00,
            taxRate: 0.00,
            currency: "₹",
            openingHours: "Mon - Sun: 11:00 AM - 11:30 PM",
            seoTitle: "Signature Grill | Premium Fast Food Restaurant",
            seoDescription: "Signature Grill is a premium, digital-first fast food dining experience serving gourmet burgers, pizzas, momos, shawarma, and more.",
            privacyPolicy: "This is our default privacy policy content. Please edit this in Admin Settings.",
            termsOfService: "This is our default terms and conditions content. Please edit this in Admin Settings.",
          },
        });
      }
    }

    // Find the admin
    const admin = await prisma.admin.findUnique({
      where: { username },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Invalid username or password" },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, admin.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, error: "Invalid username or password" },
        { status: 401 }
      );
    }

    // Sign JWT
    const token = signToken({ id: admin.id, username: admin.username });

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json({
      success: true,
      user: {
        id: admin.id,
        username: admin.username,
      },
    });
  } catch (error: any) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
