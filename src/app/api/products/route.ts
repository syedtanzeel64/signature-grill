import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthAdmin } from "@/lib/auth";

// Public GET: List all products (supports filtering by category, featured, combo, active status)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId") || undefined;
    const isFeatured = searchParams.get("isFeatured") === "true" ? true : undefined;
    const isCombo = searchParams.get("isCombo") === "true" ? true : undefined;
    const isActive = searchParams.get("isActive") === "false" ? false : true; // default true for customers

    // If an admin requests products, they might want all products (active and inactive)
    const adminMode = searchParams.get("admin") === "true";
    const filterActive = adminMode ? undefined : isActive;

    const products = await prisma.product.findMany({
      where: {
        categoryId,
        isFeatured,
        isCombo,
        isActive: filterActive,
      },
      include: {
        category: {
          select: { name: true, slug: true },
        },
        images: {
          orderBy: { sortOrder: "asc" },
        },
        variants: {
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ success: true, products });
  } catch (error: any) {
    console.error("GET Products Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch products" },
      { status: 500 }
    );
  }
}

// Protected POST: Create a new product with images
export async function POST(request: Request) {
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
      name,
      slug,
      description,
      price,
      comparePrice,
      rating,
      kcal,
      badge,
      categoryId,
      isFeatured,
      isCombo,
      isActive,
      images, // array of image URL strings
      variants, // array of { label, price, sortOrder }
    } = body;

    if (!name || !slug || !description || !price || !categoryId) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check slug uniqueness
    const existing = await prisma.product.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A product with this slug already exists" },
        { status: 400 }
      );
    }

    // Create product and associated images in a transaction
    const product = await prisma.$transaction(async (tx: any) => {
      const p = await tx.product.create({
        data: {
          name,
          slug,
          description,
          price: parseFloat(price),
          comparePrice: comparePrice ? parseFloat(comparePrice) : null,
          rating: rating ? parseFloat(rating) : 5.0,
          kcal: kcal ? parseInt(kcal) : null,
          badge: badge || null,
          categoryId,
          isFeatured: !!isFeatured,
          isCombo: !!isCombo,
          isActive: isActive !== false,
        },
      });

      if (images && Array.isArray(images) && images.length > 0) {
        await tx.productImage.createMany({
          data: images.map((url: string, index: number) => ({
            productId: p.id,
            url,
            sortOrder: index,
          })),
        });
      }

      if (variants && Array.isArray(variants) && variants.length > 0) {
        await tx.productVariant.createMany({
          data: variants.map((v: any, index: number) => ({
            productId: p.id,
            label: v.label,
            price: parseFloat(v.price),
            sortOrder: typeof v.sortOrder === "number" ? v.sortOrder : index,
          })),
        });
      }

      return p;
    });

    // Fetch complete product to return
    const completedProduct = await prisma.product.findUnique({
      where: { id: product.id },
      include: {
        images: true,
        variants: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    return NextResponse.json({ success: true, product: completedProduct });
  } catch (error: any) {
    console.error("POST Product Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create product" },
      { status: 500 }
    );
  }
}
