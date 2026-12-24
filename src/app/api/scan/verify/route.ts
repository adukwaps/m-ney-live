import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getScanSession } from "@/lib/scan-auth";
import { parseScannedPayload } from "@/lib/tickets";

export const dynamic = "force-dynamic";

const verifySchema = z.object({
  payload: z.string().trim().min(4, "No ticket code detected.").max(200),
  action: z.enum(["checkin", "lookup"]).default("checkin"),
});

export async function POST(req: NextRequest) {
  const session = await getScanSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Staff authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid scan payload." },
        { status: 400 }
      );
    }

    const { ticketCode, signatureValid, wasSigned } = parseScannedPayload(
      parsed.data.payload
    );

    if (!ticketCode) {
      return NextResponse.json({
        result: "INVALID",
        message: "Unrecognized QR code or ticket format.",
      });
    }

    if (wasSigned && !signatureValid) {
      return NextResponse.json({
        result: "INVALID",
        message: "Ticket QR signature failed verification (possible counterfeit).",
        ticketCode,
      });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { ticketCode },
      include: {
        order: {
          select: { reference: true, status: true, paidAt: true },
        },
      },
    });

    if (!ticket || ticket.order.status !== "paid") {
      return NextResponse.json({
        result: "INVALID",
        message: "No paid ticket found for this code.",
        ticketCode,
      });
    }

    if (parsed.data.action === "lookup") {
      return NextResponse.json({
        result: ticket.checkedIn ? "ALREADY_USED" : "VALID_PREVIEW",
        message: ticket.checkedIn
          ? `Already checked in`
          : `Valid ${ticket.tierName} ticket (not yet checked in)`,
        ticket: serializeTicket(ticket),
      });
    }

    // Atomic check-in to prevent duplicate simultaneous gate scans
    const now = new Date();
    const updateResult = await prisma.ticket.updateMany({
      where: {
        id: ticket.id,
        checkedIn: false,
      },
      data: {
        checkedIn: true,
        checkedInAt: now,
        checkedInBy: session.staffLabel || "Gate Staff",
      },
    });

    if (updateResult.count === 1) {
      return NextResponse.json({
        result: "VALID",
        message: `VALID — ${ticket.tierName.toUpperCase()}`,
        ticket: serializeTicket({
          ...ticket,
          checkedIn: true,
          checkedInAt: now,
          checkedInBy: session.staffLabel || "Gate Staff",
        }),
      });
    }

    // Already scanned previously
    const latest = await prisma.ticket.findUnique({
      where: { id: ticket.id },
      include: {
        order: {
          select: { reference: true, status: true, paidAt: true },
        },
      },
    });

    return NextResponse.json({
      result: "ALREADY_USED",
      message: "ALREADY USED",
      ticket: serializeTicket(latest ?? ticket),
    });
  } catch (error) {
    console.error("[api/scan/verify] Error:", error);
    return NextResponse.json(
      { error: "Unable to verify ticket right now." },
      { status: 500 }
    );
  }
}

function serializeTicket(ticket: {
  ticketCode: string;
  tierName: string;
  tierId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  checkedIn: boolean;
  checkedInAt: Date | null;
  checkedInBy: string | null;
  order: { reference: string };
}) {
  return {
    ticketCode: ticket.ticketCode,
    tierId: ticket.tierId,
    tierName: ticket.tierName,
    attendeeName: ticket.attendeeName,
    attendeeEmail: ticket.attendeeEmail,
    attendeePhone: ticket.attendeePhone,
    orderReference: ticket.order.reference,
    checkedIn: ticket.checkedIn,
    checkedInAt: ticket.checkedInAt?.toISOString() ?? null,
    checkedInBy: ticket.checkedInBy,
  };
}
