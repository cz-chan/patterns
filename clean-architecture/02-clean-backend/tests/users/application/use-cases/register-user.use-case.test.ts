import { beforeEach, describe, expect, it, vi } from "vitest";
import {
	ConflictError,
	ValidationError,
} from "../../../../src/shared/domain/errors/domain.errors.ts";
import { RegisterUserUseCase } from "../../../../src/users/application/use-cases/register-user.use-case.ts";
import { User } from "../../../../src/users/domain/entities/user.entity.ts";
import type { UserRepository } from "../../../../src/users/domain/repositories/user.repository.ts";
import { InMemoryUserRepository } from "../../../../src/users/infrastructure/repositories/in-memory.user-respository.ts";

describe("register user use case", () => {
	let repository: UserRepository;
	let registerUser: RegisterUserUseCase;

	// el test hace de index.ts: elige la implementación concreta y la inyecta
	beforeEach(() => {
		repository = new InMemoryUserRepository();
		registerUser = new RegisterUserUseCase(repository);
	});

	/*
		camino feliz: con datos correctos y un email libre, el registro funciona.
		se comprueban dos cosas distintas:
		- lo que devuelve execute() es un User con los datos enviados
		- el user está guardado de verdad, por eso se busca en el repositorio
	*/
	it("register the user, save it and return it", async () => {
		const user = await registerUser.execute("ana", "ana@google.com");

		expect(user).toBeInstanceOf(User);
		expect(user.name).toBe("ana");
		expect(user.email).toBe("ana@google.com");
		expect(await repository.findByEmail("ana@google.com")).toEqual(user);
	});

	/*
		se envían datos con espacios y mayúsculas. User.create() los limpia y el
		caso de uso tiene que guardar esa versión limpia, no la que llegó.
		por eso se busca con "ana@google.com" y no con el email original
	*/
	it("save the user with its data normalized", async () => {
		const user = await registerUser.execute("  ana  ", "  ANA@google.com ");

		expect(user.name).toBe("ana");
		expect(await repository.findByEmail("ana@google.com")).toEqual(user);
	});

	/*
		email duplicado: se registra a ana y después otra persona usa su email.
		tiene que fallar con ConflictError, no llegar a llamar a save y dejar a la
		primera ana tal y como estaba
	*/
	it("reject an existing email without saving again", async () => {
		const original = await registerUser.execute("ana", "ana@google.com");
		// spyOn vigila el método save: sigue funcionando igual pero apunta sus llamadas
		// se espía después del primer registro para contar solo los save del segundo
		const save = vi.spyOn(repository, "save");

		// el catch convierte el error en un valor normal, así se puede comprobar
		// su clase y su mensaje por separado
		const error = await registerUser
			.execute("otra ana", "ana@google.com")
			.catch((e: unknown) => e);

		expect(error).toBeInstanceOf(ConflictError);
		expect((error as Error).message).toBe(
			"Email 'ana@google.com' already exist!",
		);
		expect(save).not.toHaveBeenCalled();
		expect(await repository.findByEmail("ana@google.com")).toEqual(original);
	});

	/*
		mismo caso que el anterior, pero el email duplicado llega con espacios y
		mayúsculas: sigue siendo el mismo email y también se tiene que rechazar.

		ojo: aquí el conflicto lo lanza el save del repositorio, no el caso de uso,
		pq findByEmail recibe el email sin normalizar y no encuentra el duplicado
	*/
	it("reject an existing email written in a different way", async () => {
		const original = await registerUser.execute("ana", "ana@google.com");

		await expect(
			registerUser.execute("otra ana", "  ANA@google.com "),
		).rejects.toBeInstanceOf(ConflictError);

		expect(await repository.findByEmail("ana@google.com")).toEqual(original);
	});

	/*
		datos inválidos: el each repite el test con cada fila [name, email, message],
		una con el nombre vacío y otra con un email sin "@".

		el detalle de cada validación ya se prueba en user.entity.test.ts, aquí solo
		importa que el error llegue fuera y que no se guarde nada
	*/
	it.each([
		["", "ana@google.com", "The name is mandatory."],
		[
			"ana",
			"ana.google.com",
			"The email is mandatory and it follows the rigth structure.",
		],
	])(
		'reject the invalid data "%s" / "%s" without saving',
		async (name, email, message) => {
			const save = vi.spyOn(repository, "save");

			const error = await registerUser
				.execute(name, email)
				.catch((e: unknown) => e);

			expect(error).toBeInstanceOf(ValidationError);
			expect((error as Error).message).toBe(message);
			expect(save).not.toHaveBeenCalled();
		},
	);

	/*
		fallos de la tecnología (p. ej. db caída): el each rompe primero findByEmail
		y después save. el caso de uso no tiene que ocultar el error ni cambiarlo
		por otro, sino dejar que llegue a quien lo llamó
	*/
	it.each(["findByEmail", "save"] as const)(
		"propagate the error if the repository fails on %s",
		async (method) => {
			const failure = new Error("Database unavailable");
			// mockRejectedValue sustituye el método real por uno que siempre falla
			vi.spyOn(repository, method).mockRejectedValue(failure);

			// toBe comprueba que es exactamente el mismo error, no uno parecido
			await expect(registerUser.execute("ana", "ana@google.com")).rejects.toBe(
				failure,
			);
		},
	);
});
