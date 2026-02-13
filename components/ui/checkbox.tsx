"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer size-4 shrink-0 rounded-sm border border-black/60 " +
          "data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-primary-foreground " +
          "dark:bg-white/10 dark:border-white/70 dark:data-[state=checked]:bg-primary " +
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:border-ring " +
          "aria-invalid:border-destructive aria-invalid:ring-destructive/20 " +
          "dark:aria-invalid:ring-destructive/40 " +
          "disabled:cursor-not-allowed disabled:opacity-50 shadow-xs transition-shadow outline-none",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current"
      >
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
