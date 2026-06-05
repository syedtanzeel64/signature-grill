import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthAdmin } from "@/lib/auth";

// Protected PUT: Update testimonial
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
    const { name, role, rating, comment, initials, isActive } = await request.json();

    if (!name || !comment) {
      return NextResponse.json(
        { success: false, error: "Name and comment are required" },
        { status: 400 }
      );
    }

    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: {
        name,
        role,
        rating: rating ? parseInt(rating) : undefined,
        comment,
        initials,
        isActive,
      },
    });

    return NextResponse.json({ success: true, testimonial });
  } catch (error: any) {
    console.error("PUT Testimonial Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update testimonial" },
      { status: 500 }
    );
  }
}

// Protected DELETE: Remove testimonial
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

    await prisma.testimonial.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Testimonial deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE Testimonial Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete testimonial" },
      { status: 500 }
    );
  }
}
