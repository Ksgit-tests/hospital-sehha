import { forwardRef, useId } from "react";
import { cn } from "../../utils/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, icon, className, type = "text", ...props }, ref) => {
    const id = useId();

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-gray-700">
            {label}
          </label>
        )}

        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={id}
            type={type}
            aria-invalid={!!error}
            className={cn(
              "w-full h-11 rounded-xl border text-sm outline-none bg-white transition-colors placeholder:text-gray-400",
              icon && "pl-10",
              error
                ? "border-danger focus:ring-2 focus:ring-danger/20"
                : "border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/15",
              className,
            )}
            {...props}
          />
        </div>

        {hint && !error && (
          <p className="text-xs text-gray-400">{hint}</p>
        )}

        {error && (
          <p role="alert" className="text-xs font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
