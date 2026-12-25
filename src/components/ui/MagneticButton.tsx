import { useRef, useState, MouseEvent, useEffect } from "react";
import { useReducedMotion } from "@hooks/useReducedMotion";

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  "aria-label"?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export function MagneticButton({
  children,
  onClick,
  variant = "primary",
  size = "md",
  className = "",
  "aria-label": ariaLabel,
  disabled = false,
  type = "button",
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const pendingRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const flushPosition = () => {
    rafRef.current = null;
    setPosition(pendingRef.current);
  };

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || disabled) return;
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    pendingRef.current = {
      x: (e.clientX - rect.left - rect.width / 2) * 0.15,
      y: (e.clientY - rect.top - rect.height / 2) * 0.15,
    };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(flushPosition);
    }
  };

  const handleMouseLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (reducedMotion) return;
    setPosition({ x: 0, y: 0 });
  };

  const handleClick = (_e: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    triggerHaptic("tap");
    if (onClick) onClick();
  };

  const baseStyles = `
    relative inline-flex items-center justify-center
    font-sans font-medium
    rounded-md
    focus-luxury
    tactile-press
    transition-transform duration-base ease-standard
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const variantStyles = {
    primary: "bg-ink text-paper hover:bg-ink/90",
    secondary: "border border-ink text-ink hover:bg-ink/5",
    ghost: "text-ink hover:bg-ash-100",
  };

  const sizeStyles = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-5 py-2.5 text-base",
    lg: "px-8 py-3.5 text-lg",
  };

  const style = {
    transform: `translate(${position.x}px, ${position.y}px)`,
  };

  return (
    <button
      ref={buttonRef}
      type={type}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      style={style}
    >
      {children}
    </button>
  );
}

function triggerHaptic(kind: "tap" | "select" | "success" | "subtle" | "error" | "warning") {
  if (typeof window === "undefined") return;
  const enabled = localStorage.getItem("fragpedia_haptics_v1") !== "false";
  if (!enabled) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;
  if (!navigator.vibrate) return;

  const patterns = {
    subtle: 6,
    tap: 9,
    select: 13,
    success: [10, 35, 10],
    error: [50, 30, 50],
    warning: [20, 20, 20, 20, 20],
  };
  navigator.vibrate(patterns[kind]);
}
