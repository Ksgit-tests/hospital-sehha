import { cn } from "../../utils/cn";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg";
  hover?: boolean;
}

const paddingStyles: Record<string, string> = {
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function Card({
  children,
  className,
  padding = "md",
  hover = false,
}: CardProps) {
  return (
    <div
      className={cn(
        "bg-surface rounded-3xl shadow-card border border-outline-variant/10",
        paddingStyles[padding],
        hover && "hover:shadow-md hover:-translate-y-0.5 transition-all duration-200",
        className,
      )}
    >
      {children}
    </div>
  );
}
