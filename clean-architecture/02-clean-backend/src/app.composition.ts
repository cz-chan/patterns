/*
  composition root: crea las piezas y las conecta entre sí.
  repositorio -> caso de uso -> rutas -> app

  es el único sitio donde se elige la implementación concreta (memoria,
  sqlite...) y el único que puede importar de todas las capas.
  existe para que el resto dependa solo de abstracciones.
  no lleva lógica: solo crear y pasar dependencias.
*/

import { Hono } from "hono";

import { createHonoApp } from "./server/presentation/config/hono.config.ts";
import { createPublicRouter } from "./server/presentation/routes/public.routes.ts";

export function createApp() {
	const router = new Hono();

	/*
    aquí se harán uso de las rutas.

    para las rutas en hono es con .route() y no un .use().
    en hono este último se usa para los middlewares y sería: router.use(middleware())
  */
	router.route("/", createPublicRouter());

	// este return siempre debe ser el último en estar si quiero que coja todas las rutas creadas arriba
	return createHonoApp(router);
}
