// The theme ships as written: the consuming app's Tailwind compiles it with its own CSS,
// so there is nothing to build, only a file to put beside the compiled components.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("dist", { recursive: true });
copyFileSync("src/styles/theme.css", "dist/theme.css");
console.log("copied src/styles/theme.css -> dist/theme.css");
