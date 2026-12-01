import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");

	return {
		build: { cssCodeSplit: false },
		plugins: [
			vue({
				template: {
					compilerOptions: {
						isCustomElement: (tag) => tag === "search",
					},
				},
			}),
		],
		resolve: {
			alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
		},
		server: {
			proxy: {
				"^/(api|uploads|graphql)(/|$)": {
					changeOrigin: true,
					secure: false,
					target: env.API_PROXY_TARGET || "http://localhost:4000",
				},
			},
			strictPort: true,
		},
		test: { environment: "jsdom" },
	};
});
