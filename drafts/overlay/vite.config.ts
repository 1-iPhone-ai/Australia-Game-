import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// @ts-expect-error a plain JavaScript tool
import { australiaGame, joinedFile } from "./tools/build/vite-plugin.mjs";

// The game is written in many files (src/) and runs as one: tools/build joins them. `npm run dev` includes the self-tests, a build does not.
export default defineConfig(({ command }) => {
  const tests = command === "serve";
  return {
    plugins: [australiaGame({ tests }), react()],
    resolve: { alias: { "australia-game": joinedFile(tests) } },
    build: { chunkSizeWarningLimit: 12000 },
    server: { host: "0.0.0.0", port: 5173, strictPort: true, fs: { allow: ["."] } },
    preview: { host: "0.0.0.0", port: 5173, strictPort: true },
  };
});
