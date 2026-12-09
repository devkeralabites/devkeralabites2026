export type IconName = "bag" | "menu" | "close" | "arrow" | "minus" | "plus";

type IconProps = {
  name: IconName;
  size?: number;
  className?: string;
};

/** Renders an exported SVG icon from /public/icons/ with crisp dimensions. */
export function Icon({ name, size = 22, className = "" }: IconProps) {
  return (
    <img
      src={`/icons/${name}.svg`}
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 transition-[filter] duration-200 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

