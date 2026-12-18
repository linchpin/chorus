import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** A page to look at the components while building them. Never built or published. */
export default defineConfig({
	root: "playground",
	plugins: [react(), tailwindcss()],
	server: { port: 5199 },
});
