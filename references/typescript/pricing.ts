export type PricingRule = (subtotal: number) => number;

function money(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError("Money must be nonnegative, safe integer cents");
  }
  return value;
}

export function percentageOff(percent: number): PricingRule {
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
    throw new RangeError("Percentage must be an integer from 0 to 100");
  }
  return (subtotal) => subtotal - Number((BigInt(subtotal) * BigInt(percent)) / 100n);
}

export function fixedOff(cents: number): PricingRule {
  money(cents);
  return (subtotal) => Math.max(0, subtotal - cents);
}

export function quote(
  subtotal: number,
  rules: readonly PricingRule[],
  minimum = 0,
): number {
  money(subtotal);
  money(minimum);
  if (minimum > subtotal) {
    throw new RangeError("Minimum cannot exceed the original subtotal");
  }
  const total = rules.reduce((current, rule) => money(rule(current)), subtotal);
  return Math.max(minimum, total);
}
