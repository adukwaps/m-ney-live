export function formatGhs(amount: number): string {
  return `GHS ${amount.toLocaleString("en-GH", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function ghsToPesewas(amountGhs: number): number {
  return Math.round(amountGhs * 100);
}

/**
 * Normalizes a Ghana phone number to E.164 format (+233XXXXXXXXX).
 * Accepts inputs like "0241234567", "233241234567", "+233 24 123 4567", "241234567".
 */
export function normalizeGhanaPhone(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, "");
  const stripped = digits.startsWith("+") ? digits.slice(1) : digits;

  if (stripped.startsWith("233") && stripped.length === 12) {
    return `+${stripped}`;
  }
  if (stripped.startsWith("0") && stripped.length === 10) {
    return `+233${stripped.slice(1)}`;
  }
  if (stripped.length === 9 && /^[235]/.test(stripped)) {
    return `+233${stripped}`;
  }
  return null;
}

export function formatGhanaPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("233") && digits.length === 12) {
    return `+233 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  return phone;
}

export function parsePerks(perksJson: string): string[] {
  try {
    const parsed = JSON.parse(perksJson);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function formatDateTimeGmt(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(d) + " GMT";
}
