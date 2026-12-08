/*
  es buena práctica que los casos de uso, y cualquier parte del código en general,
  siga unos estándares.

  en estos casos de uso, si el método va a ser execute(), en todo los demás
  casos de uso que tengas, deberán implementar este método con tal de tener
  un estandar en el código para aquel que lo va a consumir
*/

import { User } from "../../domain/entities/user.entity.ts";

export class RegisterUserUseCase {
	async execute(name: string, email: string): Promise<User> {
		const user = User.create(name, email);

		return user;
	}
}
