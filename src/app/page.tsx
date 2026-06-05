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
    name: "Julian V.",
    role: "Luxe Rewards Member",
    rating: 5,
    comment: "The Wagyu Burger is quite literally a religious culinary experience. I never thought fast food could feel this premium. The styling and presentation is a work of art.",
    initials: "JV",
  },
  {
    id: "t2",
    name: "Elena R.",
    role: "Food Critic",
    rating: 5,
    comment: "Unbelievable quality. The pizza crust has that perfect leopard-spotting charred texture you only find in artisan bakeries. Signature Grill is in a league of its own.",
    initials: "ER",
  },
  {
    id: "t3",
    name: "Marcus T.",
    role: "Tech Executive",
    rating: 5,
    comment: "Ordering through WhatsApp checkout is as smooth as silk. No app to install, the live status updates are precise and the food arrived piping hot and fresh.",
    initials: "MT",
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
