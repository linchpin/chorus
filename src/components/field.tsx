import * as SwitchPrimitive from "@radix-ui/react-switch";
import { ChevronDown } from "lucide-react";
import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "../lib/cn";
import { Checkbox } from "./checkbox";

const CONTROL = cn(
	"w-full rounded-chorus-md border border-chorus-field-line bg-chorus-surface px-3 font-chorus text-base text-chorus-ink transition-colors sm:text-sm",
	"placeholder:text-chorus-muted hover:border-chorus-ink",
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
	"disabled:cursor-not-allowed disabled:border-chorus-line disabled:bg-chorus-ground disabled:text-chorus-muted",
	"aria-invalid:border-chorus-danger",
);

interface FieldText {
	label: ReactNode;
	/** One line under the control: the format it wants, or what it affects. */
	hint?: ReactNode;
	/** What is wrong with the value. It replaces the hint and marks the control invalid. */
	error?: ReactNode;
}

function useField(id: string | undefined, hint: ReactNode, error: ReactNode) {
	const own = useId();
	const controlId = id ?? own;
	const noteId = `${controlId}-note`;
	return {
		noteId,
		control: {
			id: controlId,
			"aria-describedby": hint || error ? noteId : undefined,
			"aria-invalid": error ? true : undefined,
		},
	};
}

function Shell({
	label,
	hint,
	error,
	controlId,
	noteId,
	children,
}: FieldText & { controlId: string; noteId: string; children: ReactNode }) {
	return (
		<div data-slot="field" className="flex w-full min-w-0 flex-col gap-1.5 font-chorus">
			<label htmlFor={controlId} className="text-sm font-bold leading-5 text-chorus-ink">
				{label}
			</label>
			{children}
			{error || hint ? (
				<p
					id={noteId}
					className={cn(
						"m-0 text-xs leading-4",
						error ? "text-chorus-danger" : "text-chorus-muted",
					)}
				>
					{error || hint}
				</p>
			) : null}
		</div>
	);
}

export interface TextFieldProps extends ComponentProps<"input">, FieldText {}

/** A labelled text input. The label is always visible; a placeholder is only an example. */
export function TextField({ label, hint, error, id, className, ...props }: TextFieldProps) {
	const { control, noteId } = useField(id, hint, error);
	return (
		<Shell label={label} hint={hint} error={error} controlId={control.id} noteId={noteId}>
			<input {...props} {...control} className={cn(CONTROL, "h-10", className)} />
		</Shell>
	);
}

export interface TextAreaFieldProps extends ComponentProps<"textarea">, FieldText {}

/** A labelled text area, for several lines: a list of URLs, or a note. */
export function TextAreaField({ label, hint, error, id, className, ...props }: TextAreaFieldProps) {
	const { control, noteId } = useField(id, hint, error);
	return (
		<Shell label={label} hint={hint} error={error} controlId={control.id} noteId={noteId}>
			<textarea rows={3} {...props} {...control} className={cn(CONTROL, "py-2", className)} />
		</Shell>
	);
}

export interface SelectFieldProps extends ComponentProps<"select">, FieldText {
	options: { value: string; label: string }[];
}

