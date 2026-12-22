/*
  el caso de uso de aplicación: coordina la creación del usuairo, la 
  comprobación de duplicados por su email y su guardado.
  de esta manera hace reutilizable el registro sin conocer HTTP o el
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

    si yo usase el InMemoryUserRepository estaría anclando este RegisterUser
    a un tipo concreto de registro (en memoria) por lo que si quiero que sea
    ajeno a todos y reutilizable por cualquier repository, necesito usar el 
    repository que está en domain que sería el blueprint de qué puede hacer 
    un user repository
  */
	private readonly repository: UserRepository;

	constructor(repository: UserRepository) {
		this.repository = repository;
	}

	// si le pongo a un caso de uso execute TODOS los casos de uso deberán compartir el nombre
	async execute(name: string, email: string): Promise<User> {
		/* 
      validamos aquí porqeu es la capa más interna donde se puede hacer
      domain no puede pq no sabe si existe o no, solo sabe cómo luce
		*/
		if (await this.repository.findByEmail(email)) {
			throw new ConflictError(`Email '${email}' already exist!`);
		}

		// solo después de validar si el email no existe creo el usuario
		const user = User.create(name, email);

		/*
      al crear el usuario puede fallar por lo que tendría que validar 
      o lanzar otras excepciones si esto pasa
    */
		await this.repository.save(user);

		return user;
	}
}
