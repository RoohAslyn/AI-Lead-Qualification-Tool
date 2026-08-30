import { NextResponse } from "next/server";

import { getAllLeads } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const leads = await getAllLeads();

    return NextResponse.json({ leads });
  } catch (err) {
    console.error("Failed to fetch leads:", err);

    return NextResponse.json(
      { error: "Failed to fetch leads." },
      { status: 500 }
    );
  }
}