/** A labelled native select: a form's choice, where `PillSelect` is a toolbar's. */
export function SelectField({
	label,
	hint,
	error,
	id,
	options,
	className,
	...props
}: SelectFieldProps) {
	const { control, noteId } = useField(id, hint, error);
	return (
		<Shell label={label} hint={hint} error={error} controlId={control.id} noteId={noteId}>
			<span className="relative flex">
				<select
					{...props}
					{...control}
					className={cn(CONTROL, "h-10 appearance-none pr-9", className)}
				>
					{options.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
				<ChevronDown
					aria-hidden="true"
					className="pointer-events-none absolute top-3 right-3 size-4 text-chorus-muted"
				/>
			</span>
		</Shell>
	);
}

export interface ToggleFieldProps {
	label: ReactNode;
	hint?: ReactNode;
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
	disabled?: boolean;
	id?: string;
	className?: string;
}

function ToggleText({ id, label, hint }: { id: string; label: ReactNode; hint?: ReactNode }) {
	return (
		<div className="flex min-w-0 flex-col">
			<label htmlFor={id} className="cursor-pointer text-sm font-bold leading-5 text-chorus-ink">
				{label}
			</label>
			{hint ? (
				<p id={`${id}-note`} className="m-0 text-xs leading-4 text-chorus-muted">
					{hint}
				</p>
			) : null}
		</div>
	);
}

/** A checkbox with its label: one thing to agree to, or one of several that apply on save. */
export function CheckboxField({
	label,
	hint,
	checked,
	onCheckedChange,
	disabled,
	id,
	className,
}: ToggleFieldProps) {
	const own = useId();
	const controlId = id ?? own;
	return (
		<div data-slot="checkbox-field" className={cn("flex items-start gap-3 font-chorus", className)}>
			<Checkbox
				id={controlId}
				className="mt-0.5"
				checked={checked}
				disabled={disabled}
				onCheckedChange={(next) => onCheckedChange(next === true)}
				aria-describedby={hint ? `${controlId}-note` : undefined}
			/>
			<ToggleText id={controlId} label={label} hint={hint} />
		</div>
	);
}

/** An on or off setting. Use `CheckboxField` to agree to something or to pick from a list. */
export function SwitchField({
	label,
	hint,
	checked,
	onCheckedChange,
	disabled,
	id,
	className,
}: ToggleFieldProps) {
	const own = useId();
	const controlId = id ?? own;
	return (
		<div data-slot="switch-field" className={cn("flex items-start gap-3 font-chorus", className)}>
			<SwitchPrimitive.Root
				id={controlId}
				checked={checked}
				disabled={disabled}
				onCheckedChange={onCheckedChange}
				aria-describedby={hint ? `${controlId}-note` : undefined}
				className={cn(
					"inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-chorus-field-line bg-chorus-field-line p-0.5 transition-colors",
					"hover:border-chorus-ink data-[state=checked]:border-chorus-ink data-[state=checked]:bg-chorus-ink",
					"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
					"disabled:cursor-not-allowed disabled:border-chorus-disabled disabled:bg-chorus-disabled",
				)}
			>
				<SwitchPrimitive.Thumb className="block size-3.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-4 motion-reduce:transition-none" />
			</SwitchPrimitive.Root>
			<ToggleText id={controlId} label={label} hint={hint} />
		</div>
	);
}

export interface RadioFieldProps<T extends string> {
	/** The question. Hidden from view when the section's heading already asks it. */
	legend: ReactNode;
	hideLegend?: boolean;
	value: T;
	onValueChange: (value: T) => void;
	options: { value: T; label: ReactNode; hint?: ReactNode }[];
	disabled?: boolean;
	className?: string;
}

/** One answer from a few, each with room to say what it means. */
export function RadioField<T extends string>({
	legend,
	hideLegend = false,
	value,
	onValueChange,
	options,
	disabled,
	className,
}: RadioFieldProps<T>) {
	const name = useId();
	return (
		<fieldset
			data-slot="radio-field"
			disabled={disabled}
			className={cn("m-0 flex min-w-0 flex-col gap-3 border-0 p-0 font-chorus", className)}
		>
			<legend
				className={cn(
					"mb-2 p-0 text-sm font-bold leading-5 text-chorus-ink",
					hideLegend && "sr-only",
				)}
			>
				{legend}
			</legend>
			{options.map((option) => {
				const id = `${name}-${option.value}`;
				return (
					<div key={option.value} className="flex items-start gap-3">
						<input
							type="radio"
							id={id}
							name={name}
							value={option.value}
							checked={option.value === value}
							onChange={() => onValueChange(option.value)}
							aria-describedby={option.hint ? `${id}-note` : undefined}
							className="mt-0.5 size-4 shrink-0 cursor-pointer accent-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus disabled:cursor-not-allowed"
						/>
						<ToggleText id={id} label={option.label} hint={option.hint} />
					</div>
				);
			})}
		</fieldset>
	);
}
