import crypto from "node:crypto";
import { getCatalogProducts, type NewOrderRecord } from "@/lib/db";
import { calculateOrderTotals, type OrderTotals } from "@/lib/pricing";

export type CheckoutPayload = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
  items: Array<{ productId: number; weightLabel?: string; quantity: number }>;
};

export function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KB-${datePart}-${randPart}`;
}

export function validateCheckoutPayload(
  body: unknown,
): { ok: true; data: CheckoutPayload } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const raw = body as Record<string, unknown>;
  const customerName = String(raw.customerName ?? "").trim();
  const customerEmail = String(raw.customerEmail ?? "").trim();
  const customerPhone = String(raw.customerPhone ?? "").trim();
  const shippingAddress = String(raw.shippingAddress ?? "").trim();
  const city = String(raw.city ?? "").trim();
  const state = String(raw.state ?? "").trim();
  const pincode = String(raw.pincode ?? "").trim();
  const notes = raw.notes ? String(raw.notes).trim() : "";
  const rawItems = Array.isArray(raw.items) ? raw.items : [];

  if (customerName.length < 2) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!/^[+\d\s()-]{8,18}$/.test(customerPhone)) {
    return { ok: false, error: "Please enter a valid phone number." };
  }
  if (shippingAddress.length < 5) {
    return { ok: false, error: "Please enter your complete street address." };
  }
  if (city.length < 2 || state.length < 2) {
    return { ok: false, error: "Please enter both city and state." };
  }
  if (!/^\d{6}$/.test(pincode)) {
    return { ok: false, error: "Please enter a valid 6-digit PIN code." };
  }

  const items = rawItems
    .map((entry) => ({
      productId: Number((entry as { productId?: unknown }).productId),
      weightLabel:
        typeof (entry as { weightLabel?: unknown }).weightLabel === "string"
          ? String((entry as { weightLabel?: unknown }).weightLabel).trim()
          : undefined,
      quantity: Math.floor(Number((entry as { quantity?: unknown }).quantity)),
    }))
    .filter(
      (entry) =>
        Number.isInteger(entry.productId) &&
        entry.productId > 0 &&
        Number.isInteger(entry.quantity) &&
        entry.quantity > 0 &&
        entry.quantity <= 50,
    );

  if (items.length === 0) {
    return { ok: false, error: "Your bag is empty." };
  }

  return {
    ok: true,
    data: {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      state,
      pincode,
      notes,
      items,
    },
  };
}

/** Resolves authoritative product prices and order totals on the server. */
export async function buildAuthoritativeOrder(
  payload: CheckoutPayload,
  paymentMethod: "razorpay" | "cod",
  razorpayOrderId?: string | null,
): Promise<{ record: NewOrderRecord; totals: OrderTotals }> {
  const products = await getCatalogProducts();
  const byId = new Map(products.map((p) => [p.id, p]));

  const mergedQuantities = new Map<
    string,
    { productId: number; weightLabel?: string; quantity: number }
  >();
  for (const line of payload.items) {
    const key = `${line.productId}::${line.weightLabel || ""}`;
    const existing = mergedQuantities.get(key);
    mergedQuantities.set(key, {
      productId: line.productId,
      weightLabel: line.weightLabel,
      quantity: (existing?.quantity ?? 0) + line.quantity,
    });
  }

  const resolvedItems: NewOrderRecord["items"] = [];
  for (const entry of mergedQuantities.values()) {
    const product = byId.get(entry.productId);
    if (!product) {
      throw new Error(`Unknown product ID: ${entry.productId}`);
    }
    const variants =
      product.variants && product.variants.length > 0
        ? product.variants
        : [
            {
              weightLabel: product.weightLabel,
              price: product.price,
              compareAtPrice: product.compareAtPrice,
              stock: product.stock,
            },
          ];
    const variant =
      (entry.weightLabel
        ? variants.find((v) => v.weightLabel === entry.weightLabel)
        : undefined) ?? variants[0];

    resolvedItems.push({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      productSubtitle: variant.weightLabel
        ? `${product.subtitle.split("·")[0].trim()} · ${variant.weightLabel}`
        : product.subtitle,
      productImage: product.image,
      weightLabel: variant.weightLabel,
      unitPriceInr: variant.price,
      quantity: entry.quantity,
      lineTotalInr: variant.price * entry.quantity,
    });
  }

  const totals = calculateOrderTotals(
    resolvedItems.map((item) => ({
      unitPriceInr: item.unitPriceInr,
      quantity: item.quantity,
    })),
  );

  const record: NewOrderRecord = {
    orderNumber: generateOrderNumber(),
    customerName: payload.customerName,
    customerEmail: payload.customerEmail,
    customerPhone: payload.customerPhone,
    shippingAddress: payload.shippingAddress,
    city: payload.city,
    state: payload.state,
    pincode: payload.pincode,
    notes: payload.notes,
    promoCode: null,
    subtotalInr: totals.subtotalInr,
    shippingInr: totals.shippingInr,
    discountInr: totals.discountInr,
    totalInr: totals.totalInr,
    paymentMethod,
    paymentStatus: "pending",
    orderStatus: paymentMethod === "cod" ? "confirmed" : "placed",
    razorpayOrderId: razorpayOrderId ?? null,
    items: resolvedItems,
  };

  return { record, totals };
}

