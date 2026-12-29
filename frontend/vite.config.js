import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Without the React plugin the JSX fails at runtime with "React is not defined"
export default defineConfig({ plugins: [react()] });
