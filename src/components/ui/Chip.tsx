import { X } from "lucide-react";
import { clsx } from "clsx";

interface ChipProps {
  label?: string;
  children?: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "info" | "accent" | "stock-in" | "stock-low" | "stock-out";
  size?: "sm" | "md" | "lg";
  removable?: boolean;
  onRemove?: () => void;
  icon?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties | undefined;
  onClick?: () => void;
}

const variantStyles = {
  default: "bg-ash-100 text-ink border border-ash-200",
  success: "bg-teal-50 text-teal-700 border border-teal-200",
  warning: "bg-gold-50 text-gold-700 border border-gold-200",
  error: "bg-red-50 text-red-700 border border-red-200",
  info: "bg-blue-50 text-blue-700 border border-blue-200",
  accent: "bg-gold-100 text-gold-700 border border-gold-300",
  "stock-in": "bg-teal-50 text-teal-700 border border-teal-200",
  "stock-low": "bg-gold-50 text-gold-700 border border-gold-200",
  "stock-out": "bg-ash-50 text-ash-500 border border-ash-200",
};

const sizeStyles = {
  sm: "px-2 py-0.5 text-[var(--text-mono-small)] gap-1",
  md: "px-3 py-1 text-[var(--text-mono)] gap-1.5",
  lg: "px-4 py-1.5 text-sm gap-2",
};

const indicatorStyles = {
  "stock-in": "bg-teal-600",
  "stock-low": "bg-gold-600",
  "stock-out": "bg-ash-400",
};

export function Chip({
  label,
  children,
  variant = "default",
  size = "md",
  removable = false,
  onRemove,
  icon,
  className = "",
  style,
  onClick,
}: ChipProps) {
  const isStockVariant = ["stock-in", "stock-low", "stock-out"].includes(variant);

  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className={clsx(
        "inline-flex items-center font-mono tracking-tight rounded-full border transition-colors focus-luxury",
        variantStyles[variant],
        sizeStyles[size],
        onClick && "cursor-pointer hover:opacity-80",
        className
      )}
      aria-label={label || (children ? String(children) : "Chip")}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children ?? label}</span>
      {isStockVariant && (
        <span
          className={clsx("w-1.5 h-1.5 rounded-full flex-shrink-0", indicatorStyles[variant as keyof typeof indicatorStyles])}
          aria-hidden="true"
        />
      )}
      {removable && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={clsx(
            "ml-1 flex items-center justify-center rounded-full transition-colors focus-luxury",
            size === "sm" && "w-4 h-4",
            size === "md" && "w-5 h-5",
            size === "lg" && "w-6 h-6"
          )}
          aria-label={`Remove ${label || children}`}
        >
          <X className={clsx("text-current opacity-60 hover:opacity-100", size === "sm" && "w-3 h-3", size !== "sm" && "w-4 h-4")} />
        </button>
      )}
    </button>
  );
}
