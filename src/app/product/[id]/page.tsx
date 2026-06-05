import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductDetailClient from "@/components/ProductDetailClient";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  let product: any = null;
  let relatedProducts: any[] = [];

  try {
    const isUuid = id.length === 36 && id.includes("-");

    const dbProduct = await prisma.product.findUnique({
      where: isUuid ? { id } : { slug: id },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { sortOrder: "asc" } },
      },
    });

    if (dbProduct) {
      product = {
        id: dbProduct.id,
        name: dbProduct.name,
        slug: dbProduct.slug,
        description: dbProduct.description,
        price: Number(dbProduct.price),
        comparePrice: dbProduct.comparePrice ? Number(dbProduct.comparePrice) : null,
        rating: dbProduct.rating,
        reviewsCount: dbProduct.reviewsCount,
        kcal: dbProduct.kcal,
        badge: dbProduct.badge,
        categoryId: dbProduct.categoryId,
        images: dbProduct.images.map((img: any) => ({ url: img.url })),
        category: { name: dbProduct.category.name, slug: dbProduct.category.slug },
        variants: dbProduct.variants ? dbProduct.variants.map((v: any) => ({
          id: v.id,
          label: v.label,
          price: Number(v.price),
        })) : [],
      };

      // Fetch related products (same category, active, excluding this product)
      const dbRelated = await prisma.product.findMany({
        where: {
          categoryId: dbProduct.categoryId,
          isActive: true,
          NOT: { id: dbProduct.id },
        },
        include: {
          category: { select: { name: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          variants: { orderBy: { sortOrder: "asc" } },
        },
        take: 3,
      });

      if (dbRelated.length > 0) {
        relatedProducts = dbRelated.map((rp: any) => ({
          id: rp.id,
          name: rp.name,
          slug: rp.slug,
          description: rp.description,
          price: Number(rp.price),
          comparePrice: rp.comparePrice ? Number(rp.comparePrice) : null,
          rating: rp.rating,
          reviewsCount: rp.reviewsCount,
          kcal: rp.kcal,
          badge: rp.badge,
          categoryId: rp.categoryId,
          images: rp.images.map((img: any) => ({ url: img.url })),
          category: { name: rp.category.name },
          variants: rp.variants ? rp.variants.map((v: any) => ({
            id: v.id,
            label: v.label,
            price: Number(v.price),
          })) : [],
        }));
      }
    }
  } catch (error) {
    console.error("Database error in Product Details Page:", error);
  }

  if (!product) {
    notFound();
  }

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}
