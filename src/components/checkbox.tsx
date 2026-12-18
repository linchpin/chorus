import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check, Minus } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

/**
 * A 16px checkbox with a 4px radius, so it never reads as a radio button. Checked, it fills
 * with ink. `checked="indeterminate"` shows a dash, for a header that selects some rows.
 */
export function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) {
	return (
		<CheckboxPrimitive.Root
			data-slot="checkbox"
			className={cn(
				"peer flex size-4 shrink-0 items-center justify-center rounded-chorus-sm border border-chorus-field-line bg-chorus-surface text-white transition-colors",
				"hover:border-chorus-ink data-[state=checked]:border-chorus-ink data-[state=checked]:bg-chorus-ink data-[state=indeterminate]:border-chorus-ink data-[state=indeterminate]:bg-chorus-ink",
				"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
				"disabled:cursor-not-allowed disabled:border-chorus-disabled disabled:bg-chorus-disabled",
				className,
			)}
			{...props}
		>
			<CheckboxPrimitive.Indicator className="flex items-center justify-center">
				{props.checked === "indeterminate" ? (
					<Minus aria-hidden="true" className="size-3" strokeWidth={3} />
				) : (
					<Check aria-hidden="true" className="size-3" strokeWidth={3} />
				)}
			</CheckboxPrimitive.Indicator>
		</CheckboxPrimitive.Root>
	);
}
