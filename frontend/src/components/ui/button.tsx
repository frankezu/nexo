import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  // Estilo E: borde 2px ink, esquinas rectas y sombra dura que se "hunde" al apretar.
  "inline-flex items-center justify-center gap-2 whitespace-nowrap border-2 border-ink text-[15px] font-bold transition-[transform,box-shadow,background-color] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 outline-none active:translate-x-[2px] active:translate-y-[2px]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-boton hover:brightness-95 active:shadow-[1px_1px_0_var(--ink)]",
        secondary: "bg-logro text-ink shadow-boton hover:brightness-95 active:shadow-[1px_1px_0_var(--ink)]",
        outline: "bg-leche text-ink shadow-boton hover:bg-logro-soft active:shadow-[1px_1px_0_var(--ink)]",
        ghost: "border-transparent hover:border-ink hover:bg-leche",
        destructive: "bg-destructive text-white shadow-boton hover:brightness-95",
      },
      size: {
        default: "min-h-11 px-5 py-2",
        sm: "min-h-9 px-3 text-sm",
        lg: "min-h-12 px-6 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
