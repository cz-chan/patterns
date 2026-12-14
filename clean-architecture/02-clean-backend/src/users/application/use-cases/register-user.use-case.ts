/*
  el caso de uso de aplicación: coordina la creación del usuairo, la 
  comprobación de duplicados por su email y su guardado.
  de esta manera hace reutilizable el registro sin conocer HTTP no el
  almacenamiento concreto, sin este esa secuencia se repartiría entre 
  los adaptadores

  es buena práctica que los casos de uso, y cualquier parte del código en 
  general siga unos estándares.

  en estos casos de uso, si el método va a ser execute(), en todo los demás
  casos de uso que tengas, deberán implementar este método con tal de tener
  un estandar en el código para aquel que lo va a consumir
*/

import { ConflictError } from "../../../shared/domain/errors/domain.errors.ts";
import { User } from "../../domain/entities/user.entity.ts";
import type { UserRepository } from "../../domain/repositories/user.repository.ts";

export class RegisterUserUseCase {
	/*
    si quieres grabar en memoria no puedes usar el 
    in-memory del infrastructure porque estás violentando
    la inversión de dependencias, tienes que hacerlo a través
    de la ambstracción de domain porque sabes que es la forma 
    compatible de guardarlo
  */
	private readonly repository: UserRepository;

	constructor(repository: UserRepository) {
		this.repository = repository;
	}

	async execute(name: string, email: string): Promise<User> {
		if (await this.repository.findByEmail(email)) {
			throw new ConflictError("Eamil already exist!");
		}

		// solo después de validar si el email no existe creo el usuario
		const user = User.create(name, email);

		/*
      puede fallar por lo que tendría que validar o lanzar
		  otras excepciones si esto pasa
		
      Si el repositorio ya traduce los errores, el caso de uso puede dejarlos 
      pasar tal cual. Usa un try/catch en el caso de uso solo cuando necesites
      reaccionar al error, por ejemplo deshacer algo, reintentar o lanzar un 
      error más específico de ese caso de uso
    */
		await this.repository.save(user);

		return user;
	}
}
