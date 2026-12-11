export const FREE_SHIPPING_THRESHOLD_INR = 499;
export const FLAT_SHIPPING_INR = 49;

export type PricedLine = {
  unitPriceInr: number;
  quantity: number;
};

export type OrderTotals = {
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  totalInr: number;
};

/** Computes authoritative INR subtotal, shipping, and grand total. */
export function calculateOrderTotals(lines: PricedLine[]): OrderTotals {
  const subtotalInr = lines.reduce(
    (sum, line) => sum + line.unitPriceInr * Math.max(1, line.quantity),
    0,
  );
  const shippingInr =
    subtotalInr === 0 || subtotalInr >= FREE_SHIPPING_THRESHOLD_INR
      ? 0
      : FLAT_SHIPPING_INR;

  return {
    subtotalInr,
    discountInr: 0,
    shippingInr,
    totalInr: subtotalInr + shippingInr,
  };
}
