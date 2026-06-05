import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthAdmin } from "@/lib/auth";

// Public GET: Fetch single product details by ID or Slug
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if ID is uuid or slug
    const isUuid = id.length === 36 && id.includes("-");

    const product = await prisma.product.findUnique({
      where: isUuid ? { id } : { slug: id },
      include: {
        category: true,
        images: {
          orderBy: { sortOrder: "asc" },
        },
        variants: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error("GET Product Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch product" },
      { status: 500 }
    );
  }
}

// Protected PUT: Update a product and its images
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const { id } = await params;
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

    // Check slug uniqueness excluding current product
    const existing = await prisma.product.findFirst({
      where: {
        slug,
        NOT: { id },
      },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A product with this slug already exists" },
        { status: 400 }
      );
    }

    // Update product and sync images in transaction
    await prisma.$transaction(async (tx: any) => {
      await tx.product.update({
        where: { id },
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

      // Clear existing images
      await tx.productImage.deleteMany({
        where: { productId: id },
      });

      // Insert new images
      if (images && Array.isArray(images) && images.length > 0) {
        await tx.productImage.createMany({
          data: images.map((url: string, index: number) => ({
            productId: id,
            url,
            sortOrder: index,
          })),
        });
      }

      // Clear existing variants
      await tx.productVariant.deleteMany({
        where: { productId: id },
      });

      // Insert new variants
      if (variants && Array.isArray(variants) && variants.length > 0) {
        await tx.productVariant.createMany({
          data: variants.map((v: any, index: number) => ({
            productId: id,
            label: v.label,
            price: parseFloat(v.price),
            sortOrder: typeof v.sortOrder === "number" ? v.sortOrder : index,
          })),
        });
      }
    });

    const updatedProduct = await prisma.product.findUnique({
      where: { id },
      include: {
        images: true,
        variants: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error: any) {
    console.error("PUT Product Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update product" },
      { status: 500 }
    );
  }
}

// Protected DELETE: Remove product
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const { id } = await params;

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE Product Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete product" },
      { status: 500 }
    );
  }
}
