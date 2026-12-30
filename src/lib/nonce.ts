import { getNonce, setNonce } from "get-nonce";

/**
 * For an app whose Content Security Policy allows only styles that carry a nonce. Menus,
 * selects and dialogs add a small `<style>` while they are open (to hold the page still, and
 * to hide a list's scrollbar), and it needs the nonce the page was served with. Call this once,
 * before rendering.
 */
export function setStyleNonce(nonce: string): void {
	setNonce(nonce);
}

/** The nonce the app gave, if it gave one. */
export function styleNonce(): string | undefined {
	return getNonce();
}
