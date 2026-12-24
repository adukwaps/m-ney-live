import crypto from "crypto";
import { cookies } from "next/headers";

export const SCAN_COOKIE_NAME = "msney_scan_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 18; // 18 hours (event night shift)

function getSessionSecret(): string {
  return (
    process.env.SCAN_SESSION_SECRET ||
    process.env.PAYSTACK_SECRET_KEY ||
    "msney-accra-local-dev-scan-session-secret"
  );
}

export function getAdminScanPassword(): string {
  return process.env.ADMIN_SCAN_PASSWORD || "ACCRA2026";
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyStaffPassword(provided: string): boolean {
  const expected = getAdminScanPassword();
  return crypto.timingSafeEqual(sha256(provided), sha256(expected));
}

export function createScanSessionToken(staffLabel = "gate-staff"): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ staffLabel, exp })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyScanSessionToken(token: string | undefined): {
  valid: boolean;
  staffLabel?: string;
} {
  if (!token) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false };
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      staffLabel?: string;
      exp?: number;
    };
    if (!decoded.exp || decoded.exp < Date.now()) {
      return { valid: false };
    }
    return { valid: true, staffLabel: decoded.staffLabel || "gate-staff" };
  } catch {
    return { valid: false };
  }
}

export async function getScanSession(): Promise<{
  authenticated: boolean;
  staffLabel?: string;
}> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SCAN_COOKIE_NAME)?.value;
  const result = verifyScanSessionToken(token);
  return { authenticated: result.valid, staffLabel: result.staffLabel };
}
