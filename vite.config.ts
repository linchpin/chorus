import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import pkg from "./package.json" with { type: "json" };

/**
 * Chorus builds as an ES module library. Everything an app already has, or must share
 * one copy of (React, and every runtime dependency), stays external so the app's bundler
 * resolves it once. The stylesheet is not bundled: `dist/theme.css` is copied as written,
 * because the consuming app's Tailwind compiles it together with its own CSS.
 */
const external = [
	...Object.keys(pkg.peerDependencies),
	...Object.keys(pkg.dependencies),
	"react/jsx-runtime",
];

export default defineConfig({
	plugins: [react()],
	build: {
		lib: {
			entry: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
			formats: ["es"],
			fileName: "index",
		},
		rollupOptions: {
			external: (id) => external.some((name) => id === name || id.startsWith(`${name}/`)),
		},
		sourcemap: true,
		emptyOutDir: true,
	},
	test: {
		environment: "jsdom",
		setupFiles: ["src/test/setup.ts"],
		include: ["src/**/*.test.{ts,tsx}"],
	},
});
