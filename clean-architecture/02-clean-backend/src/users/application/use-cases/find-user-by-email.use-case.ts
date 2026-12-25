import {
	NotFoundError,
	ValidationError,
} from "../../../shared/domain/errors/domain.errors.ts";
import { EMAIL_REGEX } from "../../../shared/utils/regex.ts";
import { User } from "../../domain/entities/user.entity.ts";
import type { UserRepository } from "../../domain/repositories/user.repository.ts";

export class FindUserByEmailUseCase {
	private readonly userRepository: UserRepository;

	constructor(userRepository: UserRepository) {
		this.userRepository = userRepository;
	}

	/*
		si hago un Promise<User|undefined> aunque un usuario no esté
		y devuelva undefined, la respuesta siempre tendrá un status 200
		pq ha sido exitosa pq tb puede devolver el undefined.

		por eso simplemente devuelve un usaurio y en caso de no encontrar
		nada, lo manejo con las excepciones para poder constrolar el status
	*/
	async execute(raw: string): Promise<User> {
		/*
      cuando un usuario pide un email, no es un email lo que siempre
      va a llegar, puede ser cualquier cosa por eso no es un email
      a priori sino 'raw' y una vez validado que es tipo email y
      solo si existe en la db, devolvemos el user

			esta es una 'norma' que usamos en esta app por lo que para
			estandarizarla y hacerla norma de verdad, debería estar en domain
    */
		const normalize = User.normalizeEmail(raw); //normalizamos primero

		// comprobamos que sigue las reglas del email regex
		if (!EMAIL_REGEX.test(normalize)) {
			throw new ValidationError(
				"Email must follow an email structure. Eg: jonhdoe@example.com",
			);
		}

		// puede que sea un usuario o que de undefined que sería el caso en el que no lo encuentra
		const user = await this.userRepository.findByEmail(normalize);

		// si pasa, tenemos que es un email. ahora tenemos que comprobar si existe
		if (!user) {
			throw new NotFoundError(`Email '${normalize}' does not exist!`);
		}

		// si pasa los filtros es que sí existe el usuario
		return user;
	}
}
