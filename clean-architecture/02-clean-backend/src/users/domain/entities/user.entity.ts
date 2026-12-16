// las entradas a dbs podrían hacer el símil de lo que es una entidad

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";

export class User {
	readonly name: string;
	readonly email: string;

	private constructor(name: string, email: string) {
		this.name = name;
		this.email = email;

		// este freeze evita que se modifiquen los campos email/name una vez que se
		// ha creado la instancia (en ejecución). es opcional pero buena práctica
		Object.freeze(this);
	}

	/*
    al ser el constructor privado, el user lo vamos a tener qeu crear a través
    de este método create con user.create() y no con new User()
    esto lo hacemos para controlar cómo es la creación de estos objetos
    y qué validaciones han pasado
  */
	static create(name: string, email: string): User {
		const cleanName = name.trim();
		const cleanEmail = email.trim().toLowerCase();

		if (!cleanName) throw new ValidationError("The name is mandatory.");

		/*
			el email debería ser validado con regex pero por ahora así está bien para que fallen cosas
			
		 	un validador simplre sería:
			const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			if (!EMAIL_REGEX.test(cleanEmail)) {...}
		*/
		if (!cleanEmail.includes("@"))
			throw new ValidationError(
				"The email is mandatory and it follows the rigth structure.",
			);

		return new User(cleanName, cleanEmail);
	}
}
