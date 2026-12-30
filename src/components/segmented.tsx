import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import type { IconComponent } from "./shell/types";

export interface SegmentedProps<T extends string> {
	/** Names the choice for assistive tech. */
	label: string;
	value: T;
	onValueChange: (value: T) => void;
	options: { value: T; label: ReactNode; icon?: IconComponent }[];
	className?: string;
}

/** One of two to five views of the same thing, all of them in sight: Table or Grid, Staff or Clients. */
export function Segmented<T extends string>({
	label,
	value,
	onValueChange,
	options,
	className,
}: SegmentedProps<T>) {
	return (
		<fieldset
			data-slot="segmented"
			className={cn(
				"m-0 inline-flex w-fit max-w-full flex-wrap gap-0.5 rounded-[17px] border border-chorus-field-line p-0.5 font-chorus",
				className,
			)}
		>
			<legend className="sr-only">{label}</legend>
			{options.map((option) => {
				const Icon = option.icon;
				const active = option.value === value;
				return (
					<button
						key={option.value}
						type="button"
						aria-pressed={active}
						onClick={() => onValueChange(option.value)}
						className={cn(
							"inline-flex h-[26px] items-center gap-1.5 rounded-full px-3 text-[13px] font-bold uppercase tracking-[0.04em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
							active ? "bg-chorus-ink text-white" : "text-chorus-ink hover:bg-chorus-hover",
						)}
					>
						{Icon ? <Icon className="size-3.5" /> : null}
						{option.label}
					</button>
				);
			})}
		</fieldset>
	);
}
