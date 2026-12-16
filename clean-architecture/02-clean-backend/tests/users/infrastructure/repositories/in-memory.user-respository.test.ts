import { beforeEach, describe, expect, it } from "vitest";
import { ConflictError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { User } from "../../../../src/users/domain/entities/user.entity.ts";
import type { UserRepository } from "../../../../src/users/domain/repositories/user.repository.ts";
import { InMemoryUserRepository } from "../../../../src/users/infrastructure/repositories/in-memory.user-respository.ts";

describe("in-memory user repository", () => {
	let repository: UserRepository;

	// repositorio nuevo en cada test para que no compartan datos
	beforeEach(() => {
		repository = new InMemoryUserRepository();
	});

	it("return undefined if the email does not exist", async () => {
		await repository.save(User.create("ana", "ana@google.com"));

		expect(await repository.findByEmail("juan@google.com")).toBeUndefined();
	});

	it("save users and find each one by its email", async () => {
		const ana = User.create("ana", "ana@google.com");
		const juan = User.create("juan", "juan@google.com");

		await repository.save(ana);
		await repository.save(juan);

		expect(await repository.findByEmail("ana@google.com")).toEqual(ana);
		expect(await repository.findByEmail("juan@google.com")).toEqual(juan);
	});

	it("reject a duplicated email and keep the original user", async () => {
		const original = User.create("ana", "ana@google.com");
		const duplicated = User.create("otra ana", "ana@google.com");
		await repository.save(original);

		// save es async: el error llega como promesa rechazada, por eso .rejects
		await expect(repository.save(duplicated)).rejects.toBeInstanceOf(
			ConflictError,
		);

		expect(await repository.findByEmail("ana@google.com")).toEqual(original);
	});

	it("do not share users between instances", async () => {
		await repository.save(User.create("ana", "ana@google.com"));
		const otherRepository = new InMemoryUserRepository();

		expect(await otherRepository.findByEmail("ana@google.com")).toBeUndefined();
	});
});
