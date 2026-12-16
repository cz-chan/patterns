import { describe, expect, it } from "vitest";
import { User } from "../../../../src/users/domain/entities/user.entity.ts";

// tanto para bun (nativo) como para vitest esta es la forma en la que corren los tests
// para correr con buen 'bun test' y para vitest 'bun test:vitest'

describe("user entity", () => {
	it("create the user and normalize the user`s email and nane", () => {
		const user = User.create("   AnaL  ", "     ana@googlE.com");

		expect(user).toBeInstanceOf(User);
		expect(user.name).toBe("AnaL");
		expect(user.email).toBe("ana@google.com");
	});
});
