/*
  este archivo CONSTRUYE y CONFIGURA LA APP HTTP con lo que es común a todos
  los módulos: conecta las rutas que recibe, responde 404 si la ruta no 
  existe y traduce los errores de dominio a códigos HTTP (400, 409, 500).

  1. Crea la app (new Hono()).
  2. Conecta las rutas que le pasan (app.route).
  3. Define qué responder si la ruta no existe (notFound, 404).
  4. Traduce errores de negocio a HTTP (onError): ValidationError → 400, ConflictError → 409.

  recibe el router desde fuera para no conocer ningún módulo concreto,
  por eso está en shared.
*/

import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";

import { errorHandler } from "../http/error-handler.ts";

export function createHonoApp(userRoutes: Hono) {
	const app = new Hono();

	/** 1. middlewares: antes de las rutas */
	// configuración para establecer un tamaño de body
	app.use(
		bodyLimit({
			maxSize: 64 * 1024,
			onError: (context) =>
				context.json({ error: "Body exceeds the 64 KiB limit" }, 413),
		}),
	);

	/** 2. rutas */
	app.route("/", userRoutes);

	/** 3. casos especiales: el orden da igual */
	// los casos especiales podrían ser errores

	/*
		esta ruta notFound es la ruta 'comodin' ya que cualquier ruta que no sea
		las que tengo dará un 404
	*/
	app.notFound((c) => c.json({ error: "Route not found" }, 404));
	app.onError(errorHandler); // sin paréntesis pq hono la llama cuando le haga falta

	return app;
}
