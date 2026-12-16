"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AuthFormPanel } from "@/components/AuthFormPanel";
import { Icon } from "@/components/Icon";
import {
  OrderStatusBadge,
  OrderStatusTracker,
} from "@/components/OrderStatusBadge";
import { useAuth } from "@/context/AuthContext";
import { formatRupees } from "@/data/products";
import type { OrderWithItems, UserAddress } from "@/lib/db";

const INDIAN_STATES = [
  "Kerala",
  "Tamil Nadu",
  "Karnataka",
  "Maharashtra",
  "Delhi",
  "Telangana",
  "Andhra Pradesh",
  "Gujarat",
  "West Bengal",
  "Rajasthan",
  "Uttar Pradesh",
  "Other",
];

const INPUT_CLASS =
  "min-h-12 w-full border border-ink bg-cream px-3.5 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green";

export default function AccountPage() {
  const { user, loading, setUser, logout } = useAuth();
  const [tab, setTab] = useState<"orders" | "addresses">("orders");
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [fetchingData, setFetchingData] = useState(false);

  // Add address form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState("Home");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Kerala");
  const [pincode, setPincode] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);

  const loadAccountData = useCallback(async () => {
    setFetchingData(true);
    try {
      const [ordersRes, addrRes] = await Promise.all([
        fetch("/api/account/orders", { cache: "no-store" }),
        fetch("/api/account/addresses", { cache: "no-store" }),
      ]);
      if (ordersRes.ok) {
        const d = (await ordersRes.json()) as { orders?: OrderWithItems[] };
        setOrders(d.orders ?? []);
      }
      if (addrRes.ok) {
        const d = (await addrRes.json()) as { addresses?: UserAddress[] };
        setAddresses(d.addresses ?? []);
      }
    } finally {
      setFetchingData(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setFullName((prev) => prev || user.name);
      setPhone((prev) => prev || user.phone || "");
      void loadAccountData();
    });
    return () => {
      active = false;
    };
  }, [user, loadAccountData]);

  const handleSaveAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (savingAddress) return;
    setSavingAddress(true);
    setAddressError(null);

    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          fullName,
          phone,
          streetAddress,
          city,
          state,
          pincode,
          isDefault,
        }),
      });
      const data = (await res.json()) as {
        addresses?: UserAddress[];
        error?: string;
      };
      if (!res.ok) {
        setAddressError(data.error || "Unable to save address.");
      } else {
        setAddresses(data.addresses ?? []);
        setStreetAddress("");
        setCity("");
        setPincode("");
        setIsDefault(false);
        setShowAddForm(false);
      }
    } catch {
      setAddressError("Network error while saving address.");
    } finally {
      setSavingAddress(false);
    }
  };

  const handleSetDefault = async (id: number) => {
    const res = await fetch(`/api/account/addresses/${id}`, { method: "PATCH" });
    if (res.ok) {
      const data = (await res.json()) as { addresses?: UserAddress[] };
      setAddresses(data.addresses ?? []);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = (await res.json()) as { addresses?: UserAddress[] };
      setAddresses(data.addresses ?? []);
    }
  };

  if (loading) {
    return (
      <main className="bg-cream px-5 py-20 text-center md:px-[5%]">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">
          Loading account...
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="bg-cream px-5 py-12 md:px-[5%] md:py-16">
        <AuthFormPanel role="customer" onSuccess={(u) => setUser(u)} />
      </main>
    );
  }

  return (
    <main className="bg-cream px-5 py-12 md:px-[5%] md:py-16">
      <section className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(21,59,39,0.22)] pb-6">
        <div>
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
            My Account · {user.email}
          </p>
          <h1 className="font-display text-[clamp(42px,6vw,72px)] font-black uppercase leading-[0.92] tracking-[-0.04em] text-ink">
            Hi, {user.name}.
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => void loadAccountData()}
            disabled={fetchingData}
            className="min-h-11 border border-ink bg-paper px-4 text-xs font-extrabold uppercase tracking-[0.08em] text-ink hover:bg-yellow disabled:opacity-60"
          >
            {fetchingData ? "Refreshing..." : "Refresh status"}
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="min-h-11 border border-ink bg-ink px-4 text-xs font-extrabold uppercase tracking-[0.08em] text-white hover:opacity-85"
          >
            Sign out
          </button>
        </div>
      </section>

      <div className="mb-8 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`min-h-11 border border-ink px-5 text-xs font-extrabold uppercase tracking-[0.08em] transition-all ${
            tab === "orders"
              ? "bg-green text-white shadow-[3px_3px_0_var(--ink)]"
              : "bg-paper text-ink hover:bg-yellow"
          }`}
        >
          Order History &amp; Status ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("addresses")}
          className={`min-h-11 border border-ink px-5 text-xs font-extrabold uppercase tracking-[0.08em] transition-all ${
            tab === "addresses"
              ? "bg-green text-white shadow-[3px_3px_0_var(--ink)]"
              : "bg-paper text-ink hover:bg-yellow"
          }`}
        >
          Saved Addresses ({addresses.length})
        </button>
      </div>

      {tab === "orders" ? (
        <section className="space-y-5">
          {orders.length === 0 ? (
            <div className="border-2 border-ink bg-paper p-8 text-center shadow-[6px_6px_0_var(--ink)]">
              <h2 className="font-display text-3xl font-black uppercase text-ink">
                No orders yet
              </h2>
              <p className="mt-2 text-sm text-muted">
                Orders placed with <strong>{user.email}</strong> will appear here
                with live status updates.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex min-h-12 items-center gap-3 bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_var(--ink)]"
              >
                Explore snacks
                <Icon name="arrow" className="brightness-0 invert" />
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <article
                key={order.orderNumber}
                className="border-2 border-ink bg-paper p-5 shadow-[5px_5px_0_var(--ink)] md:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[rgba(21,59,39,0.16)] pb-4">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
                      Order #{order.orderNumber} ·{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <p className="mt-1 font-display text-2xl font-black text-ink">
                      {formatRupees(order.totalInr)}{" "}
                      <span className="font-sans text-xs font-bold uppercase text-muted">
                        ({order.paymentMethod.toUpperCase()} ·{" "}
                        {order.paymentStatus})
                      </span>
                    </p>
                  </div>
                  <OrderStatusBadge status={order.orderStatus} />
                </div>

                <OrderStatusTracker status={order.orderStatus} />

                <ul className="mt-4 divide-y divide-[rgba(21,59,39,0.12)] text-sm">
                  {order.items.map((item) => (
                    <li
                      key={`${order.orderNumber}-${item.productId}`}
                      className="flex items-center justify-between gap-2 py-2"
                    >
                      <span className="font-bold text-ink">
                        {item.productName}{" "}
                        <span className="font-normal text-muted">
                          × {item.quantity}
                        </span>
                      </span>
                      <span className="font-bold text-ink">
                        {formatRupees(item.lineTotalInr)}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="mt-3 border-t border-[rgba(21,59,39,0.12)] pt-3 text-xs text-muted">
                  Delivering to: {order.shippingAddress}, {order.city},{" "}
                  {order.state} - {order.pincode}
                </p>
              </article>
            ))
          )}
        </section>
      ) : (
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl font-black uppercase text-ink">
              Your Saved Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex min-h-11 items-center gap-2 bg-green px-5 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_var(--ink)]"
            >
              {showAddForm ? "Cancel" : "+ Add new address"}
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleSaveAddress}
              className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_var(--ink)]"
            >
              <h3 className="mb-4 font-display text-2xl font-black uppercase text-ink">
                New Delivery Address
              </h3>
              {addressError && (
                <div className="mb-4 border-2 border-[#9a1b1b] bg-[#fff0f0] p-3 text-xs font-bold text-[#9a1b1b]">
                  {addressError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                    Address label *
                  </label>
                  <input
                    type="text"
                    required
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Enter label (Home, Office, Parents)"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                    Full name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter recipient full name"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                    Phone number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                    PIN code *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    required
                    value={pincode}
                    onChange={(e) =>
                      setPincode(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="Enter 6-digit PIN code"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                    Street address / House / Apartment *
                  </label>
                  <input
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="Enter street address"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Enter city"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                    State *
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-ink">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="h-4 w-4 accent-green"
                />
                Set as default delivery address
              </label>

              <button
                type="submit"
                disabled={savingAddress}
                className="mt-5 inline-flex min-h-12 items-center gap-3 bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_var(--ink)] disabled:opacity-60"
              >
                {savingAddress ? "Saving..." : "Save address"}
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="border-2 border-ink bg-paper p-8 text-center shadow-[5px_5px_0_var(--ink)]">
              <p className="text-sm text-muted">
                No saved addresses yet. Add your home, office, or family
                addresses for faster checkout.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`flex flex-col justify-between border-2 bg-paper p-5 shadow-[4px_4px_0_var(--ink)] ${
                    addr.isDefault ? "border-green" : "border-ink"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-yellow px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="bg-light-green px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-green">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-3 font-bold text-ink">{addr.fullName}</p>
                    <p className="mt-1 text-sm text-muted">
                      {addr.streetAddress}, {addr.city}, {addr.state} -{" "}
                      {addr.pincode}
                    </p>
                    <p className="mt-1 text-xs font-bold text-ink">
                      Phone: {addr.phone}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[rgba(21,59,39,0.14)] pt-3">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => void handleSetDefault(addr.id)}
                        className="border border-ink bg-cream px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink hover:bg-yellow"
                      >
                        Set default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDeleteAddress(addr.id)}
                      className="border border-[#9a1b1b] bg-transparent px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#9a1b1b] hover:bg-[#fff0f0]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

