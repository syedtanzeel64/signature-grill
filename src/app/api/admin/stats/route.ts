import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthAdmin } from "@/lib/auth";

export async function GET() {
  try {
    // 1. Auth check
    const admin = await getAuthAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    // 2. Query statistics
    const [
      ordersCount,
      productsCount,
      categoriesCount,
      pendingOrdersCount,
      allOrders,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.product.count(),
      prisma.category.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    // Sum total revenue from orders that are not CANCELLED
    const revenueResult = await prisma.order.aggregate({
      where: {
        NOT: { status: "CANCELLED" },
      },
      _sum: {
        total: true,
      },
    });

    const totalRevenue = revenueResult._sum.total ? Number(revenueResult._sum.total) : 0;

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue,
        ordersCount,
        productsCount,
        categoriesCount,
        pendingOrdersCount,
        recentOrders: allOrders.map((order: any) => ({
          id: order.id,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          total: Number(order.total),
          status: order.status,
          createdAt: order.createdAt,
        })),
      },
    });
  } catch (error: any) {
    console.error("Dashboard Stats API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
