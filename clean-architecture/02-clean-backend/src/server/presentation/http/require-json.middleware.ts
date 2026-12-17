/*
  middleware: solo deja pasar peticiones cuyo body se declare como JSON.
  si el Content-Type no es application/json, responde 415 y la ruta no
  llega a ejecutarse.

  existe para no repetir esta comprobación en cada ruta que recibe un body.
  solo mira el header: no comprueba que el JSON sea válido ni sus campos.
*/

import type { MiddlewareHandler } from "hono/types";

export const requireJson: MiddlewareHandler = async (context, next) => {
	// puede venir como "application/json; charset=utf-8"
	const contentType = context.req.header("Content-Type");
	const mediaType = contentType?.split(";")[0]?.trim().toLowerCase();

	if (mediaType !== "application/json") {
		return context.json(
			{ error: "Content-Type must be application/json" },
			415,
		);
	}

	// este next permite dejar pasar a lo siguiente (en este caso la ruta)
	await next();
};
