import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthAdmin } from "@/lib/auth";

// Protected GET: List all orders for the admin dashboard
export async function GET() {
  try {
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ success: true, orders });
  } catch (error: any) {
    console.error("GET Orders Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

// Public POST: Create a new order (from checkout page)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      customerName,
      customerPhone,
      customerAddress,
      items, // JSON array
      subtotal,
      deliveryCharge,
      tax,
      total,
      notes,
    } = body;

    if (!customerName || !customerPhone || !customerAddress || !items || !total) {
      return NextResponse.json(
        { success: false, error: "Missing required order details" },
        { status: 400 }
      );
    }

    const order = await prisma.order.create({
      data: {
        customerName,
        customerPhone,
        customerAddress,
        items, // JSON field (Prisma stores this as Json)
        subtotal: parseFloat(subtotal),
        deliveryCharge: parseFloat(deliveryCharge),
        tax: parseFloat(tax),
        total: parseFloat(total),
        notes: notes || null,
        status: "PENDING",
      },
    });

    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    console.error("POST Order Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create order" },
      { status: 500 }
    );
  }
}
