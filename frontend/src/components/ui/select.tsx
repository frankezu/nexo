import * as React from "react";
import { cn } from "@/lib/utils";

/** Select nativo con el mismo estilo que Input (accesible y liviano para la demo). */
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="select"
      className={cn(
        "h-11 w-full border-2 border-ink bg-white px-3 text-base outline-none focus-visible:shadow-boton",
        className,
      )}
      {...props}
    />
  );
}

export { NativeSelect };
