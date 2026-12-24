import crypto from "crypto";
import QRCode from "qrcode";

// Unambiguous alphabet (excludes 0, O, 1, I) for crisp gate readability
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function getSigningSecret(): string {
  return (
    process.env.TICKET_SIGNING_SECRET ||
    process.env.PAYSTACK_SECRET_KEY ||
    "msney-accra-fallback-dev-signing-secret"
  );
}

function randomChars(length: number): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

/**
 * Generates a unique cryptographic ticket ID, e.g. MNY-ACC-8K4P-9Z2M
 */
export function generateTicketCode(): string {
  return `MNY-ACC-${randomChars(4)}-${randomChars(4)}`;
}

/**
 * Generates a unique Paystack order reference, e.g. MNY-ORD-LX4A2-9K3F1B
 */
export function generateOrderReference(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `MNY-ORD-${ts}-${rnd}`;
}

export function signTicketCode(ticketCode: string): string {
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(ticketCode)
    .digest("hex")
    .slice(0, 12)
    .toUpperCase();
  return `${ticketCode}.${sig}`;
}

/**
 * Parses either a signed QR payload ("MNY-ACC-XXXX-XXXX.XXXXXXXXXXXX")
 * or a manually typed ticket code ("MNY-ACC-XXXX-XXXX").
 */
export function parseScannedPayload(raw: string): {
  ticketCode: string | null;
  signatureValid: boolean;
  wasSigned: boolean;
} {
  const trimmed = raw.trim().toUpperCase();
  const signedMatch = trimmed.match(/^(MNY-ACC-[A-Z0-9]{4}-[A-Z0-9]{4})\.([A-F0-9]{12})$/);

  if (signedMatch) {
    const [, code, providedSig] = signedMatch;
    const expectedFull = signTicketCode(code);
    const expectedSig = expectedFull.split(".")[1];
    const a = Buffer.from(providedSig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    return { ticketCode: code, signatureValid: valid, wasSigned: true };
  }

  const rawMatch = trimmed.match(/^(MNY-ACC-[A-Z0-9]{4}-[A-Z0-9]{4})$/);
  if (rawMatch) {
    return { ticketCode: rawMatch[1], signatureValid: true, wasSigned: false };
  }

  return { ticketCode: null, signatureValid: false, wasSigned: false };
}

export async function generateQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "H",
    type: "image/png",
    margin: 2,
    width: 512,
    color: {
      dark: "#050507",
      light: "#FFFFFF",
    },
  });
}
