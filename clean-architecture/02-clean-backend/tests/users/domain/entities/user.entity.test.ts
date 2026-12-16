import { describe, expect, it } from "vitest";
import { User } from "../../../../src/users/domain/entities/user.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

// tanto para bun (nativo) como para vitest esta es la forma en la que corren los tests
// para correr con buen 'bun test' y para vitest 'bun test:vitest'

describe("user entity", () => {
	it("create the user and normalize the user`s email and nane", () => {
		const user = User.create("   AnaL  ", "     ana@googlE.com");

		expect(user).toBeInstanceOf(User);
		expect(user.name).toBe("AnaL");
		expect(user.email).toBe("ana@google.com");
	});

	// el each permite crear un array y validar cada una de esas excepciones
	it.each(["", "  ", "\t\n"])('reject the empty name "%j"', (name) => {
		expect(() => User.create(name, "ana@example.com")).toThrow(
			// es un toThrow pq en el entity si falla es lo que salta
			// y además debes poner EXACTAMENTE el mismo mensaje que manda, sino dará error pq es lo que espera
			new ValidationError("The name is mandatory."),
		);
	});

	it.each([
		"juanat.google.com",
		"juan at google.com",
		/*
		estos dos últimos van a fallar el test (son emails validos) pq tienen un @ pero
		son emails malos. esto muestra que hay una devilidad en el código y que tienes
		que crear unas reglas más estrictas

		en esto caso serviría un regex tipo:  /^[^\s@]+@[^\s@]+\.[^\s@]+$/
		*/
		"juan @ google.com",
		"@",
	])('reject the invalid emails "%j"', (email) => {
		expect(() => User.create("ana", email)).toThrow(
			new ValidationError(
				"The email is mandatory and it follows the rigth structure.",
			),
		);
	});

	it('accept an email if it contains at least one "@"', () => {
		const user = User.create("ana", "a@b");
		const user2 = User.create("ana", "@");

		expect(user.email).toBeTruthy();
		expect(user2.email).toBeTruthy();
	});

	it("reject the user modify its data in runtime", () => {
		const user = User.create("ana", "ana@google.com");
		/*
			el Reflect permite modificar los objetos y este retonra trur o false
			name o email son los nombres de los campos que tiene User

			dan false gracias al Object.freeze(this); del user entity
		*/
		expect(Reflect.set(user, "name", "Juan")).toBeFalsy();
		expect(Reflect.set(user, "email", "otro@example.com")).toBeFalsy();
	});
});
