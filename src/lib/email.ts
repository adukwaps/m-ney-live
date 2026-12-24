import { Resend } from "resend";
import nodemailer from "nodemailer";
import { EVENT_CONFIG } from "@/config/event";
import { formatGhs, formatGhanaPhoneDisplay } from "@/lib/format";

export interface TicketEmailItem {
  ticketCode: string;
  tierName: string;
  attendeeName: string;
  qrDataUrl: string;
}

export interface OrderEmailPayload {
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  totalAmountGhs: number;
  paymentChannel?: string | null;
  tickets: TicketEmailItem[];
  ticketUrl: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildTicketEmailHtml(
  payload: OrderEmailPayload,
  getQrSrc: (ticket: TicketEmailItem, index: number) => string
): string {
  const ticketCards = payload.tickets
    .map(
      (ticket, idx) => `
      <tr>
        <td style="padding: 12px 0;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0c0c10;border:1px solid #2a2f3a;border-left:4px solid #ccff00;">
            <tr>
              <td style="padding:20px;vertical-align:top;">
                <div style="font-family:monospace;font-size:11px;letter-spacing:2px;color:#ccff00;text-transform:uppercase;margin-bottom:6px;">
                  PASS ${String(idx + 1).padStart(2, "0")} // ${escapeHtml(ticket.tierName)}
                </div>
                <div style="font-family:Arial,sans-serif;font-size:18px;font-weight:800;color:#ffffff;margin-bottom:8px;">
                  ${escapeHtml(ticket.attendeeName)}
                </div>
                <div style="font-family:monospace;font-size:13px;color:#d1d5db;letter-spacing:1.5px;margin-bottom:10px;">
                  ID: <strong style="color:#ffffff;">${escapeHtml(ticket.ticketCode)}</strong>
                </div>
                <div style="font-family:monospace;font-size:11px;color:#9ca3af;line-height:1.5;">
                  ${escapeHtml(EVENT_CONFIG.dateDisplay)} &bull; ${escapeHtml(EVENT_CONFIG.timeDisplay)}<br/>
                  ${escapeHtml(EVENT_CONFIG.venue.name)}, ${escapeHtml(EVENT_CONFIG.venue.district)}
                </div>
              </td>
              <td width="150" align="center" style="padding:16px;background:#08080b;border-left:1px dashed #2e3440;vertical-align:middle;">
                <img src="${getQrSrc(ticket, idx)}" alt="QR Code ${escapeHtml(ticket.ticketCode)}" width="124" height="124" style="display:block;background:#ffffff;padding:6px;border-radius:4px;" />
                <div style="font-family:monospace;font-size:9px;color:#9ca3af;letter-spacing:1px;margin-top:6px;">SCAN AT GATE</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Your M$NEY Live in Accra Tickets</title>
</head>
<body style="margin:0;padding:0;background:#050507;color:#f4f4f6;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#050507;padding:24px 12px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#08080b;border:1px solid #2a2f3a;">
          <tr>
            <td style="padding:28px 28px 20px;border-bottom:1px solid #1f242e;background:#050507;">
              <div style="font-family:monospace;font-size:11px;letter-spacing:3px;color:#ccff00;margin-bottom:8px;">
                PAYMENT CONFIRMED /// ORDER #${escapeHtml(payload.reference)}
              </div>
              <div style="font-family:Arial Black,Arial,sans-serif;font-size:28px;font-weight:900;letter-spacing:2px;color:#ffffff;line-height:1.1;">
                M$NEY LIVE IN ACCRA
              </div>
              <div style="font-family:monospace;font-size:13px;letter-spacing:2px;color:#93c5fd;margin-top:6px;">
                HEADLINED BY ASAKE &bull; 29 DEC 2026 &bull; 8:00 PM GMT
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px 12px;">
              <p style="margin:0 0 12px;font-size:15px;color:#e5e7eb;line-height:1.6;">
                Yo <strong>${escapeHtml(payload.fullName)}</strong>, you&rsquo;re locked in for Accra&rsquo;s biggest Y2K rave. Present the QR code(s) below at <strong>${escapeHtml(EVENT_CONFIG.venue.name)}</strong> for single-scan entry.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0f1117;border:1px solid #222732;margin:16px 0;">
                <tr>
                  <td style="padding:12px 16px;font-family:monospace;font-size:12px;color:#9ca3af;">ORDER TOTAL</td>
                  <td align="right" style="padding:12px 16px;font-family:monospace;font-size:15px;font-weight:700;color:#ccff00;">${escapeHtml(formatGhs(payload.totalAmountGhs))}</td>
                </tr>
                <tr>
                  <td style="padding:0 16px 12px;font-family:monospace;font-size:12px;color:#9ca3af;">TICKETS ISSUED</td>
                  <td align="right" style="padding:0 16px 12px;font-family:monospace;font-size:13px;color:#ffffff;">${payload.tickets.length} PASS${payload.tickets.length === 1 ? "" : "ES"}</td>
                </tr>
                <tr>
                  <td style="padding:0 16px 12px;font-family:monospace;font-size:12px;color:#9ca3af;">PHONE</td>
                  <td align="right" style="padding:0 16px 12px;font-family:monospace;font-size:13px;color:#ffffff;">${escapeHtml(formatGhanaPhoneDisplay(payload.phone))}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                ${ticketCards}
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:24px 28px;">
              <a href="${escapeHtml(payload.ticketUrl)}" style="display:inline-block;background:#ccff00;color:#050507;text-decoration:none;font-family:monospace;font-weight:700;font-size:13px;letter-spacing:2px;padding:14px 28px;text-transform:uppercase;">
                VIEW &amp; DOWNLOAD TICKETS
              </a>
              <p style="margin:18px 0 0;font-family:monospace;font-size:11px;color:#9ca3af;line-height:1.6;">
                VENUE: ${escapeHtml(EVENT_CONFIG.venue.fullAddress)}<br/>
                DO NOT SHARE YOUR QR CODE &bull; SINGLE ENTRY ONLY &bull; 18+
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;border-top:1px solid #1f242e;font-family:monospace;font-size:11px;color:#6b7280;text-align:center;">
              Need help? Contact ${escapeHtml(EVENT_CONFIG.supportEmail)} &bull; ${escapeHtml(EVENT_CONFIG.name)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function dataUrlToBuffer(dataUrl: string): Buffer {
  const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, "");
  return Buffer.from(base64, "base64");
}

export async function sendTicketConfirmationEmail(
  payload: OrderEmailPayload
): Promise<{ sent: boolean; provider: string | null; reason?: string }> {
  const from =
    process.env.EMAIL_FROM || `M$NEY Live in Accra <${EVENT_CONFIG.supportEmail}>`;
  const subject = `Your Tickets for M$NEY Live in Accra (${payload.reference})`;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const resend = new Resend(resendKey);
    const attachments = payload.tickets.map((t, i) => ({
      filename: `${t.ticketCode}.png`,
      content: dataUrlToBuffer(t.qrDataUrl),
      contentId: `qr-${i}`,
    }));
    const html = buildTicketEmailHtml(payload, (_, idx) => `cid:qr-${idx}`);
    const { error } = await resend.emails.send({
      from,
      to: payload.email,
      subject,
      html,
      attachments,
    });
    if (error) {
      throw new Error(`Resend error: ${error.message}`);
    }
    return { sent: true, provider: "resend" };
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    const attachments = payload.tickets.map((t, i) => ({
      filename: `${t.ticketCode}.png`,
      content: dataUrlToBuffer(t.qrDataUrl),
      cid: `qr-${i}@msney-accra`,
    }));
    const html = buildTicketEmailHtml(payload, (_, idx) => `cid:qr-${idx}@msney-accra`);
    await transporter.sendMail({
      from,
      to: payload.email,
      subject,
      html,
      attachments,
    });
    return { sent: true, provider: "smtp" };
  }

  console.info(
    `[email] No email provider configured (set RESEND_API_KEY or SMTP_*). Skipping email for order ${payload.reference} -> ${payload.email}.`
  );
  return { sent: false, provider: null, reason: "no_provider_configured" };
}
