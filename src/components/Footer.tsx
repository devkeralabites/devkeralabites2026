import Link from "next/link";
import { SnackImage } from "./SnackImage";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink px-5 pt-[70px] pb-[25px] text-white md:px-[5%]">
      <div className="grid grid-cols-2 gap-10 pb-[70px] md:grid-cols-[2fr_repeat(3,1fr)]">
        <Link
          className="col-span-2 mb-[25px] inline-flex min-h-11 items-center justify-self-start bg-paper px-3.5 py-2.5 md:col-span-1 md:mb-0"
          href="/"
          aria-label="Kerala Bites home"
        >
          <SnackImage
            image="logo"
            alt="Kerala Bites"
            className="h-auto w-36 object-contain sm:w-44"
          />
        </Link>

        <div className="flex flex-col items-start gap-3 text-xs">
          <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-footer-heading">
            Snack shop
          </h4>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/shop">
            All flavors
          </Link>
          <Link
            className="transition-opacity duration-200 hover:opacity-58"
            href="/shop?category=chips"
          >
            Banana chips
          </Link>
          <Link
            className="transition-opacity duration-200 hover:opacity-58"
            href="/shop?category=jars"
          >
            Snack jars
          </Link>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/orders">
            Track order
          </Link>
        </div>

        <div className="flex flex-col items-start gap-3 text-xs">
          <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-footer-heading">
            Good stuff
          </h4>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/story">
            Our story
          </Link>
          <Link
            className="transition-opacity duration-200 hover:opacity-58"
            href="/story#principles"
          >
            Why crunch?
          </Link>
          <Link
            className="transition-opacity duration-200 hover:opacity-58"
            href="/shipping-returns"
          >
            Shipping &amp; returns
          </Link>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/privacy">
            Privacy policy
          </Link>
        </div>

        <div className="flex flex-col items-start gap-3 text-xs">
          <h4 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-footer-heading">
            Say hey
          </h4>
          <a
            className="transition-opacity duration-200 hover:opacity-58"
            href="tel:+919995799177"
          >
            +91 99957 99177
          </a>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/contact">
            Contact &amp; bulk orders
          </Link>
          <Link className="transition-opacity duration-200 hover:opacity-58" href="/terms">
            Terms of service
          </Link>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-2 border-t border-white/20 pt-[22px] text-[10px] uppercase tracking-[0.07em] text-white/55 md:flex-row">
        <span>© {year} Kerala Bites · The Friends’ Food Company</span>
        <span>Chathannoor, Kollam, Kerala · Razorpay Secured</span>
      </div>
    </footer>
  );
}
