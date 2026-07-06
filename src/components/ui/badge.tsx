import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold transition-colors", {
  variants: {
    variant: {
      default: "bg-primary/10 text-primary",
      mint: "bg-secondary/20 text-teal-700 dark:text-teal-200",
      lavender: "bg-accent/20 text-accent-foreground",
      outline: "border border-border text-foreground",
      warning: "bg-amber-100 text-amber-800"
    }
  },
  defaultVariants: { variant: "default" }
});

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
