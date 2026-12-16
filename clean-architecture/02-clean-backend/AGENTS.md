# AGENTS.md

Backend de aprendizaje con **arquitectura limpia**, en TypeScript sobre Bun organizada por módulos (features). `CLAUDE.md` es un symlink a este archivo: edita siempre `AGENTS.md`.

## Regla máxima: inversión de dependencias

Las dependencias apuntan siempre hacia dentro, hacia `domain`. Es obligatoria, sobre todo al crear casos de uso o repositorios.

| Capa             | Puede importar de                            | Nunca importa de                                         |
| ---------------- | -------------------------------------------- | -------------------------------------------------------- |
| `domain`         | `domain` (propio y `shared`)                 | cualquier otra capa, librerías externas, frameworks, zod |
| `application`    | `domain`                                     | `infrastructure`, `presentation`, HTTP, drivers de db    |
| `infrastructure` | `domain` y librerías externas                | `presentation`                                           |
| `presentation`   | `application`, `domain` y librerías externas | implementaciones concretas de `infrastructure`           |

Las implementaciones concretas solo se instancian y conectan (`new InMemoryUserRepository()`) en el punto de entrada, `index.ts`, o en los tests.

### Al crear un repositorio

1. Primero el contrato: una `interface` en `<módulo>/domain/repositories/`, que hable de entidades y no de tecnología (nada de SQL, filas o claves).
2. Después la implementación, en `<módulo>/infrastructure/repositories/`, con `implements` de ese contrato.
3. Cambiar de tecnología es añadir otra implementación. No debe obligar a tocar `domain` ni `application`.

### Al crear un caso de uso

1. Una clase por acción, con un único método público: `execute()`.
2. Recibe sus dependencias por constructor, tipadas con la interfaz de `domain`, nunca con la clase concreta.
3. No hace `new` de ninguna dependencia de infraestructura.
4. Si necesita algo externo (hash, reloj, email, ids...), define antes su interfaz en `domain`.

```ts
// bien: depende de la abstracción
constructor(repository: UserRepository) {
	this.repository = repository;
}

// mal: queda anclado a una tecnología
private readonly repository = new InMemoryUserRepository();
```

## Estructura: feature modules

Primero el módulo de negocio, dentro sus capas. Lo común a varios módulos va en `shared`.

```
src/
  shared/
    domain/errors/
    presentation/
  <módulo>/                 # users, orders...
    domain/
      entities/
      repositories/         # contratos (interfaces)
    application/
      use-cases/
    infrastructure/
      repositories/         # implementaciones
    presentation/
tests/                      # replica la ruta de src/
```

Cada carpeta puede tener un `_readme.md` que explica su propósito. Léelo antes de crear algo en ella.

## Nombres

| Elemento       | Archivo                        | Export                             |
| -------------- | ------------------------------ | ---------------------------------- |
| Entidad        | `user.entity.ts`               | `User`                             |
| Contrato       | `user.repository.ts`           | `UserRepository` (sin prefijo `I`) |
| Implementación | `in-memory.user-repository.ts` | `InMemoryUserRepository`           |
| Caso de uso    | `register-user.use-case.ts`    | `RegisterUserUseCase`              |
| Errores        | `domain.errors.ts`             | `ValidationError`, `ConflictError` |
| Test           | `<archivo>.test.ts`            |                                    |

El archivo actual `in-memory.user-respository.ts` y su test tienen una errata (`respository`). No la copies en archivos nuevos.

## Código

- Imports relativos y con extensión `.ts`. Usa `import type` para lo que solo sea tipo.
- `erasableSyntaxOnly` está activo: nada de `enum`, `namespace` ni parameter properties (`constructor(private x: X)`). Declara el campo y asígnalo en el constructor.
- Solo named exports. Indentación con tabs, comillas dobles.
- Se usa siempre `kebab-case` para nombrar files y folders. los files siempre tendrán un sufijo de qué es como`.repository.ts`, `.use-case.ts` y así sucesivamente.
- Código, mensajes de error y nombres de tests en inglés; comentarios en español.
- Entidades: constructor privado, `static create()` que normaliza y valida, campos `readonly` y `Object.freeze(this)`.
- Errores de negocio: clases de `shared/domain/errors`, no `Error` genérico. `presentation` los traduce a respuestas HTTP.
- Los métodos de los repositorios son asíncronos. Una búsqueda sin resultado devuelve `undefined`, no lanza.
- Los datos externos se validan (p. ej. con zod) en `presentation`, nunca en `domain`.

## Tests

- Importa de `vitest`, aunque se ejecuten con Bun.
- En los tests de repositorios, tipa la variable con la interfaz y crea una instancia nueva en `beforeEach`.
- Los casos de uso se prueban con una implementación en memoria del contrato.

```sh
bun run test         # runner de Bun
bun run test:vitest  # vitest
```

Dos tests de `user.entity.test.ts` fallan a propósito (`"juan @ google.com"` y `"@"`): muestran la debilidad de la validación del email. No los arregles sin que se pida; cualquier otro fallo sí es una regresión.

## Antes de dar algo por terminado

1. Busca un archivo equivalente ya existente y comprueba que ruta, nombre y estilo coinciden.
2. Revisa los imports de cada archivo nuevo contra la tabla de capas.
3. Ejecuta los tests.
4. Si algo no encaja en estas convenciones, pregunta antes de inventar una carpeta o un patrón nuevo.

No edites los `_readme.md` ni los comentarios de aprendizaje salvo petición explícita: son las notas personales del autor.
