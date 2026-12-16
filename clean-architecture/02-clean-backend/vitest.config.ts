// esta config solo es para el caso de que use node. en mi caso uso bun y este ya trae
// nativo un módulo de tests pero aún así  lo creo

import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		environment: "node",
		include: ["tests/**/*.test.ts"],
	},
});
