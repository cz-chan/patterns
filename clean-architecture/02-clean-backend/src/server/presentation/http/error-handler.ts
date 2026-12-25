/*
	manejador global de errores: traduce errores a respuestas HTTP.
  com domain lanza ConflictError sin saber nada de HTTP, necesiotas un 
	punto en tu app que que los traduzca y para no tener varios archivos, lo
	colocamos centralizado en este archivo por lo que todo lo que se lance 
	en una ruta o caso de uso específico, porque no lo sea, y nadie capture acaba aquí.

  existe para que domain y application lancen errores de negocio sin saber
  de HTTP, y para no repetir try/catch en cada ruta.

  ValidationError -> 400 (datos inválidos)
  ConflictError   -> 409 (ya existe)
  HTTPException   -> el código que traiga (errores propios de hono)
  cualquier otro  -> 500: se registra en consola, pero al cliente no se le dan detalles internos
*/

import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";

import {
	ConflictError,
	ValidationError,
	NotFoundError,
} from "../../../shared/domain/errors/domain.errors.ts";

// en hono no necesito una función next() (no la hay) pq ya devuelve la respuesta
export const errorHandler: ErrorHandler = (error, context) => {
	if (error instanceof ValidationError) {
		return context.json({ error: error.message }, 400);
	}

	if (error instanceof ConflictError) {
		return context.json({ error: error.message }, 409);
	}

	if (error instanceof NotFoundError) {
		return context.json({ error: error.message }, 404);
	}

	if (error instanceof HTTPException) {
		return context.json(
			{ error: error.message || "Request error" },
			error.status,
		);
	}

	console.error(error); // esto se mandaría al log
	return context.json({ error: "Internal server error" }, 500);
};

/*
	para los casos 400 (el parse del body) donde trae un JSON inválido,
	se tienen que tratar en cada una de las rutas con:

		const body = await context.req.json().catch(() => {
			throw new ValidationError("Body must be valid JSON");
		});
	
	
	para el error 413 (body length limit) donde el tamañi del body es 
	demasiuado grande, tienes que hacerlo como si fuera un middleware,
	justo antes de realizar las peticiones teniendo que importar el 
	módulo: bodyLimit de Hono y creando el .use(middleware) antes
	de crear las rutas app.route(...), o no se aplicará a esas.

	en hono se hace con la variable maxSize: ... y en express con
	express.json({ limit: "64kb" }) y al ser una configuración, va en
	hono.config.ts pq como afecta a todas las rutas tiene que ir aquí.
	en caso de solo a fectar a rutas concretas y otras quiera que tengan
	algo más de tamañi podría usar un except con array de las rutas

	!ojo: el tamaño del body lo pones tú, no hay un límite. para un 
	!nombre e email puede ser pequeño, par amandar imágenes necesitarás
	! mayor tamaño

	import { bodyLimit } from "hono/body-limit";
	app.use(
		bodyLimit({
			maxSize: 64 * 1024,
			onError: (context) => context.json({ error: "Body exceeds the 64 KiB limit" }, 413),
		}),
	);

	*con el uso del except con una ruta o con varias
	app.use(
		except(
			"/users/avatar", // ruta completa, con prefijo
			bodyLimit({
				maxSize: 64 * 1024,
				onError: (c) => c.json({ error: "Body exceeds the 64 KiB limit" }, 413),
			}),
		),
	);

	*varias
	app.use(
		except(
			["/users/avatar", "/uploads/*", "/download/files"], // rutas completas, con prefijos
			bodyLimit({
				maxSize: 64 * 1024,
				onError: (c) => c.json({ error: "Body exceeds the 64 KiB limit" }, 413),
			}),
		),
	);

	o tambuén puedes creaer una regla para esa ruta en concreto con un tamaño concreto
	y usar el except en esa ruta. pero sin el except de la ruta, teniendo un tamañi general
	establecido y tb en la ruta concreta, siempre usará el de la ruta general

	router.post(
		"/avatar",
		bodyLimit({
			maxSize: 5 * 1024 * 1024,
			onError: (c) => c.json({ error: "Image exceeds the 5 MiB limit" }, 413),
		}),
		async (c) => {
			const body = await c.req.parseBody();
			const file = body.image;

			if (!(file instanceof File)) {
				throw new ValidationError("image is required");
			}
			// ...
		},
	);

	Sin except:
  global (64 KiB)  → 413, se corta aquí
  ruta (5 MiB)     → nunca llega

	Con except("/users/avatar", ...):
  global           → se salta en esta ruta
  ruta (5 MiB)     → pasa

	esto pasa pq como Los middlewares son filtros en cadena: la petición tiene que 
	pasar todos, así que gana el límite más pequeño. por eso hacen falta ambas partes

*/
