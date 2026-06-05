import React from "react";
import { prisma } from "@/lib/prisma";
import MenuClient from "@/components/MenuClient";

export const revalidate = 0;

export default async function MenuPage() {
  let categories: any[] = [];
  let products: any[] = [];

  try {
    // 1. Fetch categories
    const dbCategories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    });
    if (dbCategories.length > 0) {
      categories = dbCategories.map((cat: any) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        image: cat.image,
      }));
    }

    // 2. Fetch products
    const dbProducts = await prisma.product.findMany({
      where: { isActive: true },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });
    if (dbProducts.length > 0) {
      products = dbProducts.map((p: any) => ({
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
        categoryId: p.categoryId,
        images: p.images.map((img: any) => ({ url: img.url })),
        category: { name: p.category.name, slug: p.category.slug },
        variants: p.variants ? p.variants.map((v: any) => ({
          id: v.id,
          label: v.label,
          price: Number(v.price),
        })) : [],
      }));
    }
  } catch (error) {
    console.error("Database query failed inside Menu page, rendering premium static fallbacks:", error);
  }

  return <MenuClient categories={categories} products={products} />;
}
