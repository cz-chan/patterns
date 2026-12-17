import { Hono } from "hono";

export function createPublicRouter() {
	const app = new Hono();

	/*
    hono no tiene un (request, response) seperados como express
    sino un único contexto (context) que tiene todo

  */
	app.get("/", (context) =>
		context.json({
			message: "Hola Mundo",
		}),
	);

	return app;
}
