import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthAdmin } from "@/lib/auth";

// Protected PUT: Update promotional banner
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
    const { title, subtitle, imageUrl, linkUrl, isActive, sortOrder } = await request.json();

    if (!title || !imageUrl) {
      return NextResponse.json(
        { success: false, error: "Title and Image URL are required" },
        { status: 400 }
      );
    }

    const banner = await prisma.banner.update({
      where: { id },
      data: {
        title,
        subtitle,
        imageUrl,
        linkUrl,
        isActive,
        sortOrder: sortOrder ? parseInt(sortOrder) : undefined,
      },
    });

    return NextResponse.json({ success: true, banner });
  } catch (error: any) {
    console.error("PUT Banner Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update banner" },
      { status: 500 }
    );
  }
}

// Protected DELETE: Remove banner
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

    await prisma.banner.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE Banner Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete banner" },
      { status: 500 }
    );
  }
}
