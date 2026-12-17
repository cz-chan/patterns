/*
  composition root: crea las piezas y las conecta entre sí.
  repositorio -> caso de uso -> rutas -> app

  es el único sitio donde se elige la implementación concreta (memoria,
  sqlite...) y el único que puede importar de todas las capas.
  existe para que el resto dependa solo de abstracciones.
  no lleva lógica: solo crear y pasar dependencias.
*/

import { Hono } from "hono";

import { createHonoApp } from "./shared/presentation/config/hono.config.ts";

export function createApp() {
	const router = new Hono();

	return createHonoApp(router);
}
