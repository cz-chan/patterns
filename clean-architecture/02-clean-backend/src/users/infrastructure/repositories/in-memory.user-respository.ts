/*
  este archivo se encarga de guardar en memoria los users y tiene que cumplir
  el contrato de user.repository pero no la ventaja es que al dia de mañana
  puedes llegar y coger una sqlite y crear un nuevo archivo y será similar 
  a este ya que tendrá que implementar lo mismo pero con su lenguaje
*/

import { ConflictError } from "../../../shared/domain/errors/domain.errors.ts";
import type { User } from "../../domain/entities/user.entity.ts";
import type { UserRepository } from "../../domain/repositories/user.repository.ts";

export class InMemoryUserRepository implements UserRepository {
	private readonly users = new Map<string, User>();

	async findByEmail(email: string): Promise<User | undefined> {
		const user = this.users.get(email);
		return user;
	}
	async save(user: User): Promise<void> {
		if (this.users.has(user.email)) {
			throw new ConflictError("User email already exist");
		}

		this.users.set(user.email, user);
	}
}
