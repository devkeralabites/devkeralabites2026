import {
  ArrowRight,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  X,
} from "lucide-react";

export type IconName =
  | "bag"
  | "cart"
  | "menu"
  | "close"
  | "arrow"
  | "minus"
  | "plus";

type IconProps = {
  name: IconName;
  size?: number;
  className?: string;
};

const ICON_MAP = {
  bag: ShoppingBag,
  cart: ShoppingCart,
  menu: Menu,
  close: X,
  arrow: ArrowRight,
  minus: Minus,
  plus: Plus,
} as const;

/** Renders a crisp Lucide React icon. */
export function Icon({ name, size = 20, className = "" }: IconProps) {
  const Component = ICON_MAP[name];
  return (
    <Component
      size={size}
      strokeWidth={2}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}
