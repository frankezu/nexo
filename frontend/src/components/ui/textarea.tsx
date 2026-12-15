import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn("flex min-h-24 w-full border-2 border-ink bg-leche px-3 py-2 text-base outline-none placeholder:text-muted-foreground focus-visible:shadow-boton", className)} {...props} />;
}

export { Textarea };
