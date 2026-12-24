import crypto from "crypto";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

export function getPaystackSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY?.trim() ?? "";
  return key;
}

export function isPaystackConfigured(): boolean {
  const key = getPaystackSecretKey();
  return key.length > 10 && (key.startsWith("sk_test_") || key.startsWith("sk_live_")) && !key.includes("your_secret_key");
}

export interface PaystackInitParams {
  email: string;
  amountPesewas: number;
  reference: string;
  currency?: string;
  callbackUrl: string;
  channels?: ("card" | "mobile_money")[];
  metadata?: Record<string, unknown>;
}

export interface PaystackInitResult {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export interface PaystackVerifyData {
  id: number;
  status: string;
  reference: string;
  amount: number;
  currency: string;
  channel?: string;
  paid_at?: string;
  customer?: {
    email?: string;
  };
  metadata?: Record<string, unknown>;
}

export async function initializePaystackTransaction(
  params: PaystackInitParams
): Promise<PaystackInitResult> {
  const secretKey = getPaystackSecretKey();
  if (!isPaystackConfigured()) {
    throw new Error(
      "Paystack is not configured. Set a valid PAYSTACK_SECRET_KEY (sk_test_... or sk_live_...) in .env.local."
    );
  }

  const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountPesewas,
      currency: params.currency ?? "GHS",
      reference: params.reference,
      callback_url: params.callbackUrl,
      channels: params.channels ?? ["card", "mobile_money"],
      metadata: params.metadata ?? {},
    }),
    cache: "no-store",
  });

  const payload = (await response.json()) as {
    status?: boolean;
    message?: string;
    data?: PaystackInitResult;
  };

  if (!response.ok || !payload.status || !payload.data?.access_code) {
    throw new Error(payload.message || "Failed to initialize Paystack transaction.");
  }

  return payload.data;
}

export async function verifyPaystackTransaction(
  reference: string
): Promise<PaystackVerifyData> {
  const secretKey = getPaystackSecretKey();
  if (!isPaystackConfigured()) {
    throw new Error(
      "Paystack is not configured. Set a valid PAYSTACK_SECRET_KEY in .env.local."
    );
  }

  const response = await fetch(
    `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      cache: "no-store",
    }
  );

  const payload = (await response.json()) as {
    status?: boolean;
    message?: string;
    data?: PaystackVerifyData;
  };

  if (!response.ok || !payload.status || !payload.data) {
    throw new Error(payload.message || "Failed to verify Paystack transaction.");
  }

  return payload.data;
}

/**
 * Verifies the Paystack webhook HMAC-SHA512 signature using timing-safe comparison.
 */
export function verifyPaystackWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const secretKey = getPaystackSecretKey();
  if (!secretKey || !signatureHeader) {
    return false;
  }

  const expected = crypto
    .createHmac("sha512", secretKey)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader.trim(), "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
