import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input data-slot="input" className={cn("h-11 w-full border-2 border-ink bg-white px-3 py-1 text-base outline-none placeholder:text-muted-foreground focus-visible:shadow-boton", className)} {...props} />;
}

export { Input };
