import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthAdmin } from "@/lib/auth";

// Public GET: Fetch site settings (restaurant name, delivery charge, currency, etc.)
export async function GET() {
  try {
    let settings = await prisma.setting.findUnique({
      where: { id: "site_settings" },
    });

    // Fallback if setup hasn't run yet
    if (!settings) {
      settings = await prisma.setting.create({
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
          privacyPolicy: "This is our default privacy policy content. Please edit this in Admin Settings.",
          termsOfService: "This is our default terms and conditions content. Please edit this in Admin Settings.",
        },
      });
    }

    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    console.error("GET Settings Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

// Protected PUT: Update site settings
export async function PUT(request: Request) {
  try {
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      logoUrl,
      restaurantName,
      tagline,
      contactNumber,
      email,
      address,
      heroTitle,
      heroSubtitle,
      whatsappNumber,
      deliveryCharge,
      taxRate,
      currency,
      openingHours,
      seoTitle,
      seoDescription,
      privacyPolicy,
      termsOfService,
    } = body;

    const settings = await prisma.setting.upsert({
      where: { id: "site_settings" },
      update: {
        logoUrl,
        restaurantName,
        tagline,
        contactNumber,
        email,
        address,
        heroTitle,
        heroSubtitle,
        whatsappNumber,
        deliveryCharge: deliveryCharge ? parseFloat(deliveryCharge) : undefined,
        taxRate: taxRate ? parseFloat(taxRate) : undefined,
        currency,
        openingHours,
        seoTitle,
        seoDescription,
        privacyPolicy,
        termsOfService,
      },
      create: {
        id: "site_settings",
        logoUrl: logoUrl || null,
        restaurantName: restaurantName || "Signature Grill",
        tagline: tagline || "Premium Fast Food Experience",
        contactNumber: contactNumber || "+91 98765 43210",
        email: email || "hello@signaturegrill.com",
        address: address || "102 Luxury Boulevard, Gourmet Market, SG 11002",
        heroTitle: heroTitle || "Taste the Real Flavor",
        heroSubtitle: heroSubtitle || "Experience the pinnacle of culinary indulgence with our chef-crafted gourmet fast food collection.",
        whatsappNumber: whatsappNumber || "919876543210",
        deliveryCharge: deliveryCharge ? parseFloat(deliveryCharge) : 50.00,
        taxRate: taxRate ? parseFloat(taxRate) : 0.05,
        currency: currency || "₹",
        openingHours: openingHours || "Mon - Sun: 11:00 AM - 11:30 PM",
        seoTitle: seoTitle || "Signature Grill | Premium Fast Food Restaurant",
        seoDescription: seoDescription || "Signature Grill is a premium, digital-first fast food dining experience serving gourmet burgers, pizzas, momos, shawarma, and more.",
        privacyPolicy: privacyPolicy || "This is our default privacy policy content. Please edit this in Admin Settings.",
        termsOfService: termsOfService || "This is our default terms and conditions content. Please edit this in Admin Settings.",
      },
    });

    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    console.error("PUT Settings Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update settings" },
      { status: 500 }
    );
  }
}
