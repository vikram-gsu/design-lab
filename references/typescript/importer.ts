export type Payment = { id: string; amountCents: number; currency: "USD" };
export type PaymentAdapter = (payload: unknown) => Payment;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function record(payload: unknown): Record<string, unknown> {
  if (!isRecord(payload)) throw new TypeError("Provider payload must be an object");
  return payload;
}

function identity(payload: Record<string, unknown>, key: string): string {
  const value = payload[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError("Payment identifier must be nonempty text");
  }
  if (payload.currency !== "USD") {
    throw new RangeError("Only USD is supported; currency must be explicit");
  }
  return value.trim();
}

function cents(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new RangeError("Amount must be nonnegative, safe integer cents");
  }
  return value;
}

export function fromCedar(payload: unknown): Payment {
  const input = record(payload);
  return {
    id: identity(input, "transaction_id"),
    amountCents: cents(input.total_cents),
    currency: "USD",
  };
}

export function fromRiver(payload: unknown): Payment {
  const input = record(payload);
  const id = identity(input, "reference");
  if (typeof input.amount !== "string" || !/^[0-9]+\.[0-9]{2}$/.test(input.amount)) {
    throw new TypeError("Amount must be a nonnegative decimal with two places");
  }
  return {
    id,
    amountCents: cents(Number(BigInt(input.amount.replace(".", "")))),
    currency: "USD",
  };
}

export function normalize(payload: unknown, adapter: PaymentAdapter): Payment {
  return adapter(payload);
}
