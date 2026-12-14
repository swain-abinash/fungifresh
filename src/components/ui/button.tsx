import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ff-ring)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--ff-primary)] text-[var(--ff-primary-fg)] shadow-sm hover:bg-[var(--ff-primary-hover)] active:scale-[0.98]",
        secondary:
          "bg-[var(--ff-secondary)] text-white shadow-sm hover:opacity-90 active:scale-[0.98]",
        outline:
          "border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-primary)] hover:bg-[var(--ff-bg-soft)] hover:border-[var(--ff-primary)]",
        ghost: "text-[var(--ff-primary)] hover:bg-[var(--ff-badge-bg)]",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 shadow-sm",
        whatsapp:
          "bg-[#1F8B4C] text-white shadow-sm hover:bg-[#18703D] active:scale-[0.98]",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-3.5 text-xs rounded-lg",
        lg: "h-12 px-7 text-base rounded-xl",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
