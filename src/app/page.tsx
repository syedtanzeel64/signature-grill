import React from "react";
import { prisma } from "@/lib/prisma";
import HomeClient from "@/components/HomeClient";

// Force dynamic rendering to query freshest database entries
export const revalidate = 0;

// High-quality mock data fallbacks in case DB queries fail or are empty
const FALLBACK_SETTINGS = {
  restaurantName: "Signature Grill",
  tagline: "Premium Fast Food Experience",
  heroTitle: "Taste the Real Flavor",
  heroSubtitle: "Experience the pinnacle of culinary indulgence with our chef-crafted gourmet fast food collection.",
  whatsappNumber: "919876543210",
};

const FALLBACK_TESTIMONIALS = [
  {
    id: "t1",
    name: "Fayaz Bhat",
    role: "Srinagar Food Guide",
    rating: 5,
    comment: "The best gourmet burgers in town! The patty is incredibly juicy, and the quality is absolutely premium. Srinagar was missing a place like Signature Grill.",
    initials: "FB",
  },
  {
    id: "t2",
    name: "Nazima",
    role: "Kashmiri Home Maker",
    rating: 5,
    comment: "My kids absolutely love their thin-crust pizzas and momos. The ordering experience via WhatsApp is extremely seamless, and the food arrives piping hot.",
    initials: "NZ",
  },
  {
    id: "t3",
    name: "Syed Farah",
    role: "Local Pediatrician",
    rating: 5,
    comment: "Pristine hygiene and outstanding flavors. The shawarma is packed with flavor and authentic spices. This is now my go-to fast food spot in Kashmir.",
    initials: "SF",
  },
];

export default async function Page() {
  let settings: any = FALLBACK_SETTINGS;
  let categories: any[] = [];
  let featuredProducts: any[] = [];
  let testimonials: any[] = FALLBACK_TESTIMONIALS;

  try {
    // 1. Fetch site settings
    const dbSettings = await prisma.setting.findUnique({
      where: { id: "site_settings" },
    });
    if (dbSettings) {
      settings = {
        restaurantName: dbSettings.restaurantName,
        tagline: dbSettings.tagline,
        heroTitle: dbSettings.heroTitle,
        heroSubtitle: dbSettings.heroSubtitle,
        whatsappNumber: dbSettings.whatsappNumber,
      };
    }

    // 2. Fetch categories
    const dbCategories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      take: 6,
    });
    if (dbCategories.length > 0) {
      categories = dbCategories.map((cat: any) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        image: cat.image,
        sortOrder: cat.sortOrder,
      }));
    }

    // 3. Fetch featured products
    const dbProducts = await prisma.product.findMany({
      where: { isFeatured: true, isActive: true },
      include: {
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        variants: { orderBy: { sortOrder: "asc" } },
      },
      take: 6,
    });
    if (dbProducts.length > 0) {
      featuredProducts = dbProducts.map((p: any) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: Number(p.price),
        comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
        rating: p.rating,
        reviewsCount: p.reviewsCount,
        kcal: p.kcal,
        badge: p.badge,
        images: p.images.map((img: any) => ({ url: img.url })),
        category: { name: p.category.name },
        variants: p.variants ? p.variants.map((v: any) => ({
          id: v.id,
          label: v.label,
          price: Number(v.price),
        })) : [],
      }));
    }

    // 4. Fetch testimonials
    const dbTestimonials = await prisma.testimonial.findMany({
      where: { isActive: true },
      take: 3,
    });
    if (dbTestimonials.length > 0) {
      testimonials = dbTestimonials.map((t: any) => ({
        id: t.id,
        name: t.name,
        role: t.role,
        rating: t.rating,
        comment: t.comment,
        initials: t.initials,
      }));
    }
  } catch (error) {
    console.error("Database connection or query failed inside homepage, falling back to mock details:", error);
  }

  return (
    <HomeClient
      settings={settings}
      categories={categories}
      featuredProducts={featuredProducts}
      testimonials={testimonials}
    />
  );
}
