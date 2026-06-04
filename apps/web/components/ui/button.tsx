import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" && "bg-primary text-white hover:bg-teal-800",
        variant === "secondary" && "border border-border bg-white text-foreground hover:bg-slate-50",
        variant === "danger" && "bg-danger text-white hover:bg-red-800",
        variant === "ghost" && "bg-transparent text-foreground hover:bg-slate-100",
        className
      )}
      {...props}
    />
  )
);

Button.displayName = "Button";
