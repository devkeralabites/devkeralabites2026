export const FREE_SHIPPING_THRESHOLD_INR = 499;
export const FLAT_SHIPPING_INR = 49;

export const PROMO_CODES: Record<
  string,
  { type: "percent" | "flat"; value: number; minSubtotal: number; label: string }
> = {
  CRUNCH10: {
    type: "percent",
    value: 10,
    minSubtotal: 0,
    label: "10% off your crunch stash",
  },
  KERALA50: {
    type: "flat",
    value: 50,
    minSubtotal: 299,
    label: "₹50 off orders ₹299+",
  },
};

export type PricedLine = {
  unitPriceInr: number;
  quantity: number;
};

export type OrderTotals = {
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  totalInr: number;
  appliedPromo: string | null;
  promoMessage: string | null;
};

/** Computes authoritative INR subtotal, promo discount, shipping, and grand total. */
export function calculateOrderTotals(
  lines: PricedLine[],
  rawPromoCode?: string | null,
): OrderTotals {
  const subtotalInr = lines.reduce(
    (sum, line) => sum + line.unitPriceInr * Math.max(1, line.quantity),
    0,
  );

  const normalizedPromo = rawPromoCode?.trim().toUpperCase() || null;
  let discountInr = 0;
  let appliedPromo: string | null = null;
  let promoMessage: string | null = null;

  if (normalizedPromo) {
    const rule = PROMO_CODES[normalizedPromo];
    if (!rule) {
      promoMessage = "Invalid promo code. Try CRUNCH10 or KERALA50.";
    } else if (subtotalInr < rule.minSubtotal) {
      promoMessage = `${normalizedPromo} requires a minimum subtotal of ₹${rule.minSubtotal}.`;
    } else {
      appliedPromo = normalizedPromo;
      discountInr =
        rule.type === "percent"
          ? Math.round((subtotalInr * rule.value) / 100)
          : Math.min(rule.value, subtotalInr);
      promoMessage = `Applied ${normalizedPromo}: ${rule.label}`;
    }
  }

  const afterDiscount = Math.max(0, subtotalInr - discountInr);
  const shippingInr =
    afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD_INR
      ? 0
      : FLAT_SHIPPING_INR;
  const totalInr = afterDiscount + shippingInr;

  return {
    subtotalInr,
    discountInr,
    shippingInr,
    totalInr,
    appliedPromo,
    promoMessage,
  };
}

