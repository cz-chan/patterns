import type { FindUserByEmailUseCase } from "../../application/use-cases/find-user-by-email.use-case.ts";

export class FindUserByEmailContoller {
	private readonly findUserByEmailUseCase: FindUserByEmailUseCase;

	constructor(findUserByEmailUseCase: FindUserByEmailUseCase) {
		this.findUserByEmailUseCase = findUserByEmailUseCase;
	}

	async handle(email: string) {
		return await this.findUserByEmailUseCase.execute(email);
	}
}
