import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";
import { StoreShell } from "@/components/StoreShell";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { getCatalogProducts, getSiteContentFromDb } from "@/lib/db";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Kerala Bites — Pure Crunch, The Kerala Way",
    template: "%s | Kerala Bites",
  },
  description:
    "From golden banana chips to traditional maduraseva, discover authentic Kerala snacks delivered pan-India.",
  icons: {
    icon: "/favicon.png",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [products, siteContent] = await Promise.all([
    getCatalogProducts(),
    getSiteContentFromDb(),
  ]);

  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${dmSans.variable}`}
    >
      <body className="antialiased overflow-x-clip" suppressHydrationWarning>
        <AuthProvider>
          <CartProvider products={products}>
            <StoreShell siteContent={siteContent}>{children}</StoreShell>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
