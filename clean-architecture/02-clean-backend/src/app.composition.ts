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
import { InMemoryUserRepository } from "./users/infrastructure/repositories/in-memory.user-respository.ts";
import { RegisterUserUseCase } from "./users/application/use-cases/register-user.use-case.ts";
import { RegisterUserController } from "./users/presentation/controllers/register-user.controller.ts";
import { createUserRouter } from "./users/presentation/routes/user.routes.ts";
import { FindUserByEmailContoller } from "./users/presentation/controllers/find-user-by-email.controller.ts";
import { FindUserByEmailUseCase } from "./users/application/use-cases/find-user-by-email.use-case.ts";

export function createApp() {
	/*
    !cómo funciona esto:
      1. creamos el repositorio: decide dónde y cómo se guardan los usuarios
      2. creamos el caso de uso y le pasamos el repositorio: define qué pasos 
      tiene la acción, sin saber dónde se guarda
      3. creamos el controller y le pasamos el caso de uso: recibe la petición, 
      lo llama y devuelve la respuesta

    este es el orden de creación pero en una petición va al contrario:
    ruta -> controller -> caso de uso -> repositorio
  */

	//* repositories
	// el repositorio es el encargado de guardar el usuario y buscarlo por el email (en esta app)
	const userRepository = new InMemoryUserRepository(); // este se podrán cambiar cuando use otros repositoreis

	//* use cases
	const resgisterUserUseCase = new RegisterUserUseCase(userRepository); // gracias a la abstracción el register user necesita un userRepository (una instancia de) pero le da igual que sea in memory, sqlite, mongo...
	const findUserByEmailUseCase = new FindUserByEmailUseCase(userRepository);

	//* controladores (en backend: un controlador recibe la solicitud y retorna respuesta)
	const registerUserController = new RegisterUserController(
		/*
      en este proyecto se va a tener un controlador por cada caso de uso
      pero se podría tener un único controlador para todos los casos de uso
      (pueden ser cientos). el 'promblema' es que esto haría que el controler
      tuviera un constructor tan grande como casos de uso hay.
      de esta forma hay un controler por caso de uso y puede ser más fácil de ver
    */
		resgisterUserUseCase,
	);
	const findUserByEmailController = new FindUserByEmailContoller(
		findUserByEmailUseCase,
	);

	const router = new Hono();

	//* RUTAS DE LA APP
	/*
    aquí se harán uso de las rutas.

    para las rutas en hono es con .route() y no un .use().
    en hono este último se usa para los middlewares y sería: router.use(middleware())
  */
	router.route("/", createPublicRouter());

	// aquí es donde se crea la ruta de /user
	router.route(
		"/users",
		createUserRouter(registerUserController, findUserByEmailController),
	);

	// este return siempre debe ser el último en estar si quiero que coja todas las rutas creadas arriba
	return createHonoApp(router);
}
