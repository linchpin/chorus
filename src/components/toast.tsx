import * as RadixToast from "@radix-ui/react-toast";
import { CircleCheck, Info, X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "../lib/cn";

export type ToastTone = "info" | "success";

interface ToastEntry {
	id: number;
	text: string;
	tone: ToastTone;
}

const ICONS = { info: Info, success: CircleCheck } as const;

/** More than this at once is a list, not a passing word: the oldest makes way. */
const MAX_SHOWN = 3;

let entries: readonly ToastEntry[] = [];
let nextId = 0;
const listeners = new Set<() => void>();

function update(next: readonly ToastEntry[]) {
	entries = next;
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

const current = () => entries;

/** Long enough to read: five seconds, and more for a long message. */
function durationOf(text: string): number {
	return Math.max(5000, 2000 + text.length * 70);
}

/**
 * Says that what the reader just did worked, then leaves. `AdminShell` shows it, so it
 * works from anywhere and outlives a change of page.
 *
 * Only for good news nobody needs to act on. A failure, or anything the reader may need to
 * read twice, is a `Notice`, which stays: hence no failure tone.
 */
export function toast(text: string, { tone = "success" }: { tone?: ToastTone } = {}): void {
	nextId += 1;
	update([...entries, { id: nextId, text, tone }].slice(-MAX_SHOWN));
}

/**
 * Where toasts appear. Built on Radix rather than Sonner, which adds a stylesheet without a
 * nonce and so breaks under a strict Content Security Policy.
 */
export function Toaster() {
	const shown = useSyncExternalStore(subscribe, current, current);

	return (
		<RadixToast.Provider label="Notification">
			{shown.map(({ id, text, tone }) => {
				const Icon = ICONS[tone];
				return (
					<RadixToast.Root
						key={id}
						type="background"
						duration={durationOf(text)}
						onOpenChange={(open) => {
							if (!open) update(entries.filter((entry) => entry.id !== id));
						}}
						data-slot="toast"
						data-tone={tone}
						className={cn(
							"flex items-start gap-3 rounded-chorus-md border border-white/25 bg-chorus-ink py-3 pr-3 pl-4 font-chorus text-sm leading-5 text-white",
							"transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none",
							"data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x)",
							"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus",
						)}
					>
						<Icon aria-hidden="true" className="size-5 shrink-0" />
						<RadixToast.Description className="min-w-0 flex-1 break-words">
							{text}
						</RadixToast.Description>
						<RadixToast.Close
							aria-label="Dismiss"
							className="-my-1 flex size-7 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chorus-focus"
						>
							<X aria-hidden="true" className="size-4" />
						</RadixToast.Close>
					</RadixToast.Root>
				);
			})}
			<RadixToast.Viewport className="fixed right-4 bottom-4 z-[60] m-0 flex w-[calc(100vw-2rem)] list-none flex-col gap-2 p-0 outline-none sm:right-8 sm:bottom-8 sm:w-96" />
		</RadixToast.Provider>
	);
}
