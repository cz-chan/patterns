import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";

import { requireJson } from "../../../server/presentation/http/require-json.middleware.ts";
import { validateBody } from "../../../server/presentation/http/validate-body.middleware.ts";
import { registerUserSchema } from "../schemas/register-user.schema.ts";
import type { RegisterUserController } from "../controllers/register-user.controller.ts";
import type { FindUserByEmailContoller } from "../controllers/find-user-by-email.controller.ts";

export function createUserRouter(
	/*
    con el register user controler es la forma en la que vamos a trabajar
    con la info que venga de la petición para CREAR el usuario en esta
    propia petición. es el controler el que trae la info para saber cómo
    crear ese usuario, la petición solo tiene datos/información pero 
    no es un usuario real para la app

    se puede tener un controlador por método o tener todos los métdos
    en un controlador universal que controle todos los puntos del user

	*/
	registerUserController: RegisterUserController,
	findUserByEmailController: FindUserByEmailContoller,
) {
	const app = new Hono();

	/*
    * CREACIÓN DEL USUARIO (la petición pide los datos, el controler saber cómo crearlo)

    los users necesitan una petición POST pq va a ser
    la creación de un usuario.

    no ponemos aquí el /users pq esta es la ruta 'main'
    para users. lo que va después de /users/{...}

    si vamos a hacer algún tipo de conexióna dbs o cualquier servicio
    externo que pueda llegar a fallar, se recomiendo el async

    los middlewares siempre se ponen entre la ruta y el handler por 
    lo que si el middleware encuentra algo que no cuadra, algo 
    que el middleware no permite, el handler no llegará a ejecutarse.

    en este caso ese middle es
    - requireJson uqe dice que si no es un json válido no se envia
    - bodyLimit viene de hono y sirve para pedir un tamaño de body limite
    - validateBody para que contenga el esquema que queremos
  */
	app.post(
		"/",

		// middlewares
		requireJson,
		bodyLimit({ maxSize: 64 * 1024 }), //64Kb
		validateBody(registerUserSchema),

		async (context) => {
			/*
        para express el body se saca de la request.body, pero en Hono,
        el .valid("json") devuelve lo que retornó validateBody, es 
        decir algo de tupo register user schema

			*/
			const body = context.req.valid("json");

			const user = await registerUserController.handle(body);

			// en el json enviamos el user recien creado y el 201 como que se creo
			// aunque tb se puede enviar un objeto con true y no enviar el usuario
			return context.json(user, 201);
		},
	);

	// la ruta del getByEmail y aquí SÍ puedo usar el :email pq voy a usarlo como parámetro
	app.get("/:email", async (context) => {
		const email = context.req.param("email") ?? "";

		const user = await findUserByEmailController.handle(email);

		return context.json(user, 200);
	});

	/*
    como solo aceptados un POST, cualquier otra petición tiene
    que dar error. para ello lo que necesitas hacer es la creación
    ed ese manejador de errores para todo excepto post

    en express se necesita el .set() mientras uqe en hono es .header()
    */
	app.all("/", (context) => {
		context.header("Allow", "POST");

		// si hago esto y liego no devuelvo ese json, se pierde
		// context.json({ error: "Method not allowed. Only POST." });

		return context.json({ error: "Method not allowed. Only POST." }, 405); // 405 = method not allowed
	});

	return app;
}
