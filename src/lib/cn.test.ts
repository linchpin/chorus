import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
	it("joins conditional classes", () => {
		expect(cn("a", false && "b", undefined, "c")).toBe("a c");
	});

	it("lets a later Chorus color win over an earlier one", () => {
		expect(cn("bg-chorus-ink", "bg-chorus-black")).toBe("bg-chorus-black");
	});

	it("lets an app override a Chorus class with its own", () => {
		expect(cn("h-10 px-5", "px-8")).toBe("h-10 px-8");
	});
});
