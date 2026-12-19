import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none",
  {
    variants: {
      variant: {
        default:
          "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100",
        secondary:
          "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200/80",
        destructive:
          "border-red-200 bg-red-50 text-red-700 hover:bg-red-100",
        outline:
          "border-slate-200 text-slate-700 hover:bg-slate-50",
        success:
          "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
        warning:
          "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
        purple:
          "border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100",
      },
      size: {
        sm: "text-[11px] px-2 py-0.5 font-medium",
        default: "text-xs px-2.5 py-0.5",
        lg: "text-xs px-3 py-1 font-semibold",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, size }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
