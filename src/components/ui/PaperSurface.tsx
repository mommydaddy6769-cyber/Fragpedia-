import { ReactNode, CSSProperties } from "react";

interface PaperSurfaceProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties | undefined;
  as?: "div" | "section" | "article" | "main" | "aside";
  withGrain?: boolean;
}

export function PaperSurface({
  children,
  className = "",
  style,
  as: Component = "div",
  withGrain = true,
}: PaperSurfaceProps) {
  return (
    <Component
      className={`relative bg-surface ${withGrain ? "before:content-[''] before:absolute before:inset-0 before:bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNTYiIGhlaWdodD0iMjU2IiB2aWV3Qm94PSIwIDAgMjU2IDI1NiI+PGZpbHRlciBpZD0ibm9pc2UiPjxmZVR1cmJ1bGVuY2UgdHlwZT0iZnJhY3RhbE5vaXNlIiBiYXNlRnJlcXVlbmN5PSIwLjg1IiBudW1PY3RhdmVzPSI0IiBzdGl0Y2hUaWxlcz0ic3RpdGNoIiByZXN1bHQ9Im5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjxmZUNvbXBvbmVudFRyYW5zZmVyPjxmZUZ1bmMgdHlwZT0idGFibGUiIHRhYmxlVmFsdWVzPSIwIDAuMDciLz48L2ZlQ29tcG9uZW50VHJhbnNmZXI+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsdGVyPSJ1cmwoI25vaXNlKSIvPjwvc3ZnPg==')] before:pointer-events-none before:opacity-[0.07] before:rounded-inherit" : ""} ${className}`}
      style={style}
    >
      {children}
    </Component>
  );
}

interface CardSurfaceProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties | undefined;
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

export function CardSurface({
  children,
  className = "",
  style,
  hover = false,
  padding = "md",
}: CardSurfaceProps) {
  const paddingStyles = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <PaperSurface
      withGrain
      className={`
        rounded-xl border border-ash-200 shadow-md
        ${paddingStyles[padding]}
        ${hover ? "transition-all duration-base ease-standard hover:shadow-lg hover:border-ash-300" : ""}
        ${className}
      `}
      style={style}
    >
      {children}
    </PaperSurface>
  );
}
