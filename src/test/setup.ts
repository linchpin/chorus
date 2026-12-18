import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

/*
 * jsdom leaves out a few browser APIs Radix reaches for when it positions a menu or a
 * tooltip. These stand-ins do nothing; the tests are about behavior, not layout.
 */
class ResizeObserverStub {
	observe() {}
	unobserve() {}
	disconnect() {}
}

globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};

afterEach(() => {
	cleanup();
	window.localStorage.clear();
});
