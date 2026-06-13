import { cn } from "../../utils/cn";
import type { TriageScore } from "../../types";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info";
  className?: string;
}

const variantStyles: Record<string, string> = {
  default: "bg-gray-100 text-gray-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  danger: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-caption font-bold",
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

const triageVariants: Record<TriageScore, string> = {
  P1: "danger",
  P2: "warning",
  P3: "warning",
  P4: "success",
};

export function TriageBadge({ score }: { score: TriageScore }) {
  return <Badge variant={triageVariants[score] as BadgeProps["variant"]}>{score}</Badge>;
}
