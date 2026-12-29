import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { styleNonce } from "../lib/nonce";

export interface PillSelectOption {
	value: string;
	label: ReactNode;
	/** Shown after the label in the open list only, such as how many rows carry it. */
	hint?: ReactNode;
}

export interface PillSelectProps {
	value: string;
	onValueChange: (value: string) => void;
	options: PillSelectOption[];
	/** Names the control for assistive tech, since a toolbar select has no visible label. */
	label: string;
	/** What the closed pill says. Defaults to the selected option's label. */
	display?: ReactNode;
	className?: string;
}

/**
 * One choice from a short list, drawn as a 32px pill: a toolbar filter, a sort, a page size.
 * The pill names the choice; anything extra, such as counts, belongs to the open list.
 */
export function PillSelect({
	value,
	onValueChange,
	options,
	label,
	display,
	className,
}: PillSelectProps) {
	const selected = options.find((option) => option.value === value);

	return (
		<SelectPrimitive.Root value={value} onValueChange={onValueChange}>
			<SelectPrimitive.Trigger
				aria-label={label}
				data-slot="pill-select"
				className={cn(
					"inline-flex h-8 min-w-36 max-w-64 items-center justify-between gap-2 rounded-full border border-chorus-field-line bg-chorus-surface px-3 font-chorus text-sm text-chorus-ink transition-colors",
					"hover:border-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus data-[state=open]:border-chorus-ink",
					className,
				)}
			>
				<span className="truncate">
					<SelectPrimitive.Value>{display ?? selected?.label}</SelectPrimitive.Value>
				</span>
				<SelectPrimitive.Icon>
					<ChevronDown aria-hidden="true" className="size-3.5 text-chorus-muted" />
				</SelectPrimitive.Icon>
			</SelectPrimitive.Trigger>
			<SelectPrimitive.Portal>
				<SelectPrimitive.Content
					position="popper"
					sideOffset={6}
					className="z-50 max-h-80 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-chorus-lg border border-chorus-line bg-chorus-surface font-chorus text-sm text-chorus-ink"
				>
					<SelectPrimitive.Viewport nonce={styleNonce()} className="p-1.5">
						{options.map((option) => (
							<SelectPrimitive.Item
								key={option.value}
								value={option.value}
								className="relative flex h-9 cursor-pointer select-none items-center gap-2 rounded-chorus-md pr-8 pl-3 outline-none data-[highlighted]:bg-chorus-hover"
							>
								<SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
								{option.hint !== undefined ? (
									<span className="tabular-nums text-chorus-muted">{option.hint}</span>
								) : null}
								<SelectPrimitive.ItemIndicator className="absolute right-3">
									<Check aria-hidden="true" className="size-3.5" />
								</SelectPrimitive.ItemIndicator>
							</SelectPrimitive.Item>
						))}
					</SelectPrimitive.Viewport>
				</SelectPrimitive.Content>
			</SelectPrimitive.Portal>
		</SelectPrimitive.Root>
	);
}
