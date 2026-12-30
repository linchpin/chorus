import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { cn } from "../lib/cn";

export interface DialogProps {
	open: boolean;
	/** Escape, the close button and a click outside all ask to close. */
	onClose: () => void;
	/** Names the dialog. For a confirmation, ask the question: "Remove this domain?" */
	title: ReactNode;
	/** One or two sentences under the title: what happens, or what is lost. */
	description?: ReactNode;
	/** The body: usually a form, ending in `DialogActions`. */
	children?: ReactNode;
	className?: string;
}

/**
 * A modal on Radix's dialog: focus is trapped inside, returns to where it came from, and the
 * page behind holds still. Focus starts on the first field, or on the dialog itself when there
 * is none, so nothing destructive is ever one stray Enter away.
 */
export function Dialog({ open, onClose, title, description, children, className }: DialogProps) {
	// Radix hands focus back to its own trigger. These dialogs open from state, so remember it here.
	const opener = useRef<Element | null>(null);

	return (
		<DialogPrimitive.Root open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
			<DialogPrimitive.Portal>
				<DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-chorus-scrim" />
				<DialogPrimitive.Content
					data-slot="dialog"
					{...(description ? {} : { "aria-describedby": undefined })}
					onOpenAutoFocus={(event) => {
						event.preventDefault();
						opener.current = document.activeElement;
						const content = event.currentTarget as HTMLElement;
						const field = content.querySelector<HTMLElement>(
							"input:not([type=hidden]):not(:disabled), textarea:not(:disabled), select:not(:disabled), [role=checkbox]:not(:disabled), [role=switch]:not(:disabled)",
						);
						(field ?? content).focus();
					}}
					onCloseAutoFocus={(event) => {
						event.preventDefault();
						if (opener.current instanceof HTMLElement) opener.current.focus();
					}}
					className={cn(
						"fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-chorus-lg border border-chorus-line bg-chorus-surface font-chorus font-[425] text-chorus-ink antialiased outline-none",
						className,
					)}
				>
					<div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
						<div className="flex min-w-0 flex-col gap-1">
							<DialogPrimitive.Title className="m-0 text-xl font-extrabold leading-7">
								{title}
							</DialogPrimitive.Title>
							{description ? (
								<DialogPrimitive.Description className="m-0 text-sm leading-5 text-chorus-muted">
									{description}
								</DialogPrimitive.Description>
							) : null}
						</div>
						<DialogPrimitive.Close
							aria-label="Close"
							className="-mt-1 -mr-2 flex size-9 shrink-0 items-center justify-center rounded-full text-chorus-muted transition-colors hover:bg-chorus-hover hover:text-chorus-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus"
						>
							<X aria-hidden="true" className="size-[18px]" />
						</DialogPrimitive.Close>
					</div>
					<div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-6 pt-1 pb-6">
						{children}
					</div>
				</DialogPrimitive.Content>
			</DialogPrimitive.Portal>
		</DialogPrimitive.Root>
	);
}

/** A dialog's or a form's buttons, right-aligned: Cancel first, then the action. */
export function DialogActions({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			data-slot="dialog-actions"
			className={cn("flex flex-wrap items-center justify-end gap-2 pt-2", className)}
		>
			{children}
		</div>
	);
}
