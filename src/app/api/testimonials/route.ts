import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthAdmin } from "@/lib/auth";

// Public GET: List active testimonials
export async function GET() {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, testimonials });
  } catch (error: any) {
    console.error("GET Testimonials Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch testimonials" },
      { status: 500 }
    );
  }
}

// Protected POST: Create testimonial
export async function POST(request: Request) {
  try {
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const { name, role, rating, comment, initials, isActive } = await request.json();

    if (!name || !comment) {
      return NextResponse.json(
        { success: false, error: "Name and comment are required" },
        { status: 400 }
      );
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        name,
        role: role || "Guest",
        rating: rating ? parseInt(rating) : 5,
        comment,
        initials: initials || name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2),
        isActive: isActive !== false,
      },
    });

    return NextResponse.json({ success: true, testimonial });
  } catch (error: any) {
    console.error("POST Testimonial Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create testimonial" },
      { status: 500 }
    );
  }
}
