import { cn } from "../../utils/cn";
import { useLocaleStore } from "../../stores/localeStore";
import { useT } from "../../lib/i18n";

interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeStyles: Record<string, string> = {
  sm: "w-4 h-4 border-2",
  md: "w-6 h-6 border-2",
  lg: "w-8 h-8 border-3",
};

export function Spinner({ size = "sm", className }: SpinnerProps) {
  return (
    <div
      className={cn(
        "border-primary/30 border-t-primary rounded-full animate-spin",
        sizeStyles[size],
        className,
      )}
    />
  );
}

export function LoadingScreen({ message }: { message?: string }) {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-text-secondary text-sm">{message ?? _("common.loading")}</p>
      </div>
    </div>
  );
}
