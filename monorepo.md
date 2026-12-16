# Monorepo multipaquete con Bun

Un repo con varios paquetes. Cada uno tiene su `package.json` (dependencias y scripts propios), pero comparten instalación y un único `bun.lock`.

## Estructura

```
patterns/                      ← raíz: declara los workspaces
├── package.json
├── bun.lock                   ← el único
├── tsconfig.json              ← base que heredan los demás
├── agentic-patterns/					← en package.json -> name: "agentic-patterns"
├── design-patterns/					← en package.json -> name: "design-patterns"
└── clean-architecture/
    ├── package.json           ← solo scripts de atajo + name: "clean-architecture"
    ├── tsconfig.json
    ├── 01-bases/
    └── 02-clean-backend/
        └── package.json       ← name: "clean-backend"
```

## 1. Declarar los workspaces (solo en la raíz)

`patterns/package.json`:

```json
"workspaces": [
	"agentic-patterns",
	"design-patterns",
	"clean-architecture",
	"clean-architecture/02-clean-backend"
]
```

- Son **rutas**, no nombres.
- `"clean-architecture"` no incluye sus subcarpetas: 02 se declara aparte.
- Alternativa: `"clean-architecture/*"` recoge cualquier subcarpeta con `package.json`.
- No se declaran en `clean-architecture/package.json`: manda la raíz.

## 2. Crear el paquete

`02-clean-backend/package.json`, a mano (`bun init` genera extras que no hacen falta):

```json
{
	"name": "clean-backend",
	"private": true,
	"type": "module",
	"scripts": {
		"dev": "bun --watch index.ts",
		"start": "bun index.ts",
		"test:bun": "bun test",
		"test:vitest": "vitest run"
	}
}
```

Después, `bun install` para enlazarlo.

### Ruta y nombre no tienen que coincidir

|        | Ejemplo                               | Dónde se usa                             |
| ------ | ------------------------------------- | ---------------------------------------- |
| Ruta   | `clean-architecture/02-clean-backend` | `workspaces` de la raíz                  |
| Nombre | `clean-backend`                       | `--filter` y dependencias entre paquetes |

### El `name` de cada `package.json`

**Cada paquete necesita su `name`, y no se puede repetir en el monorepo.** Es como lo identifica Bun; la carpeta solo sirve para encontrarlo.

| `package.json` en                      | `name`                 | ¿Igual que la carpeta? |
| -------------------------------------- | ---------------------- | ---------------------- |
| `patterns/` (raíz)                     | `"workspaces"`         | No                     |
| `agentic-patterns/`                    | `"agentic-patterns"`   | Sí                     |
| `design-patterns/`                     | `"design-patterns"`    | Sí                     |
| `clean-architecture/`                  | `"clean-architecture"` | Sí                     |
| `clean-architecture/02-clean-backend/` | `"clean-backend"`      | **No**: sin el `02-`   |

Ojo: el `name` de la raíz es `"workspaces"`, pero es solo un nombre. No tiene que ver con el campo `"workspaces": [...]`, que es la lista de rutas.

El mismo paquete se escribe distinto según el sitio:

```json
// patterns/package.json → RUTA
"workspaces": ["clean-architecture/02-clean-backend"]

// 02-clean-backend/package.json → aquí se define el NOMBRE
"name": "clean-backend"

// clean-architecture/package.json → se usa el NOMBRE que se definió en su package.json
"dev:backend": "bun run --filter clean-backend dev"
```

Errores típicos:

- ❌ `"workspaces": ["clean-backend"]` → es el nombre; ahí va la ruta.
- ❌ `--filter 02-clean-backend` → es la carpeta; ahí va el nombre.
- Si cambias el `name`, cambia también los `--filter` y los `"workspace:*"` que lo usen, y ejecuta `bun install`.

## 3. Instalar dependencias

| Comando              | Qué hace                                                 |
| -------------------- | -------------------------------------------------------- |
| `bun install`        | Instala lo que ya está en los `package.json`             |
| `bun add zod`        | Añade una dependencia                                    |
| `bun add -ED vitest` | Añade una devDependency (`-D`) con versión exacta (`-E`) |
| `bun remove vitest`  | La quita                                                 |

Dónde:

- **Raíz**: herramientas comunes (`typescript`, `@types/bun`).
- **Paquete**: lo que solo usa él. Vitest va en 02:

```sh
cd clean-architecture/02-clean-backend
bun add -ED vitest
```

`bun add` usa el `package.json` más cercano **subiendo carpetas**. Si 02 no tiene, la dependencia acaba en `clean-architecture`.

Para usar un paquete propio dentro de otro:

```json
"dependencies": {
	"clean-backend": "workspace:*"
}
```

## 4. Ejecutar scripts

Desde el propio paquete:

```sh
cd clean-architecture/02-clean-backend
bun run dev
```

O desde `clean-architecture`, con atajos en su `package.json`:

```json
"scripts": {
	"dev:backend": "bun run --filter clean-backend dev",
	"start:backend": "bun run --filter clean-backend start",
	"test:backend": "bun run --filter clean-backend test:bun"
}
```

`--filter` usa el **nombre** del paquete, y el script tiene que existir en él.

## 5. tsconfig

Se hereda la base y se pone solo lo distinto:

```json
{
	"extends": "../tsconfig.json",
	"include": ["**/*.ts"]
}
```

El de `clean-architecture` ya cubre 02. Solo haría falta otro en 02 (con `"extends": "../../tsconfig.json"`) para tener opciones propias.

## 6. Tests: Bun o Vitest

|          | Bun          | Vitest               |
| -------- | ------------ | -------------------- |
| Instalar | Nada         | `bun add -ED vitest` |
| Script   | `bun test`   | `vitest run`         |
| Import   | `"bun:test"` | `"vitest"`           |

- Los dos recogen los mismos `*.test.ts`, y un archivo con `bun:test` falla en Vitest. Mejor elegir uno.
- `bun test` lanza siempre el runner de Bun; `bun run test` ejecuta el script `test`.

## Errores que nos salieron

| Síntoma                                               | Causa                                              | Arreglo                                                                                 |
| ----------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `bun add` en 02 instala en `clean-architecture`       | 02 no tenía `package.json`                         | Crearlo                                                                                 |
| Aparece un `bun.lock` en 02                           | 02 no estaba en los `workspaces` de la raíz        | Declararlo, borrar ese `bun.lock` y el `node_modules` de 02, y `bun install` en la raíz |
| `Script "start" not found in package "clean-backend"` | El atajo llama a un script que no existe en 02     | Añadirlo en 02                                                                          |
| `TS18003: No inputs were found`                       | `include` apuntaba a `src/`, que está dentro de 02 | `"include": ["**/*.ts"]`                                                                |

## Añadir otro proyecto (`03-...`)

1. Crear la carpeta y su `package.json` con un `name` único.
2. Añadir su ruta a `workspaces` en `patterns/package.json` (con el glob, no hace falta).
3. `bun install`.
4. `bun add` de lo que necesite, desde su carpeta.
