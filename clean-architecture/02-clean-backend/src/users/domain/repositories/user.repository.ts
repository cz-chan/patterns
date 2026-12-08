/*
aquí se definen reglas, no implementaciones. en este caso:
reglas de cómo quieres interactuar con los usuarios

contrato de dominio: define cómo buscar y guardar usuarios sin elegir una tecnología de almacenamiento. invierte la dependencia hacia una abstracción y 
sin él, los casos de uso qeudarían acloplados a un repositorio concreto.
*/
import type { User } from "../entities/user.entity.ts"; // viene de dominio

// la interfaz es la abstracción del user
export interface UserRepository {
	findByEmail(email: string): Promise<User | undefined>;
	save(user: User): Promise<void>;
}

/*
  cuándo usar o no zod vs. TS?

    la regla general es:
    ¿De dónde vienen los datos?
    - De tu propio código → TypeScript. El compilador ya comprueba que todo encaje.
    - De fuera de tu código → Zod. Nadie te garantiza nada.

  TypeScript te protege de tus propios errores al escribir código; Zod te protege de los datos del mundo exterior cuando el programa ya está corriendo. No compiten entre sí: Zod valida en la puerta de entrada y, a partir de ahí, TS se encarga del resto.

  además, si estuviera usando aquí zod, el dominio dependería de zod y no es lo
  que estamos buscando
*/
