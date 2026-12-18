import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

/**
 * Every button is a pill. Labels are bold and uppercase. Nothing lifts or casts a shadow on
 * hover: a button changes its fill, one step at a time. Disabled is a fill of its own, not
 * an opacity fade, so it reads as off rather than as faint.
 */
export const buttonVariants = cva(
	[
		"inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-chorus font-bold uppercase tracking-[0.04em] transition-colors",
		"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
		"disabled:pointer-events-none disabled:border-transparent disabled:bg-chorus-disabled disabled:text-chorus-disabled-ink",
		"[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4",
	],
	{
		variants: {
			variant: {
				/** One per screen: the screen's main action. */
				primary:
					"bg-chorus-black text-white hover:bg-chorus-dark-hover active:bg-chorus-dark-pressed",
				/** Every secondary action. */
				ghost:
					"border-2 border-chorus-ink bg-chorus-surface text-chorus-ink hover:bg-chorus-ink hover:text-white",
				/** Only inside a confirmation that names what is lost. */
				danger:
					"bg-chorus-danger text-white hover:bg-chorus-danger-hover active:bg-chorus-danger-pressed",
				/** A quiet action beside others, such as clearing filters. */
				plain: "bg-transparent text-chorus-ink hover:bg-chorus-hover",
			},
			size: {
				md: "h-10 px-5 text-sm",
				sm: "h-8 px-3 text-[13px]",
				icon: "size-10",
				"icon-sm": "size-8",
			},
		},
		defaultVariants: {
			variant: "primary",
			size: "md",
		},
	},
);

export interface ButtonProps extends ComponentProps<"button">, VariantProps<typeof buttonVariants> {
	/** Render the single child (a link, say) with the button's look, instead of a `<button>`. */
	asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
	const Component = asChild ? Slot : "button";
	return (
		<Component
			data-slot="button"
			className={cn(buttonVariants({ variant, size }), className)}
			{...(asChild ? {} : { type: props.type ?? "button" })}
			{...props}
		/>
	);
}
