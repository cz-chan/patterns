// esto es similar a un DTO (data transfer object) ya que valida cómo es la información que le llega

import z from "zod";

export const registerUserSchema = z.object(
	{
		name: z
			.string({ error: "name must be a string" })
			.meta({ description: "name field for register user" }),
		email: z
			.string({ error: "email must be a string" })
			.meta({ description: "email field for register user" }),
	},
	{ error: "body must be a JSON" },
);
export type RegisterUserInput = z.infer<typeof registerUserSchema>;
