import type { Metadata } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";
import { StoreShell } from "@/components/StoreShell";
import { CartProvider } from "@/context/CartContext";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${dmSans.variable}`}
    >
      <body className="antialiased overflow-x-hidden">
        <CartProvider>
          <StoreShell>{children}</StoreShell>
        </CartProvider>
      </body>
    </html>
  );
}
