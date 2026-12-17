/*
  middleware: valida el body con un schema de zod antes de que llegue a la ruta.
  si no cumple, lanza ValidationError y el errorHandler lo convierte en 400.
  si cumple, deja los datos ya limpios y tipados en c.req.valid("json").

  recibe el schema por parámetro para poder usarlo en cualquier ruta.
  valida la forma de los datos; las reglas de negocio siguen en domain.
*/

import { validator } from "hono/validator";
import type { ZodType } from "zod";

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";

export function validateBody<T>(schema: ZodType<T>) {
	return validator("json", (value) => {
		// verificas que el body sigue un esquema de zod (que le tienes que pasar dependiendo
		// de qué es lo que quieras que valide en cada punto de la app que vayas a usar un body)
		const result = schema.safeParse(value);

		if (!result.success) {
			const firstIssue = result.error.issues[0];
			throw new ValidationError(firstIssue?.message ?? "Invalid body");
		}

		return result.data;
		// no hace falta un next() pq hono ya lo pasa
	});
}
