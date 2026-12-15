import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 border-2 border-ink px-2 py-0.5 text-xs font-bold w-fit", {
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground",
      secondary: "bg-rol-soft text-ink",
      accent: "bg-logro text-ink uppercase tracking-[0.04em]",
      outline: "bg-leche text-foreground",
    },
  },
  defaultVariants: { variant: "default" },
});

function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
