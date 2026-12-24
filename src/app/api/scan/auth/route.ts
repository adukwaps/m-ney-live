import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  SCAN_COOKIE_NAME,
  createScanSessionToken,
  getScanSession,
  verifyStaffPassword,
} from "@/lib/scan-auth";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  password: z.string().min(1, "Enter the staff passcode."),
  staffLabel: z.string().trim().min(1).max(40).optional(),
});

async function getStats() {
  const [totalIssued, totalCheckedIn, tiers, tickets] = await Promise.all([
    prisma.ticket.count(),
    prisma.ticket.count({ where: { checkedIn: true } }),
    prisma.ticketTier.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.ticket.groupBy({
      by: ["tierId", "checkedIn"],
      _count: { _all: true },
    }),
  ]);

  const breakdown = tiers.map((tier) => {
    const issued = tickets
      .filter((t) => t.tierId === tier.id)
      .reduce((acc, row) => acc + row._count._all, 0);
    const checkedIn = tickets
      .filter((t) => t.tierId === tier.id && t.checkedIn)
      .reduce((acc, row) => acc + row._count._all, 0);
    return {
      tierId: tier.id,
      name: tier.name,
      issued,
      checkedIn,
      remainingSlots: tier.remainingSlots,
      totalSlots: tier.totalSlots,
    };
  });

  return { totalIssued, totalCheckedIn, breakdown };
}

export async function GET() {
  const session = await getScanSession();
  if (!session.authenticated) {
    return NextResponse.json({ authenticated: false });
  }
  const stats = await getStats();
  return NextResponse.json({
    authenticated: true,
    staffLabel: session.staffLabel,
    stats,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request." },
        { status: 400 }
      );
    }

    if (!verifyStaffPassword(parsed.data.password)) {
      return NextResponse.json(
        { error: "Incorrect staff passcode." },
        { status: 401 }
      );
    }

    const token = createScanSessionToken(parsed.data.staffLabel || "Gate Scanner");
    const stats = await getStats();
    const response = NextResponse.json({
      authenticated: true,
      staffLabel: parsed.data.staffLabel || "Gate Scanner",
      stats,
    });

    response.cookies.set(SCAN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 18,
    });

    return response;
  } catch (error) {
    console.error("[api/scan/auth] Error:", error);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(SCAN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
