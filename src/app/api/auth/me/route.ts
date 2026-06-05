import { NextResponse } from "next/server";
import { getAuthAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const admin = await getAuthAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: admin,
    });
  } catch (error: any) {
    console.error("Auth Me API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
