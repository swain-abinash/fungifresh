import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[var(--ff-badge-bg)] text-[var(--ff-badge-text)]",
        leaf: "bg-[#4D9A2A]/15 text-[var(--ff-primary)]",
        forest: "bg-[var(--ff-primary)] text-[var(--ff-primary-fg)]",
        ocean: "bg-[#0B63A7] text-white",
        earth: "bg-amber-100 text-amber-900",
        danger: "bg-red-100 text-red-800",
        outline:
          "border border-[var(--ff-border)] bg-[var(--ff-surface)] text-[var(--ff-text-muted)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
